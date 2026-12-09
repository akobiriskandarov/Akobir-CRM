'use strict';
/* BovariCRM — bitta sahifali interfeys (kompyuter uchun). Freymvorksiz, oddiy DOM. */

// ------------------------------------------------------------------ til (o'zbekcha / ruscha)
// Interfeys o'zbekcha yozilgan; ruscha tanlansa har bir matn tr() orqali tarjima qilinadi.
const LANG_KEY = 'bcrm_lang';
let LANG = (() => { try { return localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'uz'; } catch (e) { return 'uz'; } })();
document.documentElement.lang = LANG;
const normQ = (s) => s.replace(/['’ʼʻ`]/g, '‘');
const RU = {
  // umumiy
  'BovariCRM': 'BovariCRM',
  'Qo‘ng‘iroqdan buyurtmagacha — bitta oynada': 'От звонка до заказа — в одном окне',
  'Tizimga kiring': 'Войдите в систему',
  'Maydonlarni to‘g‘ri to‘ldiring': 'Заполните поля правильно',
  'hozirgina': 'только что',
  'Saqlash': 'Сохранить', 'Saqlandi': 'Сохранено', 'Bekor': 'Отмена', 'Yopish': 'Закрыть', 'O‘chirish': 'Удалить',
  'Ochish': 'Открыть', 'Yaratish': 'Создать', 'Tozalash': 'Очистить', 'Nusxa': 'Копировать', 'Nusxalandi': 'Скопировано',
  'Nusxalab bo‘lmadi — qo‘lda belgilang': 'Не удалось скопировать — выделите вручную', 'Yoqish': 'Включить',
  'Topilmadi': 'Не найдено', 'Hech narsa topilmadi': 'Ничего не найдено', '🔍 Qidirish': '🔍 Поиск', 'Hammasi': 'Все',
  'Kunduzgi / tungi rejim': 'Дневной / ночной режим', 'Kunduzgi yoki tungi rejim': 'Дневной или ночной режим',
  'Tilni almashtirish': 'Сменить язык', 'Chiqish': 'Выйти',
  // kirish
  'Kirish': 'Войти', '← Kirish': '← Вход', '← Kirishga qaytish': '← Вернуться ко входу',
  'Ro‘yxatdan o‘tish': 'Регистрация', 'Login': 'Логин', 'Parol': 'Пароль',
  'Login (telefon, Gmail yoki iCloud)': 'Логин (телефон, Gmail или iCloud)', 'Telefon, Gmail yoki iCloud': 'Телефон, Gmail или iCloud',
  '+998 90 123 45 67 yoki email': '+998 90 123 45 67 или email', 'Telefon yoki email': 'Телефон или email',
  'Parolni unutdingizmi?': 'Забыли пароль?', 'Parolni ko‘rsatish': 'Показать пароль', 'Parolni yashirish': 'Скрыть пароль',
  'Bu birinchi va asosiy — Akobir hisobi. Operator va asoschi hisoblarini keyin CRM ichida o‘zingiz yaratasiz.':
    'Это первый и главный аккаунт — аккаунт Акобира. Аккаунты оператора и основателя вы создадите позже внутри CRM.',
  '📱 Telefon': '📱 Телефон', '✉️ Gmail': '✉️ Gmail', ' iCloud': ' iCloud', '✉️ Email': '✉️ Email',
  'Telefon raqam': 'Номер телефона', 'Gmail manzil': 'Адрес Gmail', 'iCloud manzil': 'Адрес iCloud',
  'Ism-familiya': 'Имя и фамилия', 'Akobir Iskandarov': 'Акобир Искандаров', 'Istalgan parol': 'Любой пароль',
  'Parol (uzunlik va belgi talabi yo‘q)': 'Пароль (без требований к длине и символам)', 'Saqlash va kirish': 'Сохранить и войти',
  'Parolni tiklash': 'Восстановление пароля', 'Kod yuborish': 'Отправить код', 'Kodni kiriting': 'Введите код',
  'Kodni qayta yuborish': 'Отправить код повторно', 'Tasdiqlash kodi': 'Код подтверждения',
  'Yangi parol (talab yo‘q)': 'Новый пароль (без требований)', 'Parolni saqlash': 'Сохранить пароль', 'Parol yangilandi': 'Пароль обновлён',
  'Ro‘yxatdan o‘tgan telefon yoki email’ni kiriting. Kod telefonga SMS, Gmail/iCloud’ga email bo‘lib keladi.':
    'Введите телефон или email, указанный при регистрации. Код придёт SMS на телефон или письмом на Gmail/iCloud.',
  'Parolni tiklash kodi shu loginga keladi: ': 'Код восстановления пароля придёт на этот логин: ',
  '16 belgili ilova paroli': '16-значный пароль приложения', '↻ Yangilash': '↻ Обновить', 'marjadan': 'от маржи', 'oylik': 'ежемесячно',
  '— ochish': '— открыть',
  // rollar, holatlar, manbalar
  'Akobir (administrator)': 'Акобир (администратор)', 'Akobir': 'Акобир', 'Asoschi': 'Основатель', 'Operator': 'Оператор',
  'Buyurtma qildi': 'Заказал', 'Buyurtma qilmadi': 'Не заказал', 'Bekor qilindi': 'Отменён', 'Yetkazildi va to‘landi': 'Доставлен и оплачен',
  'Jiringlayapti': 'Звонит', 'Gaplashildi': 'Разговор состоялся', 'O‘tkazib yuborildi': 'Пропущен',
  'Instagram reklama': 'Реклама в Instagram', 'Facebook reklama': 'Реклама в Facebook', 'Asosiy raqam': 'Основной номер',
  'Boshqa': 'Другое', 'Qo‘lda': 'Вручную', 'Asosiy': 'Основной', 'Setlar': 'Сеты', 'Rollar': 'Роллы',
  // menyu (navigatsiya)
  '📞 Qo‘ng‘iroqlar': '📞 Звонки', 'Faol buyurtmalar': 'Активные заказы', 'Buyurtmalar tarixi': 'История заказов',
  'Mijozlar bazasi': 'База клиентов', '⚙️ Profil': '⚙️ Профиль', 'Oylik hisob': 'Месячный отчёт', 'Menyu va tannarx': 'Меню и себестоимость',
  '⚙️ Sozlamalar': '⚙️ Настройки', 'Bizneslar': 'Бизнесы', 'Barcha bizneslar': 'Все бизнесы',
  'Qo‘ng‘iroq': 'Звонки', 'Faol': 'Активные', 'Tarix': 'История', 'Mijozlar': 'Клиенты', 'Hisob': 'Отчёт', 'Menyu': 'Меню', 'Sozlama': 'Настройки',
  // hisob menyusi
  'Mening hisobim': 'Мой аккаунт', 'Hisobga o‘tish · faqat sizga ko‘rinadi': 'Переход в аккаунт · видно только вам',
  'Oldingi hisobga qaytish': 'Вернуться в предыдущий аккаунт', '↩ Akobir hisobiga qaytish': '↩ Вернуться в аккаунт Акобира',
  '👁 Siz hozir ': '👁 Сейчас вы работаете в аккаунте ', ' hisobida ishlayapsiz. Bu rejimni faqat siz ko‘rasiz.': '. Этот режим видите только вы.',
  '→ Hisobga o‘tish': '→ Перейти в аккаунт',
  // qo'ng'iroqlar / ish oynasi
  'Kiruvchi qo‘ng‘iroqlar': 'Входящие звонки', 'Hozircha yangi qo‘ng‘iroq yo‘q.': 'Пока новых звонков нет.',
  'Mijoz qo‘ng‘iroq qilishi bilan shu yerda chiqadi va ovozli signal beriladi.': 'Как только клиент позвонит, он появится здесь и прозвучит сигнал.',
  'Qo‘ng‘iroq tizimdan tashqari keldimi? Raqamni yozing:': 'Звонок поступил мимо системы? Введите номер:',
  'Mijoz raqami: 90 123 45 67': 'Номер клиента: 90 123 45 67', '🛵 Buyurtma ochish': '🛵 Открыть заказ',
  'Qo‘ng‘iroq kelganda mijoz kartasi shu yerda ochiladi': 'При звонке здесь откроется карточка клиента',
  'Chapdagi ro‘yxatdan qo‘ng‘iroqni bosing yoki raqamni qo‘lda kiriting.': 'Нажмите на звонок в списке слева или введите номер вручную.',
  '🔔 Bildirishnomalarni yoqish': '🔔 Включить уведомления', 'Ro‘yxatdan olib tashlash': 'Убрать из списка',
  'Yangi mijoz': 'Новый клиент', 'Yangi mijoz ': 'Новый клиент ', 'Ismsiz': 'Без имени', 'Ismsiz mijoz': 'Клиент без имени',
  'Assalomu alaykum, ': 'Ассалому алейкум, ', '— ismini so‘rang va pastga yozing': '— спросите имя и запишите ниже',
  'Mijoz ismi': 'Имя клиента', 'Murojaat': 'Обращение', 'Ism': 'Имя', 'Izoh': 'Комментарий',
  '@instagram_nik': '@instagram_ник', 'Izoh: manzil, allergiya, odatiy buyurtma…': 'Комментарий: адрес, аллергия, обычный заказ…',
  'Oxirgi buyurtmalar': 'Последние заказы', '↻ Takrorlash': '↻ Повторить', 'Buyurtma yo‘q': 'Заказов нет',
  'Jami xarid: ': 'Всего покупок: ', 'Jami xarid': 'Всего покупок', 'Qo‘ng‘iroqlar: ': 'Звонков: ',
  'Menyudan set yoki rollni bosing — savatga tushadi.': 'Нажмите на сет или ролл в меню — он попадёт в корзину.',
  'Menyu bo‘sh. Asoschi yoki Akobir «Menyu va tannarx» bo‘limida set va rollarni kiritadi.':
    'Меню пустое. Основатель или Акобир добавляет сеты и роллы в разделе «Меню и себестоимость».',
  'Savat': 'Корзина', 'Manzil (ixtiyoriy)': 'Адрес (необязательно)', 'Izoh: vaqt, to‘lov turi…': 'Комментарий: время, способ оплаты…',
  'Jami': 'Итого', 'Rasmiylashtirish ↓': 'Оформить ↓', '🛵 Buyurtma qildi': '🛵 Заказал', '✅ Yetkazildi va to‘landi': '✅ Доставлен и оплачен',
  '💾 Saqlash (faol qoladi)': '💾 Сохранить (останется активным)', 'Tahrirni bekor qilish': 'Отменить редактирование',
  'Buyurtmani saqlash uchun avval mijozni tanlang.': 'Чтобы сохранить заказ, сначала выберите клиента.',
  'Yangi qo‘ng‘iroq — BovariCRM': 'Новый звонок — BovariCRM', '📞 Qo‘ng‘iroq! — BovariCRM': '📞 Звонок! — BovariCRM',
  'Holat yangilandi': 'Статус обновлён',
  // faol / tarix
  'Hozir ishlanayotgan buyurtma yo‘q.': 'Сейчас нет заказов в работе.', '✎ Tahrirlash': '✎ Редактировать',
  'Barcha holatlar': 'Все статусы', 'Bu filtr bo‘yicha yozuv yo‘q': 'По этому фильтру записей нет',
  '🔍 Ism, telefon, @nik yoki №': '🔍 Имя, телефон, @ник или №', 'Sana': 'Дата', 'Mijoz': 'Клиент', 'Mahsulotlar': 'Товары',
  'Summa': 'Сумма', 'Marja': 'Маржа', 'Holat': 'Статус', 'Operator: ': 'Оператор: ', 'Yetkazilgan: ': 'Доставлено: ',
  '🖨 Chop etish / PDF': '🖨 Печать / PDF',
  // mijozlar
  '🔍 Ism, telefon yoki @nik bo‘yicha qidirish': '🔍 Поиск по имени, телефону или @нику', '+ Kontakt': '+ Контакт',
  'Kontakt qo‘shish': 'Добавить контакт', 'Telefon': 'Телефон', 'Instagram': 'Instagram', 'Facebook': 'Facebook', 'Gmail': 'Gmail',
  'Manba': 'Источник', 'Oxirgi qo‘ng‘iroq': 'Последний звонок', 'Qo‘ng‘iroqlar': 'Звонки', 'Buyurtmalar': 'Заказы',
  'Bitta raqam — bitta kontakt. Qayta qo‘ng‘iroqlar shu kontaktga qo‘shiladi.': 'Один номер — один контакт. Повторные звонки добавляются к этому контакту.',
  'Hozircha kontakt yo‘q. Har bir yangi qo‘ng‘iroq avtomatik shu yerga saqlanadi.': 'Контактов пока нет. Каждый новый звонок автоматически сохраняется здесь.',
  'Qo‘ng‘iroq yozuvi yo‘q': 'Звонков нет',
  // oylik hisob
  'Tushum': 'Выручка', 'Mahsulot tannarxi': 'Себестоимость товаров', 'Fiks xizmat haqi': 'Фиксированная оплата',
  'Jami xizmat haqi': 'Итого к оплате', 'fiks + foiz': 'фикс + процент', 'asoschi tasdiqlagan tannarx bo‘yicha': 'по себестоимости, утверждённой основателем',
  'Bovari foiz haqi = (yetkazilgan va to‘langan buyurtmalar tushumi − mahsulot tannarxi) × ':
    'Процент Bovari = (выручка доставленных и оплаченных заказов − себестоимость товаров) × ',
  '.  Jami = ': '.  Итого = ', 'O‘rtacha chek': 'Средний чек', 'Konversiya (yetkazildi / barcha yozuvlar)': 'Конверсия (доставлено / все записи)',
  'Noyob qo‘ng‘iroq qiluvchilar': 'Уникальные звонящие', 'Noyob': 'Уникальные', 'O‘tkazib yuborilgan': 'Пропущенные',
  'Yangi kontaktlar': 'Новые контакты', 'Manbalar bo‘yicha qo‘ng‘iroqlar': 'Звонки по источникам', 'Eng ko‘p sotilgan': 'Самые продаваемые',
  'Bu oy qo‘ng‘iroq yo‘q': 'В этом месяце звонков нет', 'Bu oy yetkazilgan buyurtma yo‘q': 'В этом месяце доставленных заказов нет',
  'Mahsulot': 'Товар', 'Soni': 'Кол-во', 'Biznes': 'Бизнес',
  // menyu
  'Menyu bo‘sh. Yuqoridan birinchi set yoki rollni qo‘shing.': 'Меню пустое. Добавьте первый сет или ролл сверху.',
  'Masalan: Filadelfiya set (24 dona)': 'Например: Филадельфия сет (24 шт.)', 'Kategoriya': 'Категория', 'Nomi': 'Название',
  'Sotuv narxi': 'Цена продажи', 'Tannarx': 'Себестоимость', '+ Qo‘shish': '+ Добавить',
  'Tannarxni asoschi tasdiqlaydi. Operator tannarxni ko‘rmaydi. Har bir buyurtmada narx va tannarx o‘sha paytdagi qiymatda saqlanadi — keyin o‘zgartirsangiz, o‘tgan oylar hisobi buzilmaydi.':
    'Себестоимость утверждает основатель. Оператор себестоимость не видит. В каждом заказе цена и себестоимость сохраняются на момент заказа — если позже их изменить, отчёты прошлых месяцев не исказятся.',
  // bizneslar va hisoblar
  'Bizneslar va hisoblar': 'Бизнесы и аккаунты', 'Bizneslar (har birining buyurtmalari, mijozlari va hisoboti alohida saqlanadi)':
    'Бизнесы (заказы, клиенты и отчёт каждого хранятся отдельно)', '+ Yangi biznes': '+ Новый бизнес',
  'Keyingi mijozingizga CRM o‘rnatganda shu yerda alohida ish oynasi ochasiz. Standart: fiks 3.000.000 so‘m, 5%.':
    'Когда будете внедрять CRM следующему клиенту, откройте здесь для него отдельное рабочее пространство. Стандарт: фикс 3.000.000 сум, 5%.',
  'Biznes nomi': 'Название бизнеса', 'Yangi biznes nomi': 'Название нового бизнеса', 'Biznes qo‘shish': 'Добавить бизнес', 'Biznes qo‘shildi': 'Бизнес добавлен',
  'Fiks xizmat haqi, so‘m': 'Фиксированная оплата, сум', 'Bovari foizi (marjadan), %': 'Процент Bovari (от маржи), %',
  'Operator telefoni (qo‘ng‘iroq shu yerga yo‘naltiriladi)': 'Телефон оператора (звонок переадресуется сюда)',
  'Hisoblar': 'Аккаунты', '+ Hisob qo‘shish': '+ Добавить аккаунт', 'Yangi hisob': 'Новый аккаунт', 'Hisob №': 'Аккаунт №',
  'Usul': 'Способ', 'Rol': 'Роль', 'Hozir faol': 'Сейчас в работе', 'O‘chirilgan': 'Отключён', 'Biznessiz': 'Без бизнеса',
  'Yangi parol (o‘zgartirmasangiz bo‘sh qoldiring)': 'Новый пароль (оставьте пустым, если не меняете)',
  // sozlamalar
  'Sozlamalar': 'Настройки', 'Sozlamalar va integratsiyalar': 'Настройки и интеграции', 'Hisob raqami': 'Номер аккаунта',
  'Ro‘yxatdan o‘tish usuli': 'Способ регистрации', 'Parolni o‘zgartirish': 'Изменение пароля', 'Parolni almashtirish': 'Сменить пароль',
  'Joriy parol': 'Текущий пароль', 'Yangi parol': 'Новый пароль', 'Parol o‘zgardi': 'Пароль изменён',
  'Parolni tiklash kodi shu manzilga keladi: telefonga — SMS, Gmail/iCloud’ga — email.': 'Код восстановления пароля придёт на этот адрес: на телефон — SMS, на Gmail/iCloud — письмом.',
  'Integratsiyalar — faqat Akobir ko‘radi': 'Интеграции — видит только Акобир', '📞 Telefoniya — Twilio': '📞 Телефония — Twilio',
  'Twilio Console → Account Info': 'Twilio Console → Account Info', 'Account SID': 'Account SID', 'Auth Token': 'Auth Token',
  'SMS jo‘natuvchi raqam (parol tiklash kodi uchun)': 'Номер отправителя SMS (для кода восстановления пароля)',
  'Operator telefonida ko‘rinadigan raqam': 'Номер, который видит оператор', 'Mijoz raqami ko‘rinsin': 'Показывать номер клиента',
  'Twilio raqami ko‘rinsin': 'Показывать номер Twilio', 'CRM manzili (Public URL)': 'Адрес CRM (Public URL)',
  'https://crm.sizning-domen.uz': 'https://crm.vash-domen.uz', 'Voice webhook — Twilio raqamiga qo‘ying': 'Voice webhook — укажите в номере Twilio',
  'Twilio Console → Phone Numbers → Active numbers → raqamni oching.': 'Twilio Console → Phone Numbers → Active numbers → откройте номер.',
  '«Voice Configuration» → «A call comes in» → Webhook → yuqoridagi URL → HTTP POST → Save.': '«Voice Configuration» → «A call comes in» → Webhook → URL выше → HTTP POST → Save.',
  'Sinov: o‘z telefoningizdan Twilio raqamiga qo‘ng‘iroq qiling — operator oynasida raqam chiqishi kerak.':
    'Проверка: позвоните со своего телефона на номер Twilio — номер должен появиться в окне оператора.',
  '📱 Kiruvchi raqamlar va reklama manbalari': '📱 Входящие номера и рекламные источники',
  'Instagram va Facebook reklamasidagi «Qo‘ng‘iroq qilish» tugmasiga shu raqamlarni qo‘ying. Har bir manbaga alohida raqam bersangiz, oylik hisobda qaysi reklama qancha qo‘ng‘iroq olib kelgani ko‘rinadi.':
    'Укажите эти номера в кнопке «Позвонить» в рекламе Instagram и Facebook. Если дать каждому источнику отдельный номер, в месячном отчёте будет видно, сколько звонков принесла каждая реклама.',
  'Hali raqam ulanmagan.': 'Номера ещё не подключены.', 'Raqam': 'Номер', 'Ulangan': 'Подключён', 'Sozlanmagan': 'Не настроено',
  'Izoh (masalan: Reels kampaniya)': 'Комментарий (например: кампания Reels)', '+ Ulash': '+ Подключить', 'Raqam ulandi': 'Номер подключён',
  'Raqam uzilsinmi?': 'Отключить номер?',
  'Pastda shu raqamni biznesga va manbaga (Instagram/Facebook) biriktiring.': 'Ниже привяжите этот номер к бизнесу и источнику (Instagram/Facebook).',
  '🎧 Operator raqamlari': '🎧 Номера операторов', 'Kiruvchi qo‘ng‘iroq shu raqamga yo‘naltiriladi.': 'Входящий звонок переадресуется на этот номер.',
  'Biznes kartasida operator telefonini kiriting — qo‘ng‘iroq o‘sha telefonga yo‘naltiriladi.': 'Укажите телефон оператора в карточке бизнеса — звонок будет переадресован на него.',
  '✉️ Email (parol tiklash kodlari uchun)': '✉️ Email (для кодов восстановления пароля)', 'SMTP server': 'SMTP-сервер', 'Port': 'Порт',
  'Login (email)': 'Логин (email)', 'Ilova paroli (App password)': 'Пароль приложения (App password)', 'Jo‘natuvchi (ixtiyoriy)': 'Отправитель (необязательно)',
  'Gmail: Google hisobi → Xavfsizlik → 2 bosqichli tasdiqlash → Ilova parollari. iCloud: appleid.apple.com → Ilova uchun parollar.':
    'Gmail: аккаунт Google → Безопасность → Двухэтапная аутентификация → Пароли приложений. iCloud: appleid.apple.com → Пароли приложений.',
  'Test uchun: email yoki telefon': 'Для теста: email или телефон', 'Test yuborish': 'Отправить тест', 'Test yuborildi ✅': 'Тест отправлен ✅',
  '🔌 Boshqa ATS / Instagram va Facebook': '🔌 Другая АТС / Instagram и Facebook',
  'Agar keyinchalik mahalliy (+998) virtual ATS ishlatsangiz (OnlinePBX, Sipuni va h.k.), kiruvchi qo‘ng‘iroq haqida shu manzilga so‘rov yuborilsin: from, to (va ixtiyoriy call_id, status).':
    'Если позже будете использовать местную (+998) виртуальную АТС (OnlinePBX, Sipuni и т. п.), пусть она отправляет запрос о входящем звонке на этот адрес: from, to (и необязательно call_id, status).',
  'Instagram va Facebook reklamalari CRM’ga raqam orqali ulanadi: reklamadagi qo‘ng‘iroq tugmasi → yuqoridagi raqam → CRM manbani avtomatik belgilaydi.':
    'Реклама в Instagram и Facebook подключается к CRM через номер: кнопка звонка в рекламе → номер выше → CRM автоматически определяет источник.',
  'bovari@gmail.com': 'bovari@gmail.com',
  // server xatolari
  'Bu bo‘lim sizning hisobingiz uchun yopiq': 'Этот раздел закрыт для вашего аккаунта', 'Hisob biznesga biriktirilmagan': 'Аккаунт не привязан к бизнесу',
  'Biznes topilmadi': 'Бизнес не найден', 'Avval biznes qo‘shing': 'Сначала добавьте бизнес',
  'Ro‘yxatdan o‘tish yopiq. Hisobni Akobir yaratadi.': 'Регистрация закрыта. Аккаунт создаёт Акобир.',
  'Telefon raqam kiriting': 'Введите номер телефона', 'Gmail manzil kiriting (…@gmail.com)': 'Введите адрес Gmail (…@gmail.com)',
  'iCloud manzil kiriting (…@icloud.com)': 'Введите адрес iCloud (…@icloud.com)', 'Login yoki parol noto‘g‘ri': 'Неверный логин или пароль',
  'Juda ko‘p urinish. 5 daqiqadan keyin qayta urinib ko‘ring.': 'Слишком много попыток. Попробуйте снова через 5 минут.',
  'Hisob o‘chirilgan. Akobirga murojaat qiling.': 'Аккаунт отключён. Обратитесь к Акобиру.',
  'Juda ko‘p so‘rov. 15 daqiqadan keyin urinib ko‘ring.': 'Слишком много запросов. Попробуйте через 15 минут.',
  'Kod noto‘g‘ri yoki muddati o‘tgan': 'Код неверный или истёк', 'Urinishlar tugadi. Yangi kod so‘rang.': 'Попытки закончились. Запросите новый код.',
  'Kod noto‘g‘ri': 'Неверный код', 'Hisob almashtirish faqat Akobir uchun': 'Переключать аккаунты может только Акобир',
  'Hisob topilmadi': 'Аккаунт не найден', 'Joriy parol noto‘g‘ri': 'Текущий пароль неверный', 'Biznes nomini kiriting': 'Введите название бизнеса',
  'Biznes nomi bo‘sh bo‘lmasin': 'Название бизнеса не должно быть пустым', 'Login, parol va rolni kiriting': 'Введите логин, пароль и роль',
  'Akobir hisobi bitta bo‘ladi': 'Аккаунт Акобира может быть только один', 'Biznesni tanlang': 'Выберите бизнес', 'Bu login band': 'Этот логин занят',
  'Akobir hisobini o‘zgartirib bo‘lmaydi': 'Аккаунт Акобира нельзя изменить', 'Akobir hisobini o‘chirib bo‘lmaydi': 'Аккаунт Акобира нельзя удалить',
  'Mahsulot nomini kiriting': 'Введите название товара', 'Mahsulot topilmadi': 'Товар не найден', 'Nomi bo‘sh bo‘lmasin': 'Название не должно быть пустым',
  'Mijoz topilmadi': 'Клиент не найден', 'Telefon raqamni kiriting': 'Введите номер телефона', 'Telefon raqam noto‘g‘ri': 'Неверный номер телефона',
  'Bu raqam bilan kontakt allaqachon bor': 'Контакт с этим номером уже существует', 'Qo‘ng‘iroq topilmadi': 'Звонок не найден',
  'Menyuda bunday mahsulot yo‘q': 'Такого товара нет в меню', 'Oy formati: YYYY-MM': 'Формат месяца: ГГГГ-ММ',
  'Mijoz boshqa biznesga tegishli': 'Клиент относится к другому бизнесу', 'Mijoz telefonini kiriting': 'Введите телефон клиента',
  'Savat bo‘sh — mahsulot tanlang': 'Корзина пуста — выберите товар', 'Buyurtma topilmadi': 'Заказ не найден',
  'Yetkazilgan buyurtma tarkibini faqat asoschi yoki Akobir o‘zgartiradi': 'Состав доставленного заказа может менять только основатель или Акобир',
  'Noto‘g‘ri rejim': 'Неверный режим', 'Raqam noto‘g‘ri': 'Неверный номер', 'Bu raqam allaqachon ulangan': 'Этот номер уже подключён',
  'Raqam hech bir biznesga ulanmagan': 'Номер не привязан ни к одному бизнесу', 'Email noto‘g‘ri': 'Неверный email',
  'Twilio SMS sozlanmagan (Account SID, Auth Token, SMS jo‘natuvchi raqam)': 'Twilio SMS не настроен (Account SID, Auth Token, номер отправителя SMS)',
  'Email (SMTP) sozlanmagan': 'Email (SMTP) не настроен', 'Mijozni tanlang': 'Выберите клиента', 'Parolni kiriting': 'Введите пароль',
  'Demo rejimda SMS/email yuborilmaydi — bu haqiqiy serverda ishlaydi.': 'В демо-режиме SMS/email не отправляются — это работает на реальном сервере.',
  'Demo’da ro‘yxatdan o‘tish yopiq — tayyor hisoblar bilan kiring.': 'В демо регистрация закрыта — войдите через готовые аккаунты.',
  // demo panel
  'DEMO rejim': 'Демо-режим', 'Server va Twilio yo‘q: hammasi shu brauzerda. Narxlar shartli.': 'Без сервера и Twilio: всё работает в этом браузере. Цены условные.',
  'Tez kirish (parol: demo)': 'Быстрый вход (пароль: demo)',
  'Demo: Akobir hisobi sizning loginingiz va parolingiz bilan ochiladi. Demo ma’lumotlar saqlanib qoladi.': 'Демо: аккаунт Акобира откроется с вашим логином и паролем. Демо-данные сохранятся.',
  'Ko‘rinish': 'Вид', '🖥 Kompyuter versiyasi': '🖥 Версия для компьютера', '📱 Telefon versiyasi': '📱 Мобильная версия',
  'Telefonni yotqizsangiz, yirikroq ko‘rinadi.': 'Если повернуть телефон горизонтально, будет крупнее.', 'Twilio o‘rniga': 'Вместо Twilio',
  '📞 Jasur aka qo‘ng‘iroq qiladi': '📞 Звонит Жасур ака', '📞 Yangi mijoz qo‘ng‘iroq qiladi': '📞 Звонит новый клиент',
  '↺ Demo ma’lumotlarni tiklash': '↺ Сбросить демо-данные', 'Demo boshidan boshlandi': 'Демо начато заново',
  'Jasur aka qo‘ng‘iroq qilyapti… (2–3 soniyada chiqadi)': 'Звонит Жасур ака… (появится через 2–3 секунды)',
};
const RU_N = {}; for (const k of Object.keys(RU)) RU_N[normQ(k)] = RU[k];
function plural(n, one, few, many) { n = Math.abs(n) % 100; const d = n % 10; if (n > 10 && n < 20) return many; if (d === 1) return one; if (d >= 2 && d <= 4) return few; return many; }
const RU_PAT = [
  [/^(\d+) ta kontakt$/, (m) => `${m[1]} ${plural(+m[1], 'контакт', 'контакта', 'контактов')}`],
  [/^(\d+) daq oldin$/, (m) => `${m[1]} мин назад`],
  [/^(\d+) soat oldin$/, (m) => `${m[1]} ч назад`],
  [/^⏱ (\d+) daq$/, (m) => `⏱ ${m[1]} мин`],
  [/^(\d+)-qo‘ng‘iroq$/, (m) => `${m[1]}-й звонок`],
  [/^#(\d+): (.+)$/, (m) => `#${m[1]}: ${tr(m[2])}`],
  [/^Buyurtma #(\d+)$/, (m) => `Заказ #${m[1]}`],
  [/^Buyurtma #(\d+) bekor qilinsinmi\?$/, (m) => `Отменить заказ #${m[1]}?`],
  [/^Buyurtma #(\d+) — tahrir$/, (m) => `Заказ #${m[1]} — редактирование`],
  [/^Buyurtma #(\d+): (.+?)( · (.+))?$/, (m) => `Заказ #${m[1]}: ${tr(m[2])}${m[3] || ''}`],
  [/^Hisob: (.+) \(([^()]+(?:\([^()]*\))?)\)$/, (m) => `Аккаунт: ${tr(m[1])} (${tr(m[2])})`],
  [/^Hisob (\S+)$/, (m) => `Аккаунт ${m[1]}`],
  [/^tushumning (.+)%$/, (m) => `${m[1]}% от выручки`],
  [/^(\d+) ta yetkazilgan va to‘langan buyurtma$/, (m) => `Доставлено и оплачено заказов: ${m[1]}`],
  [/^Bazaga qo‘shilgan: (.+)$/, (m) => `Добавлен в базу: ${m[1]}`],
  [/^Yaratildi: (.+?)(?: · Yopildi: (.+))?$/, (m) => `Создан: ${m[1]}${m[2] ? ' · Закрыт: ' + m[2] : ''}`],
  [/^Qo‘ng‘iroqlar \((\d+)\)$/, (m) => `Звонки (${m[1]})`],
  [/^Buyurtmalar \((\d+)\)$/, (m) => `Заказы (${m[1]})`],
  [/^(\d+) hisob · (\d+) raqam$/, (m) => `Аккаунтов: ${m[1]} · номеров: ${m[2]}`],
  [/^(\d+) ta yozuv · yetkazilgan: (.+)$/, (m) => `Записей: ${m[1]} · доставлено: ${m[2]}`],
  [/^(\d+) ta · (.+)$/, (m) => `${m[1]} шт. · ${m[2]}`],
  [/^🛒 Savat · (\d+) ta$/, (m) => `🛒 Корзина · ${m[1]} шт.`],
  [/^Bovari foiz haqi \((.+)%\)$/, (m) => `Процент Bovari (${m[1]}%)`],
  [/^(\d+) ta mahsulot menyuda yo‘q — qo‘shilmadi$/, (m) => `Товаров нет в меню: ${m[1]} — не добавлены`],
  [/^(\d+) ta mahsulot menyudan o‘chirilgan — tahrirda ko‘rinmaydi$/, (m) => `Удалено из меню товаров: ${m[1]} — в редактировании не показаны`],
  [/^«(.+)» o‘chirilsinmi\? Tarixdagi buyurtmalar o‘zgarmaydi\.$/, (m) => `Удалить «${m[1]}»? Заказы в истории не изменятся.`],
  [/^DEMO: haqiqiy CRM‘da kod (SMS orqali telefoningizga|emailingizga) keladi \((.+)\)\. Demo‘da kod: (\d+)$/, (m) => `ДЕМО: в реальной CRM код придёт ${m[1].startsWith('SMS') ? 'по SMS на телефон' : 'на email'} (${m[2]}). Код в демо: ${m[3]}`],
  [/^Xatolik \((\d+)\)$/, (m) => `Ошибка (${m[1]})`],
  [/^Demo xatosi: (.+)$/, (m) => `Ошибка демо: ${m[1]}`],
  [/^Yangi raqamdan qo‘ng‘iroq: (.+)$/, (m) => `Звонок с нового номера: ${m[1]}`],
  [/^📞 (.+) · (\+?[\d ]+)$/, (m) => `📞 ${tr(m[1])} · ${m[2]}`],
  [/^(.+) — (Akobir \(administrator\)|Asoschi|Operator)(, .+)?$/, (m) => `${m[1]} — ${tr(m[2])}${m[3] || ''}`],
];
/** Matnni joriy tilga o'giradi (o'zbekcha — o'zgarishsiz). */
function tr(s) {
  if (LANG === 'uz' || s === null || s === undefined) return s;
  s = String(s);
  if (!/[A-Za-z‘’']/.test(s)) return s;
  const lead = s.match(/^\s*/)[0]; const trail = s.slice(lead.length).match(/\s*$/)[0];
  const core = normQ(s.slice(lead.length, s.length - trail.length));
  if (Object.prototype.hasOwnProperty.call(RU_N, core)) return lead + RU_N[core] + trail;
  if (Object.prototype.hasOwnProperty.call(RU_N, normQ(s))) return RU_N[normQ(s)];
  for (const [re, fn] of RU_PAT) { const m = re.exec(core); if (m) return lead + fn(m) + trail; }
  if (core.includes(' · ')) return lead + core.split(' · ').map((p) => tr(p)).join(' · ') + trail;
  return s;
}
function setLang(l) {
  LANG = l; document.documentElement.lang = l;
  try { localStorage.setItem(LANG_KEY, l); } catch (e) { /* */ }
}
function langButton(extra) {
  const b = h('button', { class: 'lang-btn ' + (extra || ''), type: 'button', title: 'Tilni almashtirish', 'aria-label': 'Tilni almashtirish' },
    h('span', { class: LANG === 'uz' ? 'on' : '' }, 'UZ'), h('span', { class: LANG === 'ru' ? 'on' : '' }, 'RU'));
  b.addEventListener('click', () => {
    setLang(LANG === 'uz' ? 'ru' : 'uz');
    const redraw = () => { if (S.me) renderShell(); else renderAuth(); window.dispatchEvent(new Event('bcrm-lang')); };
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !reduce) document.startViewTransition(redraw); else redraw();
  });
  return b;
}

// ------------------------------------------------------------------ yordamchilar
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'class') el.className = v;
      else if (k === 'style') el.style.cssText = v;
      else if (k === 'value') el.value = attrs.disabled ? tr(v) : v;
      else if (['checked', 'disabled', 'selected', 'type'].includes(k)) el[k] = v;
      else if (k === 'placeholder' || k === 'title' || k === 'aria-label') el.setAttribute(k, tr(v));
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  const add = (k) => {
    if (k === null || k === undefined || k === false) return;
    if (Array.isArray(k)) return k.forEach(add);
    el.appendChild(k instanceof Node ? k : document.createTextNode(tr(String(k))));
  };
  kids.forEach(add);
  return el;
}
const $ = (sel) => document.querySelector(sel);
function fill(el, ...kids) { if (typeof el === 'string') el = $(el); if (!el) return; el.replaceChildren(); kids.flat(Infinity).forEach((k) => k && el.appendChild(k instanceof Node ? k : document.createTextNode(tr(String(k))))); }

async function api(method, url, body) {
  const opt = { method, headers: {} };
  if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  const r = await fetch(url, opt);
  let data = null;
  try { data = await r.json(); } catch (e) { /* bo'sh javob */ }
  if (r.status === 401 && !url.startsWith('/api/auth')) { stopPolling(); S.me = null; renderAuth(); throw new Error(tr('Tizimga kiring')); }
  if (!r.ok) {
    let msg = (data && data.detail) || `Xatolik (${r.status})`;
    if (Array.isArray(msg)) msg = 'Maydonlarni to‘g‘ri to‘ldiring';
    throw new Error(tr(msg));
  }
  return data;
}

const money = (n) => (Math.round(Number(n) || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (LANG === 'ru' ? ' сум' : ' so‘m');
const num = (n) => (Math.round(Number(n) || 0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function phoneFmt(p) {
  if (!p) return '';
  const m = /^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(p);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
}
const toDate = (s) => (s ? new Date(s.replace(' ', 'T') + 'Z') : null);
const TZ = 'Asia/Tashkent';
function dt(s) { const d = toDate(s); return d ? d.toLocaleString('ru-RU', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'; }
function tm(s) { const d = toDate(s); return d ? d.toLocaleTimeString('ru-RU', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }) : ''; }
function ago(s) {
  const d = toDate(s); if (!d) return '';
  const m = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (m < 1) return 'hozirgina';
  if (m < 60) return `${m} daq oldin`;
  if (m < 60 * 24) return `${Math.floor(m / 60)} soat oldin`;
  return dt(s);
}
const minsSince = (s) => Math.round((Date.now() - toDate(s).getTime()) / 60000);
function currentMonth() { return new Date().toLocaleDateString('sv-SE', { timeZone: TZ }).slice(0, 7); }
const initials = (n) => (n || '?').trim().split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase();
const SOURCE = { instagram: 'Instagram', facebook: 'Facebook', main: 'Asosiy raqam', other: 'Boshqa', manual: 'Qo‘lda' };
const METHOD = { phone: '📱 Telefon', gmail: '✉️ Gmail', icloud: ' iCloud', email: '✉️ Email' };
const STATUS = { active: 'Buyurtma qildi', not_ordered: 'Buyurtma qilmadi', cancelled: 'Bekor qilindi', delivered: 'Yetkazildi va to‘landi' };
const CATS = { set: 'Setlar', roll: 'Rollar', other: 'Boshqa' };
const CALLST = { ringing: 'Jiringlayapti', answered: 'Gaplashildi', missed: 'O‘tkazib yuborildi' };

function toast(msg, kind, onclick) {
  const t = h('div', { class: 'toast ' + (kind || ''), onclick: () => { if (onclick) onclick(); t.remove(); } }, msg);
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), kind === 'call' ? 15000 : 3500);
}
const fail = (e) => toast(e.message || String(e), 'err');

const EYE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_OFF = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
/** Parol maydoni: ko'zcha bosilsa ko'rinadi, yana bosilsa yashiriladi. */
function pwField(attrs) {
  const input = h('input', Object.assign({ class: 'input', type: 'password', autocomplete: 'current-password' }, attrs));
  const eye = h('button', { type: 'button', class: 'eye', title: 'Parolni ko‘rsatish', 'aria-label': 'Parolni ko‘rsatish' });
  eye.innerHTML = EYE;
  eye.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    eye.innerHTML = show ? EYE_OFF : EYE;
    eye.title = tr(show ? 'Parolni yashirish' : 'Parolni ko‘rsatish');
    input.focus();
  });
  const wrap = h('div', { class: 'pw' }, input, eye);
  wrap.input = input;
  return wrap;
}
const field = (label, control) => h('label', { class: 'field' }, h('span', null, label), control);

function modal(title, body, actions) {
  const ov = h('div', { class: 'overlay center', onclick: (e) => { if (e.target === ov) ov.remove(); } },
    h('div', { class: 'modal stack' }, h('h3', null, title), body, h('div', { class: 'row', style: 'justify-content:flex-end' }, actions)));
  document.body.appendChild(ov);
  const first = ov.querySelector('input,select,textarea'); if (first) setTimeout(() => first.focus(), 30);
  return ov;
}

// ------------------------------------------------------------------ kun / tun rejimi
const THEME_KEY = 'bcrm_theme';
function savedTheme() { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } }
function defaultTheme() {
  const host = document.documentElement.dataset.theme; // ko'rish oynasi bergan rejim (bo'lsa)
  if (host === 'dark' || host === 'light') return host;
  return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function applyTheme(t) { document.documentElement.dataset.ui = t; }
applyTheme(savedTheme() || defaultTheme());
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (!savedTheme()) applyTheme(defaultTheme()); });

const SUN = '<svg class="sun" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const MOON = '<svg class="moon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
function themeButton(extra) {
  const b = h('button', { class: 'theme-btn ' + (extra || ''), type: 'button', title: 'Kunduzgi / tungi rejim', 'aria-label': 'Kunduzgi yoki tungi rejim' });
  b.innerHTML = SUN + MOON;
  b.addEventListener('click', (ev) => {
    const next = document.documentElement.dataset.ui === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* */ }
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { applyTheme(next); return; }
    // yangi rejim tugmadan doira bo'lib yoyiladi
    const r = b.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => applyTheme(next));
    vt.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(.22, 1, .36, 1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  });
  return b;
}

// ------------------------------------------------------------------ holat
const S = {
  me: null, view: null, bizId: null, products: [], live: [], knownCalls: null, pollTimer: null, tick: 0,
  ws: { contact: null, callId: null, cart: new Map(), address: '', note: '', editing: null, cat: 'all', q: '' },
};
const NAV = {
  operator: [['calls', '📞 Qo‘ng‘iroqlar'], ['active', 'Faol buyurtmalar'], ['history', 'Buyurtmalar tarixi'], ['contacts', 'Mijozlar bazasi'], ['settings', '⚙️ Profil']],
  founder: [['active', 'Faol buyurtmalar'], ['history', 'Buyurtmalar tarixi'], ['contacts', 'Mijozlar bazasi'], ['report', 'Oylik hisob'], ['menu', 'Menyu va tannarx'], ['settings', '⚙️ Sozlamalar']],
  admin: [['admin', 'Bizneslar'], ['contacts', 'Mijozlar bazasi'], ['report', 'Oylik hisob'], ['menu', 'Menyu va tannarx'], ['settings', '⚙️ Sozlamalar']],
};
// ruscha yuqori menyu nomlari ixchamroq (sarlavhalar to'liq qoladi)
const NAV_RU = { history: 'История', contacts: 'Клиенты' };
// telefondagi pastki menyu uchun belgi va qisqa nom
const SHORT = { calls: ['📞', 'Qo‘ng‘iroq'], active: ['🛵', 'Faol'], history: ['🗂', 'Tarix'], contacts: ['👥', 'Mijozlar'], report: ['📊', 'Hisob'], menu: ['🍣', 'Menyu'], admin: ['🏢', 'Bizneslar'], settings: ['⚙️', 'Sozlama'] };
const isMobile = () => !document.documentElement.classList.contains('desk') && window.matchMedia('(max-width: 860px)').matches;
const role = () => S.me.user.role;
const bizQ = () => (role() === 'admin' && S.bizId ? `business_id=${S.bizId}` : '');
const withBiz = (url) => { const q = bizQ(); return q ? url + (url.includes('?') ? '&' : '?') + q : url; };

// ------------------------------------------------------------------ kirish / ro'yxatdan o'tish
async function boot() {
  try {
    S.me = await api('GET', '/api/me');
    afterLogin();
  } catch (e) {
    if (!S.me) renderAuth();
  }
}

async function renderAuth(mode) {
  stopPolling();
  let status = { has_admin: true };
  try { status = await api('GET', '/api/auth/status'); } catch (e) { /* tarmoq */ }
  mode = mode || (status.has_admin ? 'login' : 'register');
  const card = h('div', { class: 'auth-card stack' });
  fill('#app', h('div', { class: 'auth-wrap' }, card, h('div', { class: 'auth-tools' }, langButton(), themeButton())));
  const head = h('div', null, h('div', { class: 'brand' }, h('div', { class: 'logo' }, 'B'), 'BovariCRM'),
    h('div', { class: 'muted small' }, 'Qo‘ng‘iroqdan buyurtmagacha — bitta oynada'));
  const err = h('div', { class: 'err' });

  if (mode === 'login') {
    const login = h('input', { class: 'input', placeholder: '+998 90 123 45 67 yoki email', autocomplete: 'username' });
    const pw = pwField({ placeholder: 'Parol' });
    const submit = async (e) => {
      e.preventDefault(); err.textContent = '';
      try { await api('POST', '/api/auth/login', { login: login.value, password: pw.input.value }); S.me = await api('GET', '/api/me'); afterLogin(); } catch (x) { err.textContent = x.message; }
    };
    fill(card, head, h('h2', null, 'Kirish'),
      h('form', { class: 'stack', onsubmit: submit },
        field('Telefon, Gmail yoki iCloud', login), field('Parol', pw), err,
        h('button', { class: 'btn primary block big' }, 'Kirish')),
      h('div', { class: 'row' }, h('button', { class: 'link', onclick: () => renderReset() }, 'Parolni unutdingizmi?'),
        h('div', { class: 'spacer' }),
        (!status.has_admin || status.can_register) && h('button', { class: 'link', onclick: () => renderAuth('register') }, 'Ro‘yxatdan o‘tish')));
    login.focus();
    return;
  }
  // ro'yxatdan o'tish — faqat birinchi (Akobir) hisobi uchun
  let method = 'phone';
  const PH = { phone: '+998 90 123 45 67', gmail: 'ism@gmail.com', icloud: 'ism@icloud.com' };
  const login = h('input', { class: 'input', placeholder: PH.phone, autocomplete: 'username' });
  const name = h('input', { class: 'input', placeholder: 'Akobir Iskandarov', value: 'Akobir' });
  const pw = pwField({ placeholder: 'Istalgan parol', autocomplete: 'new-password' });
  const seg = h('div', { class: 'seg' });
  const loginLabel = h('span', null, 'Telefon raqam');
  const drawSeg = () => fill(seg, ...Object.entries({ phone: '📱 Telefon', gmail: '✉️ Gmail', icloud: ' iCloud' }).map(([k, t]) =>
    h('button', { type: 'button', class: method === k ? 'on' : '', onclick: () => { method = k; login.placeholder = PH[k]; loginLabel.textContent = tr(k === 'phone' ? 'Telefon raqam' : (k === 'gmail' ? 'Gmail manzil' : 'iCloud manzil')); drawSeg(); login.focus(); } }, t)));
  drawSeg();
  const submit = async (e) => {
    e.preventDefault(); err.textContent = '';
    try { await api('POST', '/api/auth/register', { method, login: login.value, password: pw.input.value, full_name: name.value }); S.me = await api('GET', '/api/me'); afterLogin(); } catch (x) { err.textContent = x.message; }
  };
  fill(card, head, h('h2', null, 'Ro‘yxatdan o‘tish'),
    h('div', { class: 'notice' }, status.can_register && status.has_admin
      ? 'Demo: Akobir hisobi sizning loginingiz va parolingiz bilan ochiladi. Demo ma’lumotlar saqlanib qoladi.'
      : 'Bu birinchi va asosiy — Akobir hisobi. Operator va asoschi hisoblarini keyin CRM ichida o‘zingiz yaratasiz.'),
    h('form', { class: 'stack', onsubmit: submit }, seg,
      h('label', { class: 'field' }, loginLabel, login), field('Ism-familiya', name),
      field('Parol (uzunlik va belgi talabi yo‘q)', pw), err,
      h('button', { class: 'btn primary block big' }, 'Ro‘yxatdan o‘tish')),
    h('div', { class: 'small muted' }, 'Parolni tiklash kodi shu manzilga keladi: telefonga — SMS, Gmail/iCloud’ga — email.'),
    status.has_admin && h('button', { class: 'link', onclick: () => renderAuth('login') }, '← Kirish'));
}

function renderReset() {
  const card = $('.auth-card');
  const err = h('div', { class: 'err' });
  const login = h('input', { class: 'input', placeholder: '+998 90 123 45 67 yoki email' });
  const back = h('button', { class: 'link', onclick: () => renderAuth('login') }, '← Kirishga qaytish');
  const head = h('div', null, h('div', { class: 'brand' }, h('div', { class: 'logo' }, 'B'), 'BovariCRM'));
  const step1 = async (e) => {
    e.preventDefault(); err.textContent = '';
    try {
      const r = await api('POST', '/api/auth/reset/request', { login: login.value });
      const code = h('input', { class: 'input mono', placeholder: '6 xonali kod', inputmode: 'numeric', maxlength: '6', autocomplete: 'one-time-code' });
      const pw = pwField({ placeholder: 'Yangi parol', autocomplete: 'new-password' });
      const step2 = async (ev) => {
        ev.preventDefault(); err.textContent = '';
        try { await api('POST', '/api/auth/reset/confirm', { login: login.value, code: code.value, password: pw.input.value }); S.me = await api('GET', '/api/me'); toast('Parol yangilandi'); afterLogin(); } catch (x) { err.textContent = x.message; }
      };
      fill(card, head, h('h2', null, 'Kodni kiriting'), h('div', { class: 'notice ok' }, r.message),
        h('form', { class: 'stack', onsubmit: step2 }, field('Tasdiqlash kodi', code), field('Yangi parol', pw), err,
          h('button', { class: 'btn primary block big' }, 'Saqlash va kirish')),
        h('div', { class: 'row' }, back, h('div', { class: 'spacer' }), h('button', { class: 'link', onclick: step1 }, 'Kodni qayta yuborish')));
      code.focus();
    } catch (x) { err.textContent = x.message; }
  };
  fill(card, head, h('h2', null, 'Parolni tiklash'),
    h('div', { class: 'muted' }, 'Ro‘yxatdan o‘tgan telefon yoki email’ni kiriting. Kod telefonga SMS, Gmail/iCloud’ga email bo‘lib keladi.'),
    h('form', { class: 'stack', onsubmit: step1 }, field('Telefon yoki email', login), err, h('button', { class: 'btn primary block big' }, 'Kod yuborish')), back);
  login.focus();
}

// ------------------------------------------------------------------ asosiy qobiq
function afterLogin() {
  if (role() === 'admin' && !S.bizId && S.me.businesses.length) S.bizId = S.me.businesses[0].id;
  const allowed = NAV[role()].map((x) => x[0]);
  if (!allowed.includes(S.view)) S.view = allowed[0];
  resetWs();
  renderShell();
  startPolling();
}

function renderShell() {
  const me = S.me;
  const u = me.user;
  const nav = h('nav', { class: 'nav' }, NAV[u.role].map(([k, t]) =>
    h('button', { class: S.view === k ? 'on' : '', 'data-k': k, onclick: () => go(k) },
      h('span', { class: 'n-ico' }, SHORT[k][0]), h('span', { class: 'n-long' }, (LANG === 'ru' && NAV_RU[k]) || t), h('span', { class: 'n-short' }, SHORT[k][1]),
      k === 'calls' && S.live.length ? h('span', { class: 'badge' }, S.live.length) : null)));
  const bizName = me.business ? me.business.name : (u.role === 'admin' ? 'Barcha bizneslar' : '');
  const top = h('header', { class: 'topbar' },
    h('div', { class: 'brand' }, h('div', { class: 'logo' }, 'B'), 'BovariCRM'),
    bizName && h('span', { class: 'biz-chip' }, bizName), nav, h('div', { class: 'spacer' }), langButton(), themeButton(), accountMenu());
  const imp = me.impersonating && h('div', { class: 'imp-bar' },
    '👁 Siz hozir ', h('b', null, `${u.full_name || u.login} — ${u.role_title}${me.business ? ', ' + me.business.name : ''}`),
    ' hisobida ishlayapsiz. Bu rejimni faqat siz ko‘rasiz.', h('div', { class: 'spacer' }),
    h('button', { class: 'btn sm dark', onclick: () => switchTo(null) }, '↩ Akobir hisobiga qaytish'));
  const main = h('main', { class: 'main', id: 'main' });
  // Liquid Glass: faol bo'lim ostidagi shisha pufakcha eski joyidan yangisiga «oqib» o'tadi
  const keys = NAV[u.role].map((x) => x[0]);
  const idx = Math.max(0, keys.indexOf(S.view));
  const prev = S.navIdx === undefined || S.navIdx >= keys.length ? idx : S.navIdx;
  S.navIdx = idx;
  nav.style.setProperty('--n', keys.length);
  nav.style.setProperty('--i', prev);
  nav.prepend(h('span', { class: 'n-glass' + (prev !== idx ? ' moving' : '') }));
  main.dataset.dir = idx > prev ? 'fwd' : idx < prev ? 'back' : 'none';
  fill('#app', top, imp, main);
  // kompyuterda tugmalar kengligi turlicha: pufakcha joyi va kengligi o'lchab qo'yiladi
  const btns = [...nav.querySelectorAll('button')];
  const place = (i) => { const b = btns[i]; if (b) { nav.style.setProperty('--gx', b.offsetLeft + 'px'); nav.style.setProperty('--gw', b.offsetWidth + 'px'); } };
  place(prev);
  requestAnimationFrame(() => requestAnimationFrame(() => { nav.style.setProperty('--i', idx); place(idx); }));
  renderView();
}

// oyna o'lchami o'zgarsa, kompyuterdagi shisha pufakcha faol tugma ostida qolsin
window.addEventListener('resize', () => {
  const nav = document.querySelector('.topbar .nav'); const b = nav && nav.querySelector('button.on');
  if (b) { nav.style.setProperty('--gx', b.offsetLeft + 'px'); nav.style.setProperty('--gw', b.offsetWidth + 'px'); }
});

function accountMenu() {
  const me = S.me;
  const u = me.user;
  const wrap = h('div', { class: 'menu-wrap' });
  const btn = h('button', { class: 'acct-btn', onclick: (e) => { e.stopPropagation(); toggle(); } },
    h('span', { class: 'avatar ' + u.role }, initials(u.full_name || u.login)), h('span', { class: 'acct-name' }, (u.full_name || u.login) + ' ▾'));
  let dd = null;
  const close = () => { if (dd) { dd.remove(); dd = null; document.removeEventListener('click', close); } };
  const toggle = () => {
    if (dd) return close();
    const items = [];
    if (me.can_switch) {
      items.push(h('div', { class: 'grp' }, 'Hisobga o‘tish · faqat sizga ko‘rinadi'));
      const prev = Number(localStorage.getItem('bcrm_prev') || 0);
      const prevAcc = me.accounts.find((a) => a.id === prev && a.id !== u.id);
      if (prevAcc) items.push(h('button', { class: 'item', onclick: () => switchTo(prevAcc.id) }, h('span', null, '↩'), h('div', null, h('b', null, 'Oldingi hisobga qaytish'), h('div', { class: 'small muted' }, `${prevAcc.full_name || prevAcc.login} · ${prevAcc.role_title}`))));
      let lastGroup = null;
      for (const a of me.accounts) {
        const g = a.role === 'admin' ? 'Asosiy' : (a.business_name || 'Biznessiz');
        if (g !== lastGroup) { items.push(h('div', { class: 'grp' }, g)); lastGroup = g; }
        items.push(h('button', { class: 'item' + (a.id === u.id ? ' cur' : ''), onclick: () => switchTo(a.role === 'admin' ? null : a.id) },
          h('span', { class: 'avatar ' + a.role }, initials(a.full_name || a.login)),
          h('div', null, h('b', null, a.full_name || a.login), h('div', { class: 'small muted' }, `${a.role_title} · ${phoneFmt(a.login)}`)),
          a.id === u.id ? h('span', { class: 'spacer' }) : null, a.id === u.id ? '✓' : null));
      }
      items.push(h('hr'));
    }
    items.push(h('button', { class: 'item', onclick: () => { close(); go('settings'); } }, h('span', null, '⚙️'), h('span', null, 'Sozlamalar')));
    items.push(h('button', { class: 'item', onclick: logout }, h('span', null, '⎋'), h('span', null, 'Chiqish')));
    dd = h('div', { class: 'dropdown', onclick: (e) => e.stopPropagation() }, items);
    wrap.appendChild(dd);
    setTimeout(() => document.addEventListener('click', close), 0);
  };
  wrap.appendChild(btn);
  return wrap;
}

async function switchTo(userId) {
  try {
    const cur = S.me.user.id;
    if (userId === null) await api('POST', '/api/switch/back');
    else await api('POST', '/api/switch', { user_id: userId });
    localStorage.setItem('bcrm_prev', String(cur));
    S.me = await api('GET', '/api/me');
    S.view = null; S.knownCalls = null; S.live = [];
    afterLogin();
    toast(`Hisob: ${S.me.user.full_name || S.me.user.login} (${S.me.user.role_title})`);
  } catch (e) { fail(e); }
}

async function logout() {
  stopPolling();
  await api('POST', '/api/auth/logout').catch(() => {});
  S.me = null; S.view = null;
  renderAuth('login');
}

function go(view) { S.view = view; renderShell(); }

function renderView() {
  const v = { calls: viewCalls, active: viewActive, history: viewHistory, contacts: viewContacts, report: viewReport, menu: viewMenu, admin: viewAdmin, settings: viewSettings }[S.view];
  v().catch(fail);
}

function bizSelect(onchange) {
  if (role() !== 'admin') return null;
  return h('select', { class: 'input', style: 'width:auto', onchange: (e) => { S.bizId = Number(e.target.value); onchange(); } },
    S.me.businesses.map((b) => h('option', { value: b.id, selected: b.id === S.bizId }, b.name)));
}

// ------------------------------------------------------------------ jonli qo'ng'iroqlar
function startPolling() {
  stopPolling();
  if (!['operator'].includes(role())) return;
  const tick = async () => {
    S.tick++;
    try {
      const live = await api('GET', '/api/calls?live=true');
      const fresh = S.knownCalls ? live.filter((c) => !S.knownCalls.has(c.id) && c.status === 'ringing') : [];
      S.knownCalls = new Set([...(S.knownCalls || []), ...live.map((c) => c.id)]);
      S.live = live;
      fresh.forEach(announceCall);
      document.title = tr(live.some((c) => c.status === 'ringing') ? '📞 Qo‘ng‘iroq! — BovariCRM' : 'BovariCRM');
      const badgeHost = [...document.querySelectorAll('.nav button')].find((b) => b.dataset.k === 'calls');
      if (badgeHost) { badgeHost.querySelector('.badge')?.remove(); if (live.length) badgeHost.appendChild(h('span', { class: 'badge' }, live.length)); }
      if (S.view === 'calls') drawLive();
      if (S.view === 'active' && S.tick % 10 === 0) drawActiveList();
    } catch (e) { /* tarmoq uzilishi — keyingi urinish */ }
  };
  tick();
  S.pollTimer = setInterval(tick, 3000);
}
function stopPolling() { if (S.pollTimer) clearInterval(S.pollTimer); S.pollTimer = null; }

function callerName(c) { return c.contact_name ? `${c.contact_name}${c.contact_title ? ' ' + c.contact_title : ''}` : 'Yangi mijoz'; }

function announceCall(c) {
  beep();
  const text = `📞 ${callerName(c)} · ${phoneFmt(c.from_number)}`;
  toast(tr(text) + tr(' — ochish'), 'call', () => { go('calls'); openContact(c.contact_id, c.id); });
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
    const n = new Notification(tr('Yangi qo‘ng‘iroq — BovariCRM'), { body: tr(text) });
    n.onclick = () => { window.focus(); go('calls'); openContact(c.contact_id, c.id); };
  }
}
let audioCtx = null;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25].forEach((t) => {
      const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(audioCtx.destination);
      g.gain.setValueAtTime(0.0001, audioCtx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, audioCtx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + t + 0.2);
      o.start(audioCtx.currentTime + t); o.stop(audioCtx.currentTime + t + 0.22);
    });
  } catch (e) { /* ovoz bloklangan */ }
}

