export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rand = (a, b) => a + Math.random() * (b - a);
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgbStr = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/** خلط لونين (hex) بنسبة t، يرجّع [r,g,b] */
export function mixRgb(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b);
  return [lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)];
}
/** تفتيح (amt>0) أو تعتيم (amt<0) */
export const shade = (hex, amt, a = 1) =>
  rgbStr(mixRgb(hex, amt >= 0 ? '#ffffff' : '#000000', Math.abs(amt)), a);
export const rgba = (hex, a = 1) => rgbStr(hexToRgb(hex), a);

/** تدرّج لوني: stops = [[t, hex], ...] مرتبة تصاعدياً */
export function ramp(stops, t) {
  t = clamp(t, 0, 1);
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1], [t1, c1] = stops[i];
      return rgbStr(mixRgb(c0, c1, (t - t0) / (t1 - t0 || 1)));
    }
  }
  return rgbStr(hexToRgb(stops[stops.length - 1][1]));
}

/** مقدار التوهّج 0..1: من ~800K (التوهج المرئي) حتى الانصهار. فقط للفلزات عالية الانصهار */
export function glowFactor(T, melt) {
  if (melt == null || melt < 850) return 0;
  const start = Math.min(800, melt - 100);
  return clamp((T - start) / (melt - start), 0, 1);
}

/** لون جسم صلب متوهّج: أحمر → برتقالي → أبيض */
export function heatColor(base, f) {
  if (f <= 0) return rgbStr(hexToRgb(base));
  return ramp([[0, base], [0.12, '#7a1b10'], [0.4, '#e8421a'], [0.7, '#ff9d2e'], [1, '#fff3c4']], f);
}

export const toHex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');

/** لون مميّز ثابت لكل عنصر (hex) للمشاهد الافتراضية. sat/light بالمئة */
export function tint(el, sat = 25, light = 62) {
  const z = el.z || [...el.symbol].reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const h = (z * 47) % 360, s = sat / 100, l = light / 100;
  const k = (n) => (n + h / 30) % 12;
  const f = (n) => l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return toHex([f(0) * 255, f(8) * 255, f(4) * 255]);
}

// متصفحات قديمة (Safari < 16) ما فيها roundRect
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r = 0) {
    r = Math.min(Array.isArray(r) ? r[0] : r, w / 2, h / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
  };
}
