import { Scene } from './scene.js';

/** مشهد احتياطي: يظهر فقط إذا فشل بناء مشهد (بدل شاشة فاضية) */
export class Placeholder extends Scene {
  draw(c) {
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 40px system-ui, sans-serif';
    c.fillText(this.el.symbol, this.w / 2, this.h / 2);
  }
}
