// بطاقة العنصر (bottom sheet): مشهد + شرح + حرارة + أزرار
import { Stage } from '../engine/scenes/stage.js';
import { stateAt, sliderToK, kToSlider, toC, sublimes, meltTarget, boilTarget, ROOM } from '../domain/state.js';
import { onShake, isSensorActive, onActive } from '../services/sensors.js';
import { t } from '../i18n.js';

const AIR_MASS = 29;


const c0 = (K) => t('unit.celsius', { n: Math.round(toC(K)).toLocaleString('en') });

function facts(e) {
  if (e.melt == null) return t('card.unknownFacts');
  if (sublimes(e)) return t('card.sublimes', { t: c0(e.boil) });
  if (e.boil == null) return t('card.melts', { t: c0(e.melt) });
  return t('card.meltsBoils', { melt: c0(e.melt), boil: c0(e.boil) });
}

function caption(e, state) {
  if (state === 'solid') return t('card.solid');
  if (state === 'liquid') return t('card.liquid');
  return e.mass < AIR_MASS
    ? t('card.gasLight')
    : t('card.gasHeavy');
}

const q = (root, s) => root.querySelector(s);

export function createCard(root, visuals, { onAdd } = {}) {
  root.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true">
      <button class="close" type="button" aria-label="${t('card.close')}">✕</button>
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
        <input class="slider" type="range" min="0" max="1000" step="1" aria-label="${t('card.temperature')}">
      </div>
      <div class="actions">
        <button type="button" data-act="room">${t('card.room')}</button>
        <button type="button" data-act="melt">${t('card.melt')}</button>
        <button type="button" data-act="boil">${t('card.boil')}</button>
        <button type="button" data-act="shake">${t('card.shake')}</button>
      </div>
      <button type="button" class="add" data-act="add">${t('card.add')}</button>
    </div>`;

  const stage = new Stage(q(root, '.stage'), visuals);
  const slider = q(root, '.slider');
  const btn = (a) => q(root, `[data-act="${a}"]`);
  let entity = null;
  let offShake = null;

  const showHint = () => {
    q(root, '.hint').textContent = isSensorActive() ? t('card.hintMotion') : t('card.hintDrag');
  };
  onActive(showHint);

  function setT(T, syncSlider = true) {
    stage.setT(T);
    if (syncSlider) slider.value = kToSlider(T);
    const st = stateAt(entity, T);
    q(root, '.temp-val').textContent = `\u200E${Math.round(T).toLocaleString('en')} K  (${Math.round(toC(T)).toLocaleString('en')} °C)`;
    q(root, '.temp-state').textContent = t(`state.${st}`);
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
    const roomState = t(`state.${stateAt(e, ROOM)}`);
    const kind = e.cat === 'compound' ? t(`tag.${e.tag ?? 'compound'}`) : t(`cat.${e.cat}`);
    q(root, '.sub').textContent = t('card.sub', { kind, state: roomState });
    const info = t(`info.${e.tag === 'alloy' ? 'alloy' : e.cat}`);
    const use = e.use ? `<span class="use">${t('card.use', { use: e.use })}</span><br>` : '';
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
