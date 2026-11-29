"""Agentlar uchun ijtimoiy tarmoq asboblari (client-side tools).

Hozircha faqat O'QISH vakolati bor: agentlar hech narsani nashr qilmaydi,
o'chirmaydi va hech kimga xabar yubormaydi.

- telegram_kanal: ochiq Telegram kanalning oxirgi postlari (t.me/s/<kanal> sahifasidan).
- instagram_profil: istalgan Business/Creator Instagram akkaunt ma'lumoti va oxirgi
  postlari (Instagram Graph API — Business Discovery).
- instagram_statistika: o'zimizning Instagram akkauntimiz postlari va insights
  (qamrov, saqlashlar, ulashishlar, ko'rishlar).

Instagram asboblari META_ACCESS_TOKEN va INSTAGRAM_BUSINESS_ID sozlanganda yoqiladi.
"""

from __future__ import annotations

import html
import json
import logging
import re
from typing import Any

import httpx

from .config import Settings

log = logging.getLogger(__name__)

HTTP_TIMEOUT = 20.0
USER_AGENT = "Mozilla/5.0 (compatible; BovariAgencyBot/1.0)"
_CHANNEL_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]{3,31}$")
_IG_USERNAME_RE = re.compile(r"^[A-Za-z0-9._]{1,30}$")


class ToolInputError(ValueError):
    """Model asbobga noto'g'ri parametr yubordi."""


# ---------------------------------------------------------------- definitions
TELEGRAM_TOOL = {
    "name": "telegram_kanal",
    "description": (
        "Ochiq (public) Telegram kanalning nomi, obunachilar soni va oxirgi postlarini "
        "(matn, ko'rishlar soni, sana, havola) qaytaradi. Raqobatchi yoki mijoz kanalini "
        "tahlil qilish, kontent g'oyalari va ko'rishlar dinamikasini ko'rish uchun ishlat. "
        "Yopiq kanal va guruhlarni o'qib bo'lmaydi."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "kanal": {
                "type": "string",
                "description": "Kanal username'i: '@bovari', 'bovari' yoki 'https://t.me/bovari'",
            },
            "limit": {
                "type": "integer",
                "description": "Nechta oxirgi post kerak (1–20, standart 10)",
            },
        },
        "required": ["kanal"],
        "additionalProperties": False,
    },
    "eager_input_streaming": True,
}

INSTAGRAM_PROFILE_TOOL = {
    "name": "instagram_profil",
    "description": (
        "Instagram Business yoki Creator akkauntning bio, obunachilar soni, postlar soni, "
        "sayti va oxirgi postlarini (caption, layklar, kommentlar, sana, format, havola) "
        "qaytaradi. Raqobatchi, mijoz yoki potensial mijoz profilini tahlil qilish uchun. "
        "Shaxsiy (personal) va yopiq akkauntlar ma'lumotini Instagram bermaydi."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "username": {
                "type": "string",
                "description": "Instagram username: '@bovari.agency' yoki 'bovari.agency'",
            },
            "limit": {
                "type": "integer",
                "description": "Nechta oxirgi post kerak (1–25, standart 12)",
            },
        },
        "required": ["username"],
        "additionalProperties": False,
    },
    "eager_input_streaming": True,
}

INSTAGRAM_STATS_TOOL = {
    "name": "instagram_statistika",
    "description": (
        "Bovari Agency'ning O'Z Instagram akkaunti statistikasi: obunachilar soni va oxirgi "
        "postlar bo'yicha layk, komment, qamrov (reach), saqlash (saved), ulashish (shares), "
        "ko'rishlar (views). Kontent samaradorligini tahlil qilish uchun ishlat."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "limit": {
                "type": "integer",
                "description": "Nechta oxirgi post tahlil qilinsin (1–25, standart 10)",
            },
        },
        "additionalProperties": False,
    },
    "eager_input_streaming": True,
}


def _limit(raw: Any, default: int, maximum: int) -> int:
    if raw is None:
        return default
    if not isinstance(raw, int) or isinstance(raw, bool):
        raise ToolInputError("limit butun son bo'lishi kerak")
    return max(1, min(raw, maximum))


