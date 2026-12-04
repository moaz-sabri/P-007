import { Scene } from './scene.js';
import { rand, glowFactor, heatColor, shade } from './utils.js';

const GRAV = 1000;     // px/s²
const MARGIN = 8;      // بعد الحواف
const FRICTION = 0.5;
const BOUNCE = 0.3;

/**
 * أساس كل الأجسام الصلبة: جسم جاسئ ثنائي الأبعاد.
 * الصنف الفرعي يعرّف:
 *   shape()          → { points: [[x,y],...], inertia }   (نقاط التصادم بإحداثيات محلية)
 *   drawBody(c, f)   → يرسم الجسم عند الأصل (بعد translate/rotate)، f = التوهج 0..1
 */
export class Solid extends Scene {
  init() {
    const s = this.shape();
    this.pts = s.points;
    this.I = s.inertia;
    this.b = { x: this.w / 2, y: this.h * 0.45, a: -0.35, vx: 0, vy: 0, w: 0 };
    this.g = { x: 0, y: 1 };
    this.heat = 0;
  }

  /** تعبئة معدنية (تدرّج) أو لون التوهج إذا سخن */
  paint(c, base, heat, x0, y0, x1, y1) {
    if (heat > 0) return heatColor(base, heat);
    const g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, shade(base, 0.4));
    g.addColorStop(0.5, base);
    g.addColorStop(1, shade(base, -0.4));
    return g;
  }

  /** هالة توهج حول الجسم */
  halo(c, r, heat) {
    if (heat < 0.05) return;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(255,140,40,${0.55 * heat})`);
    g.addColorStop(1, 'rgba(255,140,40,0)');
    c.fillStyle = g;
    c.fillRect(-r, -r, r * 2, r * 2);
  }

  shape() { return { points: [[0, 0]], inertia: 1000 }; }
  drawBody() {}

  update(dt, g, T) {
    this.g = g;
    this.heat = glowFactor(T, this.el.melt);
    dt = Math.min(dt, 1 / 30);
    const n = 3;
    for (let i = 0; i < n; i++) this.step(dt / n, g);
  }

  step(dt, g) {
    const b = this.b;
    b.vx += g.x * GRAV * dt;
    b.vy += g.y * GRAV * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.w * dt;
    b.w *= Math.exp(-0.3 * dt);

    const planes = [
      { nx: 1, ny: 0, off: MARGIN },
      { nx: -1, ny: 0, off: -(this.w - MARGIN) },
      { nx: 0, ny: 1, off: MARGIN },
      { nx: 0, ny: -1, off: -(this.h - MARGIN) },
    ];
    for (let it = 0; it < 3; it++) {
      const cos = Math.cos(b.a), sin = Math.sin(b.a);
      for (const [lx, ly] of this.pts) {
        const rx = lx * cos - ly * sin, ry = lx * sin + ly * cos;
        const px = b.x + rx, py = b.y + ry;
        for (const pl of planes) {
          const pen = pl.off - (px * pl.nx + py * pl.ny);
          if (pen > 0) this.resolve(rx, ry, pl, pen);
        }
      }
    }
    // استقرار: إذا شبه ساكن لا ترتجف
    if (Math.hypot(b.vx, b.vy) < 6 && Math.abs(b.w) < 0.15) { b.vx *= 0.9; b.vy *= 0.9; b.w *= 0.8; }
  }

  resolve(rx, ry, pl, pen) {
    const b = this.b;
    const vpx = b.vx - b.w * ry, vpy = b.vy + b.w * rx;
    const vn = vpx * pl.nx + vpy * pl.ny;
    // تصحيح الموضع
    b.x += pl.nx * pen * 0.4;
    b.y += pl.ny * pen * 0.4;
    if (vn >= 0) return;
    const e = vn < -80 ? BOUNCE : 0;
    const rn = rx * pl.ny - ry * pl.nx;
    const jn = (-(1 + e) * vn) / (1 + (rn * rn) / this.I);
    b.vx += jn * pl.nx;
    b.vy += jn * pl.ny;
    b.w += (rn * jn) / this.I;
    // احتكاك
    const tx = -pl.ny, ty = pl.nx;
    const vt = vpx * tx + vpy * ty;
    const rt = rx * ty - ry * tx;
    let jt = -vt / (1 + (rt * rt) / this.I);
    jt = Math.max(-FRICTION * jn, Math.min(FRICTION * jn, jt));
    b.vx += jt * tx;
    b.vy += jt * ty;
    b.w += (rt * jt) / this.I;
  }

  /** الهزّ: قفزة عكس الجاذبية مع دوران */
  shake() {
    const b = this.b, g = this.g;
    b.vx -= g.x * 650 + rand(-120, 120);
    b.vy -= g.y * 650 + rand(-120, 120);
    b.w += rand(-7, 7);
  }

  draw(c) {
    const b = this.b;
    this.drawFloor(c);
    // ظل
    const air = Math.max(0, Math.min(1, (this.h - MARGIN - b.y) / this.h));
    c.fillStyle = `rgba(0,0,0,${0.22 - air * 0.12})`;
    c.beginPath();
    c.ellipse(b.x, this.h - 8, 46 * (1 - air * 0.4), 5, 0, 0, Math.PI * 2);
    c.fill();

    c.save();
    c.translate(b.x, b.y);
    c.rotate(b.a);
    this.drawBody(c, this.heat);
    c.restore();
  }
}
