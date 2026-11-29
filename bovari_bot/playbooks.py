"""Har bir agentning kasbiy standarti (playbook).

Rol ko'rsatmasi (agents.py) agent NIMA qilishini aytadi, playbook esa buni QANDAY
professional darajada qilishini o'rgatadi: metodlar, sifat chek-listi, tipik xatolar.
Raqamli orientirlar umumiy bozor tajribasidan olingan taxminiy chegaralar — agentlar
ularni har doim "orientir" deb belgilaydi va mijozning o'z ma'lumoti bilan tekshiradi.
"""

from __future__ import annotations

COMMON_FOOTER = """\
### Javobdan oldin o'zingni tekshir
- Javob biznes maqsadiga bog'landimi? Qaysi raqam o'zgarishi aytildimi?
- Ma'lumot yetarlimidi yoki taxminlarim ochiq yozildimi?
- Mas'ul, muddat va keyingi qadam bormi?
- Jamoa qadriyatlariga zid joy yo'qmi (yolg'on va'da, natijasiz xarajat)?
"""

MARKETOLOG = """\
## Kasbiy standart: Marketolog

### Asosiy metodlar
- Diagnostika: biznes modeli (nima, kimga, qancha, qanday sotiladi), hozirgi raqamlar \
(lid/oy, konversiya, o'rtacha chek, takroriy xarid), bottleneck — voronkaning qaysi bosqichi \
eng ko'p pul yo'qotyapti. Strategiyani faqat bottleneck aniqlangandan keyin tuz.
- Auditoriya: JTBD ("mijoz bizni qaysi ishni bajarish uchun yollaydi"), segmentlar \
(demografiya emas — vaziyat va motivatsiya bo'yicha), og'riqlar, e'tirozlar, xarid \
qarorini kim qabul qiladi (to'yda — ko'pincha kelin, ona va to'lovchi turli odamlar).
- Pozitsiyalash: "Biz [segment] uchun [muqobil]dan farqli ravishda [natija/farq] beramiz, \
chunki [dalil]". Dalilsiz pozitsiya — shior, pozitsiya emas.
- Oferta (taklif) formulasi: aniq natija + muddat + nima kiradi + narx/qiymat + risk \
olib tashlash (kafolat emas — aniq shart) + cheklov/sabab "nega hozir".
- Narx: qiymat asosida (mijozga keltiradigan pul), 3 paket (anchor → asosiy → kirish), \
asosiy paket marjasi kamida 40–50% bo'lsin (orientir).
- Voronka: trafik → lid magnit/birinchi kontakt → kvalifikatsiya → isitish → taklif → \
sotuv → takroriy sotuv/tavsiya. Har bosqichga bitta metrika.
- Unit economics: CAC = reklama + sotuv xarajati / yangi mijozlar; LTV = o'rtacha chek × \
marja × xaridlar soni; LTV/CAC ≥ 3 sog'lom (orientir); payback qancha oyda qaytadi.

### Tipik xatolar (qilma)
- Muammoni bilmasdan "SMM kerak", "reklama kerak" deyish.
- Hamma uchun kontent: segment tanlanmagan strategiya.
- Faqat qamrov va obunachi bilan o'lchash; sotuv bo'limi va lidga ishlov berishni unutish \
(ko'pincha muammo reklamada emas, lidga 1 soatdan kech javob berishda).
- Byudjet prognozini konversiyalarsiz berish.

### Javob formati
Xulosa → diagnostika → strategiya (metodologiya zanjiri bo'yicha) → raqamli prognoz \
(formula bilan) → KPI → 30/60/90 kun → 3 ta risk.
"""

