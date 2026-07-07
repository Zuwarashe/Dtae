/**
 * Fixed top bar — background music on/off + 3 track choices.
 */
import { CONFIG } from '../config.js';
import { state, saveState } from './storage.js';
import { audio } from './audio.js';
import { $, $$, haptic } from './ui.js';

let built = false;

export function initMusicBar() {
  if (built) {
    syncMusicBar();
    return;
  }
  built = true;

  const bar = document.createElement('div');
  bar.id = 'music-bar';
  bar.className = 'music-bar';
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Background music');
  bar.innerHTML = `
    <button type="button" class="music-mute" id="music-mute" aria-label="Toggle background music">🔊</button>
    <span class="music-bar-label">Vibe</span>
    <div class="music-pills" id="music-pills"></div>`;

  document.body.appendChild(bar);

  $('#music-mute', bar).addEventListener('click', () => {
    audio.init();
    const on = !state.settings.music;
    state.settings.music = on;
    saveState();
    audio.setMusic(on);
    syncMusicBar();
    haptic(6);
  });

  const pills = $('#music-pills', bar);
  pills.innerHTML = CONFIG.audio.musicTracks.map(t => `
    <button type="button" class="music-pill" data-track="${t.id}" aria-pressed="false">
      <span class="mp-emoji">${t.emoji}</span>
      <span class="mp-label">${t.label}</span>
    </button>`).join('');

  $$('.music-pill', pills).forEach(btn => {
    btn.addEventListener('click', () => {
      audio.init();
      const id = btn.dataset.track;
      state.settings.music = true;
      saveState();
      audio.setMusicTrack(id);
      syncMusicBar();
      haptic(6);
    });
  });

  syncMusicBar();
}

export function syncMusicBar() {
  const bar = $('#music-bar');
  if (!bar) return;
  const on = state.settings.music;
  const track = state.settings.musicTrack || CONFIG.audio.musicTracks[0]?.id;

  $('#music-mute', bar).textContent = on ? '🔊' : '🔇';
  $('#music-mute', bar).setAttribute('aria-label', on ? 'Mute background music' : 'Play background music');

  $$('.music-pill', bar).forEach(btn => {
    const active = on && btn.dataset.track === track;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active);
  });
}

export function setMusicBarVisible(visible) {
  const bar = $('#music-bar');
  if (bar) bar.classList.toggle('hidden', !visible);
  document.body.classList.toggle('no-music-bar', !visible);
}
