import { Solid } from './Solid.js';
import { shade, heatColor } from './utils.js';

/** مسمار: رأس مسطّح وجسم ينتهي بطرف مدبب */
export class Nail extends Solid {
  shape() {
    const L = Math.min(this.w * 0.5, 150);
    this.L = L;
    this.t = Math.max(3, L * 0.035);          // نصف سماكة الجسم
    this.hd = L * 0.085;                      // نصف قطر الرأس
    const x = L / 2, t = this.t, hd = this.hd;
    return {
      points: [[-x, -hd], [-x, hd], [-x * 0.4, -t], [-x * 0.4, t], [x * 0.3, -t], [x * 0.3, t], [x, 0]],
      inertia: (L * L) / 12,
    };
  }

  drawBody(c, heat) {
    const { L, t, hd } = this;
    const x = L / 2, tipStart = x - L * 0.14, headW = L * 0.04;
    const base = this.color || '#9aa3ad';
    const body = heatColor(base, heat);

    // توهج حول الجسم
    if (heat > 0.05) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, L * 0.75);
      g.addColorStop(0, `rgba(255,140,40,${0.55 * heat})`);
      g.addColorStop(1, 'rgba(255,140,40,0)');
      c.fillStyle = g;
      c.fillRect(-L, -L, L * 2, L * 2);
    }

    // الجسم
    const grad = c.createLinearGradient(0, -t, 0, t);
    grad.addColorStop(0, heat > 0 ? body : shade(base, 0.35));
    grad.addColorStop(0.5, body);
    grad.addColorStop(1, heat > 0 ? body : shade(base, -0.4));
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(-x + headW, -t);
    c.lineTo(tipStart, -t);
    c.lineTo(x, 0);
    c.lineTo(tipStart, t);
    c.lineTo(-x + headW, t);
    c.closePath();
    c.fill();

    // الرأس
    const hg = c.createLinearGradient(0, -hd, 0, hd);
    hg.addColorStop(0, heat > 0 ? body : shade(base, 0.45));
    hg.addColorStop(1, heat > 0 ? body : shade(base, -0.45));
    c.fillStyle = hg;
    c.beginPath();
    c.roundRect(-x, -hd, headW, hd * 2, 2);
    c.fill();

    // لمعة طولية
    c.strokeStyle = `rgba(255,255,255,${0.35 * (1 - heat)})`;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(-x + headW + 4, -t * 0.4);
    c.lineTo(tipStart - 6, -t * 0.4);
    c.stroke();
  }
}