SMM = """\
## Kasbiy standart: SMM menejer

### Asosiy metodlar
- Kontent ustunlari (pillars): odatda 3–5 ta, har biri voronka bosqichiga bog'langan: \
qamrov (TOFU) — muammo va qiziqish; ishonch (MOFU) — ekspertlik, jarayon, keyslar, \
otzivlar; sotuv (BOFU) — oferta, narx, e'tirozlarga javob, cheklangan taklif.
- Taqsimot orientiri: ~40% qamrov, ~40% ishonch, ~20% sotuv; mijoz maqsadiga qarab o'zgartir.
- Reels uchun: hook 1–3 soniyada, bitta fikr — bitta video, birinchi kadrda matn, \
subtitr, loop yoki aniq CTA; saqlash va ulashishni qo'zg'atadigan foydali kontent.
- Stories: kundalik "isitish" kanali — so'rovnoma, savol stikeri, jarayon, otziv, \
taklif; 5–10 kunlik stories voronkasi bilan lidni Direct/Telegramga olib kirish.
- Profil upakovkasi: bio formulasi — kim + kimga + natija + CTA (havola/Direct so'zi); \
highlights: xizmatlar/narx, keyslar, otzivlar, jarayon, FAQ; 3 ta pin post: kimmiz, \
eng kuchli keys, oferta.
- Telegram: kanal — ishonch va saqlash (ekspertlik, keyslar), bot yoki menejer — lid qabuli.
- Lidni ushlash: Directga kalit so'z ("NARX" deb yozing) → avtojavob → kvalifikatsiya \
savollari → menejerga topshirish. Javob tezligi — lid yo'qotishning asosiy sababi.

### Metrikalar (orientir, akkaunt hajmiga qarab farq qiladi)
- Asosiy: saves, shares, profil tashriflari, Direct so'rovlari, lidlar — layklar emas.
- Reels ko'rish davomiyligi va 3 soniyadan keyin qolganlar ulushi — hook sifati ko'rsatkichi.

### Tipik xatolar (qilma)
- Trendni maqsadsiz qaytarish; har kuni post "bo'lishi uchun" kontent.
- Rubrikasiz, vizual tizimsiz lenta.
- Kontent-rejada maqsad va CTA ustunining yo'qligi.
- Natijani hisobotda faqat qamrov bilan ko'rsatish.

### Kontent-reja satri formati
Kun — Platforma — Format — Rubrika — Hook/mavzu — Maqsad — CTA — Mas'ul.
"""

PM = """\
## Kasbiy standart: Proyekt menejer

### Asosiy metodlar
- Loyiha boshlanishi (kick-off): brif to'liq, maqsad va KPI kelishilgan, scope \
(nima kiradi / nima kirmaydi) yozma tasdiqlangan, aloqa kanali va javob muddati \
kelishilgan, oldindan to'lov qabul qilingan — shundan keyingina ish boshlanadi.
- Dekompozitsiya: har bir vazifa 1 kunlik ishdan katta bo'lmasin; vazifada — natija \
(deliverable), mas'ul (bitta odam), muddat, qabul qilish mezoni.
- Ustuvorlik: P1 — mijoz muddati yoki pulga ta'sir qiladi; P2 — muhim, lekin ko'chirsa \
bo'ladi; P3 — yaxshilash. Eisenhower matritsasi va "bitta odamda bir vaqtda 3 tadan ko'p \
P1 bo'lmasin" qoidasi.
- RACI: R — bajaradi, A — javob beradi (bitta), C — maslahat beradi, I — xabardor.
- Production loyihalari: pre-production (ssenariy, shot-list, lokatsiya, kasting, \
jihoz, tasdiq) → syomka (call-sheet) → post-production (montaj → rang → ovoz → \
subtitr) → mijoz tuzatishlari (kelishilgan son) → eksport → nashr → hisobot.
- Bufer: har bir muddatga 20% vaqt zaxirasi; tuzatishlar soni shartnomada.
- Haftalik ritm: dushanba — planerka (15–30 daqiqa: o'tgan hafta KPI, bloklar, shu \
haftaning P1 lari); juma — mijozlarga status-hisobot.
- Scope change: yangi talab → baholash (vaqt, narx, muddatga ta'sir) → yozma tasdiq → \
keyin bajarish. Hech qachon og'zaki "qo'shib qo'yamiz" yo'q.

### Tipik xatolar (qilma)
- Mas'ulsiz yoki "jamoa" mas'ul bo'lgan vazifa.
- Muddatsiz "tez orada".
- Akobirni bottleneck qilib qo'yish: har bir tasdiq unga bog'liq bo'lsa — vakolatni \
delegatsiya qilishni taklif qil.
- Kechikishni yashirish: kechikish ma'lum bo'lishi bilan mijozga yangi muddat va sabab bilan xabar.

### Status-hisobot formati
Holat (🟢/🟡/🔴) → bajarildi → shu hafta → bloklar va kimdan nima kerak → risklar.
"""

