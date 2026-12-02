import { Scene } from './Scene.js';
import { clamp, rand, shade, tint } from './utils.js';

/**
 * كومة مسحوق/رمل: الأرضية دائماً باتجاه الجاذبية (نرسم بإطار مدوَّر)،
 * فالكومة تنزلق وتلتصق بالجهة اللي بتميل إلها. الهزّ بيقفّز حبيبات.
 */
export class Pile extends Scene {
  init() {
    this.base = this.color || tint(this.el, 40, 58);
    this.size = Math.min(this.w, this.h);
    this.floor = this.size / 2 - 16;
    this.Wd = this.size * 0.85;
    this.Hd = this.Wd * 0.36;
    this.phi = 0; this.phiV = 0;
    this.grains = [];
    this.dots = Array.from({ length: 90 }, () => ({ u: rand(-1, 1), v: rand(0, 1), l: Math.random() }));
    this.pulse = 0;
  }

  /** ارتفاع الكومة عند x (إحداثيات محلية) */
  top(x) {
    const k = Math.abs(x) / (this.Wd / 2);
    if (k >= 1) return this.floor;
    return this.floor - this.Hd * Math.pow(1 - Math.pow(k, 1.6), 1.2) * (1 + this.pulse * 0.12 * Math.sin(x * 0.2));
  }

  update(dt, g) {
    dt = Math.min(dt, 1 / 30);
    const target = Math.atan2(-g.x, g.y);
    let d = target - this.phi; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.phiV += (60 * d - 9 * this.phiV) * dt;
    this.phi += this.phiV * dt;
    this.pulse *= Math.exp(-3 * dt);
    this.grains = this.grains.filter((p) => {
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      return p.y < this.top(p.x) && Math.abs(p.x) < this.w;
    });
  }

  shake() {
    this.pulse = 1;
    for (let i = 0; i < 36; i++) {
      const x = rand(-this.Wd * 0.3, this.Wd * 0.3);
      this.grains.push({ x, y: this.top(x) - 2, vx: rand(-90, 90), vy: rand(-380, -160) });
    }
  }

  draw(c) {
    const { base, Wd, floor } = this;
    c.save();
    c.translate(this.w / 2, this.h / 2);
    c.rotate(this.phi);
    // أرضية
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-this.size * 0.45, floor + 2); c.lineTo(this.size * 0.45, floor + 2); c.stroke();
    // الكومة
    const g = c.createLinearGradient(0, floor - this.Hd, 0, floor);
    g.addColorStop(0, shade(base, 0.3)); g.addColorStop(1, shade(base, -0.3));
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-Wd / 2, floor);
    for (let x = -Wd / 2; x <= Wd / 2; x += 6) c.lineTo(x, this.top(x));
    c.lineTo(Wd / 2, floor);
    c.closePath(); c.fill();
    // حبيبات
    c.save(); c.clip();
    for (const d of this.dots) {
      const x = d.u * Wd * 0.45, y = floor - d.v * this.Hd;
      if (y < this.top(x) + 3) continue;
      c.fillStyle = d.l > 0.5 ? shade(base, 0.35, 0.8) : shade(base, -0.4, 0.7);
      c.fillRect(x, y, 2.5, 2.5);
    }
    c.restore();
    c.fillStyle = shade(base, 0.25);
    for (const p of this.grains) c.fillRect(p.x, p.y, 3, 3);
    c.restore();
  }
}

export class SandPile extends Pile {
  init() { this.color = this.color || '#dcbf7a'; super.init(); this.Hd = this.Wd * 0.4; }
}
