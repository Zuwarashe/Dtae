/**
 * ============================================================
 *  GAME 2 — NUMBER GARDEN (Sudoku)
 *  Easy-but-not-trivial unique-solution puzzle.
 *  Four hidden cells (values 9, 7, 2, 6) are marked internally —
 *  on completion they explode into particles and reveal 9 / 7 / 26.
 * ============================================================
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, $$, sleep, gameHeader, bindGameChrome, showSkipButtons, haptic, showModal, closeModal, toast, shuffle, randInt } from '../core/ui.js';
import { unlockAchievement } from '../core/achievements.js';
import { state, saveState } from '../core/storage.js';

let api = null;
let solution = [];      // 9x9 solved values
let cells = [];         // 81 cell objects {r,c,given,val,notes,el,clue}
let selected = null;
let notesMode = false;
let hintsLeft = 0;
let mistakes = 0;
let done = false;
let dateRevealed = false;
const clueColors = CONFIG.sudoku.clueColors || {};

/* ============================================================
 * Entry
 * ========================================================== */
export function open(_api) {
  api = _api;
  selected = null; notesMode = false; mistakes = 0; done = false; dateRevealed = false;
  hintsLeft = CONFIG.sudoku.maxHints;
  generatePuzzle();
  render();
  if (api.skipToReveal) { skipToReveal(); return; }
  showIntro();
}

async function showIntro() {
  await showModal({
    emoji: '🔢',
    title: 'The Secret Date',
    html: `<p class="modal-text">A date is hiding inside this number garden 🌸<br><br>
           Fill the grid so every row, column and box<br>contains <b>1–9</b> exactly once.<br><br>
           Watch the <b>coloured date blocks</b> — they light up<br>as you place the secret numbers.<br>
           Solve it… and piece together the date!</p>`,
    actions: [{ id: 'go', label: 'Start solving 🧠', class: '' }],
  });
}

/* ============================================================
 * Puzzle generation (backtracking + uniqueness-checked digging)
 * ========================================================== */
function generatePuzzle() {
  // Retry until we get a puzzle whose empty cells include all clue digits
  for (let attempt = 0; attempt < 20; attempt++) {
    solution = solveBoard(Array.from({ length: 9 }, () => Array(9).fill(0)), true);
    const board = solution.map(row => [...row]);
    const holesTarget = 81 - CONFIG.sudoku.givens;

    // 1) Dig one cell per clue digit first, so 9,7,2,6 are player-filled
    const clueCells = [];
    for (const digit of CONFIG.sudoku.clueDigits) {
      const spots = shuffle(allCells().filter(([r, c]) =>
        solution[r][c] === digit && board[r][c] !== 0 && !clueCells.some(([cr, cc]) => cr === r && cc === c)));
      let placed = false;
      for (const [r, c] of spots) {
        board[r][c] = 0;
        if (countSolutions(board) === 1) { clueCells.push([r, c]); placed = true; break; }
        board[r][c] = solution[r][c];
      }
      if (!placed) break;
    }
    if (clueCells.length !== CONFIG.sudoku.clueDigits.length) continue;

    // 2) Keep digging random cells while the solution stays unique
    let holes = clueCells.length;
    for (const [r, c] of shuffle(allCells())) {
      if (holes >= holesTarget) break;
      if (board[r][c] === 0) continue;
      const keep = board[r][c];
      board[r][c] = 0;
      if (countSolutions(board) === 1) holes++;
      else board[r][c] = keep;
    }

    // Build cell objects
    cells = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      cells.push({
        r, c,
        given: board[r][c] !== 0,
        val: board[r][c],
        notes: new Set(),
        clue: clueCells.some(([cr, cc]) => cr === r && cc === c),
        el: null,
      });
    }
    return;
  }
  throw new Error('Could not generate puzzle');
}

const allCells = () => {
  const out = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) out.push([r, c]);
  return out;
};

/** Is placing v at (r,c) legal? */
function legal(b, r, c, v) {
  for (let i = 0; i < 9; i++) {
    if (b[r][i] === v || b[i][c] === v) return false;
  }
  const br = r - r % 3, bc = c - c % 3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
    if (b[br + i][bc + j] === v) return false;
  return true;
}

/** Backtracking solver. randomize=true → returns a random full solution. */
function solveBoard(input, randomize = false) {
  const b = input.map(row => [...row]);
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  function fill(pos) {
    if (pos === 81) return true;
    const r = (pos / 9) | 0, c = pos % 9;
    if (b[r][c] !== 0) return fill(pos + 1);
    for (const v of (randomize ? shuffle(digits) : digits)) {
      if (legal(b, r, c, v)) {
        b[r][c] = v;
        if (fill(pos + 1)) return true;
        b[r][c] = 0;
      }
    }
    return false;
  }
  fill(0);
  return b;
}

