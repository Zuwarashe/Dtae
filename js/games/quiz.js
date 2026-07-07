/**
 * ============================================================
 *  GAME 3 — BEYONCÉ CHALLENGE
 *  Music trivia (no copyrighted audio — titles, years, emoji,
 *  fun facts). Each correct answer earns a letter. The letters
 *  unscramble into the restaurant name: HAPPY FOLKS.
 * ============================================================
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, $$, sleep, gameHeader, bindGameChrome, showSkipButtons, haptic, showModal, closeModal, toast, shuffle } from '../core/ui.js';
import { unlockAchievement } from '../core/achievements.js';
import { state, saveState } from '../core/storage.js';

const LETTERS = CONFIG.quiz.secretWord.replace(/\s/g, '').split(''); // H A P P Y F O L K S
const WORD_PARTS = CONFIG.quiz.secretWord.split(' ');                // ['HAPPY','FOLKS']

let api = null;
let queue = [];          // indices of questions still to ask
let qIndex = 0;          // how many asked so far (for display)
let earned = 0;          // letters earned
let missed = [];         // wrong first-round questions (recycled)
let perfect = true;      // all correct on first try?
let asked = 0;

export function open(_api) {
  api = _api;
  queue = CONFIG.quiz.questions.map((_, i) => i);
  earned = 0; missed = []; perfect = true; asked = 0;
  renderShell();
  if (api.skipToReveal) {
    skipToReveal();
    return;
  }
  showIntro().then(nextQuestion);
}

function renderShell() {
  api.root.innerHTML = `
    ${gameHeader('Beyoncé Challenge', '👑', { showSkip: showSkipButtons() })}
    <div class="quiz-topbar">
      <div class="quiz-count" id="quiz-count"></div>
      <div class="quiz-letters" id="quiz-letters" aria-label="Letters earned"></div>
    </div>
    <div class="quiz-now-playing hidden" id="quiz-now-playing" aria-live="polite"></div>
    <div id="quiz-stage"></div>`;
  bindGameChrome(api.root, {
    onBack: () => { audio.play('tap'); audio.stopClip(); api.exit(); },
    onSkip: skipToReveal,
    showSkip: showSkipButtons(),
  });
  window.__onClipPlay = (label) => {
    const el = $('#quiz-now-playing', api.root);
    if (el) { el.textContent = label; el.classList.remove('hidden'); }
  };
  window.__onClipStop = () => {
    const el = $('#quiz-now-playing', api.root);
    if (el) el.classList.add('hidden');
  };
  paintLetters();
}

async function skipToReveal() {
  closeModal(true);
  earned = LETTERS.length;
  paintLetters();
  winSequence({ fast: true });
}

async function showIntro() {
  await showModal({
    emoji: '👑',
    title: 'The Beyoncé Challenge',
    html: `<p class="modal-text">Time to prove you're a true member of the BeyHive 🐝<br><br>
           Every correct answer earns a <b>mystery letter</b>.<br>
           Collect all <b>${LETTERS.length}</b> letters to spell out<br>the place I'm taking you… 👀</p>`,
    actions: [{ id: 'go', label: 'Bring it on 🐝', class: '' }],
  });
}

/* ---------- letter rack in the top bar ---------- */
function paintLetters() {
  const host = $('#quiz-letters', api.root);
  host.innerHTML = LETTERS.map((L, i) =>
    `<span class="qletter ${i < earned ? 'earned' : ''}" title="${i < earned ? 'Unlocked' : 'Locked'}">${i < earned ? L : '·'}</span>`).join('');
  const count = $('#quiz-count', api.root);
  count.innerHTML = `⭐ <b>${earned}</b>/${LETTERS.length} letters`;
}

/* ============================================================
 * Question round
 * ========================================================== */
function nextQuestion() {
  if (earned >= LETTERS.length) { startScramble(); return; }
  if (queue.length === 0) {
    if (missed.length === 0) { startScramble(); return; } // safety
    queue = shuffle(missed);
    missed = [];
    toast('Encore round!', 'Let\'s retry the tricky ones 💪', '🔁');
  }
  const qi = queue.shift();
  asked++;
  renderQuestion(qi);
}

