/**
 * ============================================================
 *  GAME 4 — HORSE BARN MAKEOVER
 *  Help Biscuit the horse renovate the barn: walls, floor,
 *  furniture, rug, plants, painting, decorations & lights.
 *  Finish the makeover and Biscuit hangs a framed sign…
 * ============================================================
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles, burstFromElement } from '../core/particles.js';
import { $, $$, sleep, gameHeader, bindGameChrome, showSkipButtons, haptic, showModal, closeModal } from '../core/ui.js';

const CATS = CONFIG.barn.categories;
const MOODS = CONFIG.barn.horseMoods;

let api = null;
let selections = {};     // catId -> optionId
let activeCat = null;
let finished = false;

export function open(_api) {
  api = _api;
  selections = {};
  activeCat = CATS[0].id;
  finished = false;
  render();
  if (api.skipToReveal) { skipToReveal(); return; }
  showIntro();
}

async function showIntro() {
  await showModal({
    emoji: '🐴',
    title: `Meet ${CONFIG.barn.horseName}!`,
    html: `<p class="modal-text">${CONFIG.barn.horseName} just moved into a new barn…<br>
           but it's <i>completely</i> empty 🥺<br><br>
           Help decorate all <b>${CATS.length}</b> areas —<br>
           walls, floor, furniture and more —<br>
           and make it the cosiest barn ever!</p>`,
    actions: [{ id: 'go', label: 'Let\'s decorate! 🎨', class: '' }],
  });
}

/* ============================================================
 * Rendering
 * ========================================================== */
function render() {
  api.root.innerHTML = `
    ${gameHeader('Barn Makeover', '🐴', { showSkip: showSkipButtons() })}

    <div class="barn-scene card" id="barn-scene">
      <div class="b-roof" aria-hidden="true"></div>
      <div class="b-wall" id="b-wall">
        <div class="b-slot b-lights" data-slot="lights"><span class="b-ghost">💡</span></div>
        <div class="b-window"><span>☀️</span></div>
        <div class="b-slot b-painting" data-slot="painting"><span class="b-ghost">🖼️</span></div>
        <div class="b-slot b-decor" data-slot="decor"><span class="b-ghost">🎀</span></div>
        <div class="b-sign hidden" id="b-sign"><span>HAPPY<br>FOLKS</span></div>
      </div>
      <div class="b-floor" id="b-floor">
        <div class="b-slot b-furniture" data-slot="furniture"><span class="b-ghost">🛋️</span></div>
        <div class="b-slot b-rug" data-slot="rug"><span class="b-ghost">🧶</span></div>
        <div class="b-slot b-plants" data-slot="plants"><span class="b-ghost">🪴</span></div>
      </div>
      <span class="b-hay" aria-hidden="true">🌾</span>
      <span class="b-hay right" aria-hidden="true">🌾</span>
      <div class="b-horse-wrap" id="b-horse-wrap">
        <div class="b-horse-shadow"></div>
        <div class="b-horse" id="b-horse">🐴<span class="b-horse-mane">💇</span></div>
      </div>
      <div class="b-bubble" id="b-bubble"></div>
    </div>

    <div class="barn-progress">
      <div class="progress-track"><div class="progress-fill" id="barn-fill"></div></div>
      <span class="barn-progress-label" id="barn-count">0 / ${CATS.length} decorated</span>
    </div>

    <div class="barn-tabs" id="barn-tabs"></div>
    <div class="barn-options stagger-in" id="barn-options"></div>

    <button class="btn btn-gold btn-lg hidden" id="barn-finish">🪧 Hang the sign!</button>`;

  bindGameChrome(api.root, {
    onBack: () => { audio.play('tap'); api.exit(); },
    onSkip: skipToReveal,
    showSkip: showSkipButtons(),
  });
  $('#barn-finish', api.root).addEventListener('click', finale);

  renderTabs();
  renderOptions();
  setMood(0);
  idleHorse();
}