// ------------------------------------------------------------------ operator ish oynasi
function resetWs() { S.ws = { contact: null, callId: null, cart: new Map(), address: '', note: '', editing: null, cat: S.ws ? S.ws.cat : 'all', q: '' }; }

async function viewCalls() {
  S.products = await api('GET', '/api/products');
  const manual = h('input', { class: 'input', placeholder: 'Mijoz raqami: 90 123 45 67' });
  const openManual = async (e) => {
    e.preventDefault();
    try { const c = await api('POST', '/api/contacts', { phone: manual.value }); manual.value = ''; await openContact(c.id, null); } catch (x) { fail(x); }
  };
  const notifBtn = ('Notification' in window && Notification.permission === 'default')
    ? h('button', { class: 'btn sm', onclick: async (e) => { await Notification.requestPermission(); e.target.remove(); beep(); } }, '🔔 Bildirishnomalarni yoqish') : null;
  fill('#main', h('div', { class: 'ws' },
    h('div', { class: 'ws-col' }, h('div', { class: 'card' },
      h('div', { class: 'card-head' }, h('h3', null, 'Kiruvchi qo‘ng‘iroqlar'), h('div', { class: 'spacer' }), notifBtn),
      h('div', { class: 'scroll', id: 'live-list', style: 'max-height:calc(100vh - 290px)' }),
      h('form', { class: 'card-body stack', style: 'border-top:1px solid var(--line)', onsubmit: openManual },
        h('div', { class: 'small muted' }, 'Qo‘ng‘iroq tizimdan tashqari keldimi? Raqamni yozing:'),
        h('div', { class: 'row' }, manual, h('button', { class: 'btn dark' }, 'Ochish'))))),
    h('div', { class: 'stack' }, h('div', { class: 'card', id: 'contact-panel' }), h('div', { class: 'card', id: 'menu-panel' })),
    h('div', { class: 'ws-col' }, h('div', { class: 'card', id: 'cart-panel' }))),
    h('button', { class: 'cart-fab', id: 'cart-fab', onclick: () => $('#cart-panel').scrollIntoView({ behavior: 'smooth', block: 'start' }) }));
  drawLive(); drawContact(); drawMenu(); drawCart();
  // savat ekranda ko'rinib turganda pastdagi «Savat» tugmasi yashiriladi
  if ('IntersectionObserver' in window) {
    const cartObserver = new IntersectionObserver(([e]) => { const f = $('#cart-fab'); if (f) f.classList.toggle('near', e.isIntersecting); });
    cartObserver.observe($('#cart-panel'));
  }
}

