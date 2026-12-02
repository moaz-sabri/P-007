import { Scene } from './Scene.js';
import { clamp, rand, smoothstep, shade, rgba } from './utils.js';

const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

const G = 1000;
const N = 32;            // نقاط الموجة على السطح
const VISCOSITY = { Hg: 0.7 };   // افتراضي للماء = 1

export const area = (poly) => {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
};

/** يقصّ مضلعاً بنصف مستوى: dot(p - C, u) >= d */
export function clip(poly, C, u, d) {
  const out = [];
  const f = (p) => (p.x - C.x) * u.x + (p.y - C.y) * u.y - d;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a);
    if ((fa >= 0) !== (fb >= 0)) {
      const t = fa / (fa - fb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

const inside = (poly, x, y) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
};

/** كاسة سائل: السطح أفقي نسبةً للجاذبية الحقيقية + موجات + غليان */
export class Glass extends Scene {
  /** هندسة الإناء — الأصناف الفرعية (بوتقة، قارورة...) تعدّلها */
  geom() {
    const { w, h } = this;
    const gh = h * 0.66, gwTop = Math.min(w * 0.5, gh * 0.85);
    return { gh, gwTop, gwBot: gwTop * 0.76, top: h * 0.26, wall: 4, base: 9, fill: 0.66 };
  }
  liquidColor() { return this.color || '#4fa8ff'; }
  style() { return { stroke: 'rgba(220,240,255,0.85)', glass: 'rgba(190,225,255,0.10)', shine: true }; }
  bubbleLevel(T) { return smoothstep((this.el.boil ?? Infinity) - 45, this.el.boil ?? Infinity, T); }
  steamLevel(T) { return smoothstep((this.el.boil ?? Infinity) - 25, this.el.boil ?? Infinity, T); }
  deco() {}

  init() {
    const { w, h } = this;
    const q = this.geom();
    const { gh, gwTop, gwBot, top, wall, base } = q;
    const cx = w / 2, bot = top + gh;
    this.fill = q.fill;
    this.age = 0;
    this.outer = [
      { x: cx - gwTop / 2, y: top }, { x: cx + gwTop / 2, y: top },
      { x: cx + gwBot / 2, y: bot }, { x: cx - gwBot / 2, y: bot },
    ];
    const k = (gwTop - gwBot) / gh / 2;            // ميل الجدار
    this.inner = [
      { x: cx - gwTop / 2 + wall, y: top }, { x: cx + gwTop / 2 - wall, y: top },
      { x: cx + gwBot / 2 - wall - k * base, y: bot - base }, { x: cx - gwBot / 2 + wall + k * base, y: bot - base },
    ];
    this.C = { x: cx, y: (top + bot) / 2 };
    this.R = Math.hypot(gwTop, gh);
    this.A = area(this.inner);
    this.S = gwTop * 0.75;                          // نصف عرض شريط الموجة

    this.liq = this.liquidColor(this.T);
    this.sty = this.style();
    this.angle = Math.PI / 2;                       // اتجاه "تحت" للسطح (يلحق الجاذبية)
    this.angV = 0;
    this.angA = 0;
    this.hgt = new Float32Array(N);
    this.vel = new Float32Array(N);
    this.bubbles = [];
    this.steam = [];
    this.drops = [];
    this.g = { x: 0, y: 1 };
    this.d = 0;
    this.visc = VISCOSITY[this.el.symbol] ?? 1;
  }

  /** الإزاحة d بحيث يكون حجم السائل المقصوص = FILL من الكاسة (bisection) */
  solveOffset(u) {
    let lo = -this.R, hi = this.R;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      const a = area(clip(this.inner, this.C, u, mid));
      if (a > this.A * this.fillNow) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  update(dt, g, T) {
    dt = Math.min(dt, 1 / 30);
    this.g = g;
    const { el } = this;
    this.age += dt;
    this.fillNow = this.reveal ? this.fill * ease(this.age / 2.2) : this.fill;
    this.liq = this.liquidColor(T);

    // اللزوجة: ترتفع قرب الانصهار → استقرار أبطأ
    const nearMelt = el.melt != null ? clamp(1 - (T - el.melt) / 40, 0, 1) : 0;
    const visc = this.visc * (1 + 5 * nearMelt);
    const k = 90 / visc, c = 2 * Math.sqrt(k) * (0.35 + 0.35 * visc);

    // زاوية السطح تلحق زاوية الجاذبية (نابض)
    const target = Math.atan2(g.y, g.x);
    let diff = target - this.angle;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.angA = k * diff - c * this.angV;
    this.angV += this.angA * dt;
    this.angle += this.angV * dt;

    // موجات السطح
    const h = this.hgt, v = this.vel;
    const wave = 4200, damp = 2.4 + visc, spring = 16;
    for (let i = 0; i < N; i++) {
      const l = h[i - 1] ?? h[i], r = h[i + 1] ?? h[i];
      const s = (i / (N - 1)) * 2 - 1;
      v[i] += (wave * (l + r - 2 * h[i]) - spring * h[i] - damp * v[i]) * dt;
      v[i] += -this.angA * s * 2.2 * dt;           // تمايل السائل مع حركة الجوال
    }
    for (let i = 0; i < N; i++) h[i] = clamp(h[i] + v[i] * dt, -16, 16);

    const u = { x: Math.cos(this.angle), y: Math.sin(this.angle) };
    this.u = u;
    this.d = this.solveOffset(u);
    this.updateParticles(dt, T, u);
  }

  /** نقطة على السطح عند موضع s (0..1 على الشريط) */
  surfacePoint(s) {
    const { u, C, d, S } = this;
    const t = { x: -u.y, y: u.x };
    const i = clamp(Math.round(s * (N - 1)), 0, N - 1);
    const off = (s * 2 - 1) * S, hh = this.hgt[i];
    return { x: C.x + u.x * (d - hh) + t.x * off, y: C.y + u.y * (d - hh) + t.y * off };
  }

  updateParticles(dt, T, u) {
    const { el, C, d } = this;
    const bub = this.bubbleLevel(T);
    const steam = this.steamLevel(T);

    // فقاعات: تبدأ داخل السائل وترتفع عكس الجاذبية حتى السطح
    if (bub > 0 && this.bubbles.length < 40 && Math.random() < bub * 0.9) {
      const bb = this.bbox();
      for (let n = 0; n < 6; n++) {
        const x = rand(bb.x0, bb.x1), y = rand(bb.y0, bb.y1);
        if (inside(this.inner, x, y) && (x - C.x) * u.x + (y - C.y) * u.y > d + 24) {
          this.bubbles.push({ x, y, r: rand(2, 5), s: rand(50, 110) });
          break;
        }
      }
    }
    this.bubbles = this.bubbles.filter((b) => {
      b.x -= u.x * b.s * dt; b.y -= u.y * b.s * dt;
      b.x += Math.sin(b.y * 0.2) * 0.4;
      return (b.x - C.x) * u.x + (b.y - C.y) * u.y > d && inside(this.inner, b.x, b.y);
    });

    // بخار فوق السطح
    if (steam > 0 && this.steam.length < 24 && Math.random() < steam * 0.5) {
      const p = this.surfacePoint(Math.random());
      this.steam.push({ x: p.x, y: p.y, r: rand(6, 12), life: 0, max: rand(1.2, 2) });
    }
    this.steam = this.steam.filter((s) => {
      s.life += dt;
      s.x += -u.x * 38 * dt + Math.sin(s.life * 3 + s.r) * 8 * dt;
      s.y += -u.y * 38 * dt;
      s.r += 14 * dt;
      return s.life < s.max;
    });

    // رشرشة
    const g = this.g;
    this.drops = this.drops.filter((p) => {
      p.vx += g.x * G * dt; p.vy += g.y * G * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      return p.life > 0 && p.y < this.h + 10 && p.x > -10 && p.x < this.w + 10;
    });
  }

  bbox() {
    const xs = this.inner.map((p) => p.x), ys = this.inner.map((p) => p.y);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }

  shake() {
    for (let i = 0; i < N; i++) this.vel[i] += rand(-260, 260);
    this.angV += rand(-6, 6);
    if (this.u) {
      for (let i = 0; i < 14; i++) {
        const p = this.surfacePoint(Math.random());
        const sp = rand(180, 420), a = rand(-0.7, 0.7);
        const ux = -this.u.x, uy = -this.u.y;
        this.drops.push({
          x: p.x, y: p.y, life: rand(0.8, 1.6), r: rand(1.5, 3.5),
          vx: (ux * Math.cos(a) - uy * Math.sin(a)) * sp,
          vy: (ux * Math.sin(a) + uy * Math.cos(a)) * sp,
        });
      }
    }
  }

  draw(c) {
    const { outer, inner, C, u, d, S } = this;
    const color = this.liq, sty = this.sty;
    const path = (poly) => {
      c.beginPath();
      poly.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
      c.closePath();
    };

    // ظل تحت الكاسة
    c.fillStyle = 'rgba(0,0,0,0.25)';
    c.beginPath();
    c.ellipse(C.x, outer[2].y + 4, (outer[2].x - outer[3].x) * 0.62, 6, 0, 0, Math.PI * 2);
    c.fill();

    // جسم الزجاج
    path(outer);
    c.fillStyle = sty.glass;
    c.fill();

    // السائل (مقصوص بداخل الكاسة)
    c.save();
    path(inner);
    c.clip();
    const t = { x: -u.y, y: u.x };
    const at = (s, dd) => [C.x + u.x * dd + t.x * s, C.y + u.y * dd + t.y * s];
    c.beginPath();
    for (let i = 0; i < N; i++) {
      const s = (i / (N - 1) * 2 - 1) * S;
      const [x, y] = at(s, d - this.hgt[i]);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.lineTo(...at(S, d + 400));
    c.lineTo(...at(-S, d + 400));
    c.closePath();
    const [x0, y0] = at(0, d - 8), [x1, y1] = at(0, d + this.R * 0.8);
    const lg = c.createLinearGradient(x0, y0, x1, y1);
    lg.addColorStop(0, rgba(color, 0.78));
    lg.addColorStop(1, shade(color, -0.35, 0.92));
    c.fillStyle = lg;
    c.fill();
    // خط لمعان على السطح
    c.beginPath();
    for (let i = 0; i < N; i++) {
      const s = (i / (N - 1) * 2 - 1) * S;
      const [x, y] = at(s, d - this.hgt[i]);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.strokeStyle = 'rgba(255,255,255,0.7)';
    c.lineWidth = 2;
    c.stroke();
    // فقاعات الغليان
    c.strokeStyle = 'rgba(255,255,255,0.75)';
    c.lineWidth = 1.2;
    for (const b of this.bubbles) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.stroke(); }
    c.restore();

    // إطار الزجاج ولمعة
    path(outer);
    c.strokeStyle = sty.stroke;
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.stroke();
    if (sty.shine) {
      c.strokeStyle = 'rgba(255,255,255,0.35)';
      c.beginPath();
      c.moveTo(outer[0].x + 9, outer[0].y + 14);
      c.lineTo(outer[3].x + 11, outer[3].y - 24);
      c.stroke();
    }
    this.deco(c);

    // بخار
    for (const s of this.steam) {
      const a = 0.28 * (1 - s.life / s.max);
      const g = c.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
      g.addColorStop(0, `rgba(255,255,255,${a})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    }
    // قطرات
    c.fillStyle = rgba(color, 0.85);
    for (const p of this.drops) { c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); }
  }
}
