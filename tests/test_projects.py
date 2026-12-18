"""Loyihalar, CRM/qoralama bazasi, agent vositalari va Instagram mijozi (tarmoqsiz)."""

import asyncio
import json
import os
from types import SimpleNamespace

import httpx
import pytest

os.environ.setdefault("ANTHROPIC_API_KEY", "test")

from bovari_bot.agents import AGENTS, coordinator_prompt
from bovari_bot.client_bot import client_system_prompt
from bovari_bot.config import ProjectIntegrations, Settings
from bovari_bot.integrations import AgentTools, InstagramClient, IntegrationError, publish_draft
from bovari_bot.llm import ClaudeClient
from bovari_bot.projects import BOVARI, PROJECTS, SARHAD, conversation_key
from bovari_bot.storage import Storage


# ------------------------------------------------------------------ projects
def test_projects_and_keys():
    assert set(PROJECTS) >= {"bovari", "sarhad"}
    assert conversation_key("bovari", "smm") == "smm"  # eski tarix saqlanadi
    assert conversation_key("sarhad", "smm") == "sarhad:smm"


def test_sarhad_prompt_has_context_and_addendum():
    smm = AGENTS["smm"].system_prompt_for(SARHAD, "QO'SHIMCHA")
    assert "Sarhad" in smm and smm.endswith("QO'SHIMCHA")
    assert "Bovari Agency" in smm  # agentlik konteksti saqlanadi
    assert "Sarhad" in coordinator_prompt(SARHAD)
    assert "Sarhad" not in AGENTS["smm"].system_prompt  # standart — Bovari


def test_client_prompt_hides_internal_numbers():
    p = client_system_prompt(SARHAD)
    assert SARHAD.contact in p
    assert "13,8" not in p and "4,2" not in p  # tannarx va foyda mijozga ko'rinmaydi
    assert "13,8" in SARHAD.context  # lekin jamoa agentlari biladi


# ------------------------------------------------------------------- storage
@pytest.fixture
def storage(tmp_path):
    s = Storage(str(tmp_path / "t.db"))
    yield s
    s.close()


def test_project_choice(storage):
    assert storage.get_project(1) is None
    storage.set_project(1, "sarhad")
    assert storage.get_project(1) == "sarhad"


def test_leads(storage):
    lid = storage.add_lead("sarhad", name="Ali", phone="+998901112233", people=8, tg_user_id=5)
    storage.add_lead("bovari", name="Vali", phone="+998900000000")
    rows = storage.leads("sarhad")
    assert [r["id"] for r in rows] == [lid] and rows[0]["status"] == "yangi"
    assert storage.count_leads_since(5, 0) == 1
    assert storage.update_lead("sarhad", lid, "aloqada", "qo'ng'iroq qilindi")
    assert not storage.update_lead("bovari", lid, "aloqada")  # boshqa loyiha lidi
    with pytest.raises(ValueError):
        storage.update_lead("sarhad", lid, "nomalum")
    assert storage.leads("sarhad", status="aloqada")[0]["note"] == "qo'ng'iroq qilindi"


def test_draft_claim_once(storage):
    d = storage.add_draft("sarhad", "telegram", "Salom", "", 7)
    assert storage.get_draft(d)["status"] == "kutilmoqda"
    assert storage.claim_draft(d) is True
    assert storage.claim_draft(d) is False  # ikki marta chop etilmaydi
    storage.set_draft_status(d, "chop etildi", "https://t.me/x/1")
    assert storage.drafts("sarhad", status="chop etildi")[0]["result"] == "https://t.me/x/1"
    with pytest.raises(ValueError):
        storage.add_draft("sarhad", "tiktok", "x")


