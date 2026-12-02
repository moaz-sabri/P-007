import { Solid } from './Solid.js';
import { area, clip } from './Glass.js';
import { rand, shade } from './utils.js';

const rectPts = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
const sc = (s) => Math.min(s.w, s.h) / 260;

/** مملحة: الملح بينزل لما تنقلب أو تنهزّ */
export class SaltShaker extends Solid {
  shape() {
    this.W = 40 * sc(this) * 1.2; this.H = 70 * sc(this) * 1.2;
    this.grains = [];
    this.pile = 0;
    return { points: rectPts(this.W, this.H + 10), inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }

  emit(n, speed = 60) {
    const b = this.b, up = { x: Math.sin(b.a), y: -Math.cos(b.a) };
    for (let i = 0; i < n && this.grains.length < 140; i++) {
      this.grains.push({
        x: b.x + up.x * (this.H / 2 + 8) + rand(-6, 6), y: b.y + up.y * (this.H / 2 + 8) + rand(-6, 6),
        vx: b.vx + up.x * speed + rand(-30, 30), vy: b.vy + up.y * speed + rand(-30, 30),
      });
    }
  }

  update(dt, g, T) {
    super.update(dt, g, T);
    const up = { x: Math.sin(this.b.a), y: -Math.cos(this.b.a) };
    if (up.x * g.x + up.y * g.y > 0.3 && Math.random() < 0.8) this.emit(1);   // الفوهة لتحت
    dt = Math.min(dt, 1 / 30);
    this.grains = this.grains.filter((p) => {
      p.vx += g.x * 1000 * dt; p.vy += g.y * 1000 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > this.h - 9) { this.pile = Math.min(this.pile + 0.25, 40); return false; }
      return p.x > 0 && p.x < this.w && p.y > -20;
    });
  }

  shake() { super.shake(); this.emit(18, 140); }

  draw(c) {
    // كومة ملح على الأرضية
    if (this.pile > 0.5) {
      c.fillStyle = '#f2f2f0';
      c.beginPath(); c.moveTo(this.w * 0.5 - 10 - this.pile, this.h - 8);
      c.quadraticCurveTo(this.w * 0.5, this.h - 8 - this.pile * 0.6, this.w * 0.5 + 10 + this.pile, this.h - 8);
      c.fill();
    }
    super.draw(c);
    c.fillStyle = '#fff';
    for (const p of this.grains) c.fillRect(p.x, p.y, 2.5, 2.5);
  }

