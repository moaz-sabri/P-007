// أجسام صلبة بسيطة: كل صنف يعرّف shape() (نقاط التصادم) و drawBody() (الرسم).
import { Solid } from './Solid.js';
import { Nail } from './Nail.js';
import { shade, rgba, tint, heatColor } from './utils.js';

const rectPts = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const circPts = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r]);
const S = (s) => Math.min(s.w, s.h) / 260;   // مقياس نسبةً لحجم المشهد

/** سبيكة / قالب معدن */
export class Ingot extends Solid {
  shape() {
    this.W = 130 * S(this); this.H = this.W * 0.42;
    this.base = this.color || tint(this.el, 18, 62);
    return { points: rectPts(this.W, this.H), inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c, heat) {
    const { W, H, base } = this, x = W / 2, y = H / 2;
    this.halo(c, W, heat);
    c.fillStyle = this.paint(c, base, heat, 0, -y, 0, y);
    c.beginPath(); c.roundRect(-x, -y + 9, W, H - 9, 5); c.fill();
    c.fillStyle = heat > 0 ? heatColor(base, Math.min(1, heat + 0.1)) : shade(base, 0.5);
    c.beginPath();
    c.moveTo(-x + 12, -y); c.lineTo(x - 12, -y); c.lineTo(x, -y + 9); c.lineTo(-x, -y + 9);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-x + 8, -y + 14); c.lineTo(x - 8, -y + 14); c.stroke();
  }
}

/** بلّورة */
export class Crystal extends Solid {
  shape() {
    this.R = 46 * S(this);
    this.base = this.color || tint(this.el, 50, 68);
    return { points: circPts(this.R, 6), inertia: this.R * this.R * 0.6 };
  }
  drawBody(c, heat) {
    const { R, base } = this, p = circPts(R, 6);
    this.halo(c, R * 2, heat);
    const face = (pts, col) => {
      c.fillStyle = col; c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
    };
    const hc = (b) => (heat > 0 ? heatColor(base, heat) : b);
    face(p, hc(rgba(base, 0.85)));
    face([[0, 0], p[4], p[5]], hc(shade(base, 0.45, 0.9)));
    face([[0, 0], p[5], p[0]], hc(shade(base, 0.2, 0.9)));
    face([[0, 0], p[1], p[2]], hc(shade(base, -0.3, 0.9)));
    face([[0, 0], p[2], p[3]], hc(shade(base, -0.15, 0.9)));
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1.5;
    c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.stroke();
  }
}

/** خاتم ذهب */
export class Ring extends Solid {
  shape() {
    this.R = 36 * S(this);
    this.base = this.color || '#e3b53c';
    return { points: circPts(this.R + 5, 8), inertia: this.R * this.R * 0.7 };
  }
  drawBody(c, heat) {
    const { R, base } = this;
    this.halo(c, R * 2.5, heat);
    c.lineWidth = 10 * S(this) + 3;
    c.strokeStyle = this.paint(c, base, heat, -R, -R, R, R);
    c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, R - 2, 3.6, 4.7); c.stroke();
    c.fillStyle = '#9fe4ff';
    c.beginPath(); c.moveTo(0, -R - 14); c.lineTo(9, -R - 4); c.lineTo(0, -R + 2); c.lineTo(-9, -R - 4); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)';
    c.beginPath(); c.moveTo(0, -R - 14); c.lineTo(4, -R - 6); c.lineTo(-3, -R - 6); c.closePath(); c.fill();
  }
}

