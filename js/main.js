/**
 * ============================================================
 *  MYSTERY DATE — main orchestrator
 *  Loading → Menu → Games → Final reveal
 * ============================================================
 */
import { CONFIG } from './config.js';
import { state, loadState, saveState, resetProgress, completedCount, isPreviewMode, isFinaleComplete } from './core/storage.js';
import { audio } from './core/audio.js';
import { particles } from './core/particles.js';
import { unlockAchievement, achievementsListHTML } from './core/achievements.js';
import { $, $$, sleep, showScreen, showModal, closeModal, toast, haptic, randInt } from './core/ui.js';
import { showBridge } from './core/bridge.js';
import { initMusicBar, syncMusicBar, setMusicBarVisible } from './core/musicBar.js';

import * as candy from './games/candy.js';
import * as sudoku from './games/sudoku.js';
import * as quiz from './games/quiz.js';
import * as finale from './games/finale.js';

const GAME_MODULES = { candy, sudoku, quiz, finale };

/* ============================================================
 * Boot
 * ========================================================== */
loadState();
applyTheme();
particles.init($('#fx-canvas'));
spawnFloaters();
setMusicBarVisible(false);

// Audio needs a user gesture — init on the first interaction anywhere.
const initAudio = () => {
  audio.init();
  initMusicBar();
};
window.addEventListener('pointerdown', initAudio, { once: true });
window.addEventListener('keydown', initAudio, { once: true });

runLoading();

/* ============================================================
 * Loading screen
 * ========================================================== */
async function runLoading() {
  const name = CONFIG.reveal.playerName;
  const sub = $('#loading-sub');
  if (sub && name) sub.textContent = `Made for ${name}, with love 💝`;
  const tips = [
    'Warming up the confetti cannons…',
    'Hiding the clues…',
    'Tuning the Beyoncé playlist…',
    'Polishing the candies…',
    'Shhh… it\'s a secret…',
  ];
  const fill = $('#loading-fill');
  const tip = $('#loading-tip');
  for (let i = 0; i <= 4; i++) {
    tip.textContent = tips[i];
    fill.style.width = `${(i + 1) * 20}%`;
    await sleep(420);
  }
  await sleep(250);
  unlockAchievement('first-steps');
  setMusicBarVisible(true);
  if (completedCount() === 0 && !state.storyWelcomed) {
    await showWelcome();
  } else {
    goToMenu();
  }
}

async function showWelcome() {
  state.storyWelcomed = true;
  saveState();
  const name = CONFIG.reveal.playerName;
  const greeting = name ? `Hey ${name}…` : 'Hey you…';
  const res = await showModal({
    emoji: '💌',
    title: 'A little surprise awaits',
    html: `<p class="modal-text">${greeting}<br><br>
           I made this tiny adventure just for you.<br>
           Four sweet games hide four secret clues —<br>
           and together they reveal a very special date 💝<br><br>
           <i>Ready to begin?</i></p>`,
    actions: [
      { id: 'start', label: '✨ Start the adventure', class: 'btn-gold' },
      { id: 'menu', label: 'Peek at the menu first', class: 'btn-ghost' },
    ],
    dismissible: false,
  });
  if (res === 'start') {
    audio.init();
    initMusicBar();
    audio.setMusic(true);
    await showModal({
      emoji: '🎵',
      title: 'Pick your vibe',
      html: `<p class="modal-text">There's a music bar at the top — tap a song anytime to set the mood while you play.<br><br>Hit 🔊 if you want to mute or unmute.</p>`,
      actions: [{ id: 'go', label: 'Got it', class: 'btn-gold' }],
      dismissible: false,
    });
    launchGame('candy');
    return;
  }
  goToMenu();
}

/* ============================================================
 * Main menu
 * ========================================================== */
function goToMenu(unlockedJustNow = null) {
  renderMenu(unlockedJustNow);
  showScreen('screen-menu');
}