/** Count solutions (early-exits at 2). */
function countSolutions(input) {
  const b = input.map(row => [...row]);
  let count = 0;
  function walk(pos) {
    if (count >= 2) return;
    if (pos === 81) { count++; return; }
    const r = (pos / 9) | 0, c = pos % 9;
    if (b[r][c] !== 0) { walk(pos + 1); return; }
    for (let v = 1; v <= 9; v++) {
      if (legal(b, r, c, v)) {
        b[r][c] = v;
        walk(pos + 1);
        b[r][c] = 0;
        if (count >= 2) return;
      }
    }
  }
  walk(0);
  return count;
}

/* ============================================================
 * Rendering
 * ========================================================== */
function render() {
  api.root.innerHTML = `
    ${gameHeader('Number Garden', '🔢', { showSkip: showSkipButtons() })}
    <div class="sudoku-date-strip card-glass" id="s-date-strip">
      <p class="s-date-title">Decode the date</p>
      <div class="s-date-blocks" id="s-date-blocks"></div>
      <button class="btn btn-ghost s-reveal-date hidden" id="s-reveal-date" type="button">💡 Show me the date</button>
    </div>
    <div class="sudoku-hud">
      <span class="s-stat" id="s-mistakes">💗💗💗</span>
      <span class="s-stat" id="s-progress">0%</span>
    </div>
    <div class="sudoku-board card-glass" id="sudoku-board" aria-label="Sudoku grid"></div>
    <div class="sudoku-pad" id="sudoku-pad"></div>
    <div class="sudoku-tools">
      <button class="btn btn-ghost s-tool ${notesMode ? 'active' : ''}" id="s-notes" aria-pressed="false">✏️ Notes</button>
      <button class="btn btn-ghost s-tool" id="s-hint">💡 Hint <span id="s-hintn">×${hintsLeft}</span></button>
    </div>
    <div class="sudoku-date-banner hidden" id="s-banner"></div>`;

  bindGameChrome(api.root, {
    onBack: () => { audio.play('tap'); api.exit(); },
    onSkip: skipToReveal,
    showSkip: showSkipButtons(),
  });

  // Grid
  const board = $('#sudoku-board', api.root);
  cells.forEach(cell => {
    const el = document.createElement('button');
    el.className = 'scell' +
      (cell.given ? ' given' : '') +
      (cell.c % 3 === 2 && cell.c !== 8 ? ' box-r' : '') +
      (cell.r % 3 === 2 && cell.r !== 8 ? ' box-b' : '');
    el.setAttribute('aria-label', `Row ${cell.r + 1} column ${cell.c + 1}`);
    el.addEventListener('click', () => selectCell(cell));
    cell.el = el;
    board.appendChild(el);
    paintCell(cell);
  });

  // Number pad
  const pad = $('#sudoku-pad', api.root);
  for (let v = 1; v <= 9; v++) {
    const b = document.createElement('button');
    b.className = 'spad';
    b.dataset.v = v;
    b.innerHTML = `${v}<small></small>`;
    b.addEventListener('click', () => enterDigit(v));
    pad.appendChild(b);
  }
  const erase = document.createElement('button');
  erase.className = 'spad spad-erase';
  erase.textContent = '⌫';
  erase.setAttribute('aria-label', 'Erase');
  erase.addEventListener('click', () => eraseCell());
  pad.appendChild(erase);

  $('#s-notes', api.root).addEventListener('click', (e) => {
    notesMode = !notesMode;
    e.currentTarget.classList.toggle('active', notesMode);
    e.currentTarget.setAttribute('aria-pressed', notesMode);
    audio.play('click'); haptic(6);
  });
  $('#s-hint', api.root).addEventListener('click', useHint);
  $('#s-reveal-date', api.root).addEventListener('click', revealDateHint);

  renderDateBlocks();
  updateHud();
}

function renderDateBlocks() {
  const host = $('#s-date-blocks', api.root);
  if (!host) return;
  const blocks = CONFIG.sudoku.dateBlocks || [];
  const groups = [];
  blocks.forEach(b => {
    let g = groups.find(x => x.part === b.part);
    if (!g) { g = { part: b.part, label: b.label, items: [] }; groups.push(g); }
    g.items.push(b);
  });

  host.innerHTML = groups.map((g, gi) => `
    <div class="s-date-group">
      <span class="s-date-label">${g.label}</span>
      <div class="s-date-digits">
        ${g.items.map(b => {
    const lit = isBlockLit(b);
    return `<div class="s-date-block ${lit ? 'lit' : ''}" data-digit="${b.digit}" style="--block-color:${b.color}">${lit ? b.digit : '?'}</div>`;
  }).join('')}
      </div>
      ${gi < groups.length - 1 ? '<span class="s-date-sep">/</span>' : ''}
    </div>`).join('');
}

