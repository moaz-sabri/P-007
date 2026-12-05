# التطوير — Elements Lab

## الأوامر
```bash
npm install
npm run dev        # بناء + مراقبة + http://127.0.0.1:8007
npm run check      # معيار Foundation + الترجمات + فحوص المشروع
npm test           # eslint + node --test
npm run build      # → dist/
```
Docker: `docker compose up -d` → http://127.0.0.1:8007

## أين أضيف

| الشيء | المكان |
|---|---|
| عنصر / تفاعل / وصف يومي | `public/data/*.json` (المخطط في التفاصيل أدناه) |
| مشهد مرئي | `src/js/engine/scenes/<name>.js` + التسجيل في `index.js` + `visuals.json` |
| منطق فيزيائي | `src/js/domain/state.js` + اختبار في `tests/` |
| نص واجهة | `src/i18n/*.json` (كل اللغات) ثم `t("key")` |
| أنماط | `src/sass/app.scss` بعد `@import "foundation/index"` — بالمتغيرات فقط |
| مكوّن واجهة عام | `src/js/foundation/ui/` في Foundation (ليس هنا) |

## تفاصيل

### التطوير — Elements Lab

```bash
npm install
npm run dev        # بناء + مراقبة + http://127.0.0.1:8007
npm run check      # معيار Foundation + الترجمات + سلامة البيانات (scripts/check.project.mjs)
npm test           # eslint + node --test
npm run build      # → dist/
```
Docker: `docker compose up -d` → http://127.0.0.1:8007

#### أين أضيف…
| الشيء | المكان |
|---|---|
| نص واجهة | `src/i18n/ar.json` + `en.json` ثم `t('key')` |
| عنصر / تفاعل / وصف يومي | `public/data/*.json` — راجع [DATA.md](DATA.md) |
| مشهد مرئي | `src/js/engine/scenes/` — راجع [SCENES.md](SCENES.md) |
| منطق فيزيائي | `src/js/domain/state.js` (نقي، مع اختبار في `tests/`) |
| الألوان | متغيرات CSS في أول `src/sass/app.scss` (لوحتان: داكن وفاتح) |

ملاحظة الأنماط: `app.scss` مكتوب **يسار ← يمين** (مثل كل مشاريع Foundation)، والبناء يكتب `app.rtl.css` للعربية. ما يجب ألا ينقلب يُعلَّم بـ `/*rtl:ignore*/`.

### SCENES.md

<div dir="rtl">

# 🎬 إضافة مشهد جديد

المشهد صنف يرسم على `<canvas>` ويستجيب للجاذبية والحرارة.

#### 1) أنشئ الملف

```js
// src/js/engine/scenes/marble.js
import { Scene } from './Scene.js';

export class Marble extends Scene {
  init() {                       // ⚠️ لا تستعمل class fields — جهّز هنا
    this.pos = { x: this.w / 2, y: this.h / 2 };
    this.vel = { x: 0, y: 0 };
  }
  update(dt, g, T) {             // dt ثوانٍ، g جاذبية {x,y} طولها ≤ 1، T كلفن
    this.vel.x += g.x * 900 * dt;
    this.vel.y += g.y * 900 * dt;
    this.pos.x = Math.min(this.w - 12, Math.max(12, this.pos.x + this.vel.x * dt));
    this.pos.y = Math.min(this.h - 12, Math.max(12, this.pos.y + this.vel.y * dt));
  }
  draw(c) {                      // c = CanvasRenderingContext2D
    c.fillStyle = this.color || '#4fa8ff';
    c.beginPath(); c.arc(this.pos.x, this.pos.y, 12, 0, Math.PI * 2); c.fill();
  }
  shake() { this.vel.y -= 400; }
}
```

الخصائص المتاحة: `w h color label el state T reveal`، والمساعد `drawFloor(c)`.

#### 2) سجّله

```js
// src/js/engine/scenes/index.js
import { Marble } from './Marble.js';
const registry = { /* … */ marble: Marble };
```

#### 3) اربطه بالبيانات

```json
// public/data/visuals.json → overrides
"Hg": { "liquid": "marble", "color": "#c0c0c0", "label": "زئبق سائل" }
```

#### 4) جرّبه فوراً

`http://127.0.0.1:8007/#Hg:marble` يفرض المشهد بغض النظر عن البيانات.

#### 5) أضفه للكاش

لا شيء يدوي: البناء يضيف كل الملفات للكاش تلقائياً. شغّل `npm run check && npm test`.

#### نصائح

- الأداء: لا تخلق كائنات داخل `update/draw` كل فريم.
- نظّف المؤقتات والمستمعات في `destroy()`.
- اختبر بدون حساسات (السحب) وبهزّ حقيقي.
- فشل البناء يرجع تلقائياً إلى `Placeholder`، فلن ينهار التطبيق.

</div>
