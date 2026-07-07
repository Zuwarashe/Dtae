/**
 * Storage — persistent save state via localStorage.
 * Everything the game remembers lives in `state`; call save() after mutating.
 */
import { CONFIG } from '../config.js';

/** Fresh default save. */
function defaults() {
  return {
    unlocked: 1,                       // how many games are playable (1..4)
    completed: {},                     // { candy: true, ... }
    meal: null,                        // { name, emoji } chosen by Candy Match
    achievements: [],                  // ids of earned achievements
    settings: {
      sound: true,
      music: true,
      musicTrack: 'halo',              // id from CONFIG.audio.musicTracks
      haptics: true,
      theme: 'auto',                   // 'auto' | 'light' | 'dark'
      previewMode: false,              // unlock all games + skip buttons
    },
    endingSeen: false,
    storyWelcomed: false,
    stats: { bestCombo: 0, sudokuMistakes: 0, quizFirstTryPerfect: false },
  };
}

export const state = defaults();

/** Load save from localStorage (merged over defaults so new fields appear). */
export function loadState() {
  try {
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (raw) {
      const saved = JSON.parse(raw);
      Object.assign(state, defaults(), saved);
      state.settings = { ...defaults().settings, ...(saved.settings || {}) };
      state.stats = { ...defaults().stats, ...(saved.stats || {}) };
    }
  } catch (e) {
    console.warn('Could not load save, starting fresh.', e);
  }
  return state;
}

/** Persist current state. */
export function saveState() {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save progress.', e);
  }
}

/** Wipe progress (keeps settings & achievements — it's a gift, be kind). */
export function resetProgress() {
  const keep = { settings: state.settings, achievements: state.achievements };
  Object.assign(state, defaults(), keep);
  saveState();
}

/** Count of completed games. */
export function completedCount() {
  let n = CONFIG.games.filter(g => g.id !== 'finale' && state.completed[g.id]).length;
  if (isFinaleComplete()) n++;
  return n;
}

/** Game 4 done. */
export function isFinaleComplete() {
  return !!state.completed.finale;
}

/** Preview mode — unlock all games and show skip buttons. */
export function isPreviewMode() {
  return CONFIG.features.unlockAllGames || state.settings.previewMode;
}
