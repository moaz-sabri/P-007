# التطوير — Elements Lab

```bash
npm install
npm run dev        # بناء + مراقبة + http://127.0.0.1:8007
npm run check      # معيار Foundation + الترجمات + سلامة البيانات (scripts/check.project.mjs)
npm test           # eslint + node --test
npm run build      # → dist/
```
Docker: `docker compose up -d` → http://127.0.0.1:8007

## أين أضيف…
| الشيء | المكان |
|---|---|
| نص واجهة | `src/i18n/ar.json` + `en.json` ثم `t('key')` |
| عنصر / تفاعل / وصف يومي | `public/data/*.json` — راجع [DATA.md](DATA.md) |
| مشهد مرئي | `src/js/engine/scenes/` — راجع [SCENES.md](SCENES.md) |
| منطق فيزيائي | `src/js/domain/state.js` (نقي، مع اختبار في `tests/`) |
| الألوان | متغيرات CSS في أول `src/sass/app.scss` (لوحتان: داكن وفاتح) |

ملاحظة الأنماط: `app.scss` مكتوب **يسار ← يمين** (مثل كل مشاريع Foundation)، والبناء يكتب `app.rtl.css` للعربية. ما يجب ألا ينقلب يُعلَّم بـ `/*rtl:ignore*/`.
