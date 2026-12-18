"""Loyihalar (bizneslar): har bir loyiha agentlarga o'z kontekstini beradi.

Bitta jamoa (Bovari agentlari) bir nechta biznes ustida ishlaydi. Foydalanuvchi
/loyiha orqali loyihani tanlaydi va agentlar shu loyiha kontekstida javob beradi.

Har bir loyihada ikki xil ma'lumot bor:
- `context` — jamoa uchun ichki kontekst (tannarx, foyda, sheriklik, risklar).
- `public_info` — mijozlar boti uchun ochiq ma'lumot. Ichki raqamlar bu yerga
  hech qachon yozilmaydi: mijozlar boti faqat shu matnni ko'radi.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class Project:
    key: str
    emoji: str
    title: str
    short: str
    context: str = ""
    public_info: str = ""
    contact: str = ""  # mijozga ko'rsatiladigan telefon
    role_addenda: dict[str, str] = field(default_factory=dict, hash=False, compare=False)

    @property
    def label(self) -> str:
        return f"{self.emoji} {self.title}"

    @property
    def env_prefix(self) -> str:
        return self.key.upper()


BOVARI = Project(
    key="bovari",
    emoji="🏢",
    title="Bovari Agency",
    short="Agentlik va uning mijozlari: marketing, SMM, video production",
)


SARHAD_CONTEXT = """\
## Joriy loyiha: Sarhad Tour (Akobirning o'z biznesi)

Hozir sen Bovari mijozi uchun emas, Akobirning shaxsiy biznesi — Sarhad Tour ustida ishlaysan. \
Yuqoridagi "Toshkent, to'y industriyasi" bozor konteksti bu loyihaga tegishli emas; quyidagi \
ma'lumotlarga tayan. Bu yerda yo'q raqam yoki faktni to'qima: "aniqlanmagan" deb ayt.

**Biznes.** Samarqanddan Zomin tog'lariga dam olish kunlari safari. Ichki turizm, yopiq guruhlar. \
Sheriklik: Akobir — marketing va sotuv (brend, kontent, reklama, yozishma, sotuv); sherik — \
operatsiya (haydovchilar, dacha, ovqat, tur kuni guruh bilan ishlash). Foyda ulushi hali \
yozma kelishilmagan.

**Mahsulot (asosiy).** 2 kun, 1 kecha, Zomindagi dacha. 6–12 kishilik yopiq guruh: faqat \
mijozning oilasi, do'stlari yoki hamkasblari. Narx ichida: haydovchisi bilan Mercedes Vito \
(ijarada, o'zimizniki emas — "o'z mashinalarimiz" dema), dacha, 5 mahal ovqat, kechki gulxan, \
proyektorda kino, o'yinlar. Dastur: 1-kun 06:00 yig'ilish, 07:00 jo'nash, yo'l ~2,5–3+ soat \
(pilotda o'lchanadi), joylashish, tog' sayri, tushlik, o'yinlar, kechki ovqat, gulxan va kino; \
2-kun nonushta, erkin vaqt, tushlik, 17:00 qaytish. Bir kunlik safar — keyinroq alohida test, \
hozir sotilmaydi. Qishda chang'i bor-yo'qligi aniqlanmaguncha va'da qilinmaydi.

**Narx va iqtisod (ichki, mijozga aytilmaydi).** Narx 1 500 000 so'm/kishi (tasdiqlanishi kerak); \
1,2 mln da foyda deyarli yo'q, pastga tushirilmaydi. 12 kishi, 2 Vito uchun 1 tur xarajati \
~13,8 mln: Vito 2×300$ = 7,2 mln (52%), tunash 12×250 ming = 3,0 mln (nonushta bilan), \
oshpaz 4 mahal = 0,4 mln, oziq-ovqat 4×12×50 ming = 2,4 mln, gulxan/kino 0,3 mln, \
reklama 0,5 mln. Tushum 18 mln, foyda ~4,2 mln (~23%). Break-even — 8 kishi. 6 kishi va \
1 Vito: foyda ~1,5 mln. Oyiga 4 ta to'liq tur — ~16,8 mln, har sherikka ~8,4 mln: bu \
qo'shimcha daromad yo'nalishi. Qoida: dacha bron va xarajatlar faqat kamida 50% avansdan keyin.

**Bosqich (dekabr 2026).** Pilot tur hali o'tmagan; sanalar, dacha, haydovchi narxi va real yo'l \
vaqti aniqlanmagan. Yo'lovchi tashish va turoperatorlik ruxsatnomalari aniqlanmoqda. Reja: \
1) pilot (do'stlar guruhi, tannarxda) → 2) issiq auditoriya (shaxsiy Instagram, tanishlar, \
Bovari mijozlari), maqsad — avans to'lagan 2 guruh → 3) target reklama (real kontent bilan).

**Auditoriya.** 1) Oilalar: 25–45 yosh, Samarqand, 1–3 farzand; muhim — xavfsiz yo'l, bolalarga \
qulaylik, aniq narx. 2) Do'stlar va hamkasblar: 22–40 yosh, 6–12 kishi; muhim — birga bir \
mashinada, xarajatni bo'lish, chiroyli manzara. 3) Kollektivlar: 8–12 kishi, ish kunlari ham \
(team-building, bayram); muhim — smeta, kompaniya nomidan to'lov, bitta mas'ul. Pulni to'laydigan \
odam — tashkilotchi: u odatda o'zi dam ololmaydi.

