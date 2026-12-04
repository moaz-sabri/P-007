/**
 * الصنف الأساسي لكل المشاهد.
 * ملاحظة: لا تستعمل class fields في الأصناف الفرعية، بل جهّز كل شي داخل init()
 * (حقول الصنف الفرعي بتتهيّأ بعد الباني فبتمسح قيم init).
 *
 * props: { w, h, color, label, element, state, T }
 */
export class Scene {
  constructor(props) {
    this.w = props.w;
    this.h = props.h;
    this.color = props.color;
    this.label = props.label;
    this.el = props.element;     // { symbol, name, cat, melt, boil, mass }
    this.state = props.state;
    this.T = props.T;
    this.reveal = !!props.reveal;   // يظهر النتيجة تتكوّن (بعد الدمج)
    this.init();
  }

  init() {}
  /** dt بالثواني، g = {x,y} (الطول ≤ 1)، T بالكلفن */
  update(dt, g, T) {}
  draw(c) {}
  /** هزّة (زر أو حساس) */
  shake() {}
  destroy() {}

  /** أرضية خفيفة مشتركة */
  drawFloor(c, y = this.h - 8) {
    c.save();
    c.strokeStyle = 'rgba(255,255,255,0.12)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(14, y);
    c.lineTo(this.w - 14, y);
    c.stroke();
    c.restore();
  }
}
