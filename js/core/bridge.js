/**
 * Story bridge — cinematic clue reveals between games.
 * Inspired by the organic level-to-level flow of a linear adventure.
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, sleep, showScreen } from './ui.js';
import { state } from './storage.js';

function bridgeContent(gameId, payload = {}) {
  const meta = CONFIG.bridges[gameId];
  if (!meta) return null;

  if (gameId === 'candy' && payload.meal) {
    return {
      ...meta,
      emoji: payload.meal.emoji,
      reveal: payload.meal.name,
    };
  }
  if (gameId === 'sudoku') {
    const { month, day, year } = CONFIG.reveal.dateNumbers;
    return {
      ...meta,
      emoji: '📅',
      reveal: `${day} / ${month} / ${year}`,
    };
  }
  if (gameId === 'quiz') {
    return {
      ...meta,
      emoji: CONFIG.reveal.restaurantEmoji || '📍',
      reveal: CONFIG.reveal.restaurant,
    };
  }
  if (gameId === 'finale') {
    const meal = payload.meal || state.meal;
    return {
      ...meta,
      emoji: CONFIG.reveal.restaurantEmoji || '📍',
      reveal: CONFIG.reveal.restaurant,
      subtext: meal
        ? `Meal, place & date — all yours. Time still TBD ⏰`
        : meta.subtext,
    };
  }
  return meta;
}

/**
 * Full-screen bridge after a game win.
 * Resolves to 'continue' (next game) or 'menu'.
 */
export async function showBridge(gameId, payload = {}) {
  const content = bridgeContent(gameId, payload);
  if (!content) return 'menu';

  const idx = CONFIG.games.findIndex(g => g.id === gameId);
  const nextGame = idx >= 0 && idx + 1 < CONFIG.games.length ? CONFIG.games[idx + 1] : null;
  const progress = CONFIG.games.map((g, i) => ({
    done: i <= idx,
    label: g.emoji,
  }));

  await showScreen('screen-bridge');
  const root = $('#bridge-root');
  root.innerHTML = `
    <div class="bridge-stage">
      <div class="bridge-sparkles" aria-hidden="true">${'✨💗⭐'.split('').map((s, i) =>
    `<span class="bridge-spark" style="--i:${i}">${s}</span>`).join('')}</div>

      <p class="bridge-kicker">${content.kicker}</p>
      <div class="bridge-emoji" id="bridge-emoji">${content.emoji}</div>

      <div class="bridge-reveal-wrap">
        <div class="bridge-reveal" id="bridge-reveal">${content.reveal}</div>
      </div>

      <p class="bridge-sub">${content.subtext}</p>

      <div class="bridge-dots" aria-hidden="true">
        ${progress.map((p, i) => `<span class="bridge-dot ${p.done ? 'done' : ''}" style="--delay:${i * 0.08}s"></span>`).join('')}
      </div>

      <div class="bridge-actions">
        <button class="btn btn-gold btn-lg" id="bridge-continue" type="button">
          ${nextGame
    ? (content.nextLabel || `Continue → ${nextGame.emoji} ${nextGame.title}`)
    : (content.nextLabel || 'See the grand reveal ✨')}
        </button>
        ${nextGame ? `
        <button class="btn btn-ghost" id="bridge-menu" type="button">
          Take a breather ☕
        </button>` : `
        <button class="btn btn-ghost" id="bridge-menu" type="button">
          Back to menu
        </button>`}
      </div>
    </div>`;

  audio.play('win');
  particles.confetti(36);
  await sleep(180);

  const emojiEl = $('#bridge-emoji', root);
  const revealEl = $('#bridge-reveal', root);
  emojiEl?.classList.add('show');
  await sleep(520);
  revealEl?.classList.add('show');
  particles.hearts(6);

  return new Promise(resolve => {
    $('#bridge-continue', root)?.addEventListener('click', () => {
      audio.play('tap');
      resolve('continue');
    });
    $('#bridge-menu', root)?.addEventListener('click', () => {
      audio.play('tap');
      resolve('menu');
    });
  });
}