  drawBody(c) {
    const { W, H } = this, x = W / 2, y = H / 2;
    c.fillStyle = 'rgba(210,235,255,0.35)';
    c.beginPath(); c.roundRect(-x, -y + 10, W, H - 10, 8); c.fill();
    c.fillStyle = '#f6f6f4';
    c.beginPath(); c.roundRect(-x + 3, -y + 22, W - 6, H - 28, 6); c.fill();
    c.strokeStyle = 'rgba(220,240,255,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(-x, -y + 10, W, H - 10, 8); c.stroke();
    const g = c.createLinearGradient(-x, 0, x, 0);
    g.addColorStop(0, '#e1e6ec'); g.addColorStop(0.5, '#9aa4b0'); g.addColorStop(1, '#c4ccd4');
    c.fillStyle = g;
    c.beginPath(); c.roundRect(-x - 1, -y - 6, W + 2, 18, [8, 8, 2, 2]); c.fill();
    c.fillStyle = '#4a525c';
    for (const dx of [-8, 0, 8]) { c.beginPath(); c.arc(dx * (W / 40), -y - 1, 1.8, 0, 6.283); c.fill(); }
    c.fillStyle = 'rgba(40,60,90,0.8)'; c.font = `700 ${W * 0.36}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('NaCl', 0, y * 0.35);
  }
}

/** برطمان زيت فيه صوديوم: سطح الزيت أفقي دائماً بالنسبة للجاذبية */
export class JarOil extends Solid {
  shape() {
    this.W = 64 * sc(this) * 1.2; this.H = 78 * sc(this) * 1.2;
    this.jar = rectPts(this.W - 6, this.H - 14).map(([x, y]) => ({ x, y: y + 4 }));
    this.jarA = area(this.jar);
    return { points: rectPts(this.W, this.H), inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }

  drawBody(c) {
    const { W, H } = this, x = W / 2, y = H / 2, b = this.b, g = this.g;
    // الجاذبية بالإطار المحلي للجسم
    const cos = Math.cos(b.a), sin = Math.sin(b.a);
    const u = { x: g.x * cos + g.y * sin, y: -g.x * sin + g.y * cos };
    const m = Math.hypot(u.x, u.y) || 1; u.x /= m; u.y /= m;
    const O = { x: 0, y: 0 };
    let lo = -H, hi = H;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      if (area(clip(this.jar, O, u, mid)) > this.jarA * 0.7) lo = mid; else hi = mid;
    }
    const liquid = clip(this.jar, O, u, (lo + hi) / 2);

    c.fillStyle = 'rgba(210,235,255,0.18)';
    c.beginPath(); c.roundRect(-x, -y + 8, W, H - 8, 8); c.fill();
    if (liquid.length > 2) {
      c.fillStyle = 'rgba(224,170,50,0.65)';
      c.beginPath(); liquid.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); c.fill();
    }
    // صوديوم: كتل فضية شمعية مستقرة بقاع البرطمان
    for (const [dx, dy, s] of [[-12, y - 20, 17], [8, y - 17, 14]]) {
      const gr = c.createLinearGradient(dx, dy, dx + s, dy + s);
      gr.addColorStop(0, '#eef1f4'); gr.addColorStop(1, '#a9b0b8');
      c.fillStyle = gr; c.beginPath(); c.roundRect(dx, dy, s, s * 0.8, 3); c.fill();
    }
    c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 2;
    c.beginPath(); c.roundRect(-x, -y + 8, W, H - 8, 8); c.stroke();
    c.fillStyle = '#3a3f47'; c.beginPath(); c.roundRect(-x - 2, -y, W + 4, 12, 3); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.font = `700 ${W * 0.28}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('Na', 0, -y * 0.25);
  }
}

/** أسطوانة غاز مضغوط: مقياس الضغط يرتفع مع الحرارة */
export class Cylinder extends Solid {
  init() {
    super.init();
    this.b.a = 0.05; this.b.y = this.h * 0.5;
    this.col = this.color || '#3b7dd8';
  }
  shape() {
    this.W = 44 * sc(this) * 1.25; this.H = 118 * sc(this) * 1.25;
    return { points: [...rectPts(this.W, this.H), [0, -this.H / 2 - 12]], inertia: (this.W ** 2 + this.H ** 2) / 12 };
  }
  drawBody(c) {
    const { W, H } = this, x = W / 2, y = H / 2, col = this.col;
    const g = c.createLinearGradient(-x, 0, x, 0);
    g.addColorStop(0, shade(col, 0.4)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.4));
    c.fillStyle = g;
    c.beginPath(); c.roundRect(-x, -y + 10, W, H - 10, [16, 16, 6, 6]); c.fill();
    c.fillStyle = '#9ba3ad'; c.fillRect(-5, -y - 8, 10, 14);
    c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(-11, -y - 12, 22, 7, 3); c.fill();
    // مقياس الضغط
    const px = x + 4, py = -y + 22, p = Math.min(1, this.T / 600);
    c.fillStyle = '#eef1f4'; c.beginPath(); c.arc(px - 2, py, 8, 0, 6.283); c.fill();
    c.strokeStyle = '#d33'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px - 2, py);
    const a = Math.PI * (0.8 + 1.4 * p); c.lineTo(px - 2 + Math.cos(a) * 6, py + Math.sin(a) * 6); c.stroke();
    // ملصق
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(0, 4, x * 0.8, 20, 0, 0, 6.283); c.fill();
    c.fillStyle = col; c.font = `800 ${W * 0.45}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(this.el.symbol === 'O' ? 'O₂' : this.el.symbol, 0, 5);
  }
  update(dt, g, T) { this.T = T; super.update(dt, g, T); }
}
