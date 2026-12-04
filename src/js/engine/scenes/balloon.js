import { Scene } from './scene.js';
import { clamp, rand, shade, rgba } from './utils.js';

const AIR_MASS = 29;   // الكتلة المولية للهواء
const G = 1100;        // px/s²

/** بالون مربوط بخيط: الغاز الأخف من الهواء يطير عكس الجاذبية، والأثقل ينزل */
export class Balloon extends Scene {
  init() {
    const { w, h } = this;
    this.light = this.el.mass < AIR_MASS;
    this.base = this.color || (this.light ? '#e5484d' : '#7a6bd6');
    this.anchor = { x: w / 2, y: h - 30 };
    this.len = h * 0.5;
    this.r0 = Math.min(w, h) * 0.17;
    this.r = this.r0;
    this.p = { x: w / 2, y: this.light ? this.anchor.y - this.len : h - 50 };
    this.v = { x: 0, y: 0 };
    this.g = { x: 0, y: 1 };
  }

  update(dt, g, T) {
    dt = Math.min(dt, 1 / 30);
    this.g = g;
    // الغاز يتمدد بالحرارة
    this.r = this.r0 * clamp(Math.pow(T / 293, 0.18), 0.75, 1.4);

    const sign = this.light ? -1 : 1;
    const { p, v, anchor, r, w, h } = this;
    const steps = 2, d = dt / steps;
    for (let i = 0; i < steps; i++) {
      v.x += sign * g.x * G * 0.6 * d;
      v.y += sign * g.y * G * 0.6 * d;
      const damp = Math.exp(-1.6 * d);
      v.x *= damp; v.y *= damp;
      p.x += v.x * d; p.y += v.y * d;

      // الخيط: أقصى طول
      const dx = p.x - anchor.x, dy = p.y - anchor.y, dist = Math.hypot(dx, dy);
      if (dist > this.len) {
        const nx = dx / dist, ny = dy / dist;
        p.x = anchor.x + nx * this.len;
        p.y = anchor.y + ny * this.len;
        const out = v.x * nx + v.y * ny;
        if (out > 0) { v.x -= out * nx * 1.2; v.y -= out * ny * 1.2; }
      }
      // حواف المشهد
      if (p.x < r)     { p.x = r;     v.x = Math.abs(v.x) * 0.3; }
      if (p.x > w - r) { p.x = w - r; v.x = -Math.abs(v.x) * 0.3; }
      if (p.y < r)     { p.y = r;     v.y = Math.abs(v.y) * 0.3; }
      if (p.y > h - r - 8) { p.y = h - r - 8; v.y = -Math.abs(v.y) * 0.25; }
    }
  }

  shake() {
    this.v.x += rand(-420, 420);
    this.v.y += rand(-420, 420);
  }

  draw(c) {
    const { p, anchor, r, base } = this;
    this.drawFloor(c);

    // اتجاه العنق نحو نقطة التثبيت
    let dx = anchor.x - p.x, dy = anchor.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    const ry = r * 1.12, rx = r * 0.92;
    const neck = { x: p.x + dx * ry, y: p.y + dy * ry };

    // الخيط (يتهدّل إذا مرتخي)
    const slack = Math.max(0, this.len - Math.hypot(anchor.x - neck.x, anchor.y - neck.y));
    c.strokeStyle = 'rgba(255,255,255,0.75)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(neck.x, neck.y);
    c.quadraticCurveTo(
      (neck.x + anchor.x) / 2 + this.g.x * slack * 0.5,
      (neck.y + anchor.y) / 2 + this.g.y * slack * 0.5,
      anchor.x, anchor.y - 6
    );
    c.stroke();

    // ثقل التثبيت
    c.fillStyle = '#5b6573';
    c.beginPath();
    c.roundRect(anchor.x - 14, anchor.y - 8, 28, 16, 4);
    c.fill();

    // ظل على الأرض
    const lift = clamp((this.h - p.y) / this.h, 0, 1);
    c.fillStyle = `rgba(0,0,0,${0.25 - lift * 0.15})`;
    c.beginPath();
    c.ellipse(p.x, this.h - 8, rx * (1 - lift * 0.4), 5, 0, 0, Math.PI * 2);
    c.fill();

    // جسم البالون
    c.save();
    c.translate(p.x, p.y);
    c.rotate(Math.atan2(-dx, dy));
    const grad = c.createRadialGradient(-rx * 0.35, -ry * 0.4, r * 0.1, 0, 0, ry * 1.1);
    grad.addColorStop(0, shade(base, 0.55));
    grad.addColorStop(0.45, base);
    grad.addColorStop(1, shade(base, -0.35));
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
    // العقدة
    c.fillStyle = shade(base, -0.3);
    c.beginPath();
    c.moveTo(0, ry - 1);
    c.lineTo(-6, ry + 8);
    c.lineTo(6, ry + 8);
    c.closePath();
    c.fill();
    // لمعة
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath();
    c.ellipse(-rx * 0.42, -ry * 0.45, rx * 0.14, ry * 0.24, -0.5, 0, Math.PI * 2);
    c.fill();
    // رمز العنصر
    c.fillStyle = rgba('#ffffff', 0.92);
    c.font = `700 ${Math.round(r * 0.55)}px system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.rotate(-Math.atan2(-dx, dy));
    c.fillText(this.el.symbol, 0, 0);
    c.restore();
  }
}
