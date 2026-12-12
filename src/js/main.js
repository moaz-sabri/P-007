import { renderTable, renderLegend } from './ui/table.js';
import { renderExplore } from './ui/explore.js';
import { createCard } from './ui/card.js';
import { createCombiner, buildCompound } from './ui/combine.js';
import { initPWA } from './ui/install.js';
import { initSensors, enableMotion, isSensorActive, onActive } from './services/sensors.js';
import { loadLabData } from './repositories/data.js';
import { i18n, t } from './i18n.js';
import { theme } from './theme.js';

const $ = (s) => document.querySelector(s);

i18n.setLang(i18n.detect([]));
i18n.apply();
$('.brand').dataset.offlineLabel = t('pwa.offlineBadge');
theme.apply();
initPWA();

async function boot() {
  const { elements, visuals, reactions, everyday } = await loadLabData();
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
    document.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('is-on', b.dataset.view === v));
    $('#explore').hidden = v !== 'explore';
    $('#table-wrap').hidden = v !== 'table';
    try { localStorage.setItem('p007.view', v); } catch { /* storage disabled: the view is not remembered */ }
  };
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.view)));
  let saved = null; try { saved = localStorage.getItem('p007.view'); } catch { /* storage disabled: default view */ }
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
    if (res !== 'ok') motionBtn.textContent = res === 'denied' ? t('top.motionDenied') : t('top.motionUnsupported');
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
    `<p class="error">${t('error.load')}</p>`;
});