def _text(raw: Any, field: str) -> str:
    if not isinstance(raw, str) or not raw.strip():
        raise ToolInputError(f"{field} matn bo'lishi kerak")
    return raw.strip()


def normalize_channel(raw: str) -> str:
    name = raw.strip()
    name = re.sub(r"^(https?://)?(www\.)?(t|telegram)\.me/(s/)?", "", name)
    name = name.lstrip("@").split("/")[0].split("?")[0]
    if not _CHANNEL_RE.match(name):
        raise ToolInputError(f"'{raw}' — Telegram kanal username'i noto'g'ri")
    return name


def normalize_ig_username(raw: str) -> str:
    name = raw.strip()
    name = re.sub(r"^(https?://)?(www\.)?instagram\.com/", "", name)
    name = name.lstrip("@").split("/")[0].split("?")[0]
    if not _IG_USERNAME_RE.match(name):
        raise ToolInputError(f"'{raw}' — Instagram username noto'g'ri")
    return name


# ---------------------------------------------------------------- telegram parsing
def _strip_tags(fragment: str) -> str:
    fragment = re.sub(r"<br\s*/?>", "\n", fragment)
    fragment = re.sub(r"<[^>]+>", "", fragment)
    return html.unescape(fragment).strip()


def _first(pattern: str, text: str) -> str | None:
    m = re.search(pattern, text, re.S)
    return m.group(1) if m else None


def parse_telegram_page(page: str, channel: str, limit: int) -> dict[str, Any]:
    title = _first(r'class="tgme_channel_info_header_title"[^>]*>\s*<span[^>]*>(.*?)</span>', page)
    description = _first(r'class="tgme_channel_info_description"[^>]*>(.*?)</div>', page)
    counters = {
        _strip_tags(kind): _strip_tags(value)
        for value, kind in re.findall(
            r'class="counter_value">(.*?)</span>\s*<span class="counter_type">(.*?)</span>', page
        )
    }

    posts = []
    for chunk in page.split('class="tgme_widget_message_wrap')[1:]:
        post_id = _first(r'data-post="([^"]+)"', chunk)
        if not post_id:
            continue
        body = _first(r'class="tgme_widget_message_text[^"]*"[^>]*>(.*?)</div>', chunk)
        media = []
        if "tgme_widget_message_photo" in chunk:
            media.append("rasm")
        if "tgme_widget_message_video" in chunk or "tgme_widget_message_roundvideo" in chunk:
            media.append("video")
        if "tgme_widget_message_document" in chunk:
            media.append("fayl")
        posts.append(
            {
                "havola": f"https://t.me/{post_id}",
                "sana": _first(r'<time[^>]*datetime="([^"]+)"', chunk),
                "korishlar": _first(r'class="tgme_widget_message_views">(.*?)</span>', chunk),
                "media": media,
                "matn": _strip_tags(body)[:1500] if body else "",
            }
        )

    if not title and not posts:
        raise ToolInputError(
            f"@{channel} topilmadi yoki u ochiq kanal emas (yopiq kanal/guruh o'qilmaydi)"
        )
    return {
        "kanal": f"@{channel}",
        "nomi": _strip_tags(title) if title else None,
        "tavsif": _strip_tags(description) if description else None,
        "hisoblagichlar": counters,  # masalan {"subscribers": "12.3K", "photos": "540"}
        "postlar": posts[-limit:][::-1],  # eng yangisi birinchi
    }