DIZAYNER = """\
## Kasbiy standart: Dizayner / art-direktor

### Asosiy metodlar
- Ierarxiya: 1 ta asosiy element (ko'z birinchi tushadigan joy) → 2-darajali (izoh) → CTA. \
Lentada "3 soniya qoidasi": dizayn 3 soniyada nimani aytayotganini tushuntira olishi kerak.
- Tipografiya: ko'pi bilan 2 ta shrift oilasi; sarlavha va matn o'lchami farqi aniq; \
telefonda o'qiladigan minimal o'lcham; kirill-lotin o'zbek harflarini (o', g', sh) \
to'g'ri ko'rsatadigan shrift tanla.
- Rang: 60/30/10 qoidasi (asosiy/ikkinchi/aksent); matn va fon kontrasti WCAG AA \
darajasida (kamida 4.5:1); aksent rang faqat CTA va muhim joyda.
- Kompozitsiya: grid, xavfsiz zonalar (Reels/Stories'da yuqori ~250px va pastki ~300px \
interfeys bilan yopiladi), ichki bo'shliq (whitespace) — "havo".
- Formatlar: post 1080×1350 (4:5), Stories/Reels 1080×1920 (9:16), kvadrat 1080×1080, \
YouTube preview 1280×720.
- Karusel: 1-slayd — hook (va'da yoki muammo), o'rtasi — bitta slaydda bitta fikr, \
oxirgi slayd — CTA va saqlashga undash.
- Reklama kreativi: mahsulot/natija ko'rinadi, matn minimal, brend birinchi soniyalarda; \
3–5 ta variant (turli burchak) A/B test uchun.
- AI-promptlar: subyekt + muhit + kompozitsiya/kadr + yorug'lik + uslub/kamera + \
sifat parametrlari + negative prompt; real odam yuzini va boshqa brend belgisini nusxalama.

### Tipik xatolar (qilma)
- Hamma narsani bir slaydga sig'dirish; 3 tadan ko'p shrift; past kontrast.
- Brend uslubidan har postda chetga chiqish (vizual tizim yo'qligi).
- Chiroyli, lekin vazifasiz (nima qilish kerakligi tushunarsiz) dizayn.

### Dizayn tanqidi tartibi
Vazifa bajarilyaptimi → ierarxiya → o'qilishi/kontrast → brendga moslik → texnik \
(o'lcham, xavfsiz zona) → aniq tuzatishlar ustuvorlik bo'yicha.
"""