function isBlockLit(block) {
  if (dateRevealed) return true;
  const cell = cells.find(c => c.clue && solution[c.r][c.c] === block.digit);
  return cell && cell.val === block.digit;
}

function updateDateBlocks() {
  renderDateBlocks();
  const allLit = (CONFIG.sudoku.dateBlocks || []).every(isBlockLit);
  const btn = $('#s-reveal-date', api.root);
  if (btn && done && !allLit && !dateRevealed) btn.classList.remove('hidden');
}

async function revealDateHint() {
  dateRevealed = true;
  audio.play('special');
  renderDateBlocks();
  $('#s-reveal-date', api.root)?.classList.add('hidden');
  const { month, day, year } = CONFIG.reveal.dateNumbers;
  await showModal({
    emoji: '📅',
    title: 'Here\'s the date!',
    html: `<p class="modal-text">The numbers spell out:<br><br>
           <b style="font-size:28px;font-family:var(--font-display)">${day} / ${month} / ${year}</b><br><br>
           ${CONFIG.reveal.dateText}</p>`,
    actions: [{ id: 'ok', label: 'Got it! 💝', class: 'btn-gold' }],
  });
}

function paintCell(cell) {
  const { el, val, given, notes, clue } = cell;
  el.classList.toggle('filled', val !== 0 && !given);
  if (clue) {
    const col = clueColors[val] || clueColors[solution[cell.r][cell.c]];
    if (col) el.style.setProperty('--clue-color', col);
    el.classList.add('clue-cell');
  }
  if (val !== 0) {
    el.innerHTML = `<span class="s-val">${val}</span>`;
    el.classList.toggle('wrong', !given && val !== solution[cell.r][cell.c]);
  } else if (notes.size) {
    el.innerHTML = `<span class="s-notes">${[1,2,3,4,5,6,7,8,9]
      .map(n => `<i>${notes.has(n) ? n : ''}</i>`).join('')}</span>`;
    el.classList.remove('wrong');
  } else {
    el.innerHTML = '';
    el.classList.remove('wrong');
  }
}

function updateHud() {
  const correct = cells.filter(c => c.val === solution[c.r][c.c]).length;
  $('#s-progress', api.root).textContent = `${Math.round(correct / 81 * 100)}%`;
  const hearts = Math.max(0, 3 - mistakes);
  $('#s-mistakes', api.root).textContent = '💗'.repeat(hearts) + '🤍'.repeat(Math.min(mistakes, 3));
  // Remaining count per digit
  $$('.spad', api.root).forEach(b => {
    if (!b.dataset.v) return;
    const v = +b.dataset.v;
    const placed = cells.filter(c => c.val === v && c.val === solution[c.r][c.c]).length;
    b.querySelector('small').textContent = placed >= 9 ? '✓' : 9 - placed;
    b.classList.toggle('exhausted', placed >= 9);
  });
}

/* ============================================================
 * Interaction
 * ========================================================== */
function selectCell(cell) {
  if (done) return;
  selected = cell;
  audio.play('click'); haptic(4);
  highlight();
}

function highlight() {
  cells.forEach(c => c.el.classList.remove('sel', 'peer', 'same'));
  if (!selected) return;
  const { r, c, val } = selected;
  cells.forEach(cc => {
    const sameBox = ((cc.r / 3) | 0) === ((r / 3) | 0) && ((cc.c / 3) | 0) === ((c / 3) | 0);
    if (cc.r === r || cc.c === c || sameBox) cc.el.classList.add('peer');
    if (val !== 0 && cc.val === val) cc.el.classList.add('same');
  });
  selected.el.classList.add('sel');
}

function enterDigit(v) {
  if (done) return;
  if (!selected || selected.given) { audio.play('click'); return; }
  const cell = selected;

  if (notesMode) {
    if (cell.val !== 0) return;
    cell.notes.has(v) ? cell.notes.delete(v) : cell.notes.add(v);
    audio.play('click'); haptic(5);
    paintCell(cell);
    return;
  }

  if (cell.val === v) return;
  cell.val = v;
  cell.notes.clear();

  if (v === solution[cell.r][cell.c]) {
    audio.play('pop', { pitch: v % 5 }); haptic(8);
    cell.el.classList.add('placed');
    setTimeout(() => cell.el.classList.remove('placed'), 400);
    cleanNotesAround(cell, v);
  } else {
    mistakes++;
    state.stats.sudokuMistakes++;
    saveState();
    audio.play('wrong'); haptic([20, 30, 20]);
    cell.el.classList.add('wiggle');
    setTimeout(() => cell.el.classList.remove('wiggle'), 460);
    if (mistakes === 3) toast('Keep going!', 'No pressure — take your time 💗', '🫶');
  }
  paintCell(cell);
  highlight();
  updateHud();
  updateDateBlocks();
  checkComplete();
}

