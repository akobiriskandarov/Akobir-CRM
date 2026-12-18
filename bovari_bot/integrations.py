"""Tashqi kanallar: Instagram (Graph API), Telegram kanal va CRM (lidlar).

Agentlar bu kanallarga Claude "tool use" orqali ulanadi:
- statistika va lidlarni o'qiydi;
- post qoralamasini tayyorlaydi. Qoralama o'zi chop etilmaydi: bot uni tasdiqlash
  tugmalari bilan ko'rsatadi va faqat admin «Chop etish»ni bosgandan keyin chiqadi.
"""

from __future__ import annotations

import asyncio
import json
import logging
from typing import Any

import httpx

from .config import ProjectIntegrations
from .formatting import md_to_tg_html
from .projects import Project
from .storage import LEAD_STATUSES, Storage

log = logging.getLogger(__name__)

TG_TEXT_LIMIT = 4096
TG_CAPTION_LIMIT = 1024
IG_CAPTION_LIMIT = 2200


class IntegrationError(Exception):
    """Foydalanuvchiga ko'rsatiladigan xato (o'zbek tilida)."""


# ====================================================================== Instagram
class InstagramClient:
    """Instagram Graph API (Instagram Login yoki Facebook Login tokeni bilan)."""

    def __init__(
        self,
        base_url: str,
        user_id: str,
        token: str,
        transport: httpx.AsyncBaseTransport | None = None,
        poll_delay: float = 2.0,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self.user_id = user_id or "me"
        self.token = token
        self.transport = transport
        self.poll_delay = poll_delay

    async def _request(self, method: str, path: str, params: dict[str, Any]) -> dict[str, Any]:
        params = {**params, "access_token": self.token}
        try:
            async with httpx.AsyncClient(timeout=30, transport=self.transport) as client:
                resp = await client.request(method, f"{self.base_url}/{path.lstrip('/')}", params=params)
        except httpx.HTTPError as e:
            raise IntegrationError(f"Instagram bilan aloqa yo'q: {e}") from e
        try:
            data = resp.json()
        except ValueError:
            data = {}
        if resp.status_code >= 400 or "error" in data:
            msg = (data.get("error") or {}).get("message") or f"HTTP {resp.status_code}"
            raise IntegrationError(f"Instagram xatosi: {msg}")
        return data

    async def profile(self) -> dict[str, Any]:
        return await self._request(
            "GET", self.user_id,
            {"fields": "username,name,followers_count,follows_count,media_count"},
        )

    async def recent_media(self, limit: int = 10) -> list[dict[str, Any]]:
        data = await self._request(
            "GET", f"{self.user_id}/media",
            {
                "fields": "id,caption,media_type,timestamp,like_count,comments_count,permalink",
                "limit": max(1, min(limit, 25)),
            },
        )
        return data.get("data", [])

    async def media_insights(self, media_id: str) -> dict[str, Any]:
        """Qamrov, saqlashlar, ulashishlar. Metrika qo'llanmasa — bo'sh lug'at."""
        try:
            data = await self._request(
                "GET", f"{media_id}/insights", {"metric": "reach,saved,shares"}
            )
        except IntegrationError as e:
            log.info("Instagram insights olinmadi (%s): %s", media_id, e)
            return {}
        out: dict[str, Any] = {}
        for item in data.get("data", []):
            values = item.get("values") or [{}]
            out[item.get("name", "?")] = values[0].get("value")
        return out

    async def publish_image(self, image_url: str, caption: str) -> dict[str, Any]:
        container = await self._request(
            "POST", f"{self.user_id}/media", {"image_url": image_url, "caption": caption}
        )
        creation_id = container.get("id")
        if not creation_id:
            raise IntegrationError("Instagram konteyner yaratmadi.")
        for _ in range(10):
            status = await self._request("GET", str(creation_id), {"fields": "status_code"})
            code = status.get("status_code")
            if code in (None, "FINISHED"):
                break
            if code in ("ERROR", "EXPIRED"):
                raise IntegrationError(f"Instagram rasmni qabul qilmadi ({code}). Rasm JPEG va ochiq havola bo'lsin.")
            await asyncio.sleep(self.poll_delay)
        published = await self._request(
            "POST", f"{self.user_id}/media_publish", {"creation_id": creation_id}
        )
        media_id = published.get("id")
        permalink = ""
        if media_id:
            try:
                permalink = (await self._request("GET", str(media_id), {"fields": "permalink"})).get("permalink", "")
            except IntegrationError:
                pass
        return {"id": media_id, "permalink": permalink}


# ================================================================ Telegram kanal
def channel_link(channel: str, message_id: int) -> str:
    if channel.startswith("@"):
        return f"https://t.me/{channel[1:]}/{message_id}"
    return f"{channel} · xabar #{message_id}"


async def publish_to_channel(bot: Any, channel: str, text: str, image_url: str = "") -> str:
    """Kanalga post yuboradi, havolani qaytaradi. `bot` — telegram.Bot."""
    html = md_to_tg_html(text)
    if image_url:
        msg = await bot.send_photo(chat_id=channel, photo=image_url, caption=html, parse_mode="HTML")
    else:
        msg = await bot.send_message(
            chat_id=channel, text=html, parse_mode="HTML", disable_web_page_preview=False
        )
    return channel_link(channel, msg.message_id)


async def publish_draft(
    draft: dict[str, Any], *, bot: Any, integrations: ProjectIntegrations, ig: InstagramClient | None
) -> str:
    """Tasdiqlangan qoralamani chop etadi, natija havolasini qaytaradi."""
    if draft["platform"] == "telegram":
        if not integrations.tg_channel:
            raise IntegrationError("Telegram kanal ulanmagan.")
        return await publish_to_channel(bot, integrations.tg_channel, draft["text"], draft["image_url"])
    if draft["platform"] == "instagram":
        if ig is None:
            raise IntegrationError("Instagram ulanmagan.")
        result = await ig.publish_image(draft["image_url"], draft["text"])
        return result.get("permalink") or f"Instagram post #{result.get('id')}"
    raise IntegrationError(f"Noma'lum platforma: {draft['platform']}")


# ===================================================================== Agent tools
def _dump(obj: Any) -> str:
    return json.dumps(obj, ensure_ascii=False, default=str)


class AgentTools:
    """Bitta so'rov davomida agentga beriladigan vositalar (loyiha va foydalanuvchiga bog'langan)."""

    def __init__(
        self,
        *,
        project: Project,
        integrations: ProjectIntegrations,
        storage: Storage,
        bot: Any,
        user_id: int,
        instagram: InstagramClient | None = None,
    ) -> None:
        self.project = project
        self.integ = integrations
        self.storage = storage
        self.bot = bot
        self.user_id = user_id
        self.instagram = instagram
        self.created_drafts: list[int] = []

    # ------------------------------------------------------------ what is on
    @property
    def has_channel(self) -> bool:
        return bool(self.integ.tg_channel)

    @property
    def has_instagram(self) -> bool:
        return self.instagram is not None

    @property
    def has_crm(self) -> bool:
        return bool(self.project.public_info)

    def definitions(self) -> list[dict[str, Any]]:
        tools: list[dict[str, Any]] = []
        if self.has_channel:
            tools += [
                {
                    "name": "telegram_kanal_statistika",
                    "description": (
                        "Loyihaning Telegram kanali: nomi, obunachilar soni va bot orqali chop "
                        "etilgan oxirgi postlar. Kontent-reja yoki tahlildan oldin chaqir."
                    ),
                    "input_schema": {"type": "object", "properties": {}, "additionalProperties": False},
                },
                {
                    "name": "telegram_post_taklif",
                    "description": (
                        "Telegram kanal uchun tayyor post qoralamasini yaratadi. Post DARHOL "
                        "CHIQMAYDI: Akobir tasdiqlash tugmasini bosgandan keyin chiqadi. Matn "
                        "to'liq, chop etishga tayyor bo'lsin (Markdown: **qalin**, *kursiv*). "
                        "Rasm bo'lsa — ochiq https havola, matn 1024 belgidan oshmasin."
                    ),
                    "input_schema": {
                        "type": "object",
                        "properties": {
                            "text": {"type": "string", "description": "Post matni"},
                            "image_url": {"type": "string", "description": "Ixtiyoriy: rasm havolasi (https)"},
                        },
                        "required": ["text"],
                        "additionalProperties": False,
                    },
                },
            ]
        if self.has_instagram:
            tools += [
                {
                    "name": "instagram_statistika",
                    "description": (
                        "Loyihaning Instagram akkaunti: obunachilar, postlar soni va oxirgi "
                        "postlar (layk, izoh, qamrov, saqlash, ulashish). Tahlil va kontent-rejadan "
                        "oldin chaqir."
                    ),
                    "input_schema": {
                        "type": "object",
                        "properties": {
                            "limit": {"type": "integer", "description": "Nechta oxirgi post (1–25), standart 10"},
                        },
                        "additionalProperties": False,
                    },
                },
                {
                    "name": "instagram_post_taklif",
                    "description": (
                        "Instagram uchun rasmli post qoralamasini yaratadi. Post DARHOL CHIQMAYDI: "
                        "Akobir tasdiqlagandan keyin chiqadi. Instagram faqat ochiq havoladagi "
                        "JPEG rasmni qabul qiladi; havola bo'lmasa, avval foydalanuvchidan so'ra. "
                        "Caption 2200 belgigacha, xeshteglar oxirida."
                    ),
                    "input_schema": {
                        "type": "object",
                        "properties": {
                            "caption": {"type": "string"},
                            "image_url": {"type": "string", "description": "Rasm havolasi (https, JPEG)"},
                        },
                        "required": ["caption", "image_url"],
                        "additionalProperties": False,
                    },
                },
            ]
        if self.has_crm:
            tools += [
                {
                    "name": "lidlar_royxati",
                    "description": (
                        "Mijozlar botidan tushgan bron arizalari (CRM). Holatlar: "
                        + ", ".join(LEAD_STATUSES) + "."
                    ),
                    "input_schema": {
                        "type": "object",
                        "properties": {
                            "status": {"type": "string", "enum": list(LEAD_STATUSES)},
                            "limit": {"type": "integer", "description": "1–50, standart 20"},
                        },
                        "additionalProperties": False,
                    },
                },
                {
                    "name": "lid_holatini_yangilash",
                    "description": (
                        "Lid holatini o'zgartiradi va izoh qo'shadi. Faqat foydalanuvchi aniq "
                        "so'raganda chaqir."
                    ),
                    "input_schema": {
                        "type": "object",
                        "properties": {
                            "lead_id": {"type": "integer"},
                            "status": {"type": "string", "enum": list(LEAD_STATUSES)},
                            "note": {"type": "string"},
                        },
                        "required": ["lead_id", "status"],
                        "additionalProperties": False,
                    },
                },
            ]
        return tools

    def prompt_note(self) -> str:
        """Agent tizim promptiga qo'shiladigan izoh: qaysi kanallar ulangan."""
        if not (self.has_channel or self.has_instagram or self.has_crm):
            return ""
        lines = ["## Ulangan kanallar (vositalar orqali)"]
        if self.has_channel:
            lines.append(f"- Telegram kanal: {self.integ.tg_channel}")
        if self.has_instagram:
            lines.append("- Instagram akkaunt")
        if self.has_crm:
            lines.append("- CRM: mijozlar botidan tushgan bron arizalari")
        lines.append(
            "Qoidalar: statistika va lidlar haqidagi raqamlarni faqat vositadan olib ayt. Post "
            "tayyorlash so'ralsa, matnni yozib, *_post_taklif vositasi bilan qoralama yarat. "
            "Hech qachon \"chop etdim\" dema: qoralama Akobir tasdig'ini kutadi. Bitta so'rovda "
            "ko'pi bilan 3 ta qoralama."
        )
        return "\n".join(lines)

    # --------------------------------------------------------------- execute
    async def execute(self, name: str, args: dict[str, Any]) -> str:
        handler = getattr(self, f"_t_{name}", None)
        if handler is None or name not in {t["name"] for t in self.definitions()}:
            raise IntegrationError(f"Bunday vosita yo'q yoki ulanmagan: {name}")
        return await handler(**args)

    async def _t_telegram_kanal_statistika(self) -> str:
        channel = self.integ.tg_channel
        try:
            chat = await self.bot.get_chat(channel)
            members = await self.bot.get_chat_member_count(channel)
        except Exception as e:  # telegram.error.TelegramError va boshqalar
            raise IntegrationError(
                f"Kanal ma'lumotini olib bo'lmadi ({e}). Bot kanalga admin qilib qo'shilganini tekshiring."
            ) from e
        posts = self.storage.drafts(self.project.key, platform="telegram", status="chop etildi", limit=10)
        return _dump({
            "kanal": channel,
            "nomi": getattr(chat, "title", ""),
            "obunachilar": members,
            "bot_chop_etgan_oxirgi_postlar": [
                {"sana": p["updated_at"], "matn": p["text"][:300], "havola": p["result"]} for p in posts
            ],
            "izoh": "Telegram Bot API kanalning ko'rishlar statistikasini bermaydi.",
        })

    async def _t_telegram_post_taklif(self, text: str, image_url: str = "") -> str:
        text = text.strip()
        image_url = image_url.strip()
        if not text:
            raise IntegrationError("Post matni bo'sh.")
        if image_url and not image_url.startswith("https://"):
            raise IntegrationError("Rasm havolasi https:// bilan boshlanishi kerak.")
        limit = TG_CAPTION_LIMIT if image_url else TG_TEXT_LIMIT
        if len(text) > limit:
            raise IntegrationError(f"Matn {len(text)} belgi, chegara {limit}. Qisqartir.")
        return self._new_draft("telegram", text, image_url)

    async def _t_instagram_statistika(self, limit: int = 10) -> str:
        assert self.instagram is not None
        profile = await self.instagram.profile()
        media = await self.instagram.recent_media(limit)
        for item in media[:10]:
            item["insights"] = await self.instagram.media_insights(item["id"])
            if item.get("caption"):
                item["caption"] = item["caption"][:300]
        return _dump({"profil": profile, "oxirgi_postlar": media})

    async def _t_instagram_post_taklif(self, caption: str, image_url: str) -> str:
        caption = caption.strip()
        image_url = image_url.strip()
        if not image_url.startswith("https://"):
            raise IntegrationError("Instagram uchun ochiq https rasm havolasi kerak.")
        if len(caption) > IG_CAPTION_LIMIT:
            raise IntegrationError(f"Caption {len(caption)} belgi, chegara {IG_CAPTION_LIMIT}.")
        return self._new_draft("instagram", caption, image_url)

    async def _t_lidlar_royxati(self, status: str | None = None, limit: int = 20) -> str:
        rows = self.storage.leads(self.project.key, status=status, limit=max(1, min(limit, 50)))
        return _dump({"lidlar": rows, "soni": len(rows)})

    async def _t_lid_holatini_yangilash(self, lead_id: int, status: str, note: str = "") -> str:
        ok = self.storage.update_lead(self.project.key, lead_id, status, note)
        if not ok:
            raise IntegrationError(f"#{lead_id} lid topilmadi.")
        return _dump({"natija": f"#{lead_id} lid holati: {status}"})

    def _new_draft(self, platform: str, text: str, image_url: str) -> str:
        if len(self.created_drafts) >= 3:
            raise IntegrationError("Bitta so'rovda 3 tadan ortiq qoralama yaratib bo'lmaydi.")
        draft_id = self.storage.add_draft(self.project.key, platform, text, image_url, self.user_id)
        self.created_drafts.append(draft_id)
        return _dump({
            "natija": f"Qoralama #{draft_id} yaratildi va Akobirga tasdiqlash uchun ko'rsatiladi.",
            "eslatma": "Post hali chop etilmagan.",
        })
