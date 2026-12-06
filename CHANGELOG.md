# Changelog

يتبع [Keep a Changelog](https://keepachangelog.com) و[SemVer](https://semver.org).


## [Unreleased]
- Foundation Standard 2.2.0: `npm run package` يبني زيب النشر.
### Changed
- Foundation Standard v2: `src/` + `public/` + بناء موحّد (esbuild + sass)، ونصوص الواجهة في `src/i18n/{ar,en}.json`.
- أسماء الملفات kebab-case، والمشاهد في `src/js/engine/scenes/`.
- الـ Service Worker موحّد ويُبنى تلقائياً (لا قائمة `ASSETS` يدوية).
- لوحة ألوان فاتحة + Docker (`node-007`, `web-007` على 8007) + اختبارات `node --test`.
## [0.2.0] — 2026-12-02
### Added
- PWA: manifest، Service Worker، أيقونات (maskable/apple-touch)، زر التثبيت، إشعار التحديث، شارة أوفلاين.
- وضع «استكشف» لغير المختصين: عنصر اليوم، «فاجئني»، مجموعات حياتية، بحث بالاستخدام.
- `data/everyday.json` وسطر «بحياتك» بالبطاقة.
- `scripts/check-data.mjs` (`npm run check`).
- توثيق كامل: دليل المستخدم، البنية، البيانات، المشاهد، النشر، خارطة الطريق.
### Changed
- الجدول الكامل يتسع بعرض شاشة الجوال دون تمرير أفقي.
- دعم safe-area و`100dvh` وإيقاف التكبير بالضغط المزدوج.

## [0.1.0] — 2026-12-01
### Added
- نموذج أولي: جدول 118 عنصراً، مشاهد الحالات بحساسات الحركة، الدمج، 23 تفاعلاً.