function drawLive() {
  const el = $('#live-list'); if (!el) return;
  if (!S.live.length) {
    fill(el, h('div', { class: 'empty' }, h('div', { class: 'big' }, '☎️'), 'Hozircha yangi qo‘ng‘iroq yo‘q.', h('div', { class: 'small' }, 'Mijoz qo‘ng‘iroq qilishi bilan shu yerda chiqadi va ovozli signal beriladi.')));
    return;
  }
  fill(el, S.live.map((c) => h('div', { class: `call ${c.status === 'ringing' ? 'ringing' : ''} ${S.ws.callId === c.id ? 'sel' : ''}`, onclick: () => openContact(c.contact_id, c.id) },
    h('div', { class: 'nm' }, callerName(c)),
    h('div', { class: 'tm' }, tm(c.created_at)),
    h('div', { class: 'mono' }, phoneFmt(c.from_number)),
    h('button', { class: 'btn ghost sm', title: 'Ro‘yxatdan olib tashlash', onclick: async (e) => { e.stopPropagation(); await api('POST', `/api/calls/${c.id}/seen`).catch(fail); S.live = S.live.filter((x) => x.id !== c.id); drawLive(); } }, '✕'),
    h('div', { class: 'row', style: 'grid-column:span 2;gap:6px' },
      c.source && h('span', { class: 'tag ' + c.source }, SOURCE[c.source] || c.source),
      h('span', { class: 'tag ' + c.status }, CALLST[c.status] || c.status),
      c.calls_count > 1 && h('span', { class: 'tag' }, `${c.calls_count}-qo‘ng‘iroq`)))));
}

