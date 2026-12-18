# Bovari Agency — AI agentlar jamoasi (Telegram bot)

Bovari Agency marketing jamoasi uchun 7 ta AI agent, bitta **«Bovari Agency»** Telegram botida.
Agentlar Claude (Anthropic) modeli asosida ishlaydi va agentlik konteksti, metodologiyasi
(Business Goal → Market → … → KPI → Optimization) hamda ishlash tamoyillarini biladi.

| Agent | Buyruq | Nima qiladi |
|---|---|---|
| 🎯 Marketolog | `/marketolog` | Strategiya, pozitsiyalash, oferta, voronka, media-reja, unit economics (+ web qidiruv) |
| 📱 SMM menejer | `/smm` | SMM strategiya, kontent-reja, rubrikalar, profil upakovkasi |
| 📋 Proyekt menejer | `/pm` | Loyiha rejasi, vazifalar, mas'ullar, muddatlar, SOP, status-hisobot |
| 🎨 Dizayner | `/dizayner` | Vizual konsepsiya, TZ, palitra, AI-rasm promptlari, rasm tanqidi |
| ✍️ Kopirayter | `/kopirayter` | Post va reklama matnlari, Reels ssenariy (Hook→Problem→Insight→Solution→CTA), KP |
| 📊 Analitik | `/analitik` | KPI, reklama tahlili, ROMI/CAC/LTV, A/B test, CSV/PDF tahlil (+ web qidiruv) |
| 🎬 Video montajyor | `/montajyor` | Montaj rejasi, shot-list, retention montaj, rang/ovoz, eksport sozlamalari |

## Imkoniyatlar

- **Agent almashtirish** — pastki tugmalar, `/agentlar` yoki `/kopirayter <vazifa>` shaklida darhol vazifa bilan.
- **👥 Jamoa rejimi** — `/jamoa <vazifa>`: koordinator vazifani 2–5 agentga taqsimlaydi, har bir agent
  oldingilarning natijasiga tayanib ishlaydi, oxirida koordinator xulosa va harakat rejasini beradi.
- **Xotira** — har bir agent har bir xodim bilan suhbatni alohida eslab qoladi (`/yangi` — qayta boshlash).
- **Fayllar** — rasm (dizayn tahlili), PDF, CSV/TXT/MD/JSON/SRT.
- **Kirish nazorati** — faqat `ALLOWED_USER_IDS` dagi jamoa a'zolari foydalanadi.
- **Xarajat nazorati** — `/statistika` (admin): oxirgi 30 kun bo'yicha agentlar kesimida taxminiy xarajat.
- **Guruhda ishlash** — guruhga qo'shilsa, faqat `@bot` deb murojaat qilinganda yoki botga reply qilinganda javob beradi.
- **🗂 Loyihalar** — `/loyiha`: bir xil agentlar turli biznes uchun ishlaydi (hozir **Bovari Agency** va
  **🏔 Sarhad Tour**). Har bir loyiha bo'yicha suhbat tarixi alohida.
- **Kanallar** — agentlar loyihaning Telegram kanali va Instagram akkauntini ko'radi (statistika, oxirgi
  postlar) va post **qoralamasini** tayyorlaydi. Post faqat admin «✅ Chop etish» bosgandan keyin chiqadi.
- **Mijozlar boti** — loyiha uchun alohida ochiq bot: savollarga javob beradi, bron arizasini (ism, telefon,
  sana, odam soni) CRM'ga yozadi va jamoaga xabar beradi. `/lidlar`, `/lid 12 aloqada` — boshqaruv.

## O'rnatish (10 daqiqa)

