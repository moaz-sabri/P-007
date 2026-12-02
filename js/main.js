import { renderTable, renderLegend } from './table.js';
import { renderExplore } from './explore.js';
import { createCard } from './card.js';
import { createCombiner, buildCompound } from './combine.js';
import { initPWA } from './pwa.js';
import { initSensors, enableMotion, needsPermission, isSensorActive, onActive } from './sensors.js';

const $ = (s) => document.querySelector(s);
const loadJSON = (url) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error(`${url}: ${r.status}`);
    return r.json();
  });

initPWA();

async function boot() {
  const [elements, visuals, reactions, everyday] = await Promise.all([
    loadJSON('data/elements.json'),
    loadJSON('data/visuals.json'),
    loadJSON('data/reactions.json'),
    loadJSON('data/everyday.json'),
  ]);
  const els = elements.map((e) => ({ ...e, kind: 'element', use: everyday.info[e.symbol]?.[1] }));
  const bySymbol = new Map(els.map((e) => [e.symbol, e]));

  // مركّبات (من نواتج التفاعلات) — تُفتح بالتجربة عبر #H2O
  const compounds = new Map(reactions.reactions.map((r) => [r.result, buildCompound(r)]));

  let combiner;
  const card = createCard($('#card'), visuals, { onAdd: (e) => combiner.add(e) });
  combiner = createCombiner($('#combine'), reactions, bySymbol, (res) => card.open(res, { reveal: true }));
  const table = renderTable($('#table-wrap'), els, (e) => card.open(e));
  const explore = renderExplore($('#explore'), els, everyday, (e) => card.open(e));

  let query = '', cat = '';
  const apply = () => { table.apply(query, cat); explore.apply(query, cat); };

  // التبديل بين الوضعين (يُحفظ)
  const setView = (v) => {
    document.querySelectorAll('.view').forEach((b) => b.classList.toggle('on', b.dataset.view === v));
    $('#explore').hidden = v !== 'explore';
    $('#table-wrap').hidden = v !== 'table';
    try { localStorage.setItem('view', v); } catch {}
  };
  document.querySelectorAll('.view').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  let saved = null; try { saved = localStorage.getItem('view'); } catch {}
  setView(saved || 'explore');
  $('#search').addEventListener('input', (ev) => { query = ev.target.value; apply(); });
  renderLegend($('#legend'), (c) => { cat = c; apply(); });

  // الحساسات
  initSensors();
  const motionBtn = $('#motion');
  const refreshMotion = () => { motionBtn.hidden = isSensorActive() || !('ontouchstart' in window); };
  refreshMotion();
  onActive(refreshMotion);
  motionBtn.addEventListener('click', async () => {
    const res = await enableMotion();
    if (res !== 'ok') motionBtn.textContent = res === 'denied' ? 'تم رفض الإذن' : 'الحساسات غير مدعومة';
    // إذا ما وصلت قراءات خلال ثانيتين، بنضل على السحب
    setTimeout(refreshMotion, 2000);
  });

  // تجربة مباشرة: #Fe أو #H2O أو #Xe:balloon (فرض اسم المشهد)
  const openHash = () => {
    const [id, force] = decodeURIComponent(location.hash.slice(1)).split(':');
    const ent = bySymbol.get(id) || compounds.get(id);
    if (ent) card.open(ent, { force: force || null });
  };
  window.addEventListener('hashchange', openHash);
  if (location.hash) openHash();
}

boot().catch((err) => {
  console.error(err);
  $('#table-wrap').innerHTML =
    '<p class="error">تعذّر تحميل البيانات. شغّل المشروع عبر خادم محلي (انظر README) ولا تفتح الملف مباشرة.</p>';
});
