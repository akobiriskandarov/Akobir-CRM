# BovariCRM — qo‘ng‘iroqdan buyurtmagacha

Delivery bizneslar uchun sodda CRM. Birinchi mijoz — **Hikari Sushi**. Keyin xuddi shu tizim boshqa bizneslarga
«CRM o‘rnatish + sotuv bo‘limini qurish» xizmati sifatida o‘rnatiladi (har bir biznes — alohida ish oynasi).

Kompyuter brauzeri uchun mo‘ljallangan (kenglik ≥ 1100 px). Bitta havola orqali ochiladi.

## Hisoblar

| Hisob | Nimalarni ko‘radi va boshqaradi |
|---|---|
| **Operator** | 📞 Qo‘ng‘iroqlar (ish oynasi), Faol buyurtmalar, Buyurtmalar tarixi, Mijozlar bazasi, ⚙️ Profil |
| **Asoschi** | O‘z biznesining buyurtmalari, mijozlar bazasi, oylik hisob, menyu va tannarx |
| **Akobir** | Bizneslar va hisoblar, oylik hisob, menyu, ⚙️ integratsiyalar (Twilio, raqamlar, operator raqami, email) |

- **Hisob almashtirish** — yuqori o‘ng burchakdagi menyu. Faqat Akobir ko‘radi va ishlata oladi (server ham tekshiradi).
  Boshqa hisobda ishlayotganda sariq panel chiqadi: «↩ Akobir hisobiga qaytish». Menyuda «Oldingi hisobga qaytish» ham bor.
- **Ro‘yxatdan o‘tish** — faqat birinchi hisob (Akobir) uchun: Telefon, Gmail yoki iCloud. Parolga talab yo‘q.
  Qolgan hisoblarni Akobir «Bizneslar va hisoblar» bo‘limida yaratadi.
- **Ko‘zcha** — parolni ko‘rsatadi / yashiradi.
- **Parolni tiklash** — kod ro‘yxatdan o‘tilgan manzilga boradi: telefon → SMS (Twilio), Gmail/iCloud → email (SMTP).
  Favqulodda holat (SMS/email sozlanmagan bo‘lsa): serverda `python -m bovari_crm reset-password LOGIN YANGI_PAROL`.

## Ish jarayoni

1. Mijoz Instagram/Facebook reklamasidagi qo‘ng‘iroq tugmasini bosadi → Twilio raqamiga tushadi.
2. Twilio CRM’ga xabar beradi → CRM raqamni mijozlar bazasiga saqlaydi (buyurtma bo‘lmasa ham) va qo‘ng‘iroqni
   operator telefoniga yo‘naltiradi. Operator ekranida ovozli signal, raqam va (agar saqlangan bo‘lsa) ism chiqadi:
   **«Assalomu alaykum, Jasur aka!»**
3. Operator ism, murojaat (aka/opa) va Instagram @nikni yozadi, menyudan set/rollni bosadi → savat, + / −, jami summa.
   «↻ Takrorlash» — oldingi buyurtmani bir bosishda savatga qo‘yadi.
4. Holat: **Buyurtma qildi** (faol buyurtmalarga) · **Buyurtma qilmadi** · **Bekor qilindi** · **Yetkazildi va to‘landi** (tarixga).
   Faol buyurtmalar kartasida vaqt hisoblagichi bor: 45 daqiqadan keyin sariq, 75 daqiqadan keyin qizil.

Mijozlar bazasi telefon kontaktlaridek: bitta raqam — bitta kontakt, qayta qo‘ng‘iroqlar shu kontaktga qo‘shiladi.
Ism, telefon yoki @nik bo‘yicha qidiriladi.

## Oylik hisob

```
Bovari foiz haqi = (yetkazilgan va to‘langan buyurtmalar tushumi − mahsulot tannarxi) × foiz
Jami xizmat haqi = Fiks (3.000.000 so‘m) + Bovari foiz haqi
```

- Foiz va fiks har bir biznes uchun «Bizneslar va hisoblar»da o‘zgartiriladi (standart: 3.000.000 so‘m va 5%).
- Tannarxni asoschi tasdiqlaydi («Menyu va tannarx»). Operator tannarxni ko‘rmaydi.
- Har bir buyurtmada narx va tannarx **o‘sha paytdagi qiymatda** saqlanadi — menyu o‘zgarsa, o‘tgan oylar buzilmaydi.
- Marja manfiy bo‘lsa, foiz haqi 0 deb olinadi. Oy chegarasi Toshkent vaqti bo‘yicha.
- Qo‘shimcha: qo‘ng‘iroqlar, o‘tkazib yuborilganlar, yangi kontaktlar, o‘rtacha chek, manbalar (Instagram/Facebook), top mahsulotlar.
  «Chop etish / PDF» tugmasi bilan asoschiga yuborish mumkin.