function renderQuestion(qi) {
  const q = CONFIG.quiz.questions[qi];
  const stage = $('#quiz-stage', api.root);
  const opts = shuffle(q.options.map((text, i) => ({ text, correct: i === q.answer })));

  stage.innerHTML = `
    <div class="quiz-card card stagger-in">
      <div class="q-num">QUESTION ${Math.min(asked, 99)}</div>
      <p class="q-text">${q.q}</p>
      <div class="q-options">
        ${opts.map((o, i) => `
          <button class="q-opt" data-correct="${o.correct}">
            <span class="q-opt-key">${'ABCD'[i]}</span> ${o.text}
          </button>`).join('')}
      </div>
      <div class="q-after hidden" id="q-after">
        <p class="q-fact" id="q-fact"></p>
        <div class="q-letter-pop hidden" id="q-letter-pop"></div>
        <div class="q-clip-bar hidden" id="q-clip-bar"></div>
        <button class="btn btn-lg" id="q-next">Next ➜</button>
      </div>
    </div>`;

  $$('.q-opt', stage).forEach(btn => {
    btn.addEventListener('click', () => answer(btn, qi));
  });
}

async function answer(btn, qi) {
  const stage = $('#quiz-stage', api.root);
  const correct = btn.dataset.correct === 'true';
  $$('.q-opt', stage).forEach(b => { b.disabled = true; });

  if (correct) {
    btn.classList.add('correct');
    audio.play('match', { pitch: earned }); haptic([10, 30, 15]);
    const r = btn.getBoundingClientRect();
    particles.burstAt(r.left + r.width / 2, r.top + r.height / 2,
      { count: 14, kind: 'emoji', emoji: ['🐝', '⭐', '✨'], power: 4.5, gravity: 0.1 });
    if (earned < LETTERS.length) {
      const letter = LETTERS[earned];
      earned++;
      paintLetters();
      audio.play('letter');
      const pop = $('#q-letter-pop', stage);
      if (pop) {
        pop.classList.remove('hidden');
        pop.innerHTML = `<span class="qlp-label">Letter unlocked!</span><span class="qlp-letter">${letter}</span>`;
        pop.classList.remove('show'); void pop.offsetWidth; pop.classList.add('show');
        floatLetter(letter, r.left + r.width / 2, r.top);
      }
    }
  } else {
    perfect = false;
    btn.classList.add('wrong-pick', 'wiggle');
    $$('.q-opt', stage).find(b => b.dataset.correct === 'true')?.classList.add('correct', 'reveal');
    audio.play('wrong'); haptic(35);
    missed.push(qi);
  }

  // Fun fact + song clip + next
  const after = $('#q-after', stage);
  const q = CONFIG.quiz.questions[qi];
  $('#q-fact', stage).textContent = `💡 ${q.fact}`;
  const clipBar = $('#q-clip-bar', stage);
  if (correct && q.clip) {
    clipBar.classList.remove('hidden');
    clipBar.innerHTML = `<span class="q-clip-pulse">🎵</span> Playing: <b>${q.clipLabel || 'Queen Bey'}</b>`;
    audio.playClip(q.clip, {
      start: q.clipStart ?? 0,
      duration: q.clipDuration ?? 14,
      label: q.clipLabel || '',
    });
  } else {
    clipBar?.classList.add('hidden');
  }
  after.classList.remove('hidden');
  $('#q-next', stage).textContent = correct
    ? (earned >= LETTERS.length ? 'Unscramble the secret! ✨' : 'Next ➜')
    : 'No stress — next ➜';
  $('#q-next', stage).addEventListener('click', () => { audio.stopClip(); audio.play('tap'); nextQuestion(); });
  after.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function floatLetter(letter, x, y) {
  const el = document.createElement('div');
  el.className = 'q-float-letter';
  el.textContent = letter;
  el.style.cssText = `left:${x}px;top:${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

/* ============================================================
 * Scramble round — drag the letters into place
 * ========================================================== */
let dragTile = null;
let dragMoved = false;

function startScramble() {
  if (perfect) unlockAchievement('perfect-diva');
  audio.play('unlock');
  particles.confetti(50);

  // Scrambled tiles (re-shuffle if it lands solved by accident)
  let tiles = shuffle(LETTERS);
  while (tiles.join('') === LETTERS.join('')) tiles = shuffle(LETTERS);

  const stage = $('#quiz-stage', api.root);
  stage.innerHTML = `
    <div class="quiz-card card">
      <div class="q-num">FINAL PUZZLE</div>
      <p class="q-text">You earned every letter! 🎉<br>Now unscramble the name of the place I'm taking you…</p>
      <div class="q-slots" id="q-slots">
        ${WORD_PARTS.map((word, w) => `
          <div class="q-slot-word">
            ${word.split('').map(() => `<div class="q-slot" data-slot></div>`).join('')}
          </div>`).join('<div class="q-slot-space">💝</div>')}
      </div>
      <div class="q-rack" id="q-rack">
        ${tiles.map(L => `<button class="q-tile" data-letter="${L}">${L}</button>`).join('')}
      </div>
      <p class="q-hint-line">Drag letters into the slots — or tap to place them.</p>
    </div>`;

  bindScramble();
}

function bindScramble() {
  const stage = $('#quiz-stage', api.root);
  const rack = $('#q-rack', stage);

  stage.querySelectorAll('.q-tile').forEach(tile => {
    tile.addEventListener('pointerdown', (e) => {
      dragTile = tile; dragMoved = false;
      tile.setPointerCapture(e.pointerId);
      tile.dataset.px = e.clientX; tile.dataset.py = e.clientY;
    });
    tile.addEventListener('pointermove', (e) => {
      if (dragTile !== tile) return;
      const dx = e.clientX - +tile.dataset.px, dy = e.clientY - +tile.dataset.py;
      if (!dragMoved && Math.hypot(dx, dy) < 9) return;   // drag threshold
      if (!dragMoved) {
        dragMoved = true;
        tile.classList.add('dragging');
        audio.play('click');
      }
      tile.style.transform = `translate(${dx}px, ${dy}px) scale(1.15)`;
    });
    tile.addEventListener('pointerup', (e) => {
      if (dragTile !== tile) return;
      dragTile = null;
      if (dragMoved) {
        tile.classList.remove('dragging');
        tile.style.transform = '';
        // Find what's under the finger
        tile.style.visibility = 'hidden';
        const under = document.elementFromPoint(e.clientX, e.clientY);
        tile.style.visibility = '';
        const slot = under?.closest('[data-slot]');
        const overRack = under?.closest('#q-rack');
        if (slot) placeTile(tile, slot);
        else if (overRack) returnToRack(tile);
        haptic(8);
      } else {
        // Simple tap: rack tile → first empty slot; slot tile → back to rack
        if (tile.parentElement.hasAttribute('data-slot')) returnToRack(tile);
        else {
          const empty = $$('.q-slot', stage).find(s => !s.querySelector('.q-tile'));
          if (empty) placeTile(tile, empty);
        }
      }
    });
  });

  function placeTile(tile, slot) {
    const existing = slot.querySelector('.q-tile');
    if (existing) rack.appendChild(existing);
    slot.appendChild(tile);
    tile.classList.add('snapped');
    setTimeout(() => tile.classList.remove('snapped'), 350);
    audio.play('place');
    checkSolved();
  }

  function returnToRack(tile) {
    if (tile.parentElement !== rack) {
      rack.appendChild(tile);
      audio.play('click');
    }
  }
}

function checkSolved() {
  const stage = $('#quiz-stage', api.root);
  const slots = $$('.q-slot', stage);
  if (!slots.every(s => s.querySelector('.q-tile'))) return;

  const guess = slots.map(s => s.querySelector('.q-tile').dataset.letter).join('');
  const target = LETTERS.join('');
  if (guess === target) {
    winSequence();
  } else {
    audio.play('wrong'); haptic([25, 40, 25]);
    const card = $('.quiz-card', stage);
    card.classList.add('wiggle');
    setTimeout(() => card.classList.remove('wiggle'), 500);
    toast('So close!', 'Try another arrangement 🔤', '🤏');
  }
}

async function winSequence({ fast = false } = {}) {
  const stage = $('#quiz-stage', api.root);
  if (!fast) {
    stage.innerHTML = `
      <div class="quiz-card card">
        <div class="q-reveal q-reveal-inline">
          <div class="q-reveal-name">${CONFIG.quiz.secretWord}</div>
        </div>
      </div>`;
    $$('.q-tile', stage).forEach((t, i) => {
      t.classList.add('solved');
      t.style.animationDelay = `${i * 70}ms`;
    });
    audio.play('bigwin');
    haptic([40, 60, 40, 60, 100]);
    await sleep(900);
    particles.celebrate();
    particles.fireworks(5);
    await sleep(1200);
  } else {
    audio.play('bigwin');
    particles.celebrate();
  }

  await showModal({
    emoji: '📍',
    title: 'You found the restaurant!',
    html: `
      <div class="q-reveal">
        <div class="q-reveal-name">${CONFIG.quiz.secretWord}</div>
        <p class="modal-text" style="margin-top:12px">
          We're going to <b>${CONFIG.reveal.restaurant}</b> 📍<br>
          Beyoncé would be proud of you, superstar ⭐
        </p>
      </div>`,
    actions: [{ id: 'go', label: 'Play the grand finale ➜', class: 'btn-gold' }],
    dismissible: false,
  });
  audio.stopClip();
  api.complete({});
}
