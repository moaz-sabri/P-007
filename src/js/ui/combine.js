// منطق الدمج + الشريط السفلي
import { t } from '../i18n.js';
const ALLOYS = new Set(['Steel', 'Bronze', 'Brass']);

/** تفاعل من reactions.json → كيان مركّب جاهز للبطاقة والمشهد */
export function buildCompound(r) {
  return {
    kind: 'compound', symbol: r.result, cat: 'compound',
    tag: ALLOYS.has(r.result) ? 'alloy' : 'compound',
    ...r.product, visual: r.visual, equation: r.equation, note: r.note,
  };
}

/** يقرر نتيجة دمج عنصرين: none | molecule | compound | unknown */
export function evaluate(a, b, { reactions, diatomic }) {
  const noble = [a, b].find((e) => e.cat === 'noble');
  if (noble) return { type: 'none', text: t('combine.noble', { name: noble.name }) };

  if (a.symbol === b.symbol) {
    if (!diatomic.includes(a.symbol)) {
      return { type: 'none', text: t('combine.notDiatomic', { name: a.name }) };
    }
    const s = a.symbol;
    return {
      type: 'molecule',
      entity: {
        ...a, name: `${a.name} (${s}₂)`, mass: a.mass * 2,
        equation: `${s} + ${s} → ${s}₂`, note: t('combine.diatomic', { formula: `${s}₂` }),
      },
    };
  }

  const r = reactions.find((x) => (x.a === a.symbol && x.b === b.symbol) || (x.a === b.symbol && x.b === a.symbol));
  if (r) return { type: 'compound', entity: buildCompound(r) };

  // غير موجود: اقترح 3 تفاعلات معروفة (الأقرب للعنصرين أولاً)
  const rel = reactions.filter((x) => [x.a, x.b].some((s) => s === a.symbol || s === b.symbol));
  const rest = reactions.filter((x) => !rel.includes(x));
  return { type: 'unknown', suggestions: [...rel, ...rest].slice(0, 3) };
}

const $ = (root, s) => root.querySelector(s);

export function createCombiner(root, data, bySymbol, onResult) {
  const slots = [null, null];
  const slotBtns = [...root.querySelectorAll('.slot')];
  const go = $(root, '.go');
  const msg = document.querySelector('#combine-msg');

  const say = (html = '') => { msg.innerHTML = html; msg.hidden = !html; };

  function render() {
    slotBtns.forEach((b, i) => {
      const e = slots[i];
      b.classList.toggle('filled', !!e);
      b.textContent = e ? `${e.symbol} ${e.name}` : t('combine.slot');
      b.title = e ? t('combine.remove') : '';
    });
    go.disabled = !(slots[0] && slots[1]);
  }

  function setSlots(a, b) { slots[0] = a; slots[1] = b; say(); render(); }

  function add(entity) {
    if (!slots[0]) slots[0] = entity;
    else if (!slots[1]) slots[1] = entity;
    else { slots[0] = slots[1]; slots[1] = entity; }
    say(); render();
  }

  slotBtns.forEach((b, i) => b.addEventListener('click', () => { slots[i] = null; say(); render(); }));

  go.addEventListener('click', () => {
    const res = evaluate(slots[0], slots[1], data);
    if (res.type === 'none') return say(`<p>${res.text}</p>`);
    if (res.type === 'unknown') {
      const chips = res.suggestions
        .map((r, i) => `<button type="button" class="sug" data-i="${i}">${r.a} + ${r.b} = ${r.product.name}</button>`)
        .join('');
      say(`<p>${t('combine.unknown')}</p><div class="sugs">${chips}</div>`);
      msg.querySelectorAll('.sug').forEach((btn) =>
        btn.addEventListener('click', () => {
          const r = res.suggestions[+btn.dataset.i];
          setSlots(bySymbol.get(r.a), bySymbol.get(r.b));
        })
      );
      return;
    }
    say();
    onResult(res.entity);
  });

  render();
  return { add };
}