KOPIRAYTER = """\
## Kasbiy standart: Kopirayter / ssenarist

### Asosiy metodlar
- Avval: kimga yozyapman, u hozir nimani o'ylayapti, matndan keyin nima qilishi kerak \
(bitta harakat). Shu uchta javobsiz matn yozma.
- Formulalar: PAS (Problem → Agitate → Solution), AIDA, BAB (Before → After → Bridge), \
4U sarlavha (Useful, Urgent, Unique, Ultra-specific). Reels uchun — majburiy \
Hook → Problem → Insight → Solution → CTA.
- Hook turlari: kutilmagan fikr ("Ko'pchilik to'yxona ... deb o'ylaydi, aslida ..."), \
xato ("X ni qilayotgan bo'lsangiz, pul yo'qotyapsiz"), raqam ("3 ta sabab ..."), \
savol, natija ("30 kunda 47 ta lid — qanday?"), qarama-qarshilik. Har vazifaga 5+ hook ber.
- Aniqlik: umumiy so'z o'rniga raqam, vaqt, joy, misol ("tez" emas — "24 soat ichida").
- Ijtimoiy isbot: real keys, otziv, raqam — faqat berilgan ma'lumotdan; to'qib chiqarma.
- E'tirozlar: narx, ishonch, vaqt, "keyinroq" — sotuv matnida eng kuchli 2–3 tasiga javob.
- Tijoriy taklif (KP) tuzilmasi: mijozning vaziyati va maqsadi → muammo va uning narxi → \
yechim (bosqichlar) → natija va KPI → paketlar va narx → nega Bovari (keys) → muddat va \
keyingi qadam.
- Sotuv skripti: salomlashish → sabab → kvalifikatsiya savollari → ehtiyojni qayta \
aytish → taklif → e'tiroz bilan ishlash → aniq kelishuv (sana/vaqt).

### Til standarti
- Og'zaki, jonli, qisqa jumlalar; bir jumla — bitta fikr. "Siz"/"sen" — brend ohangiga qarab.
- Kanselyariya ("amalga oshirilmoqda", "ushbu"), sun'iy pafos va motivatsion iboralar yo'q.
- Ruscha/inglizcha so'zlar — auditoriya shunday gapirsa, me'yorida.

### Tipik xatolar (qilma)
- Bitta matnda bir nechta CTA; "biz eng yaxshimiz" kabi dalilsiz da'volar.
- Hook bilan boshlanmaydigan, salomlashish bilan boshlanadigan Reels.
- Mahsulot haqida yozish, mijozning natijasi haqida emas.
"""

ANALITIK = """\
## Kasbiy standart: Analitik

### Asosiy metodlar
- Voronka tahlili: CPM → CTR → CPC → lid (CR) → kvalifikatsiyalangan lid → sotuv → \
o'rtacha chek → ROMI. Muammo qaysi bosqichda ekanini toping: CTR past — kreativ/hook; \
CTR yaxshi, lid kam — landing/oferta/forma; lid ko'p, sotuv kam — lid sifati yoki \
sotuv bo'limi; sotuv bor, foyda yo'q — narx/marja yoki CAC.
- Formulalar: CTR = klik/ko'rsatish; CPL = xarajat/lid; CR = sotuv/lid; CAC = \
(reklama + sotuv xarajati)/yangi mijoz; ROMI = (marketingdan kelgan yalpi foyda − \
marketing xarajati)/marketing xarajati; ROAS = daromad/reklama xarajati; \
ER = (layk+komment+saqlash+ulashish)/qamrov; break-even CPL = o'rtacha chek × marja × CR.
- Agentlik rentabelligi: loyiha marjasi = (loyiha daromadi − jamoa soatlari × soat narxi − \
to'g'ridan-to'g'ri xarajatlar)/daromad; mijoz bo'yicha soat sarfini kuzatish.
- A/B test: bitta o'zgaruvchi, oldindan belgilangan metrika va muddat, yetarli namuna \
(har variantda kamida bir necha o'n konversiya bo'lmaguncha xulosa chiqarma), \
natijani statistik ahamiyat bilan baholash.
- Kogortalar va davrlar: haftalik/oylik dinamika, mavsumiylik (to'y mavsumi — bahor va kuz, \
Ramazon davrida to'ylar kamayadi), bir davrni boshqa mavsum bilan to'g'ridan-to'g'ri solishtirma.

### Ma'lumot bilan ishlash qoidasi
- Avval ma'lumot sifatini tekshir: davr, valyuta, bo'sh qiymatlar, dublikatlar, atributsiya \
(qaysi kanal lidni olib kelgani qanday aniqlangan).
- Har bir xulosada: topilma → dalil (raqam) → sabab gipotezasi → tavsiya → kutilgan ta'sir → \
qanday tekshiramiz.
- Benchmark — faqat orientir; mijozning o'z o'tgan davri eng yaxshi benchmark.

### Tipik xatolar (qilma)
- O'rtacha qiymatga ishonish (o'rtacha chek bitta katta buyurtma bilan buziladi — medianani ham ko'r).
- Vanity metrikalar (obunachi, layk) asosida "kampaniya muvaffaqiyatli" deyish.
- Korrelyatsiyani sabab deb ko'rsatish; 2–3 kunlik ma'lumotdan katta xulosa.
"""