function renderMenu(unlockedJustNow = null) {
  const done = completedCount();
  const preview = isPreviewMode();

  // Preview mode banner + quick-jump buttons
  let previewEl = $('#menu-preview');
  if (!previewEl) {
    previewEl = document.createElement('div');
    previewEl.id = 'menu-preview';
    $('#game-grid').before(previewEl);
    previewEl.addEventListener('click', (e) => {
      const gameBtn = e.target.closest('[data-preview-game]');
      if (gameBtn) {
        audio.play('tap'); haptic();
        launchGame(gameBtn.dataset.previewGame, { skipToReveal: true });
        return;
      }
      if (e.target.closest('#btn-preview-ending')) {
        audio.play('fanfare');
        if (!state.meal) {
          state.meal = CONFIG.candy.types[0].meal;
          saveState();
        }
        launchGame('finale', { skipToReveal: true });
      }
    });
  }
  if (preview) {
    previewEl.innerHTML = `
      <div class="preview-banner card-glass">
        <strong>Preview mode</strong> — all games unlocked.
        Tap any game, or use <strong>Skip ⏭</strong> inside to jump to its reveal.
      </div>
      <div class="menu-preview-actions">
        ${CONFIG.games.map(g => `
          <button class="btn-preview" data-preview-game="${g.id}">
            ${g.emoji} ${g.title}
          </button>`).join('')}
        <button class="btn-preview btn-preview-ending" id="btn-preview-ending">
          ✨ Preview grand finale
        </button>
      </div>`;
    previewEl.classList.remove('hidden');
  } else {
    previewEl.innerHTML = '';
    previewEl.classList.add('hidden');
  }

  // Progress band
  const name = CONFIG.reveal.playerName;
  $('#menu-sub').textContent = name
    ? `${name}, solve every game to reveal your surprise 💝`
    : 'Solve every game to reveal your surprise 💝';
  $('#progress-count').textContent = `${done} / ${CONFIG.games.length}`;
  $('#menu-progress-fill').style.width = `${(done / CONFIG.games.length) * 100}%`;

  // Clue chips
  $('#clue-row').innerHTML = CONFIG.games.map(g => {
    const solved = g.id === 'finale' ? isFinaleComplete() : !!state.completed[g.id];
    let label = g.clue;
    if (solved) {
      if (g.id === 'candy' && state.meal) label = `${state.meal.emoji} ${state.meal.name}`;
      if (g.id === 'sudoku') label = `📅 9 / 7 / 26`;
      if (g.id === 'quiz') label = `📍 ${CONFIG.reveal.restaurant}`;
      if (g.id === 'finale') label = `💝 Sign hung!`;
    }
    return `<span class="clue-chip ${solved ? 'solved' : ''}">${solved ? '🔓' : '🔒'} ${label}</span>`;
  }).join('');

  // Game cards
  const grid = $('#game-grid');
  grid.classList.add('stagger-in');
  grid.innerHTML = CONFIG.games.map((g, i) => {
    const isDone = g.id === 'finale' ? isFinaleComplete() : !!state.completed[g.id];
    const isUnlocked = preview || i < state.unlocked;
    const isNext = isUnlocked && !isDone && i === Math.min(state.unlocked, CONFIG.games.length) - 1;
    const justUnlocked = unlockedJustNow === g.id;
    const status = isDone ? '✅' : isUnlocked ? '▶️' : '🔒';
    const tag = isUnlocked ? g.tagline : 'Complete the previous game to unlock';
    return `
      <button class="game-card ${isUnlocked ? '' : 'locked'} ${isDone ? 'done' : ''} ${isNext && !isDone ? 'next-up' : ''} ${justUnlocked ? 'just-unlocked' : ''}"
              data-game="${g.id}" ${isUnlocked ? '' : 'aria-disabled="true"'}>
        <div class="gc-emoji">${g.emoji}</div>
        <div class="gc-body">
          <div class="gc-num">GAME ${i + 1}</div>
          <div class="gc-title">${g.title}</div>
          <div class="gc-tag">${tag}</div>
        </div>
        <div class="gc-status">${status}</div>
      </button>`;
  }).join('');

  // Card interactions
  $$('.game-card', grid).forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.game;
      if (card.classList.contains('locked')) {
        card.classList.remove('wiggle'); void card.offsetWidth; card.classList.add('wiggle');
        audio.play('wrong'); haptic(30);
        toast('Still locked!', 'Solve the previous mystery first 🕵️‍♀️', '🔒');
        return;
      }
      audio.play('tap'); haptic();
      launchGame(id);
    });
  });

  // Big reveal button appears once everything is solved (or in preview mode)
  $('#btn-ending').classList.toggle('hidden', !preview && done < CONFIG.games.length);

  // Prominent "continue the story" when the next game is ready
  let continueEl = $('#menu-continue');
  if (!continueEl) {
    continueEl = document.createElement('button');
    continueEl.id = 'menu-continue';
    continueEl.className = 'btn btn-gold btn-lg menu-continue hidden';
    $('#game-grid').before(continueEl);
    continueEl.addEventListener('click', () => {
      const next = CONFIG.games.find((g, i) => {
        if (i >= state.unlocked) return false;
        if (g.id === 'finale') return !isFinaleComplete();
        return !state.completed[g.id];
      });
      if (next) {
        audio.play('tap'); haptic();
        launchGame(next.id);
      }
    });
  }
  const nextUp = CONFIG.games.find((g, i) => {
    if (i >= state.unlocked) return false;
    if (g.id === 'finale') return !isFinaleComplete();
    return !state.completed[g.id];
  });
  if (nextUp && done < CONFIG.games.length) {
    continueEl.textContent = `💫 Continue the story — ${nextUp.emoji} ${nextUp.title}`;
    continueEl.classList.remove('hidden');
  } else {
    continueEl.classList.add('hidden');
  }
}

