/**
 * ============================================================
 *  GAME 4a — WORD RESCUE (Hangman)
 *  Spell the secret word to reveal the final sign.
 * ============================================================
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, $$, sleep, gameHeader, bindGameChrome, showSkipButtons, haptic, showModal, closeModal } from '../core/ui.js';

const WORD = CONFIG.hangman.word.replace(/\s/g, '');
const MAX_WRONG = CONFIG.hangman.maxWrong;
const KB = [
  'QWERTYUIOP'.split(''),
  'ASDFGHJKL'.split(''),
  'ZXCVBNM'.split(''),
];

let api = null;
let guessed = new Set();
let wrong = 0;
let done = false;

export function open(_api) {
  api = _api;
  guessed = new Set();
  wrong = 0;
  done = false;
  render();
  if (api.skipToReveal) { skipToReveal(); return; }
  showIntro();
}

async function showIntro() {
  await showModal({
    emoji: '🔤',
    title: 'Word Rescue',
    html: `<p class="modal-text">The final sign is hiding behind a mystery word!<br><br>
           Guess letters one at a time —<br>
           solve it before the figure fills in 🙈</p>`,
    actions: [{ id: 'go', label: 'Let\'s guess! 💪', class: '' }],
  });
}

function render() {
  api.root.innerHTML = `
    ${gameHeader('Word Rescue', '🔤', { showSkip: showSkipButtons() })}
    <div class="hangman-layout" id="hangman-stage"></div>`;
  bindGameChrome(api.root, {
    onBack: () => { audio.play('tap'); api.exit(); },
    onSkip: skipToReveal,
    showSkip: showSkipButtons(),
  });
  paint();
}

function paint() {
  const stage = $('#hangman-stage', api.root);
  const revealed = WORD.split('').map(l => guessed.has(l));
  const won = !done && revealed.every(Boolean);
  const lost = wrong >= MAX_WRONG && !won;

  if (won) { done = true; winSequence(); return; }

  const hint = CONFIG.hangman.hints[Math.min(wrong, CONFIG.hangman.hints.length - 1)];

  stage.innerHTML = `
    <div class="hangman-top">
      <div class="hangman-figure-wrap">${figureSvg(wrong)}</div>
      <div class="hangman-info">
        <div class="hangman-wrong-label">Lives left</div>
        <div class="hangman-hearts">
          ${Array.from({ length: MAX_WRONG }, (_, i) =>
    `<span class="hangman-heart ${i < wrong ? 'lost' : ''}"></span>`).join('')}
        </div>
        ${hint ? `<div class="hangman-hint">${hint}</div>` : ''}
        ${wrong > 0 ? `<div class="hangman-wrong-letters">${
          [...guessed].filter(l => !WORD.includes(l)).map(l => `<span>${l}</span>`).join('')
        }</div>` : ''}
      </div>
    </div>

    <div class="hangman-word">
      ${WORD.split('').map((l, i) =>
    `<div class="h-letter ${revealed[i] ? 'revealed' : ''}">${revealed[i] ? l : ''}</div>`).join('')}
    </div>

    ${lost ? `
      <div class="hangman-lose">
        <div style="font-size:48px">🙈</div>
        <p class="modal-text">The word was <b>${CONFIG.hangman.displayWord}</b></p>
        <button class="btn btn-lg" id="hm-retry">Try again 🔄</button>
      </div>` : `
      <div class="hangman-keyboard">
        ${KB.map(row => `
          <div class="hangman-kb-row">
            ${row.map(l => {
    const g = guessed.has(l);
    const hit = g && WORD.includes(l);
    const miss = g && !WORD.includes(l);
    return `<button class="h-key ${hit ? 'hit' : ''} ${miss ? 'miss' : ''}" data-l="${l}" ${g ? 'disabled' : ''}>${l}</button>`;
  }).join('')}
          </div>`).join('')}
      </div>`}
  `;

  if (lost) {
    $('#hm-retry', stage)?.addEventListener('click', () => {
      guessed = new Set(); wrong = 0; done = false;
      audio.play('tap'); paint();
    });
    return;
  }

  $$('.h-key', stage).forEach(btn => {
    btn.addEventListener('click', () => guess(btn.dataset.l));
  });
}

function guess(letter) {
  if (done || guessed.has(letter)) return;
  guessed.add(letter);
  if (WORD.includes(letter)) {
    audio.play('match', { pitch: guessed.size });
    haptic(10);
    particles.burstAt(window.innerWidth / 2, window.innerHeight * 0.45,
      { count: 8, kind: 'emoji', emoji: '✨', power: 3, gravity: 0.08 });
  } else {
    wrong++;
    audio.play('wrong');
    haptic(25);
  }
  paint();
}

function figureSvg(w) {
  const c = w >= 6 ? '#EF4444' : '#EC4899';
  return `<svg viewBox="0 0 130 175" aria-hidden="true">
    <line x1="5" y1="168" x2="125" y2="168" stroke="#8B5CF6" stroke-width="3" stroke-linecap="round"/>
    <line x1="30" y1="168" x2="30" y2="5" stroke="#8B5CF6" stroke-width="3" stroke-linecap="round"/>
    <line x1="30" y1="5" x2="88" y2="5" stroke="#8B5CF6" stroke-width="3" stroke-linecap="round"/>
    <line x1="30" y1="28" x2="55" y2="5" stroke="#8B5CF6" stroke-width="2" opacity=".5"/>
    <line x1="88" y1="5" x2="88" y2="28" stroke="${w >= 1 ? c : '#C4B5FD'}" stroke-width="2"/>
    ${w >= 1 ? `<circle cx="88" cy="44" r="16" stroke="${c}" stroke-width="2" fill="rgba(255,255,255,.5)"/>` : ''}
    ${w >= 2 ? `<line x1="88" y1="60" x2="88" y2="115" stroke="${c}" stroke-width="2"/>` : ''}
    ${w >= 3 ? `<line x1="88" y1="76" x2="63" y2="97" stroke="${c}" stroke-width="2"/>` : ''}
    ${w >= 4 ? `<line x1="88" y1="76" x2="113" y2="97" stroke="${c}" stroke-width="2"/>` : ''}
    ${w >= 5 ? `<line x1="88" y1="115" x2="65" y2="150" stroke="${c}" stroke-width="2"/>` : ''}
    ${w >= 6 ? `<line x1="88" y1="115" x2="111" y2="150" stroke="${c}" stroke-width="2"/>` : ''}
  </svg>`;
}

async function skipToReveal() {
  if (done) return;
  closeModal(true);
  done = true;
  winSequence({ fast: true });
}

async function winSequence({ fast = false } = {}) {
  audio.play('bigwin');
  haptic([30, 50, 30, 60]);
  if (!fast) {
    const stage = $('#hangman-stage', api.root);
    stage.innerHTML = `
      <div class="hangman-win">
        <div class="hw-emoji">🪧</div>
        <div class="hw-word">${CONFIG.hangman.displayWord}</div>
        <p class="modal-text">You spelled it! The sign is ready to hang 💝</p>
      </div>`;
    particles.celebrate();
    await sleep(1800);
  } else {
    particles.celebrate();
  }

  await showModal({
    emoji: '🪧',
    title: 'Sign revealed!',
    html: `<p class="modal-text">The word is <b>${CONFIG.hangman.displayWord}</b> —<br>
           every clue is now complete! ✨</p>`,
    actions: [{ id: 'go', label: 'To the grand finale! 💝', class: 'btn-gold' }],
    dismissible: false,
  });
  api.complete({});
}
