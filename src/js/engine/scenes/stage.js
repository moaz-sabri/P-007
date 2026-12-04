import { gravity, stepGravity, attachDrag } from '../../services/sensors.js';
import { stateAt, ROOM } from '../../domain/state.js';
import { createScene, resolveVisual } from './index.js';

const FADE = 0.5;   // ثانية: مدة الانتقال بين مشهدين

/** يملك الـcanvas وحلقة الرسم، ويبدّل المشهد لما تتغير الحالة بسلاسة */
export class Stage {
  constructor(canvas, visuals) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.visuals = visuals;
    this.entity = null;
    this.force = null;
    this.T = ROOM;
    this.scene = null;
    this.prev = null;
    this.fade = 1;
    this.revealAge = -1;
    this.key = '';
    this.running = false;
    this.last = 0;
    this.onChange = null;          // (visual, state) => void
    this.w = 0; this.h = 0;
    attachDrag(canvas);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(canvas);
    this.frame = this.frame.bind(this);
  }

  resize() {
    const r = this.cv.getBoundingClientRect();
    const w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h || (w === this.w && h === this.h)) return;
    this.w = w; this.h = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.cv.width = w * dpr;
    this.cv.height = h * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.entity) this.rebuild(true);
  }

  setEntity(entity, T = ROOM, force = null, reveal = false) {
    this.entity = null;            // resize() ما يبني مشهد قبل ما نجهّز كل شي
    this.resize();
    this.entity = entity;
    this.force = force;
    this.reveal = reveal;
    this.revealAge = reveal ? 0 : -1;
    this.T = T;
    this.rebuild(true);
  }

  setT(T) {
    this.T = T;
    if (this.entity) this.rebuild(false);
  }

  rebuild(instant) {
    if (!this.entity || !this.w) return;
    const state = stateAt(this.entity, this.T);
    const vis = resolveVisual(this.entity, state, this.visuals, this.force);
    const key = `${vis.scene}|${vis.color}`;
    if (!instant && key === this.key) {
      this.state = state;
      if (vis.label !== this.vis.label) { this.vis = vis; this.onChange?.(vis, state); }
      return;
    }
    this.key = key;
    this.state = state;
    this.vis = vis;
    if (instant) {
      this.scene?.destroy();
      this.prev?.destroy();
      this.prev = null;
      this.fade = 1;
    } else {
      this.prev?.destroy();
      this.prev = this.scene;
      this.fade = 0;
    }
    this.scene = createScene(vis.scene, {
      w: this.w, h: this.h, color: vis.color, label: vis.label,
      element: this.entity, state, T: this.T, reveal: this.reveal,
    });
    this.reveal = false;
    this.onChange?.(vis, state);
  }

  shake() { this.scene?.shake(); }

  start() {
    if (this.running) return;
    this.running = true;
    this.last = performance.now();
    requestAnimationFrame(this.frame);
  }

  stop() { this.running = false; }

  frame(now) {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    stepGravity(dt);

    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    let rv = 1;
    if (this.revealAge >= 0) { this.revealAge += dt; rv = Math.min(1, this.revealAge / 0.6); }
    try {
      if (this.prev) {
        this.fade += dt / FADE;
        if (this.fade >= 1) { this.prev.destroy(); this.prev = null; this.fade = 1; }
      }
      if (this.prev) {
        this.prev.update(dt, gravity, this.T);
        c.globalAlpha = (1 - this.fade) * rv;
        this.prev.draw(c);
      }
      if (this.scene) {
        this.scene.update(dt, gravity, this.T);
        c.globalAlpha = this.fade * rv;
        this.scene.draw(c);
      }
    } catch (err) {
      console.error('خطأ بالمشهد', this.key, err);
      c.setTransform(1, 0, 0, 1, 0, 0);
      this.broken = true;
    }
    c.globalAlpha = 1;
    if (this.broken) { this.broken = false; this.resetCtx(); }
    requestAnimationFrame(this.frame);
  }

  /** بعد خطأ: صفّر حالة الرسم وبدّل لمشهد احتياطي بدل ما يتوقف كل شي */
  resetCtx() {
    this.cv.width = this.cv.width;   // يصفّر حالة السياق (save/transform)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.prev = null; this.fade = 1;
    this.scene = createScene('__fallback', {
      w: this.w, h: this.h, element: this.entity, state: this.state, T: this.T,
    });
  }
}
