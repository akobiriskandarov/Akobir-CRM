"""Claude API bilan ishlash qatlami."""

from __future__ import annotations

import json
import logging
from dataclasses import dataclass, field
from typing import TYPE_CHECKING, Any, Awaitable, Callable

import anthropic

from .agents import PLAN_SCHEMA, Agent, coordinator_prompt
from .config import Settings
from .projects import BOVARI, Project

if TYPE_CHECKING:
    from .integrations import AgentTools

ToolRunner = Callable[[str, dict[str, Any]], Awaitable[str]]

log = logging.getLogger(__name__)

# Xavfsizlik klassifikatori so'rovni rad etsa, API uni avtomatik ravishda
# Anthropic tavsiya qilgan zaxira modelda qayta bajaradi.
FALLBACK_BETA = "server-side-fallback-2026-07-01"
MAX_PAUSE_CONTINUATIONS = 3
# Bitta javob davomida vositalarni (Instagram, kanal, CRM) chaqirish raundlari chegarasi.
MAX_TOOL_ROUNDS = 8


class LLMError(Exception):
    """Foydalanuvchiga ko'rsatiladigan xato (o'zbek tilida)."""


@dataclass
class Reply:
    text: str
    sources: list[tuple[str, str]] = field(default_factory=list)
    input_tokens: int = 0
    output_tokens: int = 0
    cache_read_tokens: int = 0
    truncated: bool = False