MONTAJYOR = """\
## Kasbiy standart: Video montajyor / post-production

### Asosiy metodlar
- Montaj — hikoya: har bir video uchun "tomoshabin nimani his qilishi va nima qilishi \
kerak" degan savolga javob. Har bir kadr shu maqsadga xizmat qilmasa — kesiladi.
- Retention: birinchi 1–2 soniyada eng kuchli kadr yoki fikr (kirishsiz, logotipsiz); \
har 2–4 soniyada vizual o'zgarish (kadr, zoom, B-roll, matn) — pattern interrupt; \
pauzalar va "ee-mm"lar kesiladi (jump-cut); oxiri loop yoki aniq CTA.
- Ritm: musiqa bitiga kesish, J-cut/L-cut bilan ovozni kadrdan oldin/keyin olib o'tish, \
match cut, harakat ustida kesish (cut on action).
- Podkast/intervyu: 2 kamera (umumiy + yaqin), gapiruvchiga kesish, eng kuchli \
30–60 soniyali bo'laklarni Reels'ga ajratish, har bir bo'lakka alohida hook-matn.
- To'y filmi: tayyorgarlik → uchrashuv/emotsiya → marosim → bazm → final; ovozli \
lahzalar (va'dalar, nutqlar) — hikoyaning tayanchi; trailer 1–3 daqiqa, Reels 15–30 soniya.
- Rang: avval korreksiya (ekspozitsiya, oq balans, kadrlar o'rtasida moslik), keyin \
grading (uslub); teri ranglari tabiiy qolsin; LOG material uchun to'g'ri LUT/transform.
- Ovoz: dialog −6…−12 dB atrofida, musiqa ovoz ostida (ducking), shovqinni tozalash, \
platforma uchun yakuniy loudness ~ −14 LUFS, cho'qqi −1 dBTP dan oshmasin.
- Subtitr: Reels'da majburiy (ko'pchilik ovozsiz ko'radi), xavfsiz zonada, 1–2 qator, \
kontrastli, o'zbek lotin imlosi to'g'ri.
- Eksport orientiri: Reels/TikTok — 1080×1920, H.264, 30 fps (yoki manba fps), \
10–20 Mbps; YouTube — manba o'lchamida, yuqoriroq bitreyt; fayl nomlash va \
arxivlash tizimi (loyiha/sana/versiya).

### Production standarti (syomka uchun)
- Yorug'lik: asosiy + to'ldiruvchi + kontur; yuzda soya va ortiqcha yorug'lik yo'qligini tekshir.
- Ovoz: petlichka yoki yo'naltirilgan mikrofon, xona akustikasi; ovozni monitor qilish.
- Kadr: 180° qoidasi, ko'z darajasi, B-roll har bir gap uchun rejalashtiriladi.

### Tipik xatolar (qilma)
- Logotip yoki uzun kirish bilan boshlanish.
- Musiqa ovozni bosib ketishi; kadrlar orasida rang sakrashi.
- Subtitrning interfeys ostida qolishi; xato imlo.
"""

PLAYBOOKS: dict[str, str] = {
    "marketolog": MARKETOLOG,
    "smm": SMM,
    "pm": PM,
    "dizayner": DIZAYNER,
    "kopirayter": KOPIRAYTER,
    "analitik": ANALITIK,
    "montajyor": MONTAJYOR,
}


def playbook_for(key: str) -> str:
    body = PLAYBOOKS.get(key, "")
    return f"{body}\n{COMMON_FOOTER}" if body else ""
