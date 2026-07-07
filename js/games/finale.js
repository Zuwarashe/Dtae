/**
 * ============================================================
 *  GAME 4 — GRAND FINALE
 *  Rub away the hearts to reveal the restaurant sign & logo,
 *  then see the full date surprise (meal, place, date — time TBD).
 * ============================================================ */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, sleep, gameHeader, bindGameChrome, showSkipButtons, haptic, showModal, closeModal } from '../core/ui.js';
import { unlockAchievement } from '../core/achievements.js';
import { state, saveState } from '../core/storage.js';

const REVEAL_PCT = 0.62;
let api = null;
let canvas = null;
let ctx = null;
let cleared = 0;
let total = 1;
let done = false;
let revealing = false;

export function open(_api) {
  api = _api;
  done = false;
  revealing = false;
  cleared = 0;
  render();
  if (api.skipToReveal) { skipToReveal(); return; }
  showIntro();
}

async function showIntro() {
  const name = CONFIG.reveal.playerName;
  const hey = name ? `${name}, one last thing…` : 'One last thing…';
  await showModal({
    emoji: '💝',
    title: 'The Grand Finale',
    html: `<p class="modal-text">${hey}<br><br>
           Rub away the floating hearts to reveal<br>
           the <b>secret sign</b> — then your full<br>
           surprise date plan appears ✨</p>`,
    actions: [{ id: 'go', label: 'Let\'s reveal it!', class: 'btn-gold' }],
  });
  initScratch();
}

function render() {
  const logo = CONFIG.reveal.logoImage;
  api.root.innerHTML = `
    ${gameHeader('Grand Finale', '💝', { showSkip: showSkipButtons() })}
    <div class="finale-wrap">
      <p class="finale-hint" id="finale-hint">Rub the hearts away to reveal the sign… 💗</p>
      <div class="finale-progress">
        <div class="progress-track"><div class="progress-fill" id="finale-fill" style="width:0%"></div></div>
        <span class="finale-progress-label" id="finale-pct">0%</span>
      </div>
      <div class="finale-scratch-wrap" id="finale-scratch">
        <div class="finale-logo-bg">
          <img src="${logo}" alt="${CONFIG.reveal.restaurant} logo" id="finale-logo-img" />
        </div>
        <canvas id="finale-canvas" aria-label="Rub to reveal"></canvas>
      </div>
      <div id="finale-after"></div>
    </div>`;

  bindGameChrome(api.root, {
    onBack: () => { audio.play('tap'); api.exit(); },
    onSkip: skipToReveal,
    showSkip: showSkipButtons(),
  });
}

let resizeObs = null;

function initScratch() {
  canvas = $('#finale-canvas', api.root);
  if (!canvas) return;
  const wrap = $('#finale-scratch', api.root);
  layoutCanvas(wrap);

  if (resizeObs) resizeObs.disconnect();
  resizeObs = new ResizeObserver(() => {
    if (!done && !revealing) layoutCanvas(wrap);
  });
  resizeObs.observe(wrap);

  const scratch = (x, y) => {
    if (done || revealing) return;
    const r = Math.max(22, wrap.getBoundingClientRect().width * 0.07);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    haptic(4);
    updateProgress();
  };

  const getPos = (e) => {
    const b = canvas.getBoundingClientRect();
    const t = e.touches?.[0] || e;
    return { x: t.clientX - b.left, y: t.clientY - b.top };
  };

  let drawing = false;
  const onStart = (e) => { e.preventDefault(); drawing = true; const p = getPos(e); scratch(p.x, p.y); };
  const onMove = (e) => {
    if (!drawing || done) return;
    e.preventDefault();
    const p = getPos(e);
    scratch(p.x, p.y);
  };
  const onEnd = () => { drawing = false; };

  canvas.addEventListener('pointerdown', onStart);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onEnd);
  canvas.addEventListener('pointerleave', onEnd);
  canvas.addEventListener('touchstart', onStart, { passive: false });
  canvas.addEventListener('touchmove', onMove, { passive: false });
  canvas.addEventListener('touchend', onEnd);
}