# ----------------------------------------------------------------- instagram
def _ig_transport(log):
    def handler(request: httpx.Request) -> httpx.Response:
        log.append((request.method, request.url.path, dict(request.url.params)))
        path = request.url.path
        if request.method == "GET" and path == "/me":
            if "permalink" in request.url.params.get("fields", ""):
                return httpx.Response(200, json={"permalink": "https://instagram.com/p/abc"})
            return httpx.Response(200, json={"username": "sarhad.tour", "followers_count": 120})
        if path == "/me/media" and request.method == "GET":
            return httpx.Response(200, json={"data": [{"id": "m1", "caption": "Zomin", "like_count": 9}]})
        if path == "/m1/insights":
            return httpx.Response(400, json={"error": {"message": "unsupported metric"}})
        if path == "/me/media" and request.method == "POST":
            return httpx.Response(200, json={"id": "c1"})
        if path == "/c1":
            return httpx.Response(200, json={"status_code": "FINISHED"})
        if path == "/me/media_publish":
            return httpx.Response(200, json={"id": "p1"})
        if path == "/p1":
            return httpx.Response(200, json={"permalink": "https://instagram.com/p/p1"})
        return httpx.Response(404, json={"error": {"message": "not found"}})

    return httpx.MockTransport(handler)


def test_instagram_client():
    log = []
    ig = InstagramClient("https://graph.instagram.com", "me", "TOKEN", transport=_ig_transport(log), poll_delay=0)
    prof = asyncio.run(ig.profile())
    assert prof["username"] == "sarhad.tour"
    assert log[0][2]["access_token"] == "TOKEN"
    assert asyncio.run(ig.media_insights("m1")) == {}  # xato bo'lsa ham yiqilmaydi
    res = asyncio.run(ig.publish_image("https://x.uz/a.jpg", "Zomin"))
    assert res == {"id": "p1", "permalink": "https://instagram.com/p/p1"}
    with pytest.raises(IntegrationError, match="not found"):
        asyncio.run(ig._request("GET", "nope", {}))


# --------------------------------------------------------------- agent tools
class _FakeBot:
    def __init__(self):
        self.sent = []

    async def get_chat(self, channel):
        return SimpleNamespace(title="Sarhad Tour")

    async def get_chat_member_count(self, channel):
        return 321

    async def send_message(self, **kw):
        self.sent.append(kw)
        return SimpleNamespace(message_id=42)

    async def send_photo(self, **kw):
        self.sent.append(kw)
        return SimpleNamespace(message_id=43)


def test_agent_tools_visibility(storage):
    none = AgentTools(project=BOVARI, integrations=ProjectIntegrations(), storage=storage, bot=None, user_id=1)
    assert none.definitions() == [] and none.prompt_note() == ""
    full = AgentTools(
        project=SARHAD, integrations=ProjectIntegrations(tg_channel="@sarhad"), storage=storage,
        bot=_FakeBot(), user_id=1,
        instagram=InstagramClient("https://graph.instagram.com", "me", "T", transport=_ig_transport([])),
    )
    names = {t["name"] for t in full.definitions()}
    assert {"telegram_kanal_statistika", "telegram_post_taklif", "instagram_statistika",
            "instagram_post_taklif", "lidlar_royxati", "lid_holatini_yangilash"} <= names
    assert "qoralama" in full.prompt_note().lower()


def test_agent_tools_drafts_and_publish(storage):
    bot = _FakeBot()
    integ = ProjectIntegrations(tg_channel="@sarhad")
    tools = AgentTools(project=SARHAD, integrations=integ, storage=storage, bot=bot, user_id=9)
    stats = json.loads(asyncio.run(tools.execute("telegram_kanal_statistika", {})))
    assert stats["obunachilar"] == 321
    asyncio.run(tools.execute("telegram_post_taklif", {"text": "**Zomin** kutmoqda"}))
    assert bot.sent == []  # agent o'zi chop etmaydi
    with pytest.raises(IntegrationError):
        asyncio.run(tools.execute("telegram_post_taklif", {"text": "x", "image_url": "http://a"}))
    with pytest.raises(IntegrationError):  # Instagram ulanmagan — vosita yo'q
        asyncio.run(tools.execute("instagram_post_taklif", {"caption": "x", "image_url": "https://a"}))
    for _ in range(2):
        asyncio.run(tools.execute("telegram_post_taklif", {"text": "yana"}))
    with pytest.raises(IntegrationError, match="3"):
        asyncio.run(tools.execute("telegram_post_taklif", {"text": "to'rtinchi"}))

    draft = storage.get_draft(tools.created_drafts[0])
    link = asyncio.run(publish_draft(draft, bot=bot, integrations=integ, ig=None))
    assert link == "https://t.me/sarhad/42"
    assert bot.sent[0]["parse_mode"] == "HTML" and "<b>Zomin</b>" in bot.sent[0]["text"]


