/**
 * After the Beyoncé quiz — pick Hangman or Barn Makeover for the final sign.
 */
import { CONFIG } from '../config.js';
import { audio } from './audio.js';
import { particles } from './particles.js';
import { $, showScreen } from './ui.js';
import { state, saveState } from './storage.js';

export async function showFinalChoice() {
  if (state.finalPick) return state.finalPick;

  await showScreen('screen-choice');
  const root = $('#choice-root');
  root.innerHTML = `
    <div class="choice-stage">
      <p class="choice-kicker">One last mystery…</p>
      <h2 class="choice-title">How do you want to reveal the sign?</h2>
      <p class="choice-sub">Pick your finale — both paths lead to the same sweet surprise 💝</p>

      <div class="choice-cards">
        <button class="choice-card" id="pick-hangman" type="button">
          <span class="choice-emoji">🔤</span>
          <span class="choice-name">Word Rescue</span>
          <span class="choice-desc">Guess the letters and spell out the secret word</span>
        </button>
        <button class="choice-card" id="pick-barn" type="button">
          <span class="choice-emoji">🐴</span>
          <span class="choice-name">Barn Makeover</span>
          <span class="choice-desc">Help ${CONFIG.barn.horseName} decorate and hang the sign</span>
        </button>
      </div>
    </div>`;

  particles.hearts(6);
  audio.play('unlock');

  return new Promise(resolve => {
    $('#pick-hangman', root).addEventListener('click', () => {
      audio.play('tap');
      state.finalPick = 'hangman';
      saveState();
      resolve('hangman');
    });
    $('#pick-barn', root).addEventListener('click', () => {
      audio.play('tap');
      state.finalPick = 'barn';
      saveState();
      resolve('barn');
    });
  });
}
