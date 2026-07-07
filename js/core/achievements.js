/**
 * Achievements — earn, persist and celebrate badges.
 */
import { CONFIG } from '../config.js';
import { state, saveState } from './storage.js';
import { toast, haptic } from './ui.js';
import { audio } from './audio.js';
import { particles } from './particles.js';

/** Unlock an achievement by id (no-op if already earned). */
export function unlockAchievement(id) {
  if (state.achievements.includes(id)) return false;
  const def = CONFIG.achievements.find(a => a.id === id);
  if (!def) return false;
  state.achievements.push(id);
  saveState();
  // Celebrate slightly after game events so it doesn't clash
  setTimeout(() => {
    toast(`Achievement: ${def.name}`, def.desc, def.emoji, 'toast-achievement');
    audio.play('letter');
    haptic([15, 40, 25]);
    particles.burstAt(window.innerWidth / 2, 70, { count: 14, kind: 'emoji', emoji: ['⭐', '✨'], power: 3.5, gravity: 0.08 });
  }, 350);
  return true;
}

export function hasAchievement(id) {
  return state.achievements.includes(id);
}

/** HTML for the achievements modal body. */
export function achievementsListHTML() {
  return `<div class="ach-list">
    ${CONFIG.achievements.map(a => {
      const got = state.achievements.includes(a.id);
      return `
        <div class="ach-item ${got ? '' : 'locked'}">
          <div class="a-emoji">${got ? a.emoji : '🔒'}</div>
          <div>
            <div class="a-name">${a.name}</div>
            <div class="a-desc">${got ? a.desc : '???'}</div>
          </div>
        </div>`;
    }).join('')}
  </div>`;
}
