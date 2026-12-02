// بطاقة العنصر (bottom sheet): مشهد + شرح + حرارة + أزرار
import { Stage } from './scenes/Stage.js';
import { stateAt, sliderToK, kToSlider, toC, sublimes, meltTarget, boilTarget, STATE_AR, ROOM } from './state.js';
import { onShake, isSensorActive, onActive } from './sensors.js';
import { CATEGORIES } from './table.js';

const AIR_MASS = 29;

const CAT_INFO = {
  alkali: 'فلز قلوي ليّن وشديد النشاط، يتفاعل بقوة مع الماء.',
  alkaline: 'فلز قلوي ترابي، أصلب من القلويات وأقل نشاطاً.',
  transition: 'فلز انتقالي: صلب ومتين وموصل جيد للحرارة والكهرباء.',
  post: 'فلز ما بعد انتقالي: ليّن نسبياً وينصهر بحرارة منخفضة.',
  metalloid: 'شبه فلز: خصائصه بين الفلزات واللافلزات.',
  nonmetal: 'لا فلز: غالباً رديء التوصيل للحرارة والكهرباء.',
  halogen: 'هالوجين: شديد النشاط ويكوّن الأملاح مع الفلزات.',
  noble: 'غاز نبيل: خامل كيميائياً، يكاد لا يتفاعل مع شيء.',
  lanthanide: 'من اللانثانيدات (العناصر الأرضية النادرة): فلزات فضية ليّنة.',
  actinide: 'من الأكتينيدات: فلزات ثقيلة، وكلها مشعّة.',
  unknown: 'عنصر فائق الثقل يُصنَّع بالمختبر ويعيش أجزاء من الثانية.',
  compound: 'مركّب كيميائي ناتج عن اتحاد عنصرين أو أكثر.',
};

const c0 = (K) => `${Math.round(toC(K)).toLocaleString('en')} °م`;

function facts(e) {
  if (e.melt == null) return 'خواص الانصهار والغليان غير معروفة.';
  if (sublimes(e)) return `يتسامى (من صلب إلى غاز مباشرة) عند ${c0(e.boil)}.`;
  if (e.boil == null) return `ينصهر عند ${c0(e.melt)}.`;
  return `ينصهر عند ${c0(e.melt)} ويغلي عند ${c0(e.boil)}.`;
}

function caption(e, state) {
  if (state === 'solid') return 'جسم صلب: مِل الجوال لينزلق، وهزّه ليقفز.';
  if (state === 'liquid') return 'سائل: سطحه يبقى أفقياً مهما مِلت الجوال.';
  return e.mass < AIR_MASS
    ? 'غاز أخف من الهواء: يرتفع عكس الجاذبية.'
    : 'غاز أثقل من الهواء: ينزل لتحت.';
}

const q = (root, s) => root.querySelector(s);

export function createCard(root, visuals, { onAdd } = {}) {
  root.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true">
      <button class="close" type="button" aria-label="إغلاق">✕</button>
      <header class="head">
        <div class="big-sym"></div>
        <div class="meta">
          <h2 class="name"></h2>
          <div class="sub"></div>
        </div>
      </header>
      <div class="result" hidden><div class="eq"></div><div class="note"></div></div>
      <canvas class="stage"></canvas>
      <div class="hint"></div>
      <div class="cap"><strong class="cap-label"></strong><span class="cap-desc"></span></div>
      <p class="explain"></p>
      <div class="temp">
        <div class="temp-row"><span class="temp-val"></span><span class="temp-state"></span></div>
        <input class="slider" type="range" min="0" max="1000" step="1" aria-label="درجة الحرارة">
      </div>
      <div class="actions">
        <button type="button" data-act="room">حرارة الغرفة</button>
        <button type="button" data-act="melt">ذوّبه</button>
        <button type="button" data-act="boil">بخّره</button>
        <button type="button" data-act="shake">هزّ</button>
      </div>
      <button type="button" class="add" data-act="add">أضف للدمج</button>
    </div>`;

  const stage = new Stage(q(root, '.stage'), visuals);
  const slider = q(root, '.slider');
  const btn = (a) => q(root, `[data-act="${a}"]`);
  let entity = null;
  let offShake = null;

  const showHint = () => {
    q(root, '.hint').textContent = isSensorActive() ? 'مِل الجوال أو هزّه' : 'اسحب على المشهد لتغيير الجاذبية';
  };
  onActive(showHint);

  function setT(T, syncSlider = true) {
    stage.setT(T);
    if (syncSlider) slider.value = kToSlider(T);
    const st = stateAt(entity, T);
    q(root, '.temp-val').textContent = `\u200E${Math.round(T).toLocaleString('en')} K  (${Math.round(toC(T)).toLocaleString('en')} °C)`;
    q(root, '.temp-state').textContent = STATE_AR[st];
  }

  stage.onChange = (vis, state) => {
    q(root, '.cap-label').textContent = vis.label;
    q(root, '.cap-desc').textContent = ' — ' + caption(entity, state);
  };

  slider.addEventListener('input', () => setT(sliderToK(+slider.value), false));
  btn('room').addEventListener('click', () => setT(ROOM));
  btn('melt').addEventListener('click', () => setT(meltTarget(entity)));
  btn('boil').addEventListener('click', () => setT(boilTarget(entity)));
  btn('shake').addEventListener('click', () => stage.shake());
  btn('add').addEventListener('click', () => { onAdd?.(entity); close(); });
  q(root, '.close').addEventListener('click', close);
  root.addEventListener('click', (ev) => { if (ev.target === root) close(); });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') close(); });

  function open(e, { force = null, reveal = false } = {}) {
    entity = e;
    root.hidden = false;
    requestAnimationFrame(() => root.classList.add('open'));
    document.body.classList.add('no-scroll');

    const big = q(root, '.big-sym');
    big.textContent = e.symbol;
    big.className = `big-sym cat-${e.cat}`;
    q(root, '.name').textContent = e.name;
    const roomState = STATE_AR[stateAt(e, ROOM)];
    q(root, '.sub').textContent = `${CATEGORIES[e.cat] ?? e.tag ?? 'مركّب'} • بحرارة الغرفة: ${roomState}`;
    const info = e.tag === 'سبيكة' ? 'سبيكة: خليط فلزات بخصائص أقوى من مكوّناتها.' : CAT_INFO[e.cat];
    const use = e.use ? `<span class="use">📍 بحياتك: ${e.use}</span><br>` : '';
    q(root, '.explain').innerHTML = `${use}${info}<br>${facts(e)}`;
    const res = q(root, '.result');
    res.hidden = !e.equation;
    q(root, '.eq').textContent = e.equation ?? '';
    q(root, '.note').textContent = e.note ?? '';
    btn('add').hidden = e.kind === 'compound' || !!e.equation;
    btn('melt').disabled = meltTarget(e) == null;
    btn('boil').disabled = boilTarget(e) == null;
    showHint();

    stage.start();
    stage.setEntity(e, ROOM, force, reveal);
    setT(ROOM);
    offShake?.();
    offShake = onShake(() => stage.shake());
  }

  function close() {
    if (root.hidden) return;
    root.classList.remove('open');
    document.body.classList.remove('no-scroll');
    offShake?.(); offShake = null;
    stage.stop();
    setTimeout(() => { if (!root.classList.contains('open')) root.hidden = true; }, 250);
  }

  return { open, close };
}
