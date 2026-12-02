import { Glass } from './Glass.js';
import { Scene } from './Scene.js';
import { clamp, mixRgb, toHex, tint, shade, rgba } from './utils.js';

/** بوتقة معدن منصهر: اللون يمشي من برتقالي لأصفر فاتح مع الحرارة */
export class Crucible extends Glass {
  geom() {
    const { w, h } = this;
    const gh = h * 0.42, gwTop = Math.min(w * 0.6, gh * 2);
    return { gh, gwTop, gwBot: gwTop * 0.6, top: h * 0.4, wall: 7, base: 13, fill: 0.62 };
  }
  style() { return { stroke: '#8c929c', glass: '#4b515c', shine: false }; }
  liquidColor(T) {
    if (this.color) return this.color;
    const { melt, boil } = this.el;
    const span = Math.max(150, ((boil ?? (melt ?? 1000) + 1500) - (melt ?? 0)) * 0.6);
    const t = clamp((T - (melt ?? T)) / span, 0, 1);
    return toHex(melt >= 850 ? mixRgb('#ff6a14', '#ffe7a0', t) : mixRgb('#c9d1db', '#f1f5f9', t));
  }
  deco(c) {
    if (!(this.el.melt >= 850)) return;
    const { C } = this;
    const g = c.createRadialGradient(C.x, C.y - 20, 4, C.x, C.y - 20, 110);
    g.addColorStop(0, 'rgba(255,140,40,0.30)'); g.addColorStop(1, 'rgba(255,140,40,0)');
    c.fillStyle = g; c.fillRect(C.x - 120, C.y - 130, 240, 240);
  }
}

const VIAL_COLORS = { Br: '#9c2a12' };

/** قارورة بسدادة فلين (للسوائل اللافلزية) */
export class Vial extends Glass {
  geom() {
    const { w, h } = this;
    const gh = h * 0.68, gwTop = Math.min(w * 0.3, gh * 0.42);
    return { gh, gwTop, gwBot: gwTop * 0.95, top: h * 0.22, wall: 3, base: 9, fill: 0.55 };
  }
  liquidColor() { return this.color || VIAL_COLORS[this.el.symbol] || tint(this.el, 55, 48); }
  deco(c) {
    const o = this.outer;
    c.fillStyle = '#a8763e';
    c.beginPath(); c.roundRect(o[0].x - 2, o[0].y - 15, o[1].x - o[0].x + 4, 17, 4); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(o[0].x + 4, o[0].y - 8); c.lineTo(o[1].x - 4, o[0].y - 8); c.stroke();
  }
}

/** كاسة مشروب غازي: فقاعات مستمرة */
export class SodaBubbles extends Glass {
  liquidColor() { return '#8a4b18'; }
  bubbleLevel(T) { return clamp(0.55 + T / 700, 0, 1); }
  steamLevel() { return 0; }
}

/** ميزان حرارة زئبقي: عمود الزئبق يرتفع مع الحرارة، والجسم يتأرجح مع الميلان */
export class Thermometer extends Scene {
  init() {
    this.ang = 0; this.angV = 0; this.level = 0;
    this.L = this.h * 0.84;
  }
  update(dt, g, T) {
    dt = Math.min(dt, 1 / 30);
    const { melt, boil } = this.el;
    this.level = 0.08 + 0.84 * clamp((T - melt) / (boil - melt), 0, 1);
    const target = Math.atan2(-g.x, g.y);
    let d = target - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.angV += (40 * d - 4 * this.angV) * dt;
    this.ang += this.angV * dt;
  }
  shake() { this.angV += (Math.random() - 0.5) * 10; }
  draw(c) {
    const { L } = this, tw = 15, r = 15;
    c.save();
    c.translate(this.w / 2, this.h / 2);
    c.rotate(this.ang);
    const y0 = -L / 2, y1 = L / 2 - r * 2;
    // لوحة المقياس
    c.fillStyle = 'rgba(245,238,220,0.9)';
    c.beginPath(); c.roundRect(-30, y0 - 4, 60, L + 8, 14); c.fill();
    // الأنبوب
    c.fillStyle = 'rgba(210,235,255,0.55)';
    c.beginPath(); c.roundRect(-tw / 2, y0, tw, y1 - y0 + 6, tw / 2); c.fill();
    c.beginPath(); c.arc(0, L / 2 - r, r, 0, 6.283); c.fill();
    // الزئبق
    const top = y1 - (y1 - y0) * this.level;
    const g = c.createLinearGradient(-tw / 2, 0, tw / 2, 0);
    g.addColorStop(0, '#f3f5f7'); g.addColorStop(0.5, '#aeb6bf'); g.addColorStop(1, '#6f7882');
    c.fillStyle = g;
    c.fillRect(-3.5, top, 7, L / 2 - r - top + 4);
    c.beginPath(); c.arc(0, L / 2 - r, r - 3, 0, 6.283); c.fill();
    // تدريج
    c.strokeStyle = 'rgba(40,40,50,0.7)'; c.lineWidth = 1.2;
    for (let i = 0; i <= 10; i++) {
      const y = y1 - ((y1 - y0) * i) / 10, len = i % 5 === 0 ? 14 : 8;
      c.beginPath(); c.moveTo(tw / 2 + 3, y); c.lineTo(tw / 2 + 3 + len, y); c.stroke();
    }
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-tw / 2 + 3, y0 + 8); c.lineTo(-tw / 2 + 3, y1 - 6); c.stroke();
    c.restore();
  }
}