function layoutCanvas(wrap) {
  const rect = wrap.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  drawOverlay(rect.width, rect.height);
  total = rect.width * rect.height;
  cleared = 0;
  $('#finale-fill', api.root).style.width = '0%';
  $('#finale-pct', api.root).textContent = '0%';
}

function drawOverlay(w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#F9A8D4');
  g.addColorStop(0.5, '#C4B5FD');
  g.addColorStop(1, '#FBCFE8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.font = `${Math.floor(w * 0.11)}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cols = Math.ceil(w / (w * 0.14));
  const rows = Math.ceil(h / (h * 0.18));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const em = ['💗', '💕', '✨', '💖'][(r + c) % 4];
      ctx.fillText(em, (c + 0.5) * (w / cols), (r + 0.5) * (h / rows));
    }
  }
}

function updateProgress() {
  if (!ctx || done) return;
  const w = canvas.width / (Math.min(window.devicePixelRatio || 1, 2));
  const h = canvas.height / (Math.min(window.devicePixelRatio || 1, 2));
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let transparent = 0;
  for (let i = 3; i < img.data.length; i += 4) {
    if (img.data[i] < 128) transparent++;
  }
  const pct = transparent / (img.data.length / 4);
  $('#finale-fill', api.root).style.width = `${Math.min(100, pct * 100)}%`;
  $('#finale-pct', api.root).textContent = `${Math.round(pct * 100)}%`;
  if (pct >= REVEAL_PCT && !revealing) fullReveal();
}

async function fullReveal() {
  revealing = true;
  done = true;
  audio.play('unlock');
  haptic([20, 40, 30]);
  particles.confetti(50);

  const scratch = $('#finale-scratch', api.root);
  scratch.style.pointerEvents = 'none';
  $('#finale-hint', api.root).textContent = 'There it is… ✨';
  canvas.style.transition = 'opacity .6s ease';
  canvas.style.opacity = '0';
  await sleep(650);

  const meal = state.meal || { name: 'Your pick', emoji: '🍽️' };
  const after = $('#finale-after', api.root);
  after.innerHTML = `
    <div class="finale-sign">
      <img class="fs-logo" src="${CONFIG.reveal.logoImage}" alt="${CONFIG.reveal.restaurant}" />
      <div class="fs-name">${CONFIG.reveal.restaurant}</div>
    </div>
    <div class="finale-reveal" id="finale-cards">
      <div class="fr-card">
        <div class="fr-label">Where we're going</div>
        <div class="fr-emoji">📍</div>
        <div class="fr-value">${CONFIG.reveal.restaurant}</div>
      </div>
      <div class="fr-card">
        <div class="fr-label">When</div>
        <div class="fr-emoji">📅</div>
        <div class="fr-value">${CONFIG.reveal.dateLine}</div>
        <div class="fr-sub">${CONFIG.reveal.timeText}</div>
      </div>
      <div class="fr-card fr-meal">
        <div class="fr-label">Your mystery meal</div>
        <div class="fr-emoji">${meal.emoji}</div>
        <div class="fr-value">${meal.name}</div>
      </div>
      <p class="finale-message">${CONFIG.reveal.finalMessage}</p>
      <button class="btn btn-gold btn-lg" id="finale-done">Accept</button>
    </div>`;

  audio.play('fanfare');
  particles.hearts(12);
  particles.fireworks(3);

  $('#finale-done', after).addEventListener('click', () => {
    audio.play('tap');
    finishGame();
  });

  after.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function skipToReveal() {
  if (done) return;
  closeModal(true);
  revealing = true;
  done = true;
  if (canvas) canvas.style.opacity = '0';
  await fullReveal();
}

async function finishGame() {
  state.endingSeen = true;
  saveState();
  unlockAchievement('grand-finale');
  unlockAchievement('true-love');
  particles.celebrate();
  api.complete({ meal: state.meal });
}
