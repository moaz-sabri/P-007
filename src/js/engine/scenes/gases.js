import { Scene } from './scene.js';
import { clamp, rand, tint, shade, rgba, hexToRgb } from './utils.js';

const AIR_MASS = 29;

/** بقعة ناعمة جاهزة (sprite) لرسم الغاز والبخار بدون تكلفة gradient بكل فريم */
function sprite(hex) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 48;
  const g = cv.getContext('2d'), [r, gg, b] = hexToRgb(hex);
  const gr = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  gr.addColorStop(0, `rgba(${r},${gg},${b},1)`);
  gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 48, 48);
  return cv;
}

const inside = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
};

/** دورق فيه جزيئات غاز: الأثقل من الهواء يتجمع تحت، والأخف يصعد، والحرارة تسرّع الحركة */
export class FlaskGas extends Scene {
  init() {
    const { w, h } = this, cx = w / 2, top = h * 0.12, bot = h * 0.9, bw = Math.min(w * 0.36, 130), nw = bw * 0.2;
    const neckB = top + (bot - top) * 0.36;
    this.poly = [
      { x: cx - nw, y: top }, { x: cx + nw, y: top }, { x: cx + nw, y: neckB },
      { x: cx + bw, y: bot - 10 }, { x: cx - bw, y: bot - 10 }, { x: cx - nw, y: neckB },
    ];
    this.base = this.color || tint(this.el, 55, 62);
    this.spr = sprite(this.base);
    this.heavy = this.el.mass > AIR_MASS;
    this.bias = clamp(Math.abs(this.el.mass - AIR_MASS) / 40, 0.25, 1.4) * 380;
    this.ps = [];
    while (this.ps.length < 70) {
      const x = rand(cx - bw, cx + bw), y = rand(top, bot);
      if (inside(this.poly, x, y)) this.ps.push({ x, y, vx: rand(-30, 30), vy: rand(-30, 30) });
    }
  }
  update(dt, g, T) {
    dt = Math.min(dt, 1 / 30);
    const sg = this.heavy ? 1 : -1, sp = 30 * Math.sqrt(Math.max(T, 20) / 293);
    for (const p of this.ps) {
      p.vx += (g.x * sg * this.bias + rand(-1, 1) * sp * 14) * dt;
      p.vy += (g.y * sg * this.bias + rand(-1, 1) * sp * 14) * dt;
      const k = Math.exp(-1.6 * dt); p.vx *= k; p.vy *= k;
      const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (inside(this.poly, nx, ny)) { p.x = nx; p.y = ny; }
      else { p.vx = -p.vx * 0.6 + rand(-10, 10); p.vy = -p.vy * 0.6 + rand(-10, 10); }
    }
  }
  shake() { for (const p of this.ps) { p.vx += rand(-260, 260); p.vy += rand(-260, 260); } }
  draw(c) {
    const path = () => { c.beginPath(); this.poly.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); c.closePath(); };
    c.fillStyle = 'rgba(190,225,255,0.08)'; path(); c.fill();
    c.save(); path(); c.clip();
    c.globalAlpha *= 0.32;
    for (const p of this.ps) c.drawImage(this.spr, p.x - 16, p.y - 16, 32, 32);
    c.restore();
    c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 3; c.lineJoin = 'round'; path(); c.stroke();
    const t = this.poly[0], u = this.poly[1];
    c.fillStyle = '#a8763e'; c.beginPath(); c.roundRect(t.x - 3, t.y - 14, u.x - t.x + 6, 16, 4); c.fill();
  }
}

const NEON = { He: '#ffd1a1', Ne: '#ff4b2b', Ar: '#b184ff', Kr: '#e8f1ff', Xe: '#8fb4ff', Rn: '#ffffff' };

