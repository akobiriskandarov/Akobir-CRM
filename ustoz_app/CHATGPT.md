# ChatGPT uchun ko'rsatma

Bu papka "Ustoz" nomli tayyor veb-ilova. Vazifang bitta: **mening bilimlarimni `bilim.js` fayliga yozish.**

## Qoidalar

1. Faqat `bilim.js` faylini o'zgartir. `index.html`, `sw.js`, `manifest.json` va `lib/` ga tegma.
2. Men yuklagan kitob, konspekt va bilimlardan foydalan. Avval mavzular ro'yxatini tuzib ko'rsat, men tasdiqlasam yoz.
3. Har mavzuni bilimlarga bo'l, har biri 700-1500 so'z: tushunchalar, usullar, formulalar, misollar, xatolar, mashqlar.
4. Kitobdan so'zma-so'z ko'chirma, o'z so'zing bilan tushuntir. O'zbek tilida, lotin alifbosida.
5. `manba` ga kitob, muallif va bobni yoz. Materiallarimda yo'q narsani qo'shsang, `manba` ga "ChatGPT umumiy bilimi" deb yoz. Kitob, iqtibos yoki statistikani o'ylab topma.
6. API kalit, parol yoki shaxsiy ma'lumot yozma.

## Fayl shakli

```js
window.BILIM = {"mavzular":[{"nom":"Mavzu nomi","bilimlar":[{"nom":"Bilim nomi","manba":"Kitob, muallif, bob","matn":"To'liq matn"}]}]};
```

Uni qo'lda emas, Python'da yarat, shunda qo'shtirnoq va qatorlar buzilmaydi:

```python
import json
data = {"mavzular": [...]}
open("bilim.js", "w", encoding="utf-8").write("window.BILIM = " + json.dumps(data, ensure_ascii=False) + ";\n")
```

Mavjud mavzuni yangilash uchun `nom` ni aynan o'sha holda qoldir. Yangi mavzu yangi `nom` bilan qo'shiladi. Mavzuni bu yerdan olib tashlash uni ilovadan o'chirmaydi.

## Topshirish

Faylni `json.loads` bilan tekshir, butun papkani ZIP qilib, menga yuklab olish havolasini ber.