class ClaudeClient:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings
        self.client = anthropic.AsyncAnthropic(max_retries=3)

    # ---------------------------------------------------------------- helpers
    def _tools(self, agent: Agent) -> list[dict[str, Any]]:
        if agent.web_search and self.settings.web_search:
            return [{"type": "web_search_20260209", "name": "web_search", "max_uses": 5}]
        return []

    async def _run(
        self,
        *,
        system: str,
        messages: list[dict[str, Any]],
        effort: str,
        tools: list[dict[str, Any]] | None = None,
        output_format: dict[str, Any] | None = None,
        max_tokens: int | None = None,
        tool_runner: ToolRunner | None = None,
        model: str | None = None,
    ) -> Reply:
        output_config: dict[str, Any] = {"effort": effort}
        if output_format is not None:
            output_config["format"] = output_format

        messages = list(messages)
        reply = Reply(text="")
        texts: list[str] = []
        seen_urls: set[str] = set()

        pauses = tool_rounds = 0
        try:
            while True:
                kwargs: dict[str, Any] = dict(
                    model=model or self.settings.model,
                    max_tokens=max_tokens or self.settings.max_tokens,
                    system=system,
                    messages=messages,
                    thinking={"type": "adaptive"},
                    output_config=output_config,
                    cache_control={"type": "ephemeral"},
                    betas=[FALLBACK_BETA],
                    fallbacks="default",
                )
                if tools:
                    kwargs["tools"] = tools

                async with self.client.beta.messages.stream(**kwargs) as stream:
                    response = await stream.get_final_message()

                usage = response.usage
                reply.input_tokens += usage.input_tokens or 0
                reply.output_tokens += usage.output_tokens or 0
                reply.cache_read_tokens += getattr(usage, "cache_read_input_tokens", 0) or 0

                if response.stop_reason == "refusal":
                    raise LLMError(
                        "Bu so'rovga javob berib bo'lmadi (xavfsizlik filtri). "
                        "Savolni boshqacha shakllantirib ko'ring."
                    )

                for block in response.content:
                    if block.type != "text":
                        continue
                    texts.append(block.text)
                    for c in getattr(block, "citations", None) or []:
                        url = getattr(c, "url", None)
                        if url and url not in seen_urls:
                            seen_urls.add(url)
                            reply.sources.append((getattr(c, "title", None) or url, url))

                if response.stop_reason == "pause_turn" and pauses < MAX_PAUSE_CONTINUATIONS:
                    # Server tomonidagi web qidiruv uzoq davom etdi — davom ettiramiz.
                    pauses += 1
                    messages.append({"role": "assistant", "content": response.content})
                    continue
                if (
                    response.stop_reason == "tool_use"
                    and tool_runner is not None
                    and tool_rounds < MAX_TOOL_ROUNDS
                ):
                    tool_rounds += 1
                    if texts and not texts[-1].endswith("\n"):
                        texts.append("\n\n")
                    messages.append({"role": "assistant", "content": response.content})
                    messages.append(
                        {"role": "user", "content": await self._run_tools(response.content, tool_runner)}
                    )
                    continue
                if response.stop_reason == "max_tokens":
                    reply.truncated = True
                break
        except LLMError:
            raise
        except anthropic.AuthenticationError as e:
            raise LLMError("Claude API kaliti noto'g'ri. Administratorga murojaat qiling.") from e
        except anthropic.RateLimitError as e:
            raise LLMError("Hozir so'rovlar juda ko'p. 1 daqiqadan keyin qayta urinib ko'ring.") from e
        except anthropic.BadRequestError as e:
            log.exception("Claude bad request")
            raise LLMError(f"So'rovda xato: {e.message}") from e
        except anthropic.APIStatusError as e:
            log.exception("Claude API status error")
            raise LLMError(f"Claude xizmatida xato ({e.status_code}). Birozdan keyin urinib ko'ring.") from e
        except anthropic.APIConnectionError as e:
            raise LLMError("Claude bilan aloqa yo'q. Internetni tekshiring.") from e

        reply.text = "".join(texts).strip()
        if not reply.text:
            raise LLMError("Agent bo'sh javob qaytardi. Qayta urinib ko'ring.")
        return reply

    @staticmethod
    async def _run_tools(content: list[Any], runner: ToolRunner) -> list[dict[str, Any]]:
        results: list[dict[str, Any]] = []
        for block in content:
            if getattr(block, "type", None) != "tool_use":
                continue
            try:
                out = await runner(block.name, dict(block.input or {}))
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": out})
            except Exception as e:  # vosita xatosi modelga qaytariladi, suhbat to'xtamaydi
                log.info("Vosita xatosi %s: %s", block.name, e)
                results.append(
                    {"type": "tool_result", "tool_use_id": block.id, "content": f"XATO: {e}", "is_error": True}
                )
        return results

    # ---------------------------------------------------------------- public
    async def ask_agent(
        self,
        agent: Agent,
        history: list[dict[str, Any]],
        user_content: Any,
        *,
        project: Project = BOVARI,
        tools: AgentTools | None = None,
    ) -> Reply:
        """`history` — oldingi suhbat (faqat matn), `user_content` — yangi xabar."""
        messages = [*history, {"role": "user", "content": user_content}]
        tool_defs = self._tools(agent)
        extra = ""
        if tools is not None:
            tool_defs = tool_defs + tools.definitions()
            extra = tools.prompt_note()
        return await self._run(
            system=agent.system_prompt_for(project, extra),
            messages=messages,
            effort=agent.effort or self.settings.effort,
            tools=tool_defs,
            tool_runner=tools.execute if tools is not None else None,
        )

    async def chat(
        self,
        *,
        system: str,
        messages: list[dict[str, Any]],
        effort: str = "low",
        tools: list[dict[str, Any]] | None = None,
        tool_runner: ToolRunner | None = None,
        model: str | None = None,
        max_tokens: int | None = None,
    ) -> Reply:
        """Agent bo'lmagan suhbatlar uchun (masalan, mijozlar boti)."""
        return await self._run(
            system=system,
            messages=messages,
            effort=effort,
            tools=tools,
            tool_runner=tool_runner,
            model=model,
            max_tokens=max_tokens,
        )

    async def plan_team_task(self, task: str, project: Project = BOVARI) -> dict[str, Any]:
        """Koordinator: vazifani agentlar o'rtasida taqsimlaydi (JSON reja)."""
        reply = await self._run(
            system=coordinator_prompt(project),
            messages=[{"role": "user", "content": task}],
            effort="low",
            output_format={"type": "json_schema", "schema": PLAN_SCHEMA},
            max_tokens=8000,
        )
        try:
            plan = json.loads(reply.text)
        except json.JSONDecodeError as e:
            raise LLMError("Koordinator rejasini o'qib bo'lmadi. Qayta urinib ko'ring.") from e
        plan["steps"] = plan.get("steps", [])[:5]
        return plan

    async def synthesize(
        self, task: str, results: list[tuple[Agent, str]], instruction: str, project: Project = BOVARI
    ) -> Reply:
        body = "\n\n".join(f"### {a.title} natijasi\n{text}" for a, text in results)
        return await self._run(
            system=coordinator_prompt(project),
            messages=[
                {
                    "role": "user",
                    "content": f"Vazifa: {task}\n\n{body}\n\n{instruction}",
                }
            ],
            effort=self.settings.effort,
        )
