// وضع "استكشف": بطاقات بسيطة لغير المختصين (أين تجده بحياتك)
import { t } from '../i18n.js';
const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};

const CAT_EMOJI = {
  alkali: '💥', alkaline: '🪨', transition: '⚙️', post: '🔧', metalloid: '🔬',
  nonmetal: '🌿', halogen: '🧪', noble: '✨', lanthanide: '🧲', actinide: '☢️', unknown: '❓',
};

/** يرسم وضع الاستكشاف ويرجّع { apply(query, cat) } */
export function renderExplore(root, elements, everyday, onSelect) {
  root.textContent = '';
  const bySym = new Map(elements.map((e) => [e.symbol, e]));
  const tiles = [];

  const tile = (e, big = false) => {
    const [emoji, use] = everyday.info[e.symbol] ?? [CAT_EMOJI[e.cat] ?? '🔹', ''];
    const b = el('button', `el-tile cat-${e.cat}${big ? ' big' : ''}`);
    b.type = 'button';
    b.innerHTML = `<span class="em">${emoji}</span>
      <span class="tx"><b>${e.name}</b><small>${use || e.symbol}</small></span>
      <span class="sy">${e.symbol}</span>`;
    b.addEventListener('click', () => { navigator.vibrate?.(10); onSelect(e); });
    tiles.push({ e, b, use });
    return b;
  };

  // عنصر اليوم (يتغيّر يومياً)
  const famous = Object.keys(everyday.info).map((s) => bySym.get(s)).filter(Boolean);
  const day = Math.floor(Date.now() / 864e5);
  const today = famous[day % famous.length];
  const hero = el('section', 'hero');
  hero.append(el('p', 'kicker', t('explore.today')), tile(today, true));
  const rnd = el('button', 'surprise btn btn-sm btn-outline-secondary', t('explore.surprise'));
  rnd.type = 'button';
  rnd.addEventListener('click', () => onSelect(famous[Math.floor(Math.random() * famous.length)]));
  hero.append(rnd);
  root.append(hero);

  // المجموعات اليومية — تمرير أفقي
  const sections = [];
  for (const g of everyday.groups) {
    const s = el('section', 'group');
    s.append(el('h2', null, g.title));
    const row = el('div', 'strip');
    g.items.map((x) => bySym.get(x)).filter(Boolean).forEach((e) => row.append(tile(e)));
    s.append(row);
    root.append(s);
    sections.push(s);
  }

  // نتائج البحث/الفلترة
  const results = el('section', 'group results');
  const rh = el('h2'); const rg = el('div', 'grid');
  results.append(rh, rg);
  results.hidden = true;
  root.append(results);

  const norm = (s) => String(s).toLowerCase().trim();
  return {
    apply(query = '', cat = '') {
      const q = norm(query);
      const filtering = q || cat;
      hero.hidden = !!filtering;
      sections.forEach((s) => (s.hidden = !!filtering));
      results.hidden = !filtering;
      if (!filtering) return;
      const list = elements.filter((e) =>
        (!cat || e.cat === cat) &&
        (!q || norm(e.symbol).startsWith(q) || e.name.includes(q) || String(e.z) === q ||
          (everyday.info[e.symbol]?.[1] ?? '').includes(q)));
      rh.textContent = list.length ? t('explore.results', { n: list.length }) : t('explore.noResults');
      rg.textContent = '';
      list.forEach((e) => rg.append(tile(e)));
    },
  };
}