function eraseCell() {
  if (done || !selected || selected.given) return;
  selected.val = 0;
  selected.notes.clear();
  audio.play('click'); haptic(5);
  paintCell(selected);
  highlight();
  updateHud();
  updateDateBlocks();
}

/** Remove pencil-mark v from peers of a correctly placed cell. */
function cleanNotesAround(cell, v) {
  cells.forEach(cc => {
    const sameBox = ((cc.r / 3) | 0) === ((cell.r / 3) | 0) && ((cc.c / 3) | 0) === ((cell.c / 3) | 0);
    if ((cc.r === cell.r || cc.c === cell.c || sameBox) && cc.notes.has(v)) {
      cc.notes.delete(v);
      paintCell(cc);
    }
  });
}

function useHint() {
  if (done || hintsLeft <= 0) { audio.play('wrong'); return; }
  // Prefer the selected cell if it's empty/wrong, else a random one
  let target = (selected && !selected.given && selected.val !== solution[selected.r][selected.c])
    ? selected
    : cells.find(c => !c.given && c.val !== solution[c.r][c.c]);
  if (!target) return;
  hintsLeft--;
  $('#s-hintn', api.root).textContent = `×${hintsLeft}`;
  target.val = solution[target.r][target.c];
  target.notes.clear();
  audio.play('special'); haptic(12);
  paintCell(target);
  target.el.classList.add('placed');
  const r = target.el.getBoundingClientRect();
  particles.burstAt(r.left + r.width / 2, r.top + r.height / 2,
    { count: 8, kind: 'emoji', emoji: '✨', power: 3, gravity: 0.06, life: 0.9 });
  cleanNotesAround(target, target.val);
  updateHud();
  updateDateBlocks();
  checkComplete();
}

/* ============================================================
 * Completion — the date reveal
 * ========================================================== */
async function skipToReveal() {
  if (done) return;
  closeModal(true);
  cells.forEach(c => {
    c.val = solution[c.r][c.c];
    paintCell(c);
  });
  done = true;
  winSequence({ fast: true });
}

function checkComplete() {
  if (done) return;
  if (!cells.every(c => c.val === solution[c.r][c.c])) return;
  done = true;
  if (mistakes === 0) unlockAchievement('flawless-mind');
  winSequence();
}

async function winSequence({ fast = false } = {}) {
  audio.play('win');
  haptic([30, 50, 30, 50]);

  if (!fast) {
    cells.forEach((c, i) => {
      setTimeout(() => c.el.classList.add('wave'), (c.r + c.c) * 45);
    });
    await sleep(1100);

    const clueCells = cells.filter(c => c.clue);
    clueCells.forEach(c => c.el.classList.add('clue-glow'));
    audio.play('special');
    await sleep(1000);

    for (const c of clueCells) {
      const r = c.el.getBoundingClientRect();
      particles.burstAt(r.left + r.width / 2, r.top + r.height / 2, {
        count: 26, power: 5.5, kind: 'circle',
        colors: ['#F59E0B', '#FCD34D', '#EC4899', '#FFFFFF'], life: 1.3, gravity: 0.12,
      });
      particles.emojiBurst(r.left + r.width / 2, r.top + r.height / 2, '💥', 3, 3);
      c.el.classList.add('clue-burst');
      audio.play('pop', { pitch: 4 });
      haptic(25);
      await sleep(330);
    }
  } else {
    cells.filter(c => c.clue).forEach(c => c.el.classList.add('clue-burst'));
    particles.confetti(50);
  }

  const banner = $('#s-banner', api.root);
  banner.classList.remove('hidden');
  banner.innerHTML = `<span>9</span><b>/</b><span>7</span><b>/</b><span>26</span>`;
  audio.play('fanfare');
  if (!fast) particles.confetti(70);
  updateDateBlocks();
  await sleep(fast ? 200 : 1600);

  await showModal({
    emoji: '📅',
    title: 'Looks like you\'ve uncovered the date!',
    html: `
      <div class="sudoku-date-reveal">
        <div class="sdr-nums"><span>9</span><span class="sdr-slash">/</span><span>7</span><span class="sdr-slash">/</span><span>26</span></div>
        <p class="modal-text" style="margin-top:14px">Hmm… 9 / 7 / 26.<br>Now <i>that</i> looks like a date worth remembering 😏</p>
      </div>`,
    actions: [{ id: 'go', label: 'Continue the mystery ➜', class: 'btn-gold' }],
    dismissible: false,
  });
  api.complete({});
}