async function openContact(contactId, callId, keepCart) {
  try {
    const c = await api('GET', `/api/contacts/${contactId}`);
    if (!keepCart && (!S.ws.contact || S.ws.contact.id !== contactId)) { const cat = S.ws.cat; resetWs(); S.ws.cat = cat; }
    S.ws.contact = c; S.ws.callId = callId;
    if (S.view !== 'calls') { S.view = 'calls'; renderShell(); return; }
    drawLive(); drawContact(); drawCart(); drawMenu();
    if (isMobile()) $('#contact-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) { fail(e); }
}

function drawContact() {
  const el = $('#contact-panel'); if (!el) return;
  const c = S.ws.contact;
  if (!c) {
    fill(el, h('div', { class: 'empty' }, h('div', { class: 'big' }, '👋'),
      h('b', null, 'Qo‘ng‘iroq kelganda mijoz kartasi shu yerda ochiladi'),
      h('div', { class: 'small' }, 'Chapdagi ro‘yxatdan qo‘ng‘iroqni bosing yoki raqamni qo‘lda kiriting.')));
    return;
  }
  const save = async (patch) => {
    try { const upd = await api('PATCH', `/api/contacts/${c.id}`, patch); Object.assign(c, upd); drawGreeting(); S.live.forEach((x) => { if (x.contact_id === c.id) { x.contact_name = c.name; x.contact_title = c.title; } }); drawLive(); } catch (e) { fail(e); }
  };
  const name = h('input', { class: 'input', placeholder: 'Mijoz ismi', value: c.name, onchange: (e) => save({ name: e.target.value }) });
  const title = h('select', { class: 'input', onchange: (e) => save({ title: e.target.value }) },
    [['', '—'], ['aka', 'aka'], ['opa', 'opa']].map(([v, t]) => h('option', { value: v, selected: c.title === v }, t)));
  const ig = h('input', { class: 'input', placeholder: '@instagram_nik', value: c.instagram, onchange: (e) => save({ instagram: e.target.value }) });
  const note = h('input', { class: 'input', placeholder: 'Izoh: manzil, allergiya, odatiy buyurtma…', value: c.note, onchange: (e) => save({ note: e.target.value }) });
  const greet = h('div');
  const drawGreeting = () => {
    const orders = c.orders.filter((o) => o.status === 'delivered');
    fill(greet,
      c.name
        ? h('div', { class: 'greet' }, 'Assalomu alaykum, ', h('span', { class: 'hl' }, `${c.name}${c.title ? ' ' + c.title : ''}`), '!')
        : h('div', { class: 'greet' }, 'Yangi mijoz ', h('span', { class: 'muted', style: 'font-size:14px;font-weight:500' }, '— ismini so‘rang va pastga yozing')),
      h('div', { class: 'kv', style: 'margin-top:6px' },
        h('span', null, '📱 ', h('b', { class: 'mono' }, phoneFmt(c.phone))),
        h('span', null, 'Qo‘ng‘iroqlar: ', h('b', null, c.calls_count)),
        h('span', null, 'Yetkazilgan: ', h('b', null, orders.length)),
        orders.length ? h('span', null, 'Jami xarid: ', h('b', null, money(orders.reduce((s, o) => s + o.total, 0)))) : null,
        c.source && h('span', { class: 'tag ' + c.source }, SOURCE[c.source] || c.source)));
  };
  drawGreeting();
  const last = c.orders.filter((o) => o.items.length).slice(0, 3);
  fill(el,
    h('div', { class: 'card-body stack' }, greet,
      h('div', { class: 'contact-grid' }, field('Ism', name), field('Murojaat', title), field('Instagram', ig)),
      field('Izoh', note),
      last.length ? h('div', null, h('div', { class: 'section-title' }, 'Oxirgi buyurtmalar'),
        last.map((o) => h('div', { class: 'row last-order', style: 'padding:6px 0;border-top:1px solid var(--line)' },
          h('span', { class: 'small muted', style: 'width:110px' }, dt(o.created_at)),
          h('span', { style: 'flex:1' }, o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')),
          h('b', { class: 'mono' }, money(o.total)), h('span', { class: 'st ' + o.status }, o.status_title),
          h('button', { class: 'btn sm', onclick: () => repeatOrder(o) }, '↻ Takrorlash')))) : null));
}

function repeatOrder(o) {
  let skipped = 0;
  for (const it of o.items) {
    if (S.products.some((p) => p.id === it.product_id)) S.ws.cart.set(it.product_id, (S.ws.cart.get(it.product_id) || 0) + it.qty);
    else skipped++;
  }
  if (skipped) toast(`${skipped} ta mahsulot menyuda yo‘q — qo‘shilmadi`, 'err');
  drawCart(); drawTiles();
}

function drawMenu() {
  const el = $('#menu-panel'); if (!el) return;
  const cats = ['all', ...Object.keys(CATS).filter((k) => S.products.some((p) => p.category === k))];
  const search = h('input', { class: 'input', style: 'width:220px', placeholder: '🔍 Qidirish', value: S.ws.q, oninput: (e) => { S.ws.q = e.target.value; drawTiles(); } });
  fill(el,
    h('div', { class: 'card-head' }, h('h3', null, 'Menyu'),
      h('div', { class: 'cats' }, cats.map((k) => h('button', { class: 'chip' + (S.ws.cat === k ? ' on' : ''), onclick: () => { S.ws.cat = k; drawMenu(); } }, k === 'all' ? 'Hammasi' : CATS[k]))),
      h('div', { class: 'spacer' }), search),
    h('div', { class: 'card-body' }, h('div', { class: 'tiles', id: 'tiles' })));
  drawTiles();
}

function drawTiles() {
  const el = $('#tiles'); if (!el) return;
  const q = S.ws.q.trim().toLowerCase();
  const list = S.products.filter((p) => (S.ws.cat === 'all' || p.category === S.ws.cat) && (!q || p.name.toLowerCase().includes(q)));
  if (!S.products.length) { fill(el, h('div', { class: 'empty', style: 'grid-column:1/-1' }, 'Menyu bo‘sh. Asoschi yoki Akobir «Menyu va tannarx» bo‘limida set va rollarni kiritadi.')); return; }
  if (!list.length) { fill(el, h('div', { class: 'empty', style: 'grid-column:1/-1' }, 'Hech narsa topilmadi')); return; }
  fill(el, list.map((p) => {
    const n = S.ws.cart.get(p.id) || 0;
    return h('button', { class: 'tile', onclick: () => { S.ws.cart.set(p.id, n + 1); drawCart(); drawTiles(); } },
      n ? h('span', { class: 'cnt' }, n) : null,
      h('span', { class: 'small muted' }, CATS[p.category] || ''), h('span', { class: 'nm' }, p.name), h('span', { class: 'pr' }, money(p.price)));
  }));
}

function cartTotal() { let t = 0; for (const [pid, q] of S.ws.cart) { const p = S.products.find((x) => x.id === pid); if (p) t += p.price * q; } return t; }

function drawCart() {
  const el = $('#cart-panel'); if (!el) return;
  const ws = S.ws;
  const lines = [...ws.cart.entries()].map(([pid, q]) => ({ p: S.products.find((x) => x.id === pid), q })).filter((x) => x.p);
  const fab = $('#cart-fab');
  if (fab) {
    const n = lines.reduce((a, x) => a + x.q, 0);
    fab.classList.toggle('show', n > 0);
    if (n !== S.fabN && n > 0) { fab.classList.remove('bump'); void fab.offsetWidth; fab.classList.add('bump'); }
    S.fabN = n;
    fill(fab, h('span', null, `🛒 Savat · ${n} ta`), h('b', null, money(cartTotal())), h('span', null, 'Rasmiylashtirish ↓'));
  }
  const setQ = (pid, q) => { if (q <= 0) ws.cart.delete(pid); else ws.cart.set(pid, q); drawCart(); drawTiles(); };
  const address = h('input', { class: 'input', placeholder: 'Manzil (ixtiyoriy)', value: ws.address, oninput: (e) => { ws.address = e.target.value; } });
  const note = h('input', { class: 'input', placeholder: 'Izoh: vaqt, to‘lov turi…', value: ws.note, oninput: (e) => { ws.note = e.target.value; } });
  const noContact = !ws.contact;
  const empty = !lines.length;
  const act = (status) => submitOrder(status);
  const buttons = ws.editing
    ? [h('button', { class: 'btn primary big wide', disabled: empty, onclick: () => act('active') }, '💾 Saqlash (faol qoladi)'),
      h('button', { class: 'btn green', disabled: empty, onclick: () => act('delivered') }, '✅ Yetkazildi va to‘landi'),
      h('button', { class: 'btn red-outline', onclick: () => act('cancelled') }, 'Bekor qilindi'),
      h('button', { class: 'btn ghost wide', onclick: () => { resetWs(); drawCart(); drawTiles(); drawContact(); } }, 'Tahrirni bekor qilish')]
    : [h('button', { class: 'btn primary big wide', disabled: noContact || empty, onclick: () => act('active') }, '🛵 Buyurtma qildi'),
      h('button', { class: 'btn green wide', disabled: noContact || empty, onclick: () => act('delivered') }, '✅ Yetkazildi va to‘landi'),
      h('button', { class: 'btn', disabled: noContact, onclick: () => act('not_ordered') }, 'Buyurtma qilmadi'),
      h('button', { class: 'btn red-outline', disabled: noContact, onclick: () => act('cancelled') }, 'Bekor qilindi')];
  fill(el,
    h('div', { class: 'card-head' }, h('h3', null, ws.editing ? `Buyurtma #${ws.editing} — tahrir` : 'Savat'), h('div', { class: 'spacer' }),
      lines.length ? h('button', { class: 'btn ghost sm', onclick: () => { ws.cart.clear(); drawCart(); drawTiles(); } }, 'Tozalash') : null),
    h('div', { class: 'card-body scroll', style: 'padding-top:4px' },
      empty ? h('div', { class: 'empty', style: 'padding:24px 0' }, 'Menyudan set yoki rollni bosing — savatga tushadi.')
        : lines.map(({ p, q }) => h('div', { class: 'cart-line' },
          h('div', null, h('b', null, p.name), h('div', { class: 'small muted' }, money(p.price))),
          h('div', { class: 'qty' }, h('button', { onclick: () => setQ(p.id, q - 1) }, '−'), h('span', null, q), h('button', { onclick: () => setQ(p.id, q + 1) }, '+')),
          h('div', { class: 'small muted', style: 'grid-column:span 2;text-align:right' }, money(p.price * q)))),
      h('div', { class: 'total' }, h('span', null, 'Jami'), h('b', { class: 'mono' }, money(cartTotal()))),
      h('div', { class: 'stack' }, address, note,
        noContact && h('div', { class: 'notice warn' }, 'Buyurtmani saqlash uchun avval mijozni tanlang.'),
        h('div', { class: 'status-btns' }, buttons))));
}

async function submitOrder(status) {
  const ws = S.ws;
  const items = [...ws.cart.entries()].map(([product_id, qty]) => ({ product_id, qty }));
  if (status === 'cancelled' && ws.editing && !confirm(tr(`Buyurtma #${ws.editing} bekor qilinsinmi?`))) return;
  try {
    let o;
    if (ws.editing) o = await api('PATCH', `/api/orders/${ws.editing}`, { items, status, address: ws.address, note: ws.note });
    else o = await api('POST', '/api/orders', { contact_id: ws.contact.id, call_id: ws.callId, items, status, address: ws.address, note: ws.note });
    toast(`Buyurtma #${o.id}: ${STATUS[status]}${o.total ? ' · ' + money(o.total) : ''}`);
    if (ws.callId) { S.live = S.live.filter((c) => c.id !== ws.callId); }
    resetWs();
    drawLive(); drawContact(); drawCart(); drawTiles();
  } catch (e) { fail(e); }
}

async function editOrder(o) {
  try {
    S.products = await api('GET', '/api/products');
    const c = await api('GET', `/api/contacts/${o.contact_id}`);
    resetWs();
    let skipped = 0;
    for (const it of o.items) { if (S.products.some((p) => p.id === it.product_id)) S.ws.cart.set(it.product_id, (S.ws.cart.get(it.product_id) || 0) + it.qty); else skipped++; }
    if (skipped) toast(`${skipped} ta mahsulot menyudan o‘chirilgan — tahrirda ko‘rinmaydi`, 'err');
    Object.assign(S.ws, { contact: c, editing: o.id, address: o.address, note: o.note });
    S.view = 'calls'; renderShell();
  } catch (e) { fail(e); }
}

// ------------------------------------------------------------------ faol buyurtmalar
async function viewActive() {
  fill('#main', h('div', { class: 'page-head' }, h('h2', null, 'Faol buyurtmalar'), h('span', { class: 'muted', id: 'active-count' }), h('div', { class: 'spacer' }),
    h('button', { class: 'btn', onclick: drawActiveList }, '↻ Yangilash')), h('div', { id: 'active-list' }));
  await drawActiveList();
}

async function drawActiveList() {
  const el = $('#active-list'); if (!el) return;
  const list = await api('GET', withBiz('/api/orders?scope=active'));
  fill('#active-count', list.length ? `${list.length} ta · ${money(list.reduce((s, o) => s + o.total, 0))}` : '');
  if (!list.length) { fill(el, h('div', { class: 'card empty' }, h('div', { class: 'big' }, '🛵'), 'Hozir ishlanayotgan buyurtma yo‘q.')); return; }
  const setStatus = async (o, status) => {
    if (status === 'cancelled' && !confirm(tr(`Buyurtma #${o.id} bekor qilinsinmi?`))) return;
    try { await api('PATCH', `/api/orders/${o.id}`, { status }); toast(`#${o.id}: ${STATUS[status]}`); drawActiveList(); } catch (e) { fail(e); }
  };
  fill(el, h('div', { class: 'orders-grid' }, list.map((o) => {
    const m = minsSince(o.created_at);
    return h('div', { class: 'card ocard' },
      h('div', { class: 'hd' }, h('b', null, `#${o.id}`), h('span', { class: 'age' + (m > 75 ? ' late' : m > 45 ? ' warn' : '') }, `⏱ ${m} daq`),
        h('span', { class: 'small muted' }, tm(o.created_at)), h('div', { class: 'spacer' }), h('span', { class: 'sum mono' }, money(o.total))),
      h('div', null, h('b', null, o.contact_name || 'Ismsiz mijoz'), ' · ', h('span', { class: 'mono' }, phoneFmt(o.phone)), o.instagram ? h('span', { class: 'muted' }, ' · ' + o.instagram) : null),
      h('div', { class: 'items' }, o.items.map((i) => `${i.name} ×${i.qty}`).join(', ')),
      o.address && h('div', { class: 'small' }, '📍 ' + o.address),
      o.note && h('div', { class: 'small muted' }, '💬 ' + o.note),
      h('div', { class: 'small muted' }, tr('Operator: ') + (o.operator_name || '—')),
      h('div', { class: 'row', style: 'margin-top:4px' },
        h('button', { class: 'btn green sm', onclick: () => setStatus(o, 'delivered') }, '✅ Yetkazildi va to‘landi'),
        h('button', { class: 'btn red-outline sm', onclick: () => setStatus(o, 'cancelled') }, 'Bekor qilindi'),
        h('div', { class: 'spacer' }),
        role() === 'operator' && h('button', { class: 'btn sm', onclick: () => editOrder(o) }, '✎ Tahrirlash')));
  })));
}

// ------------------------------------------------------------------ buyurtmalar tarixi
async function viewHistory() {
  const f = { q: '', status: '', month: currentMonth() };
  const box = h('div', { class: 'card' });
  const load = async () => {
    const qs = new URLSearchParams({ scope: 'history', q: f.q, status: f.status, month: f.month });
    const list = await api('GET', withBiz('/api/orders?' + qs));
    const showCost = role() !== 'operator';
    const sum = list.filter((o) => o.status === 'delivered').reduce((s, o) => s + o.total, 0);
    fill('#hist-sum', `${list.length} ta yozuv · yetkazilgan: ${money(sum)}`);
    if (!list.length) { fill(box, h('div', { class: 'empty' }, 'Bu filtr bo‘yicha yozuv yo‘q')); return; }
    fill(box, h('table', { class: 'tbl stack' },
      h('thead', null, h('tr', null, ['№', 'Sana', 'Mijoz', 'Telefon', 'Mahsulotlar', 'Summa', showCost && 'Marja', 'Holat', 'Operator'].filter(Boolean).map((t, i) => h('th', { class: ['Summa', 'Marja'].includes(t) ? 'num' : '' }, t)))),
      h('tbody', null, list.map((o) => h('tr', { class: 'click', onclick: () => orderModal(o, load) },
        h('td', { class: 'muted' }, o.id), h('td', { style: 'white-space:nowrap' }, dt(o.closed_at || o.created_at)),
        h('td', null, o.contact_name || '—', o.instagram ? h('div', { class: 'small muted' }, o.instagram) : null),
        h('td', { class: 'mono', style: 'white-space:nowrap' }, phoneFmt(o.phone)),
        h('td', { class: 'small' }, o.items.map((i) => `${i.name} ×${i.qty}`).join(', ') || '—'),
        h('td', { class: 'num' }, o.total ? money(o.total) : '—'),
        showCost && h('td', { class: 'num muted' }, o.total ? money(o.total - o.cost_total) : '—'),
        h('td', null, h('span', { class: 'st ' + o.status }, o.status_title)),
        h('td', { class: 'small' }, o.operator_name || '—'))))));
  };
  let timer;
  fill('#main',
    h('div', { class: 'page-head' }, h('h2', null, 'Buyurtmalar tarixi'), h('span', { class: 'muted', id: 'hist-sum' }), h('div', { class: 'spacer' }), bizSelect(load)),
    h('div', { class: 'filters' },
      h('input', { class: 'input', style: 'width:300px', placeholder: '🔍 Ism, telefon, @nik yoki №', oninput: (e) => { f.q = e.target.value; clearTimeout(timer); timer = setTimeout(() => load().catch(fail), 250); } }),
      h('select', { class: 'input', onchange: (e) => { f.status = e.target.value; load().catch(fail); } },
        h('option', { value: '' }, 'Barcha holatlar'), ['delivered', 'cancelled', 'not_ordered'].map((k) => h('option', { value: k }, STATUS[k]))),
      h('input', { class: 'input', type: 'month', value: f.month, onchange: (e) => { f.month = e.target.value; load().catch(fail); } })),
    box);
  await load();
}

function orderModal(o, reload) {
  const st = h('select', { class: 'input' }, Object.entries(STATUS).map(([k, t]) => h('option', { value: k, selected: o.status === k }, t)));
  const body = h('div', { class: 'stack' },
    h('div', null, h('b', null, o.contact_name || 'Ismsiz mijoz'), ' · ', phoneFmt(o.phone)),
    h('div', { class: 'small muted' }, `Yaratildi: ${dt(o.created_at)}${o.closed_at ? ' · Yopildi: ' + dt(o.closed_at) : ''}`),
    h('table', { class: 'tbl' }, h('tbody', null, o.items.map((i) => h('tr', null, h('td', null, i.name), h('td', { class: 'num' }, `×${i.qty}`), h('td', { class: 'num' }, money(i.price * i.qty)))),
      h('tr', null, h('td', null, h('b', null, 'Jami')), h('td'), h('td', { class: 'num' }, h('b', null, money(o.total)))))),
    o.address && h('div', null, '📍 ' + o.address), o.note && h('div', { class: 'muted' }, '💬 ' + o.note),
    field('Holat', st));
  const ov = modal(`Buyurtma #${o.id}`, body, [
    h('button', { class: 'btn', onclick: () => ov.remove() }, 'Yopish'),
    h('button', { class: 'btn primary', onclick: async () => { try { await api('PATCH', `/api/orders/${o.id}`, { status: st.value }); ov.remove(); toast('Holat yangilandi'); reload(); } catch (e) { fail(e); } } }, 'Saqlash')]);
}

// ------------------------------------------------------------------ mijozlar bazasi
async function viewContacts() {
  let q = '';
  const box = h('div', { class: 'card' });
  const load = async () => {
    const list = await api('GET', withBiz('/api/contacts?q=' + encodeURIComponent(q)));
    fill('#ct-count', `${list.length} ta kontakt`);
    if (!list.length) { fill(box, h('div', { class: 'empty' }, q ? 'Topilmadi' : 'Hozircha kontakt yo‘q. Har bir yangi qo‘ng‘iroq avtomatik shu yerga saqlanadi.')); return; }
    fill(box, h('table', { class: 'tbl stack' },
      h('thead', null, h('tr', null, ['Ism', 'Telefon', 'Instagram', 'Manba', 'Qo‘ng‘iroqlar', 'Buyurtmalar', 'Jami xarid', 'Oxirgi qo‘ng‘iroq'].map((t) => h('th', { class: ['Qo‘ng‘iroqlar', 'Buyurtmalar', 'Jami xarid'].includes(t) ? 'num' : '' }, t)))),
      h('tbody', null, list.map((c) => h('tr', { class: 'click', onclick: () => contactDrawer(c.id, load) },
        h('td', null, c.name ? h('b', null, `${c.name}${c.title ? ' ' + c.title : ''}`) : h('span', { class: 'muted' }, 'Ismsiz')),
        h('td', { class: 'mono' }, phoneFmt(c.phone)), h('td', null, c.instagram || '—'),
        h('td', null, c.source ? h('span', { class: 'tag ' + c.source }, SOURCE[c.source] || c.source) : '—'),
        h('td', { class: 'num' }, c.calls_count), h('td', { class: 'num' }, c.orders_count), h('td', { class: 'num' }, c.spent ? money(c.spent) : '—'),
        h('td', { class: 'small' }, c.last_call_at ? ago(c.last_call_at) : '—'))))));
  };
  let timer;
  const addContact = () => {
    const ph = h('input', { class: 'input', placeholder: '90 123 45 67' });
    const nm = h('input', { class: 'input', placeholder: 'Ism' });
    const ig = h('input', { class: 'input', placeholder: '@nik' });
    const ov = modal('Kontakt qo‘shish', h('div', { class: 'stack' }, field('Telefon', ph), field('Ism', nm), field('Instagram', ig)), [
      h('button', { class: 'btn', onclick: () => ov.remove() }, 'Bekor'),
      h('button', { class: 'btn primary', onclick: async () => { try { await api('POST', withBiz('/api/contacts'), { phone: ph.value, name: nm.value, instagram: ig.value }); ov.remove(); load(); } catch (e) { fail(e); } } }, 'Saqlash')]);
  };
  fill('#main',
    h('div', { class: 'page-head' }, h('h2', null, 'Mijozlar bazasi'), h('span', { class: 'muted', id: 'ct-count' }), h('div', { class: 'spacer' }), bizSelect(load),
      h('button', { class: 'btn dark', onclick: addContact }, '+ Kontakt')),
    h('div', { class: 'filters' }, h('input', { class: 'input', style: 'width:360px', placeholder: '🔍 Ism, telefon yoki @nik bo‘yicha qidirish', oninput: (e) => { q = e.target.value; clearTimeout(timer); timer = setTimeout(() => load().catch(fail), 250); } }),
      h('span', { class: 'small muted' }, 'Bitta raqam — bitta kontakt. Qayta qo‘ng‘iroqlar shu kontaktga qo‘shiladi.')),
    box);
  await load();
}

async function contactDrawer(id, reload) {
  const c = await api('GET', `/api/contacts/${id}`);
  const name = h('input', { class: 'input', value: c.name });
  const title = h('select', { class: 'input' }, [['', '—'], ['aka', 'aka'], ['opa', 'opa']].map(([v, t]) => h('option', { value: v, selected: c.title === v }, t)));
  const phone = h('input', { class: 'input', value: c.phone });
  const ig = h('input', { class: 'input', value: c.instagram });
  const note = h('textarea', { class: 'input' }, c.note);
  const close = () => ov.remove();
  const ov = h('div', { class: 'overlay', onclick: (e) => { if (e.target === ov) close(); } },
    h('div', { class: 'drawer' },
      h('div', { class: 'drawer-head' }, h('h3', null, c.name || phoneFmt(c.phone)), h('div', { class: 'spacer' }),
        role() === 'operator' && h('button', { class: 'btn primary sm', onclick: () => { close(); openContact(c.id, null); } }, '🛵 Buyurtma ochish'),
        h('button', { class: 'btn ghost sm', onclick: close }, '✕')),
      h('div', { class: 'drawer-body stack' },
        h('div', { class: 'card card-body stack' },
          h('div', { class: 'contact-grid' }, field('Ism', name), field('Murojaat', title), field('Instagram', ig)),
          field('Telefon', phone), field('Izoh', note),
          h('div', { class: 'row' }, h('span', { class: 'small muted' }, `Bazaga qo‘shilgan: ${dt(c.created_at)}`), h('div', { class: 'spacer' }),
            h('button', { class: 'btn primary', onclick: async () => { try { await api('PATCH', `/api/contacts/${c.id}`, { name: name.value, title: title.value, phone: phone.value, instagram: ig.value, note: note.value }); toast('Saqlandi'); close(); reload(); } catch (e) { fail(e); } } }, 'Saqlash'))),
        h('div', { class: 'card' }, h('div', { class: 'card-head' }, h('h3', null, `Buyurtmalar (${c.orders.length})`)),
          c.orders.length ? h('table', { class: 'tbl' }, h('tbody', null, c.orders.map((o) => h('tr', null, h('td', { class: 'small' }, dt(o.created_at)), h('td', { class: 'small' }, o.items.map((i) => `${i.name} ×${i.qty}`).join(', ') || '—'), h('td', { class: 'num' }, o.total ? money(o.total) : '—'), h('td', null, h('span', { class: 'st ' + o.status }, o.status_title))))))
            : h('div', { class: 'empty' }, 'Buyurtma yo‘q')),
        h('div', { class: 'card' }, h('div', { class: 'card-head' }, h('h3', null, `Qo‘ng‘iroqlar (${c.calls.length})`)),
          c.calls.length ? h('table', { class: 'tbl' }, h('tbody', null, c.calls.map((x) => h('tr', null, h('td', { class: 'small' }, dt(x.created_at)), h('td', null, x.source && h('span', { class: 'tag ' + x.source }, SOURCE[x.source] || x.source)), h('td', null, h('span', { class: 'tag ' + x.status }, CALLST[x.status] || x.status)), h('td', { class: 'num small' }, x.duration ? `${Math.floor(x.duration / 60)}:${String(x.duration % 60).padStart(2, '0')}` : '')))))
            : h('div', { class: 'empty' }, 'Qo‘ng‘iroq yozuvi yo‘q')))));
  document.body.appendChild(ov);
}

// ------------------------------------------------------------------ oylik hisob
async function viewReport() {
  let month = currentMonth();
  const box = h('div', { class: 'stack' });
  const load = async () => {
    const r = await api('GET', withBiz('/api/report?month=' + month));
    const kpi = (lb, vl, sub, cls) => h('div', { class: 'card kpi ' + (cls || '') }, h('div', { class: 'lb' }, lb), h('div', { class: 'vl' }, vl), sub && h('div', { class: 'sub' }, sub));
    const mini = (lb, vl) => h('div', { class: 'card mini' }, h('div', { class: 'vl mono' }, vl), h('div', { class: 'lb' }, lb));
    fill(box,
      h('div', { class: 'kpis' },
        kpi('Tushum', money(r.revenue), `${r.delivered_count} ta yetkazilgan va to‘langan buyurtma`),
        kpi('Mahsulot tannarxi', money(r.cost), 'asoschi tasdiqlagan tannarx bo‘yicha'),
        kpi('Marja', money(r.margin), `tushumning ${r.margin_pct}%`),
        kpi(`Bovari foiz haqi (${r.percent}%)`, money(r.percent_fee), 'marjadan'),
        kpi('Fiks xizmat haqi', money(r.fixed_fee), 'oylik'),
        kpi('Jami xizmat haqi', money(r.total_fee), 'fiks + foiz', 'hero')),
      h('div', { class: 'formula' }, 'Bovari foiz haqi = (yetkazilgan va to‘langan buyurtmalar tushumi − mahsulot tannarxi) × ', `${r.percent}%`, ' = (',
        num(r.revenue), ' − ', num(r.cost), ') × ', `${r.percent}%`, ' = ', h('b', null, money(r.percent_fee)),
        '.  Jami = ', num(r.fixed_fee), ' + ', num(r.percent_fee), ' = ', h('b', null, money(r.total_fee))),
      h('div', { class: 'minis' },
        mini('Qo‘ng‘iroqlar', r.calls), mini('Noyob qo‘ng‘iroq qiluvchilar', r.unique_callers), mini('O‘tkazib yuborilgan', r.missed_calls), mini('Yangi kontaktlar', r.new_contacts),
        mini('Yetkazildi va to‘landi', r.by_status.delivered), mini('Bekor qilindi', r.by_status.cancelled), mini('Buyurtma qilmadi', r.by_status.not_ordered), mini('Hozir faol', r.by_status.active),
        mini('O‘rtacha chek', money(r.avg_check)), mini('Konversiya (yetkazildi / barcha yozuvlar)', r.conversion + '%')),
      h('div', { class: 'grid2' },
        h('div', { class: 'card' }, h('div', { class: 'card-head' }, h('h3', null, 'Manbalar bo‘yicha qo‘ng‘iroqlar')),
          r.sources.length ? h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', null, 'Manba'), h('th', { class: 'num' }, 'Qo‘ng‘iroq'), h('th', { class: 'num' }, 'Noyob'))),
            h('tbody', null, r.sources.map((s) => h('tr', null, h('td', null, h('span', { class: 'tag ' + s.source }, s.title)), h('td', { class: 'num' }, s.calls), h('td', { class: 'num' }, s.callers)))))
            : h('div', { class: 'empty' }, 'Bu oy qo‘ng‘iroq yo‘q')),
        h('div', { class: 'card' }, h('div', { class: 'card-head' }, h('h3', null, 'Eng ko‘p sotilgan')),
          r.top_products.length ? h('table', { class: 'tbl' }, h('thead', null, h('tr', null, h('th', null, 'Mahsulot'), h('th', { class: 'num' }, 'Soni'), h('th', { class: 'num' }, 'Tushum'), h('th', { class: 'num' }, 'Marja'))),
            h('tbody', null, r.top_products.map((p) => h('tr', null, h('td', null, p.name), h('td', { class: 'num' }, p.qty), h('td', { class: 'num' }, money(p.revenue)), h('td', { class: 'num' }, money(p.margin))))))
            : h('div', { class: 'empty' }, 'Bu oy yetkazilgan buyurtma yo‘q'))));
    fill('#rep-title', `${r.business.name} · ${month}`);
  };
  fill('#main',
    h('div', { class: 'page-head' }, h('h2', null, 'Oylik hisob'), h('span', { class: 'muted', id: 'rep-title' }), h('div', { class: 'spacer' }),
      h('div', { class: 'row no-print' }, bizSelect(load),
        h('input', { class: 'input', type: 'month', style: 'width:auto', value: month, onchange: (e) => { month = e.target.value; load().catch(fail); } }),
        h('button', { class: 'btn', onclick: () => window.print() }, '🖨 Chop etish / PDF'))),
    box);
  await load();
}

// ------------------------------------------------------------------ menyu va tannarx
async function viewMenu() {
  const box = h('div', { class: 'card' });
  const load = async () => {
    const list = await api('GET', withBiz('/api/products'));
    const patch = async (p, data) => { try { await api('PATCH', `/api/products/${p.id}`, data); Object.assign(p, data); toast('Saqlandi'); } catch (e) { fail(e); load(); } };
    if (!list.length) { fill(box, h('div', { class: 'empty' }, 'Menyu bo‘sh. Yuqoridan birinchi set yoki rollni qo‘shing.')); return; }
    fill(box, h('table', { class: 'tbl' },
      h('thead', null, h('tr', null, h('th', null, 'Kategoriya'), h('th', null, 'Nomi'), h('th', { class: 'num' }, 'Sotuv narxi'), h('th', { class: 'num' }, 'Tannarx'), h('th', { class: 'num' }, 'Marja'), h('th', null, 'Faol'), h('th'))),
      h('tbody', null, list.map((p) => {
        const mg = h('span');
        const upd = () => fill(mg, p.price ? `${num(p.price - p.cost)} (${Math.round((p.price - p.cost) / p.price * 100)}%)` : '—');
        upd();
        return h('tr', null,
          h('td', { style: 'width:130px' }, h('select', { class: 'input', onchange: (e) => patch(p, { category: e.target.value }) }, Object.entries(CATS).map(([k, t]) => h('option', { value: k, selected: p.category === k }, t)))),
          h('td', null, h('input', { class: 'input', value: p.name, onchange: (e) => patch(p, { name: e.target.value }) })),
          h('td', { style: 'width:150px' }, h('input', { class: 'input mono', type: 'number', min: '0', step: '1000', value: p.price, onchange: (e) => { patch(p, { price: Number(e.target.value) }).then(upd); } })),
          h('td', { style: 'width:150px' }, h('input', { class: 'input mono', type: 'number', min: '0', step: '1000', value: p.cost, onchange: (e) => { patch(p, { cost: Number(e.target.value) }).then(upd); } })),
          h('td', { class: 'num', style: 'width:150px' }, mg),
          h('td', { style: 'width:60px' }, h('input', { type: 'checkbox', checked: !!p.active, onchange: (e) => patch(p, { active: e.target.checked }) })),
          h('td', { style: 'width:50px' }, h('button', { class: 'btn ghost sm', title: 'O‘chirish', onclick: async () => { if (!confirm(tr(`«${p.name}» o‘chirilsinmi? Tarixdagi buyurtmalar o‘zgarmaydi.`))) return; await api('DELETE', `/api/products/${p.id}`).catch(fail); load(); } }, '🗑')));
      }))));
  };
  const cat = h('select', { class: 'input', style: 'width:130px' }, Object.entries(CATS).map(([k, t]) => h('option', { value: k }, t)));
  const name = h('input', { class: 'input', placeholder: 'Masalan: Filadelfiya set (24 dona)' });
  const price = h('input', { class: 'input', type: 'number', min: '0', step: '1000', placeholder: 'Sotuv narxi', style: 'width:150px' });
  const cost = h('input', { class: 'input', type: 'number', min: '0', step: '1000', placeholder: 'Tannarx', style: 'width:150px' });
  const add = async (e) => {
    e.preventDefault();
    try { await api('POST', withBiz('/api/products'), { category: cat.value, name: name.value, price: Number(price.value || 0), cost: Number(cost.value || 0) }); name.value = price.value = cost.value = ''; name.focus(); load(); } catch (x) { fail(x); }
  };
  fill('#main',
    h('div', { class: 'page-head' }, h('h2', null, 'Menyu va tannarx'), h('div', { class: 'spacer' }), bizSelect(load)),
    h('div', { class: 'notice', style: 'margin-bottom:12px' }, 'Tannarxni asoschi tasdiqlaydi. Operator tannarxni ko‘rmaydi. Har bir buyurtmada narx va tannarx o‘sha paytdagi qiymatda saqlanadi — keyin o‘zgartirsangiz, o‘tgan oylar hisobi buzilmaydi.'),
    h('form', { class: 'card card-body row', style: 'margin-bottom:12px', onsubmit: add }, cat, name, price, cost, h('button', { class: 'btn primary' }, '+ Qo‘shish')),
    box);
  await load();
}

// ------------------------------------------------------------------ bizneslar va hisoblar (Akobir)
async function viewAdmin() {
  const [bizs, users] = await Promise.all([api('GET', '/api/businesses'), api('GET', '/api/users')]);
  const reloadMe = async () => { S.me = await api('GET', '/api/me'); };
  const bizCards = bizs.map((b) => {
    const name = h('input', { class: 'input', value: b.name });
    const fixed = h('input', { class: 'input mono', type: 'number', min: '0', step: '100000', value: b.fixed_fee });
    const pct = h('input', { class: 'input mono', type: 'number', min: '0', max: '100', step: '0.5', value: b.percent });
    const op = h('input', { class: 'input mono', value: b.operator_phone, placeholder: '+998 90 123 45 67' });
    return h('div', { class: 'card card-body stack' },
      h('div', { class: 'row' }, h('h3', null, b.name), h('div', { class: 'spacer' }), h('span', { class: 'small muted' }, `${b.users} hisob · ${b.numbers.length} raqam`)),
      h('div', { class: 'grid2' }, field('Biznes nomi', name), field('Operator telefoni (qo‘ng‘iroq shu yerga yo‘naltiriladi)', op),
        field('Fiks xizmat haqi, so‘m', fixed), field('Bovari foizi (marjadan), %', pct)),
      h('div', { class: 'row' }, h('div', { class: 'spacer' }),
        h('button', { class: 'btn primary', onclick: async () => { try { await api('PATCH', `/api/businesses/${b.id}`, { name: name.value, fixed_fee: Number(fixed.value), percent: Number(pct.value), operator_phone: op.value }); await reloadMe(); toast('Saqlandi'); viewAdmin(); } catch (e) { fail(e); } } }, 'Saqlash')));
  });
  const newBiz = h('input', { class: 'input', placeholder: 'Yangi biznes nomi' });
  const userRows = users.map((u) => h('tr', null,
    h('td', { class: 'muted small' }, u.account_no),
    h('td', null, h('b', null, u.full_name || '—')), h('td', { class: 'mono' }, phoneFmt(u.login)), h('td', { class: 'small' }, METHOD[u.login_method] || u.login_method),
    h('td', null, u.role_title), h('td', null, u.business_name || '—'),
    h('td', null, u.active ? h('span', { class: 'tag answered' }, 'Faol') : h('span', { class: 'tag missed' }, 'O‘chirilgan')),
    h('td', { style: 'white-space:nowrap' },
      u.role !== 'admin' && u.active && h('button', { class: 'btn sm', onclick: () => switchTo(u.id) }, '→ Hisobga o‘tish'), ' ',
      h('button', { class: 'btn sm', onclick: () => userModal(u, bizs) }, '✎'))));
  fill('#main',
    h('div', { class: 'page-head' }, h('h2', null, 'Bizneslar va hisoblar')),
    h('div', { class: 'section-title' }, 'Bizneslar (har birining buyurtmalari, mijozlari va hisoboti alohida saqlanadi)'),
    h('div', { class: 'grid2' }, bizCards,
      h('form', { class: 'card card-body stack', onsubmit: async (e) => { e.preventDefault(); try { await api('POST', '/api/businesses', { name: newBiz.value }); await reloadMe(); toast('Biznes qo‘shildi'); viewAdmin(); } catch (x) { fail(x); } } },
        h('h3', null, '+ Yangi biznes'), h('div', { class: 'muted small' }, 'Keyingi mijozingizga CRM o‘rnatganda shu yerda alohida ish oynasi ochasiz. Standart: fiks 3.000.000 so‘m, 5%.'),
        newBiz, h('button', { class: 'btn dark' }, 'Biznes qo‘shish'))),
    h('div', { class: 'row', style: 'margin:22px 0 10px' }, h('div', { class: 'section-title', style: 'margin:0' }, 'Hisoblar'), h('div', { class: 'spacer' }),
      h('button', { class: 'btn dark', onclick: () => userModal(null, bizs) }, '+ Hisob qo‘shish')),
    h('div', { class: 'card' }, h('table', { class: 'tbl stack' },
      h('thead', null, h('tr', null, ['Hisob №', 'Ism-familiya', 'Login', 'Usul', 'Rol', 'Biznes', 'Holat', ''].map((t) => h('th', null, t)))),
      h('tbody', null, userRows))));
}

function userModal(u, bizs) {
  const isNew = !u;
  const isAdmin = u && u.role === 'admin';
  const name = h('input', { class: 'input', value: u ? u.full_name : '', placeholder: 'Ism-familiya' });
  const login = h('input', { class: 'input', value: u ? u.login : '', placeholder: '+998 90 123 45 67 yoki email' });
  const pw = pwField({ placeholder: isNew ? 'Parol' : 'Yangi parol (o‘zgartirmasangiz bo‘sh qoldiring)', autocomplete: 'new-password' });
  const roleSel = h('select', { class: 'input', disabled: isAdmin }, [['operator', 'Operator'], ['founder', 'Asoschi']].map(([v, t]) => h('option', { value: v, selected: u && u.role === v }, t)));
  const biz = h('select', { class: 'input', disabled: isAdmin }, bizs.map((b) => h('option', { value: b.id, selected: u ? u.business_id === b.id : S.bizId === b.id }, b.name)));
  const body = h('div', { class: 'stack' }, field('Ism-familiya', name), field('Login (telefon, Gmail yoki iCloud)', login), field(isNew ? 'Parol' : 'Parolni almashtirish', pw),
    !isAdmin && h('div', { class: 'grid2' }, field('Rol', roleSel), field('Biznes', biz)));
  const actions = [];
  if (u && !isAdmin) actions.push(h('button', { class: 'btn red-outline', onclick: async () => { try { await api('PATCH', `/api/users/${u.id}`, { active: !u.active }); ov.remove(); viewAdmin(); } catch (e) { fail(e); } } }, u.active ? 'O‘chirish' : 'Yoqish'), h('div', { class: 'spacer' }));
  actions.push(h('button', { class: 'btn', onclick: () => ov.remove() }, 'Bekor'));
  actions.push(h('button', { class: 'btn primary', onclick: async () => {
    try {
      const data = { full_name: name.value, login: login.value };
      if (pw.input.value) data.password = pw.input.value;
      if (!isAdmin) { data.role = roleSel.value; data.business_id = Number(biz.value); }
      if (isNew) await api('POST', '/api/users', data); else await api('PATCH', `/api/users/${u.id}`, data);
      S.me = await api('GET', '/api/me');
      ov.remove(); toast('Saqlandi'); viewAdmin();
    } catch (e) { fail(e); }
  } }, isNew ? 'Yaratish' : 'Saqlash'));
  const ov = modal(isNew ? 'Yangi hisob' : `Hisob ${u.account_no}`, body, actions);
}

// ------------------------------------------------------------------ sozlamalar
async function viewSettings() {
  const u = S.me.user;
  const name = h('input', { class: 'input', value: u.full_name });
  const cur = pwField({ placeholder: 'Joriy parol' });
  const nw = pwField({ placeholder: 'Yangi parol', autocomplete: 'new-password' });
  const profile = h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Mening hisobim')),
    h('div', { class: 'card-body stack' },
      h('div', { class: 'grid2' },
        field('Hisob raqami', h('input', { class: 'input mono', value: u.account_no, disabled: true })),
        field('Rol', h('input', { class: 'input', value: u.role_title + (S.me.business ? ' · ' + S.me.business.name : ''), disabled: true })),
        field('Login', h('input', { class: 'input mono', value: phoneFmt(u.login), disabled: true })),
        field('Ro‘yxatdan o‘tish usuli', h('input', { class: 'input', value: METHOD[u.login_method] || u.login_method, disabled: true }))),
      field('Ism-familiya', name),
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, tr('Parolni tiklash kodi shu loginga keladi: ') + (u.login_method === 'phone' ? 'SMS' : 'email')), h('div', { class: 'spacer' }),
        h('button', { class: 'btn primary', onclick: async () => { try { await api('PATCH', '/api/profile', { full_name: name.value }); S.me = await api('GET', '/api/me'); toast('Saqlandi'); renderShell(); } catch (e) { fail(e); } } }, 'Saqlash'))));
  const pwCard = h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, 'Parolni o‘zgartirish')),
    h('div', { class: 'card-body stack' },
      !S.me.impersonating && field('Joriy parol', cur), field('Yangi parol (talab yo‘q)', nw),
      h('div', { class: 'row' }, h('div', { class: 'spacer' }),
        h('button', { class: 'btn primary', onclick: async () => { try { await api('PATCH', '/api/profile', { password: nw.input.value, current_password: cur.input.value }); cur.input.value = nw.input.value = ''; toast('Parol o‘zgardi'); } catch (e) { fail(e); } } }, 'Parolni saqlash'))));
  const blocks = [h('div', { class: 'page-head' }, h('h2', null, role() === 'admin' ? 'Sozlamalar va integratsiyalar' : 'Sozlamalar')), h('div', { class: 'grid2' }, profile, pwCard)];
  fill('#main', blocks);
  if (role() === 'admin') $('#main').appendChild(await integrationsBlock());
}