/** لافتة نيون معلّقة بسلسلتين، بتتمرجح مع الميلان */
export class NeonTube extends Scene {
  init() {
    this.col = this.color || NEON[this.el.symbol] || '#7ad7ff';
    this.ang = 0; this.angV = 0; this.t = 0;
  }
  update(dt, g) {
    dt = Math.min(dt, 1 / 30); this.t += dt;
    const target = Math.atan2(-g.x, g.y) * 0.8;
    let d = target - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.angV += (30 * d - 3.2 * this.angV) * dt;
    this.ang += this.angV * dt;
  }
  shake() { this.angV += (Math.random() - 0.5) * 9; }
  draw(c) {
    const { w, h, col } = this, bw = Math.min(w * 0.7, 250), bh = bw * 0.5;
    const flick = 0.93 + 0.07 * Math.sin(this.t * 37) * Math.sin(this.t * 5.3);
    c.save();
    c.translate(w / 2, h * 0.08);
    c.rotate(this.ang);
    c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-bw * 0.3, 0); c.lineTo(-bw * 0.3, h * 0.12); c.moveTo(bw * 0.3, 0); c.lineTo(bw * 0.3, h * 0.12); c.stroke();
    c.translate(0, h * 0.12);
    c.fillStyle = '#10131c'; c.beginPath(); c.roundRect(-bw / 2, 0, bw, bh, 14); c.fill();
    c.strokeStyle = '#2a3042'; c.lineWidth = 3; c.stroke();
    c.globalAlpha *= flick;
    c.font = `800 ${bh * 0.72}px system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round';
    for (const [lw, a] of [[16, 0.10], [9, 0.22], [4.5, 0.55]]) {
      c.strokeStyle = rgba(col, a); c.lineWidth = lw; c.strokeText(this.el.symbol, 0, bh * 0.52);
    }
    c.strokeStyle = shade(col, 0.75); c.lineWidth = 1.8; c.strokeText(this.el.symbol, 0, bh * 0.52);
    for (const [lw, a] of [[9, 0.12], [4, 0.6]]) {
      c.strokeStyle = rgba(col, a); c.lineWidth = lw; c.beginPath(); c.roundRect(-bw / 2 + 9, 9, bw - 18, bh - 18, 9); c.stroke();
    }
    c.restore();
  }
}

/** إبريق بخار: البخار يصعد عكس الجاذبية */
export class SteamKettle extends Scene {
  init() {
    this.ps = []; this.ang = 0; this.angV = 0; this.acc = 0;
    this.spr = sprite('#ffffff');
    this.g = { x: 0, y: 1 };
  }
  update(dt, g, T) {
    dt = Math.min(dt, 1 / 30); this.g = g;
    const target = Math.atan2(-g.x, g.y) * 0.4;
    let d = target - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.angV += (35 * d - 4 * this.angV) * dt;
    this.ang += this.angV * dt;
    this.acc += dt * 16 * Math.sqrt(T / 373);
    const sx = this.w * 0.5 + 62, sy = this.h * 0.52;
    while (this.acc > 1 && this.ps.length < 40) {
      this.acc -= 1; this.ps.push({ x: sx + rand(-4, 4), y: sy, r: rand(7, 12), life: 0, max: rand(1.4, 2.2) });
    }
    this.acc = Math.min(this.acc, 1);
    this.ps = this.ps.filter((p) => {
      p.life += dt;
      p.x += (-g.x * 55 + Math.sin(p.life * 4 + p.r) * 14) * dt; p.y += -g.y * 55 * dt; p.r += 14 * dt;
      return p.life < p.max;
    });
  }
  shake() { this.angV += (Math.random() - 0.5) * 8; }
  draw(c) {
    const { w, h } = this, cx = w / 2, cy = h * 0.66;
    c.save(); c.translate(cx, cy + 40); c.rotate(this.ang); c.translate(-cx, -(cy + 40));
    c.fillStyle = '#c9363b'; c.beginPath(); c.ellipse(cx, cy, 58, 44, 0, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.28)'; c.beginPath(); c.ellipse(cx - 20, cy - 14, 18, 10, -0.5, 0, 6.283); c.fill();
    c.fillStyle = '#a62a2f'; c.beginPath(); c.ellipse(cx, cy - 38, 30, 9, 0, 0, 6.283); c.fill();
    c.fillStyle = '#2a2d36'; c.beginPath(); c.arc(cx, cy - 50, 7, 0, 6.283); c.fill();
    c.fillStyle = '#c9363b'; c.beginPath(); c.moveTo(cx + 46, cy - 6); c.lineTo(cx + 74, cy - 40); c.lineTo(cx + 66, cy - 44); c.lineTo(cx + 40, cy - 22); c.closePath(); c.fill();
    c.strokeStyle = '#2a2d36'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.arc(cx - 58, cy - 4, 26, -1.2, 1.2); c.stroke();
    c.restore();
    c.save();
    for (const p of this.ps) {
      c.globalAlpha = 0.5 * (1 - p.life / p.max);
      c.drawImage(this.spr, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    c.restore();
    this.drawFloor(c);
  }
}

/** شعلة موقد غاز: اللهب يميل عكس الجاذبية (الهواء الساخن يصعد) */
export class StoveFlame extends Scene {
  init() { this.ang = 0; this.angV = 0; this.t = 0; this.size = 1; }
  update(dt, g, T) {
    dt = Math.min(dt, 1 / 30); this.t += dt;
    this.size = clamp(Math.sqrt(T / 293), 0.8, 1.5);
    const target = clamp(Math.atan2(-g.x, g.y), -1.2, 1.2);
    let d = target - this.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.angV += (50 * d - 6 * this.angV) * dt;
    this.ang += this.angV * dt;
  }
  shake() { this.angV += (Math.random() - 0.5) * 8; }
  draw(c) {
    const { w, h, t } = this, cx = w / 2, by = h * 0.82, H = h * 0.5 * this.size;
    const flame = (hh, ww, col) => {
      const wob = Math.sin(t * 18 + hh) * 3 + Math.sin(t * 31) * 2;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(-ww, 0);
      c.bezierCurveTo(-ww * 1.1, -hh * 0.45, -ww * 0.3 + wob, -hh * 0.7, wob * 1.5, -hh);
      c.bezierCurveTo(ww * 0.3 + wob, -hh * 0.7, ww * 1.1, -hh * 0.45, ww, 0);
      c.closePath(); c.fill();
    };
    c.save();
    c.translate(cx, by); c.rotate(this.ang);
    const g = c.createRadialGradient(0, -H * 0.4, 0, 0, -H * 0.4, H);
    g.addColorStop(0, 'rgba(255,170,60,0.3)'); g.addColorStop(1, 'rgba(255,170,60,0)');
    c.fillStyle = g; c.fillRect(-H, -H * 1.4, H * 2, H * 1.8);
    flame(H, 26 * this.size, 'rgba(255,110,30,0.92)');
    flame(H * 0.72, 17 * this.size, 'rgba(255,200,70,0.95)');
    flame(H * 0.4, 9 * this.size, 'rgba(120,170,255,0.95)');
    c.restore();
    c.fillStyle = '#3a3f4b'; c.beginPath(); c.roundRect(cx - 38, by, 76, 14, 6); c.fill();
    c.fillStyle = '#1f232c'; c.fillRect(cx - 12, by + 14, 24, 10);
    for (let i = -2; i <= 2; i++) { c.fillStyle = '#10131a'; c.fillRect(cx + i * 12 - 2, by + 3, 4, 5); }
    this.drawFloor(c);
  }
}

/** عنصر فائق الثقل (غير معروف): ذرة غامضة بمدارات */
export class AtomUnknown extends Scene {
  init() { this.t = 0; this.spin = 0; }
  update(dt) { this.t += dt; this.spin *= Math.exp(-2 * dt); }
  shake() { this.spin = 6; }
  draw(c) {
    const { w, h } = this, cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32, t = this.t * (1 + this.spin);
    c.save(); c.translate(cx, cy);
    c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      c.save(); c.rotate((i * Math.PI) / 3);
      c.strokeStyle = 'rgba(180,190,215,0.45)'; c.beginPath(); c.ellipse(0, 0, R, R * 0.38, 0, 0, 6.283); c.stroke();
      const a = t * (1.3 + i * 0.4) + i;
      c.fillStyle = '#9fb4ff'; c.beginPath(); c.arc(Math.cos(a) * R, Math.sin(a) * R * 0.38, 5, 0, 6.283); c.fill();
      c.restore();
    }
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 30);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.4, 'rgba(160,120,255,0.6)'); g.addColorStop(1, 'rgba(160,120,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 30, 0, 6.283); c.fill();
    c.fillStyle = '#1b1f2c'; c.font = '800 24px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 1);
    c.restore();
  }
}
