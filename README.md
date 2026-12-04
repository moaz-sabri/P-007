<div dir="rtl">

# 🧪 مختبر العناصر

جدول دوري تفاعلي للجوال — **حرّك هاتفك لتشعر بحالات المادة**، وادمج العناصر لتشاهد النتيجة. مصمَّم للجميع، لا للمتخصصين فقط.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![PWA](https://img.shields.io/badge/PWA-offline-success)
![Foundation v2](https://img.shields.io/badge/Foundation-v2-blue)

## ✨ المميزات

- 🧭 **وضع استكشف:** عنصر اليوم، ومجموعات من حياتك (بيتك، جسمك، جوالك…)، وبحث بالاستخدام ("بطارية" ← Li, Co…).
- 🧪 **الجدول الكامل:** 118 عنصراً بعرض شاشة الجوال دون تمرير.
- 📱 **حركة حقيقية:** أمِل الهاتف فيميل الصلب وينسكب السائل، وهزّه ليقفز؛ والغاز الأخف من الهواء يرتفع.
- 🔥 **الحرارة:** سلايدر + أزرار «ذوّب» و«بخّر» لتغيير الحالة.
- ⚗️ **الدمج:** اختر عنصرين لتحصل على المركّب والمعادلة (ماء، ملح، صدأ…).
- 📲 **PWA:** قابل للتثبيت ويعمل **بدون إنترنت**.
- 🪶 **بلا اعتماديات:** Vanilla JS (ES modules) + Sass، بلا backend — بناء موحّد (esbuild + sass) من Foundation.

## 🚀 التشغيل السريع

```bash
git clone https://github.com/moaz-sabri/P-007.git P-007 && cd P-007
npm install
npm run dev          # بناء + مراقبة + http://127.0.0.1:8007
```
أو `docker compose up -d` ← http://127.0.0.1:8007. النشر: `npm run build` ثم ارفع `dist/`.

**للتجربة على الجوال:** الحساسات والتثبيت تحتاج **HTTPS**. استخدم نفقاً مثل `cloudflared tunnel --url http://127.0.0.1:8007` أو انشر على أي استضافة ثابتة (GitHub Pages، Netlify، Cloudflare Pages).

## 📚 التوثيق

| لمن؟ | الملف |
|---|---|
| المستخدم | [دليل الاستخدام](docs/USER_GUIDE.md) |
| المطوّر | [البنية والتصميم](docs/ARCHITECTURE.md) · [البيانات](docs/DATA.md) · [إضافة مشهد](docs/SCENES.md) · [النشر](docs/DEPLOYMENT.md) |
| المساهم | [CONTRIBUTING.md](CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) · [CHANGELOG.md](CHANGELOG.md) · [خارطة الطريق](docs/ROADMAP.md) |

## 🗂️ هيكل المشروع

```
├── src/
│   ├── index.html            نقطة الدخول
│   ├── manifest.webmanifest  إعدادات PWA
│   ├── i18n/                 نصوص الواجهة: ar.json, en.json
│   ├── sass/app.scss         الأنماط (فاتح/داكن)
│   └── js/
│       ├── main.js           التجميع والتشغيل
│       ├── ui/               explore, table, card, combine, install
│       ├── domain/state.js   الحالة الفيزيائية والحرارة
│       ├── services/sensors.js الجاذبية والهزّ
│       ├── repositories/data.js تحميل البيانات
│       ├── engine/scenes/    المشاهد المرئية (كل مشهد صنف)
│       └── foundation/       وحدات Foundation (i18n, theme, pwa, sw)
├── public/data/              البيانات (JSON): العناصر، التفاعلات، المرئيات، اليومي
├── public/icons/
├── scripts/  tests/  docs/  docker/
└── foundation.json           هوية المشروع وإعداد البناء
```

## 🤝 المساهمة

المساهمات مرحّب بها — أسهلها: **إضافة وصف حياتي لعنصر** (سطر واحد بـ `public/data/everyday.json`) أو **تفاعل جديد**. اقرأ [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 الرخصة

[MIT](LICENSE) © 2026 Sabri

</div>