# ------------------------------------------------------------ llm tool loop
def _resp(blocks, stop="end_turn"):
    return SimpleNamespace(
        content=blocks, stop_reason=stop,
        usage=SimpleNamespace(input_tokens=1, output_tokens=1, cache_read_input_tokens=0),
    )


class _Stream:
    def __init__(self, resp):
        self.resp = resp

    async def __aenter__(self):
        return self

    async def __aexit__(self, *a):
        return False

    async def get_final_message(self):
        return self.resp


def test_llm_runs_client_tools(storage):
    calls = []
    responses = [
        _resp([
            SimpleNamespace(type="text", text="Tekshiraman.", citations=None),
            SimpleNamespace(type="tool_use", id="t1", name="telegram_kanal_statistika", input={}),
            SimpleNamespace(type="tool_use", id="t2", name="yoq_vosita", input={}),
        ], "tool_use"),
        _resp([SimpleNamespace(type="text", text="321 obunachi.", citations=None)]),
    ]
    c = ClaudeClient(Settings(telegram_token="x", web_search=False))

    def stream(**kw):
        calls.append(kw)
        return _Stream(responses.pop(0))

    c.client = SimpleNamespace(beta=SimpleNamespace(messages=SimpleNamespace(stream=stream)))
    tools = AgentTools(project=SARHAD, integrations=ProjectIntegrations(tg_channel="@sarhad"),
                       storage=storage, bot=_FakeBot(), user_id=1)
    reply = asyncio.run(c.ask_agent(AGENTS["smm"], [], "kanal qalay?", project=SARHAD, tools=tools))
    assert reply.text == "Tekshiraman.\n\n321 obunachi."
    assert {t["name"] for t in calls[0]["tools"]} >= {"telegram_kanal_statistika"}
    assert "Sarhad" in str(calls[0]["system"])
    results = calls[1]["messages"][-1]["content"]
    assert results[0]["tool_use_id"] == "t1" and "321" in results[0]["content"]
    assert results[1]["is_error"] is True


def test_client_bot_saves_lead_and_notifies(storage):
    from bovari_bot.client_bot import MAX_LEADS_PER_DAY, ClientBot

    notes = []

    async def notify(text):
        notes.append(text)

    bot = ClientBot(project=SARHAD, token="2:x", settings=Settings(telegram_token="1:x"),
                    storage=storage, llm=None, notify=notify)
    user = SimpleNamespace(id=77, username="ali")
    out = asyncio.run(bot.save_lead(user, {"name": "Ali", "phone": "+998901112233", "people": 10}))
    assert "#1" in out and "yangi bron arizasi #1" in notes[0] and "@ali" in notes[0]
    assert storage.leads("sarhad")[0]["people"] == 10
    for _ in range(MAX_LEADS_PER_DAY - 1):
        asyncio.run(bot.save_lead(user, {"name": "Ali", "phone": "1"}))
    asyncio.run(bot.save_lead(user, {"name": "Ali", "phone": "1"}))  # limitdan oshdi — yozilmaydi
    assert len(storage.leads("sarhad")) == MAX_LEADS_PER_DAY
    with pytest.raises(ValueError):
        asyncio.run(ClientBot(project=SARHAD, token="2:x", settings=Settings(telegram_token="1:x"),
                              storage=storage, llm=None, notify=notify).save_lead(
            SimpleNamespace(id=78, username=None), {"name": "", "phone": ""}))
