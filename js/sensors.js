// الجاذبية الموحّدة {x, y} (اتجاه الشاشة: x يمين، y لتحت، الطول ≤ 1)
// المصدر: deviceorientation على الجوال، أو السحب بالإصبع/الماوس كبديل.
export const gravity = { x: 0, y: 1 };

const target = { x: 0, y: 1 };
const shakeListeners = new Set();
const SHAKE_THRESHOLD = 14;   // m/s²
const SHAKE_DEBOUNCE = 400;   // ms

let sensorActive = false;
let listening = false;
let lastShake = 0;
let activeListeners = new Set();

export const isSensorActive = () => sensorActive;
export const onActive = (cb) => { activeListeners.add(cb); return () => activeListeners.delete(cb); };
export const onShake = (cb) => { shakeListeners.add(cb); return () => shakeListeners.delete(cb); };

/** يُستدعى كل فريم: ينعّم الجاذبية نحو الهدف */
export function stepGravity(dt) {
  const k = 1 - Math.exp(-dt * (sensorActive ? 12 : 8));
  gravity.x += (target.x - gravity.x) * k;
  gravity.y += (target.y - gravity.y) * k;
}

function onOrientation(e) {
  if (e.beta == null || e.gamma == null) return;
  if (!sensorActive) { sensorActive = true; activeListeners.forEach((cb) => cb()); }
  const b = (e.beta * Math.PI) / 180;
  const g = (e.gamma * Math.PI) / 180;
  const x = Math.cos(b) * Math.sin(g);
  const y = Math.sin(b);
  // جوال مسطّح: ما في اتجاه واضح، خلّي آخر قيمة
  if (Math.hypot(x, y) < 0.2) return;
  target.x = x;
  target.y = y;
}

function onMotion(e) {
  let m;
  if (e.acceleration && e.acceleration.x != null) {
    m = Math.hypot(e.acceleration.x, e.acceleration.y, e.acceleration.z);
  } else if (e.accelerationIncludingGravity) {
    const a = e.accelerationIncludingGravity;
    m = Math.abs(Math.hypot(a.x || 0, a.y || 0, a.z || 0) - 9.81);
  } else return;
  const now = performance.now();
  if (m > SHAKE_THRESHOLD && now - lastShake > SHAKE_DEBOUNCE) {
    lastShake = now;
    shakeListeners.forEach((cb) => cb());
  }
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener('deviceorientation', onOrientation);
  window.addEventListener('devicemotion', onMotion);
}

/** هل لازم ضغطة زر لتفعيل الحساسات (iOS)؟ */
export const needsPermission = () =>
  typeof DeviceOrientationEvent !== 'undefined' &&
  typeof DeviceOrientationEvent.requestPermission === 'function';

/** يُستدعى من ضغطة زر "فعّل الحركة". يرجّع: 'ok' | 'denied' | 'unsupported' */
export async function enableMotion() {
  if (typeof DeviceOrientationEvent === 'undefined') return 'unsupported';
  if (needsPermission()) {
    try {
      // الاستدعاءان بنفس الضغطة بدون await بينهم
      const reqs = [DeviceOrientationEvent.requestPermission()];
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        reqs.push(DeviceMotionEvent.requestPermission());
      }
      const res = await Promise.all(reqs);
      if (res.some((r) => r !== 'granted')) return 'denied';
    } catch {
      return 'denied';
    }
  }
  listen();
  return 'ok';
}

/** أندرويد وغيره: ما يحتاج إذن، فنسمع مباشرة */
export function initSensors() {
  if (!needsPermission()) listen();
}

/** بديل الحساسات: السحب على المشهد يحدد اتجاه الجاذبية */
export function attachDrag(el) {
  let dragging = false;
  const set = (e) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy);
    if (m < 6) { target.x = 0; target.y = 1; return; }
    const mag = Math.min(1, Math.max(0.3, m / 80));
    target.x = (dx / m) * mag;
    target.y = (dy / m) * mag;
  };
  el.addEventListener('pointerdown', (e) => {
    if (sensorActive) return;
    dragging = true;
    el.setPointerCapture(e.pointerId);
    set(e);
  });
  el.addEventListener('pointermove', (e) => { if (dragging) set(e); });
  const end = () => { if (!dragging) return; dragging = false; target.x = 0; target.y = 1; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
