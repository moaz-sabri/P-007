// الحالة الفيزيائية + تحويل الحرارة (كلفن). نفس الدوال تخدم العناصر والمركّبات.
export const T_MAX = 6000;
export const ROOM = 293;

export const STATE_AR = { solid: 'صلب', liquid: 'سائل', gas: 'غاز' };

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** السلايدر غير خطي: 0..1000 → 0..6000 K (دقة أعلى عند الحرارات المنخفضة) */
export const sliderToK = (v) => Math.round(T_MAX * (v / 1000) ** 2);
export const kToSlider = (K) => Math.round(1000 * Math.sqrt(clamp(K / T_MAX, 0, 1)));

export const toC = (K) => K - 273.15;

/** يتسامى: الغليان ≤ الانصهار (C, As) */
export const sublimes = (e) => e.melt != null && e.boil != null && e.boil <= e.melt;

/** 'solid' | 'liquid' | 'gas' */
export function stateAt(e, T) {
  if (e.melt == null) return 'solid';               // خواص مجهولة
  if (sublimes(e)) return T >= e.boil ? 'gas' : 'solid';
  if (T < e.melt) return 'solid';
  if (e.boil != null && T >= e.boil) return 'gas';
  return 'liquid';
}

/** حرارة هدف لزر "ذوّبه": فوق الانصهار بقليل وتحت الغليان */
export function meltTarget(e) {
  if (e.melt == null || sublimes(e)) return null;
  const room = e.boil != null ? (e.boil - e.melt) * 0.25 : 40;
  return Math.min(T_MAX, e.melt + clamp(room, 1, 60));
}

/** حرارة هدف لزر "بخّره" */
export function boilTarget(e) {
  if (e.boil == null) return null;
  return Math.min(T_MAX, e.boil * 1.02 + 1);
}