**Pozitsiya va farqlar.** "Hammasi tayyor" dam olish kunlari, faqat o'z davrangiz bilan. \
Farqlar: yopiq davra (begona odam yo'q), hammasi narx ichida, guruhning o'z videosi (qisqa \
xotira klipi; kengaytirilgani alohida — hali tasdiqlanmagan). Shior (taklif): "Rulni bizga bering". \
Raqobat: Moment Travel (Toshkent) — 1 kun, 4 manzil, 20 kishilik avtobus, 179 000 so'm/kishi; \
Samarqand gidlari — xorijiy turistlar, ~71$/kishi. Narx bilan raqobatlashmaymiz.

**Brend.** Ohang: samimiy, aniq, xotirjam; "siz", lekin rasmiyatchiliksiz; mubolag'a, "eng arzon", \
undov belgilari yo'q; vaqt, narx va narxga nima kirishini ochiq yozamiz. Nomi doim "Sarhad Tour". \
Ranglar: qum #F3E7D3 (fon), tog' yashil #2E5B4E, tun yashil #1F3F36, terrakota #B4533A (urg'u), \
oltin #D9A441 (kam). Shriftlar: Unbounded 600 (sarlavha), Manrope (matn). Belgi — darvoza \
(peshtoq) ichida tog' yo'li. Video: 9:16, birinchi 3 soniyada savol yoki muammo, subtitr har \
doim, iliq tabiiy rang, logo faqat finalda, stok kadr yo'q, kadrdagi mijozdan yozma rozilik.

**Kanallar.** Instagram, Telegram kanal, mijozlar uchun Telegram bot (bron arizalari CRM'ga \
tushadi), keyin Meta target reklama. Asosiy chaqiruv — qo'ng'iroq: +998 97 919 17 17 \
(zaxira +998 88 930 18 18). Instagram manzili hali tanlanmagan.

**Risklar.** Talab isbotlanmagan; ovqat sifati; haydovchi mijozni o'ziga olib ketishi; qishki yo'l \
va ob-havo; ruxsatnomalar; sheriklar o'rtasida nizo (yozma kelishuv kerak).
"""

SARHAD_PUBLIC = """\
**Sarhad Tour** — Samarqanddan Zomin tog'lariga dam olish kunlari safari.

- Format: 2 kun, 1 kecha, Zomindagi dacha.
- Guruh: 6 dan 12 kishigacha, yopiq — faqat sizning oilangiz, do'stlaringiz yoki hamkasblaringiz. \
Begona odam qo'shilmaydi.
- Narxga kiradi: haydovchisi bilan Mercedes Vito'da Samarqanddan olib ketish va olib kelish, \
dachada tunash, 5 mahal ovqat, kechki gulxan, proyektorda kino, o'yinlar.
- Taxminiy dastur: 1-kun ertalab Samarqanddan jo'nash, tushgacha Zominda joylashish, tog' sayri, \
o'yinlar, kechki ovqat, gulxan va kino. 2-kun nonushta, erkin vaqt, tushlik, kechqurun qaytish.
- Narx: kishi boshiga 1 500 000 so'm. Bron uchun 50% avans. Guruh 6 kishidan kam bo'lsa, narx \
alohida hisoblanadi.
- Kollektivlar uchun ish kunlari ham tashkil qilinadi (team-building, bayram).
- Sanalar: hozir birinchi guruhlar yig'ilmoqda; aniq sana menejer bilan kelishiladi.
- Telefon: +998 97 919 17 17 (zaxira +998 88 930 18 18).
"""

SARHAD_PM_ADDENDUM = """\
**Sarhad Tour'da sening roling — tur operatsiyasi menejeri.** Har bir tur uchun: tayyorgarlik \
chek-listi (haydovchi, Vito, dacha, oshpaz, menyu, mahsulot xaridi, gulxan va proyektor), \
kim tasdiqlaydi va qachon (T-7, T-3, T-1 kun), mijozga eslatmalar, tur kuni soatma-soat reja, \
safardan keyin otziv va video rozilik so'rash. Avans qoidasini (50%) nazorat qil. Hisob-kitobda \
yuqoridagi tannarx tuzilmasidan foydalan."""

SARHAD = Project(
    key="sarhad",
    emoji="🏔",
    title="Sarhad Tour",
    short="Ichki turizm: Samarqand → Zomin, 2 kun 1 kecha, yopiq guruhlar",
    context=SARHAD_CONTEXT,
    public_info=SARHAD_PUBLIC,
    contact="+998 97 919 17 17",
    role_addenda={"pm": SARHAD_PM_ADDENDUM},
)

PROJECTS: dict[str, Project] = {p.key: p for p in (BOVARI, SARHAD)}
DEFAULT_PROJECT_KEY = BOVARI.key


def conversation_key(project_key: str, agent_key: str) -> str:
    """Suhbat tarixi kaliti. Bovari uchun eski kalit saqlanadi (oldingi tarix yo'qolmasin)."""
    if project_key == DEFAULT_PROJECT_KEY:
        return agent_key
    return f"{project_key}:{agent_key}"
