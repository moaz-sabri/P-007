<div dir="rtl">

# 🧪 مختبر العناصر

جدول دوري تفاعلي للجوال — **حرّك هاتفك لتشعر بحالات المادة**، وادمج العناصر لتشاهد النتيجة. مصمَّم للجميع، لا للمتخصصين فقط.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![PWA](https://img.shields.io/badge/PWA-offline-success)
![No build](https://img.shields.io/badge/build-none-lightgrey)

## ✨ المميزات

- 🧭 **وضع استكشف:** عنصر اليوم، ومجموعات من حياتك (بيتك، جسمك، جوالك…)، وبحث بالاستخدام ("بطارية" ← Li, Co…).
- 🧪 **الجدول الكامل:** 118 عنصراً بعرض شاشة الجوال دون تمرير.
- 📱 **حركة حقيقية:** أمِل الهاتف فيميل الصلب وينسكب السائل، وهزّه ليقفز؛ والغاز الأخف من الهواء يرتفع.
- 🔥 **الحرارة:** سلايدر + أزرار «ذوّب» و«بخّر» لتغيير الحالة.
- ⚗️ **الدمج:** اختر عنصرين لتحصل على المركّب والمعادلة (ماء، ملح، صدأ…).
- 📲 **PWA:** قابل للتثبيت ويعمل **بدون إنترنت**.
- 🪶 **بلا اعتماديات:** Vanilla JS (ES modules) + CSS فقط، بلا بناء ولا backend.

## 🚀 التشغيل السريع

```bash
git clone https://github.com/moaz-sabri/P-007.git P-007 && cd P-007
npm start            # أو: php -S localhost:8000   أو: python3 -m http.server 8000
```

افتح `http://localhost:8000`. (لا تفتح `index.html` بالضغط المزدوج: المتصفح يمنع `fetch` و ES modules من `file://`.)

**للتجربة على الجوال:** الحساسات والتثبيت تحتاج **HTTPS**. استخدم نفقاً مثل `cloudflared tunnel --url http://localhost:8000` أو انشر على أي استضافة ثابتة (GitHub Pages، Netlify، Cloudflare Pages).

## 📚 التوثيق

| لمن؟ | الملف |
|---|---|
| المستخدم | [دليل الاستخدام](docs/USER_GUIDE.md) |
| المطوّر | [البنية والتصميم](docs/ARCHITECTURE.md) · [البيانات](docs/DATA.md) · [إضافة مشهد](docs/SCENES.md) · [النشر](docs/DEPLOYMENT.md) |
| المساهم | [CONTRIBUTING.md](CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [CHANGELOG.md](CHANGELOG.md) · [خارطة الطريق](docs/ROADMAP.md) |

## 🗂️ هيكل المشروع

```
├── index.html            نقطة الدخول
├── manifest.webmanifest  إعدادات PWA
├── sw.js                 Service Worker (الكاش والأوفلاين)
├── css/style.css
├── data/                 البيانات (JSON): العناصر، التفاعلات، المرئيات، اليومي
├── js/
│   ├── main.js           التجميع والتشغيل
│   ├── explore.js        وضع الاستكشاف
│   ├── table.js          الجدول الكامل
│   ├── card.js           بطاقة العنصر (حرارة/حالة/شرح)
│   ├── combine.js        الدمج
│   ├── state.js          الحالة الفيزيائية والحرارة
│   ├── sensors.js        الجاذبية والهزّ
│   ├── pwa.js            التثبيت والتحديث
│   └── scenes/           المشاهد المرئية (كل مشهد صنف)
├── icons/  docs/  scripts/
```

## 🤝 المساهمة

المساهمات مرحّب بها — أسهلها: **إضافة وصف حياتي لعنصر** (سطر واحد بـ `data/everyday.json`) أو **تفاعل جديد**. اقرأ [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 الرخصة

[MIT](LICENSE) © 2026 Sabri

</div>