function renderTabs() {
  const host = $('#barn-tabs', api.root);
  host.innerHTML = CATS.map(cat => `
    <button class="barn-tab ${cat.id === activeCat ? 'active' : ''} ${selections[cat.id] ? 'done' : ''}"
            data-cat="${cat.id}">
      <span>${cat.icon}</span> ${cat.name} ${selections[cat.id] ? '✓' : ''}
    </button>`).join('');
  $$('.barn-tab', host).forEach(tab => {
    tab.addEventListener('click', () => {
      activeCat = tab.dataset.cat;
      audio.play('click'); haptic(6);
      renderTabs();
      renderOptions();
    });
  });
  // keep the active tab visible
  $('.barn-tab.active', host)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

function renderOptions() {
  const cat = CATS.find(c => c.id === activeCat);
  const host = $('#barn-options', api.root);
  host.innerHTML = cat.options.map(opt => `
    <button class="barn-opt ${selections[cat.id] === opt.id ? 'picked' : ''}" data-opt="${opt.id}">
      <span class="bo-swatch" style="${opt.value || opt.style ? `background:${opt.value || opt.style}` : ''}">
        ${opt.emoji || ''}
      </span>
      <span class="bo-name">${opt.name}</span>
    </button>`).join('');
  $$('.barn-opt', host).forEach(btn => {
    btn.addEventListener('click', () => pick(cat, cat.options.find(o => o.id === btn.dataset.opt)));
  });
}

/* ============================================================
 * Decorating
 * ========================================================== */
function pick(cat, opt) {
  const isNew = !selections[cat.id];
  selections[cat.id] = opt.id;
  audio.play('place'); haptic(10);
  applyToScene(cat, opt);
  renderTabs();
  renderOptions();

  const count = Object.keys(selections).length;
  $('#barn-fill', api.root).style.width = `${count / CATS.length * 100}%`;
  $('#barn-count', api.root).textContent = `${count} / ${CATS.length} decorated`;

  if (isNew) horseReact(count);
  if (count === CATS.length && !finished) {
    const btn = $('#barn-finish', api.root);
    btn.classList.remove('hidden');
    btn.classList.add('tada');
    setMood(MOODS.length - 1);
  }
}

/** Apply an option to the scene with a snap-in animation. */
function applyToScene(cat, opt) {
  const scene = $('#barn-scene', api.root);
  if (cat.id === 'walls') {
    $('#b-wall', scene).style.background = opt.value;
    sparkle($('#b-wall', scene));
    return;
  }
  if (cat.id === 'floor') {
    $('#b-floor', scene).style.background = opt.value;
    sparkle($('#b-floor', scene));
    return;
  }
  const slot = $(`[data-slot="${cat.id}"]`, scene);
  if (!slot) return;

  if (cat.id === 'rug') {
    slot.innerHTML = `<div class="b-rug-shape" style="background:${opt.style}"></div>`;
  } else if (cat.id === 'lights') {
    const strings = {
      fairy: '<span class="b-light">✨</span><span class="b-light">🌟</span><span class="b-light">✨</span><span class="b-light">🌟</span><span class="b-light">✨</span>',
      lantern: '<span class="b-light">🏮</span><span class="b-light">🏮</span><span class="b-light">🏮</span>',
      chandelier: '<span class="b-light b-chandelier">💎</span>',
    };
    slot.innerHTML = strings[opt.id] || `<span class="b-light">${opt.emoji}</span>`;
  } else if (cat.id === 'painting') {
    slot.innerHTML = `<div class="b-frame">${opt.emoji}</div>`;
  } else {
    slot.innerHTML = `<span class="b-item">${opt.emoji}</span>`;
  }
  slot.classList.remove('placed'); void slot.offsetWidth;
  slot.classList.add('placed', 'has-item');
  sparkle(slot);
}

function sparkle(el) {
  burstFromElement(el, { count: 10, kind: 'emoji', emoji: ['✨', '⭐'], power: 3.5, gravity: 0.08, life: 0.9 });
}

/* ============================================================
 * Biscuit the horse
 * ========================================================== */
function horseReact(count) {
  const wrap = $('#b-horse-wrap', api.root);
  wrap.classList.remove('happy'); void wrap.offsetWidth;
  wrap.classList.add('happy');
  audio.play('pop', { pitch: count });
  burstFromElement(wrap, { count: 5 + count, kind: 'emoji', emoji: ['💖', '💕'], power: 3.5, gravity: 0.02, life: 1.2 });
  setMood(Math.min(count, MOODS.length - 1));
}

function setMood(idx) {
  const bubble = $('#b-bubble', api.root);
  if (!bubble) return;
  bubble.textContent = MOODS[Math.min(idx, MOODS.length - 1)];
  bubble.classList.remove('show'); void bubble.offsetWidth;
  bubble.classList.add('show');
}

/** Gentle idle bounce + occasional ear flick for life. */
function idleHorse() {
  const wrap = $('#b-horse-wrap', api.root);
  if (!wrap) return;
  wrap.addEventListener('click', () => {
    wrap.classList.remove('happy'); void wrap.offsetWidth;
    wrap.classList.add('happy');
    audio.play('pop', { pitch: 2 }); haptic(8);
    burstFromElement(wrap, { count: 4, kind: 'emoji', emoji: '💗', power: 3, gravity: 0.02 });
    setMood(Math.min(Object.keys(selections).length, MOODS.length - 1));
  });
}

async function skipToReveal() {
  if (finished) return;
  closeModal(true);
  for (const cat of CATS) {
    if (!selections[cat.id]) pick(cat, cat.options[0]);
  }
  await finale({ fast: true });
}

/* ============================================================
 * Finale — Biscuit hangs the HAPPY FOLKS sign
 * ========================================================== */
async function finale({ fast = false } = {}) {
  if (finished) return;
  finished = true;
  const btn = $('#barn-finish', api.root);
  btn.disabled = true;

  const horseWrap = $('#b-horse-wrap', api.root);
  const sign = $('#b-sign', api.root);
  const bubble = $('#b-bubble', api.root);

  bubble.textContent = 'One final touch…';
  audio.play('unlock');

  if (!fast) {
    horseWrap.classList.add('trot');
    await sleep(1100);
  }

  sign.classList.remove('hidden');
  sign.classList.add('hang');
  audio.play('place');
  haptic([20, 40, 20]);
  await sleep(fast ? 300 : 900);
  burstFromElement(sign, { count: 20, kind: 'emoji', emoji: ['✨', '💝', '⭐'], power: 5, gravity: 0.08 });
  audio.play('bigwin');

  horseWrap.classList.remove('trot');
  horseWrap.classList.add('party');
  bubble.textContent = 'HAPPY FOLKS!! That\'s where you\'re going!! 🎉';
  bubble.classList.remove('show'); void bubble.offsetWidth;
  bubble.classList.add('show');
  particles.celebrate();
  await sleep(fast ? 400 : 2300);

  await showModal({
    emoji: '🐴',
    title: `${CONFIG.barn.horseName} LOVES it!`,
    html: `
      <div class="barn-reveal">
        <div class="barn-reveal-sign">🪧 HAPPY FOLKS</div>
        <p class="modal-text" style="margin-top:12px">
          The dream barn is complete — and ${CONFIG.barn.horseName}
          hung the final clue just for you 💝<br><br>
          <b>Every mystery is now solved…</b></p>
      </div>`,
    actions: [{ id: 'go', label: 'To the grand finale! ✨', class: 'btn-gold' }],
    dismissible: false,
  });
  api.complete({});
}