async function integrationsBlock() {
  const d = await api('GET', '/api/integrations');
  const inp = (k, ph, type) => h('input', { class: 'input' + (type === 'mono' ? ' mono' : ''), value: d[k] || '', placeholder: ph || '', 'data-k': k });
  const copy = (val) => h('div', { class: 'copy' }, h('input', { class: 'input', value: val, readonly: true }),
    h('button', { class: 'btn', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(val); toast('Nusxalandi'); } catch (e) { toast('Nusxalab bo‘lmadi — qo‘lda belgilang', 'err'); } } }, 'Nusxa'));
  const saveFrom = async (root) => {
    const data = {};
    root.querySelectorAll('[data-k]').forEach((el) => { data[el.dataset.k] = el.value; });
    try { await api('PUT', '/api/integrations', data); toast('Saqlandi'); go('settings'); } catch (e) { fail(e); }
  };
  const mode = h('select', { class: 'input', 'data-k': 'twilio_callerid_mode' },
    h('option', { value: 'caller', selected: d.twilio_callerid_mode === 'caller' }, 'Mijoz raqami ko‘rinsin'),
    h('option', { value: 'twilio', selected: d.twilio_callerid_mode === 'twilio' }, 'Twilio raqami ko‘rinsin'));
  const twilio = h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, '📞 Telefoniya — Twilio'), h('div', { class: 'spacer' }), d.twilio_sid ? h('span', { class: 'tag answered' }, 'Ulangan') : h('span', { class: 'tag missed' }, 'Sozlanmagan')),
    h('div', { class: 'card-body stack' },
      h('div', { class: 'grid2' }, field('Account SID', inp('twilio_sid', 'AC…', 'mono')), field('Auth Token', inp('twilio_token', 'Twilio Console → Account Info', 'mono')),
        field('SMS jo‘natuvchi raqam (parol tiklash kodi uchun)', inp('twilio_sms_from', '+1…', 'mono')), field('Operator telefonida ko‘rinadigan raqam', mode),
        field('CRM manzili (Public URL)', inp('public_url', 'https://crm.sizning-domen.uz', 'mono'))),
      field('Voice webhook — Twilio raqamiga qo‘ying', copy(d.voice_webhook)),
      h('ol', { class: 'steps' },
        h('li', null, 'Twilio Console → Phone Numbers → Active numbers → raqamni oching.'),
        h('li', null, '«Voice Configuration» → «A call comes in» → Webhook → yuqoridagi URL → HTTP POST → Save.'),
        h('li', null, 'Pastda shu raqamni biznesga va manbaga (Instagram/Facebook) biriktiring.'),
        h('li', null, 'Biznes kartasida operator telefonini kiriting — qo‘ng‘iroq o‘sha telefonga yo‘naltiriladi.'),
        h('li', null, 'Sinov: o‘z telefoningizdan Twilio raqamiga qo‘ng‘iroq qiling — operator oynasida raqam chiqishi kerak.')),
      h('div', { class: 'row' }, h('div', { class: 'spacer' }), h('button', { class: 'btn primary', onclick: (e) => saveFrom(e.target.closest('.card')) }, 'Saqlash'))));
  // raqamlar
  const nb = h('select', { class: 'input', style: 'width:180px' }, d.businesses.map((b) => h('option', { value: b.id }, b.name)));
  const nn = h('input', { class: 'input mono', placeholder: '+1 202 555 0101', style: 'width:200px' });
  const ns = h('select', { class: 'input', style: 'width:180px' }, Object.entries(d.sources).map(([k, t]) => h('option', { value: k }, t)));
  const nl = h('input', { class: 'input', placeholder: 'Izoh (masalan: Reels kampaniya)' });
  const numbers = h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, '📱 Kiruvchi raqamlar va reklama manbalari')),
    h('div', { class: 'card-body stack' },
      h('div', { class: 'notice' }, 'Instagram va Facebook reklamasidagi «Qo‘ng‘iroq qilish» tugmasiga shu raqamlarni qo‘ying. Har bir manbaga alohida raqam bersangiz, oylik hisobda qaysi reklama qancha qo‘ng‘iroq olib kelgani ko‘rinadi.'),
      d.numbers.length ? h('table', { class: 'tbl' }, h('thead', null, h('tr', null, ['Raqam', 'Biznes', 'Manba', 'Izoh', ''].map((t) => h('th', null, t)))),
        h('tbody', null, d.numbers.map((n) => h('tr', null, h('td', { class: 'mono' }, phoneFmt(n.number)), h('td', null, n.business_name), h('td', null, h('span', { class: 'tag ' + n.source }, d.sources[n.source])), h('td', { class: 'small' }, n.label),
          h('td', null, h('button', { class: 'btn ghost sm', onclick: async () => { if (confirm(tr('Raqam uzilsinmi?'))) { await api('DELETE', `/api/numbers/${n.id}`).catch(fail); go('settings'); } } }, '🗑'))))))
        : h('div', { class: 'muted' }, 'Hali raqam ulanmagan.'),
      h('form', { class: 'row', onsubmit: async (e) => { e.preventDefault(); try { await api('POST', '/api/numbers', { business_id: Number(nb.value), number: nn.value, source: ns.value, label: nl.value }); toast('Raqam ulandi'); go('settings'); } catch (x) { fail(x); } } },
        nn, nb, ns, nl, h('button', { class: 'btn dark' }, '+ Ulash'))));
  // operator raqamlari
  const opInputs = d.businesses.map((b) => ({ b, el: h('input', { class: 'input mono', value: b.operator_phone, placeholder: '+998 90 123 45 67' }) }));
  const operators = h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, '🎧 Operator raqamlari')),
    h('div', { class: 'card-body stack' },
      opInputs.map(({ b, el }) => field(b.name, el)),
      h('div', { class: 'row' }, h('span', { class: 'small muted' }, 'Kiruvchi qo‘ng‘iroq shu raqamga yo‘naltiriladi.'), h('div', { class: 'spacer' }),
        h('button', { class: 'btn primary', onclick: async () => { try { for (const { b, el } of opInputs) await api('PATCH', `/api/businesses/${b.id}`, { operator_phone: el.value }); toast('Saqlandi'); go('settings'); } catch (e) { fail(e); } } }, 'Saqlash'))));
  // email
  const smtpCard = h('div', { class: 'card' });
  const preset = (host, port) => { smtpCard.querySelector('[data-k=smtp_host]').value = host; smtpCard.querySelector('[data-k=smtp_port]').value = port; };
  const testTo = h('input', { class: 'input', placeholder: 'Test uchun: email yoki telefon' });
  fill(smtpCard,
    h('div', { class: 'card-head' }, h('h3', null, '✉️ Email (parol tiklash kodlari uchun)'), h('div', { class: 'spacer' }),
      h('button', { class: 'btn sm', onclick: () => preset('smtp.gmail.com', '587') }, 'Gmail'), h('button', { class: 'btn sm', onclick: () => preset('smtp.mail.me.com', '587') }, 'iCloud')),
    h('div', { class: 'card-body stack' },
      h('div', { class: 'grid2' }, field('SMTP server', inp('smtp_host', 'smtp.gmail.com', 'mono')), field('Port', inp('smtp_port', '587', 'mono')),
        field('Login (email)', inp('smtp_user', 'bovari@gmail.com', 'mono')), field('Ilova paroli (App password)', inp('smtp_password', '16 belgili ilova paroli', 'mono')),
        field('Jo‘natuvchi (ixtiyoriy)', inp('smtp_from', '', 'mono'))),
      h('div', { class: 'small muted' }, 'Gmail: Google hisobi → Xavfsizlik → 2 bosqichli tasdiqlash → Ilova parollari. iCloud: appleid.apple.com → Ilova uchun parollar.'),
      h('div', { class: 'row' }, testTo,
        h('button', { class: 'btn', onclick: async () => { try { await api('POST', '/api/integrations/test', { channel: testTo.value.includes('@') ? 'email' : 'sms', to: testTo.value }); toast('Test yuborildi ✅'); } catch (e) { fail(e); } } }, 'Test yuborish'),
        h('div', { class: 'spacer' }), h('button', { class: 'btn primary', onclick: () => saveFrom(smtpCard) }, 'Saqlash'))));
  const pbx = h('div', { class: 'card' },
    h('div', { class: 'card-head' }, h('h3', null, '🔌 Boshqa ATS / Instagram va Facebook')),
    h('div', { class: 'card-body stack' },
      h('div', { class: 'muted small' }, 'Agar keyinchalik mahalliy (+998) virtual ATS ishlatsangiz (OnlinePBX, Sipuni va h.k.), kiruvchi qo‘ng‘iroq haqida shu manzilga so‘rov yuborilsin: from, to (va ixtiyoriy call_id, status).'),
      copy(d.pbx_webhook),
      h('div', { class: 'muted small' }, 'Instagram va Facebook reklamalari CRM’ga raqam orqali ulanadi: reklamadagi qo‘ng‘iroq tugmasi → yuqoridagi raqam → CRM manbani avtomatik belgilaydi.')));
  return h('div', { class: 'stack', style: 'margin-top:18px' }, h('div', { class: 'section-title' }, 'Integratsiyalar — faqat Akobir ko‘radi'), twilio, h('div', { class: 'grid2' }, numbers, operators), h('div', { class: 'grid2' }, smtpCard, pbx));
}

// telefonda jadval kataklari ustun nomi bilan ko'rsatiladi (.stack)
new MutationObserver(() => {
  for (const c of document.querySelectorAll('table.stack td:not([data-l])')) {
    let i = 0; let p = c; while ((p = p.previousElementSibling)) i += p.colSpan;
    const head = c.closest('table').querySelector('thead tr');
    c.dataset.l = head && head.cells[i] ? head.cells[i].textContent : '';
  }
}).observe(document.documentElement, { childList: true, subtree: true });

boot();