# ---------------------------------------------------------------- executor
class SocialTools:
    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @property
    def instagram_enabled(self) -> bool:
        return bool(self.settings.meta_access_token and self.settings.instagram_business_id)

    def definitions(self) -> list[dict[str, Any]]:
        tools = [TELEGRAM_TOOL]
        if self.instagram_enabled:
            tools += [INSTAGRAM_PROFILE_TOOL, INSTAGRAM_STATS_TOOL]
        return tools

    def names(self) -> set[str]:
        return {t["name"] for t in self.definitions()}

    async def run(self, name: str, tool_input: Any) -> tuple[str, bool]:
        """Asbobni bajaradi. Qaytaradi: (natija matni, xato_mi)."""
        if not isinstance(tool_input, dict):
            return json.dumps({"INVALID_JSON": str(tool_input)}, ensure_ascii=False), True
        try:
            if name == "telegram_kanal":
                result = await self.telegram_channel(
                    _text(tool_input.get("kanal"), "kanal"), _limit(tool_input.get("limit"), 10, 20)
                )
            elif name == "instagram_profil" and self.instagram_enabled:
                result = await self.instagram_profile(
                    _text(tool_input.get("username"), "username"),
                    _limit(tool_input.get("limit"), 12, 25),
                )
            elif name == "instagram_statistika" and self.instagram_enabled:
                result = await self.instagram_stats(_limit(tool_input.get("limit"), 10, 25))
            else:
                return f"'{name}' asbobi mavjud emas yoki sozlanmagan.", True
        except ToolInputError as e:
            return str(e), True
        except httpx.HTTPError as e:
            log.warning("tool %s http error: %s", name, e)
            return f"Tarmoq xatosi: {e.__class__.__name__}. Keyinroq urinib ko'ring.", True
        return json.dumps(result, ensure_ascii=False), False

    # -------------------------------------------------------------- telegram
    async def telegram_channel(self, raw_channel: str, limit: int) -> dict[str, Any]:
        channel = normalize_channel(raw_channel)
        async with httpx.AsyncClient(
            timeout=HTTP_TIMEOUT, headers={"User-Agent": USER_AGENT}, follow_redirects=True
        ) as client:
            resp = await client.get(f"https://t.me/s/{channel}")
        if resp.status_code != 200:
            raise ToolInputError(f"@{channel} sahifasi ochilmadi (HTTP {resp.status_code})")
        return parse_telegram_page(resp.text, channel, limit)

    # -------------------------------------------------------------- instagram
    async def _graph(self, path: str, params: dict[str, Any]) -> dict[str, Any]:
        url = f"https://graph.facebook.com/{self.settings.graph_api_version}/{path}"
        params = {**params, "access_token": self.settings.meta_access_token}
        async with httpx.AsyncClient(timeout=HTTP_TIMEOUT) as client:
            resp = await client.get(url, params=params)
        data = resp.json()
        if "error" in data:
            msg = data["error"].get("message", "noma'lum xato")
            raise ToolInputError(f"Instagram API xatosi: {msg}")
        return data

    async def instagram_profile(self, raw_username: str, limit: int) -> dict[str, Any]:
        username = normalize_ig_username(raw_username)
        fields = (
            f"business_discovery.username({username})"
            "{username,name,biography,website,followers_count,follows_count,media_count,"
            f"media.limit({limit})"
            "{caption,media_type,media_product_type,like_count,comments_count,timestamp,permalink}}"
        )
        try:
            data = await self._graph(self.settings.instagram_business_id, {"fields": fields})
        except ToolInputError as e:
            raise ToolInputError(
                f"{e}. Eslatma: faqat Business/Creator akkauntlar ma'lumoti olinadi."
            ) from e
        profile = data.get("business_discovery", {})
        media = profile.pop("media", {}).get("data", [])
        for m in media:
            if m.get("caption"):
                m["caption"] = m["caption"][:800]
        profile["postlar"] = media
        return profile

    async def instagram_stats(self, limit: int) -> dict[str, Any]:
        ig_id = self.settings.instagram_business_id
        account = await self._graph(
            ig_id, {"fields": "username,followers_count,follows_count,media_count"}
        )
        media = await self._graph(
            f"{ig_id}/media",
            {
                "fields": "caption,media_type,media_product_type,like_count,comments_count,"
                "timestamp,permalink",
                "limit": limit,
            },
        )
        posts = media.get("data", [])
        for post in posts:
            if post.get("caption"):
                post["caption"] = post["caption"][:500]
            try:
                insights = await self._graph(
                    f"{post['id']}/insights", {"metric": "reach,saved,shares,views"}
                )
                post["insights"] = {
                    i["name"]: (i.get("values") or [{}])[0].get("value")
                    for i in insights.get("data", [])
                }
            except ToolInputError as e:
                post["insights"] = f"olinmadi: {e}"
        account["postlar"] = posts
        return account
