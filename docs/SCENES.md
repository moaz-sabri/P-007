<div dir="rtl">

# 🎬 إضافة مشهد جديد

المشهد صنف يرسم على `<canvas>` ويستجيب للجاذبية والحرارة.

## 1) أنشئ الملف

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

## 2) سجّله

```js
// src/js/engine/scenes/index.js
import { Marble } from './Marble.js';
const registry = { /* … */ marble: Marble };
```

## 3) اربطه بالبيانات

```json
// public/data/visuals.json → overrides
"Hg": { "liquid": "marble", "color": "#c0c0c0", "label": "زئبق سائل" }
```

## 4) جرّبه فوراً

`http://127.0.0.1:8007/#Hg:marble` يفرض المشهد بغض النظر عن البيانات.

## 5) أضفه للكاش

لا شيء يدوي: البناء يضيف كل الملفات للكاش تلقائياً. شغّل `npm run check && npm test`.

## نصائح

- الأداء: لا تخلق كائنات داخل `update/draw` كل فريم.
- نظّف المؤقتات والمستمعات في `destroy()`.
- اختبر بدون حساسات (السحب) وبهزّ حقيقي.
- فشل البناء يرجع تلقائياً إلى `Placeholder`، فلن ينهار التطبيق.

</div>
