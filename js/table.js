// الجدول الدوري (اتجاهه LTR دائماً) + بحث + فلترة بالفئة
export const CATEGORIES = {
  alkali: 'فلزات قلوية',
  alkaline: 'قلوية ترابية',
  transition: 'فلزات انتقالية',
  post: 'ما بعد الانتقالية',
  metalloid: 'أشباه فلزات',
  nonmetal: 'لا فلزات',
  halogen: 'هالوجينات',
  noble: 'غازات نبيلة',
  lanthanide: 'لانثانيدات',
  actinide: 'أكتينيدات',
  unknown: 'غير معروفة',
};

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

/** يرسم الجدول داخل root ويرجّع { apply(query, cat) } */
export function renderTable(root, elements, onSelect) {
  root.textContent = '';
  const grid = el('div', 'ptable');
  const cells = [];

  for (const e of elements) {
    const b = el('button', `cell cat-${e.cat}`);
    b.type = 'button';
    b.style.gridColumn = e.pos[0];
    b.style.gridRow = e.pos[1];
    b.setAttribute('aria-label', `${e.name} ${e.symbol}`);
    b.append(el('span', 'z', e.z), el('span', 'sym', e.symbol), el('span', 'nm', e.name));
    b.addEventListener('click', () => onSelect(e));
    grid.append(b);
    cells.push({ e, b });
  }
  // علامات صف اللانثانيدات والأكتينيدات
  for (const [row, text, cls] of [[6, '57–71', 'cat-lanthanide'], [7, '89–103', 'cat-actinide']]) {
    const m = el('div', `cell marker ${cls}`, text);
    m.style.gridColumn = 3;
    m.style.gridRow = row;
    grid.append(m);
  }
  root.append(grid);

  const norm = (s) => String(s).toLowerCase().trim();
  return {
    apply(query = '', cat = '') {
      const q = norm(query);
      for (const { e, b } of cells) {
        const okQ = !q || norm(e.symbol).startsWith(q) || e.name.includes(q) || String(e.z) === q;
        const okC = !cat || e.cat === cat;
        b.classList.toggle('dim', !(okQ && okC));
      }
    },
  };
}

/** أزرار الفلترة (وسيلة إيضاح بنفس الوقت) */
export function renderLegend(root, onPick) {
  root.textContent = '';
  let active = '';
  const chips = [];
  for (const [key, label] of Object.entries(CATEGORIES)) {
    const c = el('button', `chip cat-${key}`, label);
    c.type = 'button';
    c.addEventListener('click', () => {
      active = active === key ? '' : key;
      chips.forEach((x) => x.classList.toggle('on', x === c && active));
      onPick(active);
    });
    chips.push(c);
    root.append(c);
  }
}
