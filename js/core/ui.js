/**
 * UI — screen router, modals, toasts, haptics and little helpers
 * shared by every game.
 */
import { CONFIG } from '../config.js';
import { state } from './storage.js';
import { audio } from './audio.js';

/* ---------- Tiny DOM helpers ---------- */
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const sleep = (ms) => new Promise(r => setTimeout(r, ms));
export const rand = (min, max) => min + Math.random() * (max - min);
export const randInt = (min, max) => Math.floor(rand(min, max + 1));

/** Fisher–Yates shuffle (returns a new array). */
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------- Haptics ---------- */
export function haptic(pattern = 12) {
  if (!state.settings.haptics) return;
  if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch { /* unsupported */ } }
}

/* ---------- Screen router ---------- */
let currentScreen = 'screen-loading';

/** Animated transition between full screens. */
export async function showScreen(id) {
  if (id === currentScreen) return;
  const from = $(`#${currentScreen}`);
  const to = $(`#${id}`);
  if (!to) return;
  if (from) {
    from.classList.add('exit');
    await sleep(240);
    from.classList.remove('active', 'exit');
  }
  currentScreen = id;
  to.classList.add('active', 'enter');
  window.scrollTo(0, 0);
  setTimeout(() => to.classList.remove('enter'), 500);
}

export function activeScreen() { return currentScreen; }

/* ---------- Modals ---------- */
const modalRoot = () => $('#modal-root');
let modalResolve = null;

/**
 * Show a modal. Returns a Promise resolving to the id of the clicked action.
 * opts: { emoji, title, html, actions: [{id, label, class}], dismissible }
 */
export function showModal({ emoji = '', title = '', html = '', actions = [], dismissible = true }) {
  closeModal(true);
  return new Promise(resolve => {
    modalResolve = resolve;
    const root = modalRoot();
    root.innerHTML = `
      <div class="modal-veil"></div>
      <div class="modal-card" role="dialog" aria-modal="true" aria-label="${title.replace(/"/g, '&quot;')}">
        ${emoji ? `<div class="modal-emoji">${emoji}</div>` : ''}
        ${title ? `<h3 class="modal-title">${title}</h3>` : ''}
        <div class="modal-body">${html}</div>
        <div class="modal-actions">
          ${actions.map(a => `<button class="btn ${a.class || ''}" data-action="${a.id}">${a.label}</button>`).join('')}
        </div>
      </div>`;
    const veil = $('.modal-veil', root);
    const card = $('.modal-card', root);
    requestAnimationFrame(() => { veil.classList.add('show'); card.classList.add('show'); });

    card.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (btn) { audio.play('tap'); haptic(); closeModal(false, btn.dataset.action); }
    });
    if (dismissible) veil.addEventListener('click', () => closeModal(false, 'dismiss'));
  });
}

export function closeModal(instant = false, result = 'dismiss') {
  const root = modalRoot();
  const veil = $('.modal-veil', root);
  const card = $('.modal-card', root);
  const resolve = modalResolve;
  modalResolve = null;
  const finish = () => { root.innerHTML = ''; if (resolve) resolve(result); };
  if (!veil || instant) { finish(); return; }
  veil.classList.remove('show');
  card.classList.remove('show');
  setTimeout(finish, 300);
}

/* ---------- Toasts ---------- */
export function toast(name, desc = '', emoji = '✨', cssClass = '') {
  const root = $('#toast-root');
  const el = document.createElement('div');
  el.className = `toast ${cssClass}`;
  el.innerHTML = `
    <div class="t-emoji">${emoji}</div>
    <div><div class="t-name">${name}</div>${desc ? `<div class="t-desc">${desc}</div>` : ''}</div>`;
  root.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 350);
  }, 3400);
}

/* ---------- Floating combo/score text ---------- */
export function floatText(text, x, y, { color = '#EC4899', size = 24 } = {}) {
  const el = document.createElement('div');
  el.className = 'float-text';
  el.textContent = text;
  el.style.cssText = `left:${x}px;top:${y}px;color:${color};font-size:${size}px;transform:translate(-50%,-50%);position:fixed;`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

/* ---------- Shared game header builder ---------- */
export function showSkipButtons() {
  return CONFIG.features.showSkipButtons || state.settings.previewMode;
}

export function gameHeader(title, emoji, { showSkip = false } = {}) {
  return `
    <header class="game-header">
      <button class="icon-btn" data-back aria-label="Back to menu">←</button>
      <h2>${emoji} ${title}</h2>
      ${showSkip
    ? '<button class="btn-skip" data-skip type="button">Skip ⏭</button>'
    : '<div class="spacer" aria-hidden="true"></div>'}
    </header>`;
}

/** Wire back + optional skip on a rendered game screen. */
export function bindGameChrome(root, { onBack, onSkip, showSkip = false }) {
  $('[data-back]', root)?.addEventListener('click', onBack);
  if (showSkip && onSkip) {
    $('[data-skip]', root)?.addEventListener('click', () => {
      audio.play('tap');
      onSkip();
    });
  }
}
