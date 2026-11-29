import asyncio
import json

import pytest

from bovari_bot.config import Settings
from bovari_bot.social import (
    SocialTools,
    ToolInputError,
    normalize_channel,
    normalize_ig_username,
    parse_telegram_page,
)

PAGE = """
<div class="tgme_channel_info_header_title"><span dir="auto">Bovari &amp; Co</span></div>
<div class="tgme_channel_info_description">Marketing<br/>agentligi</div>
<div class="tgme_channel_info_counter"><span class="counter_value">12.3K</span> <span class="counter_type">subscribers</span></div>
<div class="tgme_widget_message_wrap js-widget_message_wrap"><div class="tgme_widget_message" data-post="bovari/1">
<a class="tgme_widget_message_photo_wrap"></a>
<div class="tgme_widget_message_text js-message_text" dir="auto">Birinchi <b>post</b><br/>2-qator</div>
<span class="tgme_widget_message_views">1.2K</span><time datetime="2026-11-01T10:00:00+00:00"></time></div></div>
<div class="tgme_widget_message_wrap js-widget_message_wrap"><div class="tgme_widget_message" data-post="bovari/2">
<div class="tgme_widget_message_text js-message_text" dir="auto">Ikkinchi</div>
<span class="tgme_widget_message_views">900</span><time datetime="2026-11-02T10:00:00+00:00"></time></div></div>
"""


def test_parse_telegram_page():
    data = parse_telegram_page(PAGE, "bovari", 10)
    assert data["nomi"] == "Bovari & Co"
    assert data["tavsif"] == "Marketing\nagentligi"
    assert data["hisoblagichlar"] == {"subscribers": "12.3K"}
    first, second = data["postlar"]
    assert first["havola"] == "https://t.me/bovari/2"  # eng yangisi birinchi
    assert second["matn"] == "Birinchi post\n2-qator"
    assert second["korishlar"] == "1.2K"
    assert second["media"] == ["rasm"]
    assert len(parse_telegram_page(PAGE, "bovari", 1)["postlar"]) == 1


def test_parse_missing_channel():
    with pytest.raises(ToolInputError):
        parse_telegram_page("<html></html>", "yoq_kanal", 10)


def test_normalizers():
    assert normalize_channel("https://t.me/s/bovari_agency") == "bovari_agency"
    assert normalize_channel("@bovari") == "bovari"
    assert normalize_ig_username("https://www.instagram.com/bovari.agency/") == "bovari.agency"
    for bad in ["../etc", "a", "bovari agency"]:
        with pytest.raises(ToolInputError):
            normalize_channel(bad)
    with pytest.raises(ToolInputError):
        normalize_ig_username("yomon ism!")


def test_tool_set_and_bad_input():
    tools = SocialTools(Settings(telegram_token="x"))
    assert tools.names() == {"telegram_kanal"}
    text, err = asyncio.run(tools.run("instagram_profil", {"username": "x"}))
    assert err
    text, err = asyncio.run(tools.run("telegram_kanal", {"kanal": "@bovari", "limit": "ko'p"}))
    assert err and "limit" in text
    text, err = asyncio.run(tools.run("telegram_kanal", "buzilgan"))
    assert err and "INVALID_JSON" in json.loads(text)

    ig = SocialTools(Settings(telegram_token="x", meta_access_token="t", instagram_business_id="1"))
    assert ig.names() == {"telegram_kanal", "instagram_profil", "instagram_statistika"}