/* ============================================================
 * Launching games & completion flow
 * ========================================================== */
async function launchGame(id, opts = {}) {
  const mod = GAME_MODULES[id];
  if (!mod) return;
  await showScreen(`screen-${id}`);
  mod.open({
    root: $(`#${id}-root`),
    exit: () => goToMenu(),
    complete: (payload) => onGameComplete(id, payload),
    skipToReveal: !!opts.skipToReveal,
  });
}

/** Called by a game when the player wins (after its own celebration). */
async function onGameComplete(id, payload = {}) {
  const wasCompleted = state.completed[id];
  state.completed[id] = true;

  if (id === 'candy' && payload.meal) state.meal = payload.meal;

  // Unlock the next game
  const idx = CONFIG.games.findIndex(g => g.id === id);
  let newlyUnlocked = null;
  if (!wasCompleted && idx + 1 < CONFIG.games.length && state.unlocked < idx + 2) {
    state.unlocked = idx + 2;
    newlyUnlocked = CONFIG.games[idx + 1].id;
  }
  saveState();

  // Per-game achievements
  const perGame = { candy: 'sweet-tooth', sudoku: 'puzzle-brain', quiz: 'queen-bey', finale: 'grand-finale' };
  if (perGame[id]) unlockAchievement(perGame[id]);

  const bridgeChoice = await showBridge(id, payload);

  if (bridgeChoice === 'continue' && idx + 1 < CONFIG.games.length) {
    if (newlyUnlocked) {
      audio.play('unlock');
      const next = CONFIG.games[idx + 1];
      toast('Next chapter unlocked!', `${next.emoji} ${next.title}`, '🔓');
      await sleep(500);
    }
    launchGame(CONFIG.games[idx + 1].id);
    return;
  }

  goToMenu(newlyUnlocked);

  if (newlyUnlocked) {
    await sleep(400);
    audio.play('unlock');
    const next = CONFIG.games[idx + 1];
    toast('New game unlocked!', `${next.emoji} ${next.title} is ready when you are`, '🔓');
  }

  if (completedCount() === CONFIG.games.length && id === 'finale') {
    await sleep(800);
    particles.confetti(40);
    toast('Date surprise complete!', 'Every clue is yours 💝', '✨');
  }
}

$('#btn-ending').addEventListener('click', () => {
  audio.play('fanfare');
  if (isFinaleComplete()) launchGame('finale', { skipToReveal: true });
  else launchGame(CONFIG.games.find(g => !state.completed[g.id] && g.id !== 'finale')?.id || 'finale');
});

/* ============================================================
 * Settings & achievements
 * ========================================================== */
$('#btn-settings').addEventListener('click', openSettings);
$('#btn-achievements').addEventListener('click', () => {
  audio.play('tap');
  showModal({
    emoji: '🏆', title: 'Achievements',
    html: achievementsListHTML(),
    actions: [{ id: 'ok', label: 'Close', class: 'btn-ghost' }],
  });
});

