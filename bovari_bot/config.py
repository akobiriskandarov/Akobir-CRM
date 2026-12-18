"""Sozlamalar: barcha qiymatlar .env faylidan yoki muhit o'zgaruvchilaridan olinadi."""

from __future__ import annotations

import os
from dataclasses import dataclass, field

from dotenv import load_dotenv

from .projects import DEFAULT_PROJECT_KEY, PROJECTS

load_dotenv()


def _int_set(raw: str) -> frozenset[int]:
    out: set[int] = set()
    for part in raw.replace(";", ",").split(","):
        part = part.strip()
        if part:
            out.add(int(part))
    return frozenset(out)


def _bool(raw: str | None, default: bool) -> bool:
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "ha", "on"}


@dataclass(frozen=True)
class ProjectIntegrations:
    """Loyihaning tashqi kanallari. Bo'sh qiymat — kanal ulanmagan."""

    tg_channel: str = ""  # @kanal_username yoki -100... (bot kanalda admin bo'lishi kerak)
    ig_user_id: str = "me"
    ig_access_token: str = ""
    client_bot_token: str = ""  # mijozlar uchun alohida Telegram bot

    @property
    def instagram(self) -> bool:
        return bool(self.ig_access_token)


@dataclass(frozen=True)
class Settings:
    telegram_token: str
    # Bo'sh bo'lsa — botdan hamma foydalana oladi (tavsiya etilmaydi: API xarajati).
    allowed_user_ids: frozenset[int] = field(default_factory=frozenset)
    admin_user_ids: frozenset[int] = field(default_factory=frozenset)
    model: str = "claude-opus-5-5"
    effort: str = "medium"
    max_tokens: int = 16000
    history_turns: int = 12
    web_search: bool = True
    db_path: str = "data/bovari.db"
    bot_name: str = "Bovari Agency"
    default_project: str = "bovari"
    integrations: dict[str, ProjectIntegrations] = field(default_factory=dict, hash=False, compare=False)
    ig_graph_url: str = "https://graph.instagram.com"
    # Yangi lid haqida xabar boradigan chat (guruh ID). Bo'sh bo'lsa — adminlarga shaxsan.
    leads_chat_id: int | None = None
    client_model: str = "claude-sonnet-5-5"
    client_daily_limit: int = 40

    def integrations_for(self, project_key: str) -> ProjectIntegrations:
        return self.integrations.get(project_key) or ProjectIntegrations()


def load_settings() -> Settings:
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        raise RuntimeError(
            "TELEGRAM_BOT_TOKEN topilmadi. .env.example faylidan nusxa olib, .env yarating."
        )
    if not (os.getenv("ANTHROPIC_API_KEY") or os.getenv("ANTHROPIC_AUTH_TOKEN")):
        raise RuntimeError("ANTHROPIC_API_KEY topilmadi. .env faylga qo'shing.")

    integrations: dict[str, ProjectIntegrations] = {}
    for key, project in PROJECTS.items():
        pre = project.env_prefix
        integrations[key] = ProjectIntegrations(
            tg_channel=os.getenv(f"{pre}_TG_CHANNEL", "").strip(),
            ig_user_id=os.getenv(f"{pre}_IG_USER_ID", "").strip() or "me",
            ig_access_token=os.getenv(f"{pre}_IG_ACCESS_TOKEN", "").strip(),
            client_bot_token=os.getenv(f"{pre}_CLIENT_BOT_TOKEN", "").strip(),
        )
    default_project = os.getenv("DEFAULT_PROJECT", DEFAULT_PROJECT_KEY).strip().lower()
    if default_project not in PROJECTS:
        default_project = DEFAULT_PROJECT_KEY
    leads_raw = os.getenv("LEADS_CHAT_ID", "").strip()

    admins = _int_set(os.getenv("ADMIN_USER_IDS", ""))
    allowed = _int_set(os.getenv("ALLOWED_USER_IDS", "")) | admins

    return Settings(
        telegram_token=token,
        allowed_user_ids=allowed,
        admin_user_ids=admins,
        model=os.getenv("CLAUDE_MODEL", "claude-opus-5-5").strip(),
        effort=os.getenv("CLAUDE_EFFORT", "medium").strip(),
        max_tokens=int(os.getenv("CLAUDE_MAX_TOKENS", "16000")),
        history_turns=int(os.getenv("HISTORY_TURNS", "12")),
        web_search=_bool(os.getenv("WEB_SEARCH"), True),
        db_path=os.getenv("DB_PATH", "data/bovari.db").strip(),
        bot_name=os.getenv("BOT_NAME", "Bovari Agency").strip(),
        default_project=default_project,
        integrations=integrations,
        ig_graph_url=os.getenv("IG_GRAPH_URL", "https://graph.instagram.com").strip().rstrip("/"),
        leads_chat_id=int(leads_raw) if leads_raw else None,
        client_model=os.getenv("CLIENT_MODEL", "claude-sonnet-5-5").strip(),
        client_daily_limit=int(os.getenv("CLIENT_DAILY_LIMIT", "40")),
    )