1. **Bot yaratish.** Telegram'da [@BotFather](https://t.me/BotFather) → `/newbot` → nom: `Bovari Agency`,
   username: masalan `bovari_agency_bot`. Tokenni saqlang.
   (Bot ishga tushganda nomini, tavsifini va buyruqlar menyusini o'zi «Bovari Agency» qilib sozlaydi.)
2. **Claude API kaliti.** [console.anthropic.com](https://console.anthropic.com) → API Keys → kalit yarating,
   balansni to'ldiring.
3. **Sozlash.**
   ```bash
   cp .env.example .env
   # .env ichida TELEGRAM_BOT_TOKEN, ANTHROPIC_API_KEY, ALLOWED_USER_IDS, ADMIN_USER_IDS ni to'ldiring
   ```
   Telegram ID ni bilish: botni ishga tushirib `/start` yozing — ruxsat bo'lmasa, bot ID ni ko'rsatadi.
4. **Ishga tushirish.**
   ```bash
   python3 -m venv .venv && source .venv/bin/activate
   pip install -r requirements.txt
   python -m bovari_bot
   ```
   yoki serverda Docker bilan (24/7 ishlashi uchun):
   ```bash
   docker compose up -d --build
   ```

## Kanallarni ulash

Har bir loyiha uchun `.env` da o'z prefiksi bilan (`SARHAD_...`, `BOVARI_...`). Tekshirish: botda `/kanallar`.

1. **Telegram kanal.** Jamoa botini kanalga **admin** qilib qo'shing («Xabar joylash» huquqi), so'ng
   `SARHAD_TG_CHANNEL=@kanal_username`. Agentlar obunachilar sonini ko'radi va post qoralamasini beradi.
   Telegram Bot API post ko'rishlar sonini bermaydi — shuning uchun bu ko'rsatkich yo'q.
2. **Instagram.** Akkaunt **Business yoki Creator** bo'lishi kerak. developers.facebook.com → ilova →
   «Instagram API with Instagram Login» → akkauntni ulab token oling (huquqlar:
   `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_insights`).
   `SARHAD_IG_ACCESS_TOKEN=...`. Token 60 kunda eskiradi — yangilab turing.
   Instagram'ga post faqat **ochiq https rasm havolasi (JPEG)** bilan chiqadi; Reels/karusel va Direct
   xabarlari hozircha ulanmagan.
3. **Mijozlar boti.** @BotFather'da **alohida** bot oching (masalan `sarhad_tour_bot`) va
   `SARHAD_CLIENT_BOT_TOKEN=...`. U jamoa boti bilan bitta jarayonda ishga tushadi. Bot faqat ochiq
   ma'lumotni (narx, dastur, aloqa) biladi; tannarx va foyda unga berilmaydi. Bronni tasdiqlamaydi va to'lov
   olmaydi — faqat arizani yozadi. Yangi lid haqida xabar `LEADS_CHAT_ID` guruhiga (yoki adminlarga) boradi.

## Sozlamalar (`.env`)

| O'zgaruvchi | Standart | Izoh |
|---|---|---|
| `CLAUDE_MODEL` | `claude-opus-5-5` | Model |
| `CLAUDE_EFFORT` | `medium` | Fikrlash chuqurligi: `low` (arzon, tez) … `max`. Marketolog va Analitik doim `high` |
| `HISTORY_TURNS` | `12` | Har bir agent eslab qoladigan oxirgi savol-javoblar soni |
| `WEB_SEARCH` | `true` | Marketolog va Analitik uchun internet qidiruvi |
| `DB_PATH` | `data/bovari.db` | SQLite baza (tarix, statistika, lidlar, qoralamalar) |
| `DEFAULT_PROJECT` | `bovari` | Boshlang'ich loyiha |
| `CLIENT_MODEL` | `claude-sonnet-5-5` | Mijozlar boti modeli (arzonroq) |
| `CLIENT_DAILY_LIMIT` | `40` | Bitta mijozga kunlik xabar limiti |
| `LEADS_CHAT_ID` | — | Yangi lidlar haqida xabar boradigan guruh |

## Agentlarni moslashtirish

Barcha ko'rsatmalar `bovari_bot/agents.py` faylida:
- `AGENCY_CONTEXT` — barcha agentlar uchun umumiy: agentlik haqida, tamoyillar, bozor konteksti.
  Bu yerga narx-navo, paketlar, keyslar, brend tone of voice qo'shilsa, agentlar ancha aniqroq ishlaydi.
- Har bir agentning `role_prompt` — rol, vazifalar va javob formati.
- Yangi agent qo'shish: yangi `Agent(...)` yarating va `AGENTS` ga qo'shing — buyruq va tugma avtomatik paydo bo'ladi.

Yangi loyiha (biznes) qo'shish: `bovari_bot/projects.py` da `Project(...)` yarating va `PROJECTS` ga
qo'shing. `context` — ichki ma'lumot (faqat jamoa agentlari ko'radi), `public_info` — mijozlar boti uchun.

## Tuzilma

```
bovari_bot/
  agents.py      — 7 agent va koordinator ko'rsatmalari
  projects.py    — loyihalar (Bovari, Sarhad Tour): ichki kontekst va mijozlar uchun ochiq ma'lumot
  integrations.py— Instagram Graph API, Telegram kanal, agent vositalari (qoralama, statistika, CRM)
  client_bot.py  — mijozlar boti (savol-javob, bron arizasi)
  llm.py         — Claude API (adaptive thinking, web qidiruv, prompt cache, refusal fallback)
  bot.py         — Telegram handlerlari, klaviaturalar, jamoa rejimi
  storage.py     — SQLite: agent/loyiha tanlovi, suhbat tarixi, xarajat logi, lidlar, qoralamalar
  formatting.py  — Markdown → Telegram HTML, uzun javoblarni bo'laklash
tests/           — pytest testlari (API ga murojaat qilmaydi)
```

Testlar: `pip install pytest && python -m pytest -q`