async function openSettings() {
  audio.play('tap');
  const s = state.settings;
  const themeLabel = { auto: '🌗 Auto', light: '☀️ Light', dark: '🌙 Dark' };
  showModal({
    emoji: '⚙️', title: 'Settings',
    html: `
      <div class="settings-list">
        <div class="settings-row">
          <div><div class="s-label">Sound effects</div><div class="s-hint">Pops, chimes & fanfares</div></div>
          <button class="toggle ${s.sound ? 'on' : ''}" id="set-sound" role="switch" aria-checked="${s.sound}" aria-label="Sound effects"></button>
        </div>
        <div class="settings-row">
          <div><div class="s-label">Background vibe</div><div class="s-hint">Use the music bar at the top to switch tracks</div></div>
          <span style="font-size:13px;font-weight:800;color:var(--pink);">${CONFIG.audio.musicTracks.find(t => t.id === (s.musicTrack || 'halo'))?.emoji || '💫'} ${CONFIG.audio.musicTracks.find(t => t.id === (s.musicTrack || 'halo'))?.label || 'Halo'}</span>
        </div>
        <div class="settings-row">
          <div><div class="s-label">Music</div><div class="s-hint">Dreamy background loop</div></div>
          <button class="toggle ${s.music ? 'on' : ''}" id="set-music" role="switch" aria-checked="${s.music}" aria-label="Music"></button>
        </div>
        <div class="settings-row">
          <div><div class="s-label">Vibration</div><div class="s-hint">Little buzzes on wins</div></div>
          <button class="toggle ${s.haptics ? 'on' : ''}" id="set-haptics" role="switch" aria-checked="${s.haptics}" aria-label="Vibration"></button>
        </div>
        <div class="settings-row">
          <div><div class="s-label">Theme</div><div class="s-hint">Tap to switch</div></div>
          <button class="btn btn-ghost" id="set-theme" style="min-height:44px;padding:8px 18px;">${themeLabel[s.theme]}</button>
        </div>
        <div class="settings-row">
          <div><div class="s-label">Preview mode</div><div class="s-hint">Unlock all games &amp; skip buttons</div></div>
          <button class="toggle ${s.previewMode ? 'on' : ''}" id="set-preview" role="switch" aria-checked="${s.previewMode}" aria-label="Preview mode"></button>
        </div>
        <div class="settings-row">
          <div><div class="s-label">Start over</div><div class="s-hint">Reset all game progress</div></div>
          <button class="btn btn-ghost" id="set-reset" style="min-height:44px;padding:8px 18px;">🔄 Reset</button>
        </div>
      </div>`,
    actions: [{ id: 'ok', label: 'Done', class: '' }],
  });

  const bindToggle = (id, key, onChange) => {
    $(`#${id}`).addEventListener('click', (e) => {
      const on = !state.settings[key];
      state.settings[key] = on;
      saveState();
      e.currentTarget.classList.toggle('on', on);
      e.currentTarget.setAttribute('aria-checked', on);
      audio.play('click'); haptic();
      if (onChange) onChange(on);
    });
  };
  bindToggle('set-sound', 'sound');
  bindToggle('set-music', 'music', (on) => {
    on ? audio.startMusic() : audio.stopMusic();
    syncMusicBar();
  });
  bindToggle('set-haptics', 'haptics', (on) => on && haptic(30));
  bindToggle('set-preview', 'previewMode', () => goToMenu());

  $('#set-theme').addEventListener('click', (e) => {
    const order = ['auto', 'light', 'dark'];
    const next = order[(order.indexOf(state.settings.theme) + 1) % order.length];
    state.settings.theme = next;
    saveState();
    applyTheme();
    e.currentTarget.textContent = themeLabel[next];
    audio.play('click');
    if (next === 'dark') unlockAchievement('night-owl');
  });

  $('#set-reset').addEventListener('click', async () => {
    closeModal();
    const res = await showModal({
      emoji: '🤔', title: 'Start the mystery over?',
      html: '<p class="modal-text">All game progress will be erased.<br>(Achievements are kept.)</p>',
      actions: [
        { id: 'yes', label: 'Yes, reset everything', class: 'btn-gold' },
        { id: 'no', label: 'Keep my progress', class: 'btn-ghost' },
      ],
    });
    if (res === 'yes') {
      resetProgress();
      goToMenu();
      toast('Fresh start!', 'The mystery awaits again 💝', '🔄');
    }
  });
}

/* ============================================================
 * Theme
 * ========================================================== */
function applyTheme() {
  const pref = state.settings.theme;
  const dark = pref === 'dark' || (pref === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ============================================================
 * Ambient floating hearts in the background
 * ========================================================== */
function spawnFloaters() {
  const host = $('#bg-floaters');
  const EMOJI = ['💗', '✨', '💜', '🩷', '⭐', '🫧'];
  setInterval(() => {
    if (document.hidden || host.children.length > 10) return;
    const el = document.createElement('span');
    el.className = 'floater';
    el.textContent = EMOJI[randInt(0, EMOJI.length - 1)];
    el.style.left = `${randInt(2, 96)}vw`;
    el.style.fontSize = `${randInt(14, 30)}px`;
    el.style.animationDuration = `${randInt(14, 26)}s`;
    host.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }, 2600);
}

/* ============================================================
 * Easter eggs 🥚
 * ========================================================== */
let titleTaps = 0;
$('#menu-title').addEventListener('click', () => {
  titleTaps++;
  haptic(8);
  if (titleTaps === 5) {
    titleTaps = 0;
    particles.hearts(16);
    audio.play('special');
    unlockAchievement('secret-heart');
    toast('You found a secret!', `I think you're amazing${CONFIG.reveal.playerName ? `, ${CONFIG.reveal.playerName}` : ''} 💌`, '🥚');
  }
});