/** ملعقة فضة */
export class Spoon extends Solid {
  shape() {
    this.L = 150 * S(this); this.rx = this.L * 0.17; this.ry = this.L * 0.11;
    this.base = this.color || '#d5dae1';
    const x = this.L / 2;
    return { points: [[-x, 0], [-x + this.rx, -this.ry], [-x + this.rx, this.ry], [-x + this.rx * 2, 0], [0, 0], [x, -4], [x, 4]], inertia: this.L ** 2 / 12 };
  }
  drawBody(c, heat) {
    const { L, rx, ry, base } = this, x = L / 2;
    this.halo(c, L * 0.7, heat);
    c.fillStyle = this.paint(c, base, heat, 0, -ry, 0, ry);
    c.beginPath();
    c.moveTo(-x + rx * 2 - 2, -2.5); c.lineTo(x - 5, -5); c.arc(x - 5, 0, 5, -1.57, 1.57); c.lineTo(-x + rx * 2 - 2, 2.5);
    c.closePath(); c.fill();
    c.beginPath(); c.ellipse(-x + rx, 0, rx, ry, 0, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(-x + rx - 3, -2, rx * 0.55, ry * 0.5, 0, 0, 6.283); c.fill();
  }
}

/** علبة ألمنيوم */
export class Can extends Solid {
  shape() {
    this.W = 46 * S(this) * 1.1; this.H = 84 * S(this) * 1.1;
    this.base = this.color || '#cfd8e1';
    return { points: rectPts(this.W, this.H), inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c, heat) {
    const { W, H, base } = this, x = W / 2, y = H / 2;
    this.halo(c, H, heat);
    c.fillStyle = this.paint(c, base, heat, -x, 0, x, 0);
    c.beginPath(); c.roundRect(-x, -y + 4, W, H - 8, 5); c.fill();
    c.fillStyle = heat > 0 ? heatColor(base, heat) : shade(base, -0.2);
    c.beginPath(); c.ellipse(0, -y + 4, x, 5, 0, 0, 6.283); c.fill();
    c.beginPath(); c.ellipse(0, y - 4, x, 5, 0, 0, 6.283); c.fill();
    c.fillStyle = '#e0453a'; c.fillRect(-x, -H * 0.12, W, H * 0.26);
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.font = `700 ${W * 0.3}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(this.el.symbol, 0, H * 0.01);
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-x + 7, -y + 12); c.lineTo(-x + 7, y - 12); c.stroke();
  }
}

/** قلم رصاص (غرافيت) */
export class Pencil extends Solid {
  shape() {
    this.L = 165 * S(this); this.th = 10 * S(this) + 3;
    const x = this.L / 2, t = this.th;
    return { points: [[-x, -t], [-x, t], [0, -t], [0, t], [x * 0.5, -t], [x * 0.5, t], [x, 0]], inertia: this.L ** 2 / 12 };
  }
  drawBody(c, heat) {
    const { L, th: t } = this, x = L / 2, cone = x - L * 0.17;
    this.halo(c, L * 0.7, heat);
    c.fillStyle = '#f08aa3'; c.beginPath(); c.roundRect(-x, -t, L * 0.07, t * 2, 3); c.fill();
    c.fillStyle = this.paint(c, '#b9bfc7', heat, 0, -t, 0, t); c.fillRect(-x + L * 0.07, -t, L * 0.05, t * 2);
    c.fillStyle = '#f2c230'; c.fillRect(-x + L * 0.12, -t, cone + x - L * 0.12, t * 2);
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(-x + L * 0.12, 0, cone + x - L * 0.12, t);
    c.fillStyle = '#e8c9a0';
    c.beginPath(); c.moveTo(cone, -t); c.lineTo(x, 0); c.lineTo(cone, t); c.closePath(); c.fill();
    c.fillStyle = heat > 0 ? heatColor('#2b2b30', heat) : '#2b2b30';
    c.beginPath(); c.moveTo(x - L * 0.05, -t * 0.28); c.lineTo(x, 0); c.lineTo(x - L * 0.05, t * 0.28); c.closePath(); c.fill();
  }
}

/** شريحة إلكترونية */
export class Chip extends Solid {
  shape() {
    this.Q = 62 * S(this) * 1.2;
    const r = this.Q / 2 + 7;
    return { points: rectPts(r * 2, r * 2), inertia: (r * r * 2) / 3 };
  }
  drawBody(c, heat) {
    const { Q } = this, h = Q / 2;
    this.halo(c, Q * 1.4, heat);
    c.fillStyle = this.paint(c, '#d6c28a', heat, 0, -h, 0, h);
    for (let i = -3; i <= 3; i++) {
      const o = (i * Q) / 7.5;
      c.fillRect(o - 2, -h - 7, 4, 8); c.fillRect(o - 2, h - 1, 4, 8);
      c.fillRect(-h - 7, o - 2, 8, 4); c.fillRect(h - 1, o - 2, 8, 4);
    }
    c.fillStyle = heat > 0 ? heatColor('#23272e', heat) : '#23272e';
    c.beginPath(); c.roundRect(-h, -h, Q, Q, 5); c.fill();
    c.strokeStyle = '#d6c28a'; c.lineWidth = 1.2; c.strokeRect(-h * 0.55, -h * 0.55, Q * 0.55, Q * 0.55);
    c.beginPath(); c.moveTo(-h * 0.55, 0); c.lineTo(-h * 0.2, 0); c.moveTo(0, -h * 0.55); c.lineTo(0, -h * 0.2); c.stroke();
    c.fillStyle = '#d6c28a'; c.beginPath(); c.arc(-h + 7, -h + 7, 2.5, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = `700 ${Q * 0.17}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(this.el.symbol, h * 0.35, h * 0.55);
  }
}

/** ثقل صيد رصاص */
export class Weight extends Solid {
  shape() {
    this.R = 26 * S(this) * 1.3;
    this.base = this.color || '#707986';
    return { points: [...circPts(this.R, 6).map(([x, y]) => [x, y + this.R * 0.3]), [0, -this.R * 1.5]], inertia: this.R * this.R * 0.9 };
  }
  drawBody(c, heat) {
    const { R, base } = this;
    this.halo(c, R * 3, heat);
    c.fillStyle = this.paint(c, base, heat, -R, 0, R, 0);
    c.beginPath();
    c.moveTo(0, -R * 1.25);
    c.bezierCurveTo(R * 0.5, -R * 0.9, R, -R * 0.2, R, R * 0.3);
    c.arc(0, R * 0.3, R, 0, Math.PI);
    c.bezierCurveTo(-R, -R * 0.2, -R * 0.5, -R * 0.9, 0, -R * 1.25);
    c.fill();
    c.strokeStyle = shade(base, 0.2); c.lineWidth = 3;
    c.beginPath(); c.arc(0, -R * 1.45, R * 0.22, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.beginPath(); c.ellipse(-R * 0.4, 0, R * 0.12, R * 0.4, 0.2, 0, 6.283); c.fill();
  }
}

/** بطارية بغلاف زنك */
export class Battery extends Solid {
  shape() {
    this.W = 36 * S(this) * 1.2; this.H = 92 * S(this) * 1.2;
    this.base = this.color || '#b9c0c8';
    return { points: [...rectPts(this.W, this.H), [0, -this.H / 2 - 5]], inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c, heat) {
    const { W, H, base } = this, x = W / 2, y = H / 2;
    this.halo(c, H, heat);
    c.fillStyle = this.paint(c, base, heat, -x, 0, x, 0);
    c.beginPath(); c.roundRect(-x, -y, W, H, 4); c.fill();
    c.fillStyle = '#2d9cdb'; c.fillRect(-x, -y + H * 0.2, W, H * 0.6);
    c.fillStyle = '#f4d03f'; c.fillRect(-x, -y + H * 0.2, W, 4);
    c.fillStyle = this.paint(c, '#d0d5da', heat, -x * 0.4, 0, x * 0.4, 0);
    c.beginPath(); c.roundRect(-x * 0.4, -y - 5, W * 0.4, 6, 2); c.fill();
    c.fillStyle = '#fff'; c.font = `700 ${W * 0.55}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('+', 0, -y + H * 0.35);
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.font = `700 ${W * 0.4}px system-ui`; c.fillText(this.el.symbol, 0, y - H * 0.28);
  }
}

/** طبشورة */
export class Chalk extends Solid {
  shape() {
    this.W = 24 * S(this) * 1.3; this.H = 82 * S(this) * 1.3;
    return { points: rectPts(this.W, this.H), inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c, heat) {
    const { W, H } = this, x = W / 2, y = H / 2;
    this.halo(c, H, heat);
    c.fillStyle = heat > 0 ? heatColor('#f4f4ee', heat) : '#f4f4ee';
    c.beginPath(); c.roundRect(-x, -y, W, H, 4); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x * 0.3, -y + 3, x * 0.7, H - 6);
    c.fillStyle = 'rgba(0,0,0,0.12)';
    for (const [dx, dy] of [[-4, -y + 12], [3, 6], [-3, y - 14], [4, -y + 30]]) c.fillRect(dx, dy, 3, 2);
  }
}

/** شريط مغنيسيوم */
export class Ribbon extends Solid {
  shape() {
    this.L = 150 * S(this);
    const x = this.L / 2;
    return { points: [[-x, 0], [-x / 2, -9], [0, 0], [x / 2, 9], [x, 0]], inertia: this.L ** 2 / 12 };
  }
  drawBody(c, heat) {
    const x = this.L / 2;
    this.halo(c, this.L * 0.8, heat);
    c.lineCap = 'round'; c.lineWidth = 7;
    c.strokeStyle = this.paint(c, this.color || '#dfe3e8', heat, 0, -10, 0, 10);
    c.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, px = -x + t * this.L, py = Math.sin(t * 12.566) * 9;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 2; c.stroke();
  }
}

/** حبة وقود نووي */
export class Pellet extends Solid {
  shape() {
    this.W = 44 * S(this) * 1.3; this.H = 54 * S(this) * 1.3;
    return { points: rectPts(this.W, this.H), inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c, heat) {
    const { W, H } = this, x = W / 2, y = H / 2;
    this.halo(c, H * 1.4, heat);
    const g = c.createRadialGradient(0, 0, 4, 0, 0, H);
    g.addColorStop(0, 'rgba(111,207,151,0.25)'); g.addColorStop(1, 'rgba(111,207,151,0)');
    c.fillStyle = g; c.fillRect(-H, -H, H * 2, H * 2);
    c.fillStyle = this.paint(c, '#4d5552', heat, -x, 0, x, 0);
    c.beginPath(); c.roundRect(-x, -y + 6, W, H - 12, 4); c.fill();
    c.fillStyle = heat > 0 ? heatColor('#5d6764', heat) : '#5d6764';
    c.beginPath(); c.ellipse(0, -y + 6, x, 7, 0, 0, 6.283); c.fill();
    c.fillStyle = heat > 0 ? heatColor('#363c3a', heat) : '#363c3a';
    c.beginPath(); c.ellipse(0, y - 6, x, 7, 0, 0, 3.1416); c.fill();
  }
}

/** سلك نحاس ملفوف */
export class WireCoil extends Solid {
  shape() {
    this.N = 8; this.gap = 11 * S(this) * 1.2; this.ry = 28 * S(this) * 1.2; this.rx = 13 * S(this) * 1.2;
    this.base = this.color || '#c8742f';
    const w = this.N * this.gap + 24;
    this.span = w;
    return { points: rectPts(w, this.ry * 2 + 4), inertia: (w * w + this.ry * this.ry * 4) / 12 };
  }
  drawBody(c, heat) {
    const { N, gap, ry, rx, base, span } = this;
    this.halo(c, span, heat);
    c.lineWidth = 5; c.lineCap = 'round';
    c.strokeStyle = this.paint(c, base, heat, 0, -ry, 0, ry);
    const x0 = -(N * gap) / 2;
    c.beginPath(); c.moveTo(-span / 2, ry * 0.6); c.lineTo(x0, ry); c.stroke();
    c.beginPath(); c.moveTo(span / 2, -ry * 0.6); c.lineTo(x0 + N * gap, -ry); c.stroke();
    for (let i = 0; i < N; i++) {
      c.beginPath(); c.ellipse(x0 + i * gap + gap / 2, 0, rx, ry, 0, 0, 6.283); c.stroke();
    }
  }
}

/** عارضة فولاذ (I-beam) */
export class Beam extends Solid {
  shape() {
    this.L = 150 * S(this) * 1.1; this.H = 46 * S(this) * 1.1;
    this.base = this.color || '#7b8794';
    return { points: rectPts(this.L, this.H), inertia: (this.L ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c, heat) {
    const { L, H, base } = this, x = L / 2, y = H / 2, f = H * 0.22;
    this.halo(c, L, heat);
    c.fillStyle = this.paint(c, base, heat, 0, -y, 0, y);
    c.fillRect(-x, -y, L, f); c.fillRect(-x, y - f, L, f);
    c.fillStyle = heat > 0 ? heatColor(shade(base, -0.2), heat) : shade(base, -0.2);
    c.fillRect(-x, -y + f, L, H - f * 2);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * (L / 9.5), 0, 2.2, 0, 6.283); c.fill(); }
  }
}

/** مكعب ثلج */
export class IceCube extends Solid {
  shape() {
    this.Q = 66 * S(this) * 1.2;
    return { points: rectPts(this.Q, this.Q), inertia: (this.Q * this.Q) / 6 };
  }
  drawBody(c) {
    const h = this.Q / 2;
    const g = c.createLinearGradient(-h, -h, h, h);
    g.addColorStop(0, 'rgba(225,245,255,0.9)'); g.addColorStop(1, 'rgba(150,205,240,0.75)');
    c.fillStyle = g; c.beginPath(); c.roundRect(-h, -h, this.Q, this.Q, 9); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-h + 10, -h + 18); c.lineTo(-h + 10, h - 20); c.stroke();
    c.lineWidth = 1.5; c.beginPath(); c.moveTo(-5, -h + 12); c.lineTo(8, 4); c.lineTo(-2, h - 12); c.stroke();
  }
}

/** مسمار صدئ: نفس المسمار بلون الصدأ وبقع */
export class RustyNail extends Nail {
  init() { this.color = this.color || '#9a4b26'; super.init(); }
  drawBody(c, heat) {
    super.drawBody(c, heat);
    const { L, t } = this;
    c.fillStyle = 'rgba(70,30,10,0.55)';
    for (const [fx, fy, r] of [[-0.3, -0.5, 2.2], [-0.05, 0.4, 2.8], [0.2, -0.3, 1.8], [0.33, 0.35, 1.6], [-0.42, 0.3, 1.9]]) {
      c.beginPath(); c.arc(fx * L, fy * t, r, 0, 6.283); c.fill();
    }
  }
}
