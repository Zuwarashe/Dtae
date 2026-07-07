/**
 * ============================================================
 *  FINAL ENDING — the grand cinematic reveal
 *  Restaurant + Date + Meal, with confetti, hearts & fireworks.
 * ============================================================
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, sleep, showSkipButtons } from '../core/ui.js';
import { unlockAchievement } from '../core/achievements.js';
import { state, saveState } from '../core/storage.js';

let api = null;
let skipRequested = false;
let loveLoop = null;

export function open(_api) {
  api = _api;
  skipRequested = false;
  state.endingSeen = true;
  saveState();
  unlockAchievement('true-love');
  runSequence();
}

function skipToEnd(root) {
  skipRequested = true;
  $('#e-intro', root)?.classList.add('hidden');
  $('#e-card-place', root)?.classList.remove('hidden');
  $('#e-card-date', root)?.classList.remove('hidden');
  $('#e-card-meal', root)?.classList.remove('hidden');
  $('#e-final', root)?.classList.remove('hidden');
  $('#e-tap-hint', root)?.classList.add('hidden');
  $('#e-skip', root)?.classList.add('hidden');
  particles.celebrate();
  audio.play('fanfare');
}

/** Wait `ms`, but let an impatient tap or skip cut it short. */
function waitOrTap(ms) {
  return new Promise(resolve => {
    if (skipRequested) { resolve(); return; }
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.removeEventListener('pointerdown', finish);
      resolve();
    };
    setTimeout(finish, ms);
    window.addEventListener('pointerdown', finish, { once: true });
  });
}

async function runSequence() {
  const root = api.root;
  const meal = state.meal || { name: 'A chef\'s surprise', emoji: '🍽️' };

  root.innerHTML = `
    <div class="ending-stage" id="ending-stage">
      <div class="e-step" id="e-intro">
        <div class="e-heart">💝</div>
        <h2 class="e-line">Congratulations!</h2>
        <p class="e-sub">You solved every clue…</p>
      </div>

      <div class="e-cards" id="e-cards">
        <div class="e-card hidden" id="e-card-place">
          <div class="e-card-label">Your surprise date is at</div>
          <div class="e-card-emoji">📍</div>
          <div class="e-card-value">${CONFIG.reveal.restaurant}</div>
        </div>
        <div class="e-card hidden" id="e-card-date">
          <div class="e-card-label">On</div>
          <div class="e-card-emoji">📅</div>
          <div class="e-card-value">${CONFIG.reveal.dateText}</div>
        </div>
        <div class="e-card hidden" id="e-card-meal">
          <div class="e-card-label">Your mystery meal is</div>
          <div class="e-card-emoji">${meal.emoji}</div>
          <div class="e-card-value">${meal.name}</div>
        </div>
      </div>

      <div class="e-final hidden" id="e-final">
        <p class="e-message">${CONFIG.reveal.finalMessage}</p>
        <div class="e-actions">
          <button class="btn btn-gold btn-lg" id="e-replay">🔄 Play Again</button>
          <button class="btn btn-ghost btn-lg" id="e-menu">🏠 Back to menu</button>
        </div>
      </div>

      <p class="e-tap-hint" id="e-tap-hint">tap to continue</p>
      ${showSkipButtons() ? '<button class="btn-skip ending-skip" id="e-skip" type="button">Skip ⏭</button>' : ''}
    </div>`;

  $('#e-replay', root).addEventListener('click', () => { audio.play('tap'); api.playAgain(); });
  $('#e-menu', root).addEventListener('click', () => { audio.play('tap'); api.exit(); });
  $('#e-skip', root)?.addEventListener('click', () => { audio.play('tap'); skipToEnd(root); });

  // — Act 1: congratulations —
  audio.play('fanfare');
  particles.hearts(8);
  await waitOrTap(2600);
  if (skipRequested) { skipToEnd(root); return; }

  // — Act 2: the three clue cards —
  const beats = [
    { id: '#e-card-place', fx: () => { particles.confetti(80); audio.play('win'); } },
    { id: '#e-card-date', fx: () => { particles.fireworks(4); audio.play('win'); } },
    { id: '#e-card-meal', fx: () => { particles.hearts(14); audio.play('bigwin'); } },
  ];
  for (const beat of beats) {
    if (skipRequested) break;
    const card = $(beat.id, root);
    card.classList.remove('hidden');
    beat.fx();
    await waitOrTap(2400);
  }
  if (skipRequested) { skipToEnd(root); return; }

  // — Act 3: the message —
  $('#e-final', root).classList.remove('hidden');
  $('#e-tap-hint', root).classList.add('hidden');
  $('#e-skip', root)?.classList.add('hidden');
  particles.celebrate();
  audio.play('fanfare');

  // Keep the love flowing gently in the background
  loveLoop = setInterval(() => {
    if (!document.getElementById('ending-stage')) { clearInterval(loveLoop); return; }
    particles.hearts(3);
    if (Math.random() < 0.35) particles.fireworks(1);
  }, 3800);
}