## Serverga o‘rnatish (telefondan ham bo‘ladi)

Twilio qo‘ng‘iroq haqida xabarni internetdagi manzilga yuboradi, shuning uchun CRM serverda turishi kerak.

**Render.com (eng oson):**
1. render.com → GitHub bilan kiring → **New → Blueprint** → `akobir-crm` reposini tanlang.
   `render.yaml` o‘zi hammasini sozlaydi (Docker, 1 GB disk — baza shu yerda saqlanadi).
2. Disk faqat pullik rejada ishlaydi (Starter). Bepul rejada har qayta ishga tushganda baza o‘chib ketadi — **bepulini ishlatmang**.
3. Tayyor havola (`https://bovari-crm.onrender.com` kabi) → oching → Ro‘yxatdan o‘tish → Akobir hisobi.

**VPS / Docker:** `docker compose up -d --build bovari-crm` → `http://server:8000` (HTTPS uchun oldiga Caddy/Nginx qo‘ying).

**Lokal sinov:** `pip install -r requirements-crm.txt && python -m bovari_crm demo && python -m bovari_crm`
→ http://localhost:8000 (demo loginlar: `+998900000001` / `demo` — Akobir, `…02` asoschi, `…03` operator).

| O‘zgaruvchi | Standart | Izoh |
|---|---|---|
| `CRM_DB_PATH` | `data/bovari_crm.db` | SQLite baza |
| `PORT` | `8000` | |
| `CRM_PUBLIC_URL` | — | Tashqi manzil (⚙️ dan ham kiritiladi) |
| `CRM_SECURE_COOKIES` | `false` | HTTPS’da `true` |

## Hikari’da birinchi haqiqiy qo‘ng‘iroq — tekshiruv ro‘yxati

1. ⚙️ → Twilio: Account SID, Auth Token, CRM manzili (Public URL) → Saqlash.
2. Twilio Console → Phone Numbers → raqam → «A call comes in» → Webhook → ⚙️ dagi **Voice webhook** URL → POST.
3. ⚙️ → Kiruvchi raqamlar: Twilio raqamini «Hikari Sushi» + «Instagram reklama» ga ulang.
4. ⚙️ → Operator raqamlari: Hikari operatorining telefoni.
5. Bizneslar va hisoblar → Operator hisobini yarating. Menyu va tannarx → set/rollarni kiriting.
6. Operator kompyuterida CRM’ni oching → «🔔 Bildirishnomalarni yoqish».
7. O‘z telefoningizdan Twilio raqamiga qo‘ng‘iroq qiling: operator telefoni jiringlashi va CRM’da raqam chiqishi kerak.
8. Ism yozing → buyurtma bering → «Yetkazildi va to‘landi» → Oylik hisobda summa ko‘rinishi kerak.

Twilio Auth Token kiritilgandan keyin CRM har bir Twilio so‘rovining imzosini tekshiradi (soxta qo‘ng‘iroq yozib bo‘lmaydi).
Shuning uchun Public URL Twilio’dagi webhook manzili bilan **aynan bir xil** bo‘lishi kerak.

## Muhim risklar (o‘rnatishdan oldin o‘qing)

1. **O‘zbekiston raqami.** Twilio odatda +998 raqam sotmaydi — Console → Buy a number’da tekshiring. Xorijiy (+1, +44)
   raqamga mijoz xalqaro tarifda qo‘ng‘iroq qiladi: qimmat va ishonchsiz ko‘rinadi, reklama konversiyasi tushadi.
   Twilio’ni **sinov** uchun ishlating; Hikari hajmida mahalliy virtual ATS (+998, webhook bilan) yaxshiroq.
   CRM bunga tayyor: ⚙️ → «Boshqa ATS» webhook manzili (`from`, `to`, ixtiyoriy `call_id`, `status`).
2. **Yo‘naltirish narxi.** Twilio qo‘ng‘iroqni operatorning O‘zbekiston mobil raqamiga xalqaro tarifda yo‘naltiradi.
   Narxni Twilio Pricing → Voice → Uzbekistan’da oldindan hisoblang (oyiga qo‘ng‘iroq soni × o‘rtacha daqiqa).
3. **Operator ekranidagi raqam.** «Mijoz raqami ko‘rinsin» rejimida ba‘zi operatorlar xorijdan kelgan caller ID’ni
   almashtiradi. Shunda ham mijoz raqami CRM’da baribir chiqadi; kerak bo‘lsa ⚙️ da «Twilio raqami ko‘rinsin»ga o‘ting.
4. **Bitta operator.** Hozir qo‘ng‘iroq bitta raqamga yo‘naltiriladi. Operator band bo‘lsa — qo‘ng‘iroq «O‘tkazib
   yuborildi» bo‘lib CRM’da qoladi va operator qayta qo‘ng‘iroq qiladi. Ikkinchi operator — keyingi bosqich.
