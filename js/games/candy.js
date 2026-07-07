/**
 * ============================================================
 *  GAME 1 — CANDY MATCH (match-3)
 *  8×8 board · cascades · combos · special candies · shuffle
 *  Each candy colour secretly maps to a meal — collect enough
 *  of one colour to reveal what she'll be eating.
 * ============================================================
 */
import { CONFIG } from '../config.js';
import { audio } from '../core/audio.js';
import { particles } from '../core/particles.js';
import { $, $$, sleep, gameHeader, bindGameChrome, showSkipButtons, haptic, floatText, randInt } from '../core/ui.js';
import { unlockAchievement } from '../core/achievements.js';

const N = CONFIG.candy.boardSize;
const TYPES = CONFIG.candy.types;
const TARGET = CONFIG.candy.collectTarget;

let api = null;
let grid = [];          // grid[r][c] = { type, special, el } | null
let counts = [];        // collected per type
let busy = false;
let won = false;
let selected = null;    // {r,c} tap-selected candy
let drag = null;
let cellPx = 0;
let boardEl = null;
let moves = 0;
let resizeObs = null;

/* ============================================================
 * Entry
 * ========================================================== */
export function open(_api) {
  api = _api;
  won = false; busy = false; selected = null; drag = null; moves = 0;
  counts = TYPES.map(() => 0);
  render();
  newBoard().then(() => {
    if (api.skipToReveal) { skipToReveal(); return; }
    showIntro();
  });
}

function render() {
  api.root.innerHTML = `
    ${gameHeader('Candy Match', '🍬', { showSkip: showSkipButtons() })}
    <div class="candy-meters card-glass" id="candy-meters"></div>
    <div class="candy-board-wrap">
      <div class="candy-board" id="candy-board" aria-label="Candy board"></div>
    </div>
    <p class="candy-hint">Swipe candies to match 3+ · collect <b>${TARGET}</b> of one kind!</p>`;

  bindGameChrome(api.root, {
    onBack: () => { audio.play('tap'); api.exit(); },
    onSkip: skipToReveal,
    showSkip: showSkipButtons(),
  });
  boardEl = $('#candy-board', api.root);
  renderMeters();
  bindInput();
  if (resizeObs) resizeObs.disconnect();
  resizeObs = new ResizeObserver(() => {
    if (boardEl?.clientWidth > 0) layoutBoard();
  });
  resizeObs.observe(boardEl);
  window.addEventListener('resize', layoutBoard);
}

async function skipToReveal() {
  if (won) return;
  const { closeModal } = await import('../core/ui.js');
  closeModal(true);
  won = true;
  winSequence(0, { fast: true });
}

function renderMeters() {
  const host = $('#candy-meters', api.root);
  const leader = counts.indexOf(Math.max(...counts));
  host.innerHTML = TYPES.map((t, i) => `
    <div class="cmeter ${counts[i] >= TARGET ? 'full' : ''} ${i === leader && counts[i] > 0 ? 'leader' : ''}">
      <span class="cm-emoji">${t.emoji}</span>
      <span class="cm-name">${t.meal.name}</span>
      <span class="cm-count">${Math.min(counts[i], TARGET)}</span>
      <div class="cm-bar"><div style="width:${Math.min(100, counts[i] / TARGET * 100)}%; background:${t.color}"></div></div>
    </div>`).join('');
}

async function showIntro() {
  const { showModal } = await import('../core/ui.js');
  await showModal({
    emoji: '🍬',
    title: 'The Mystery Meal',
    html: `<p class="modal-text">Every candy secretly hides a different meal!<br><br>
           Swipe to match <b>3 or more</b>.<br>
           Collect <b>${TARGET}</b> of one colour to reveal<br>
           what you'll be eating — sushi, pizza, burgers & more! 👀</p>`,
    actions: [{ id: 'go', label: 'Let\'s play! 🎮', class: '' }],
  });
}

/* ============================================================
 * Board setup & layout
 * ========================================================== */
async function newBoard() {
  boardEl.innerHTML = '';
  grid = Array.from({ length: N }, () => Array(N).fill(null));
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      let t;
      do { t = randInt(0, TYPES.length - 1); }
      while (createsMatch(r, c, t));
      grid[r][c] = makeCandy(t);
    }
  }
  await ensureBoardLayout();
  // place with a cute cascade-in
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const cell = grid[r][c];
      boardEl.appendChild(cell.el);
      setPos(cell, r, c, true);
      cell.el.style.transitionDelay = `${(r * N + c) * 6}ms`;
      cell.el.classList.add('spawn');
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cell.el.classList.remove('spawn');
        setTimeout(() => { cell.el.style.transitionDelay = ''; }, 600);
      }));
    }
  }
  if (!hasAnyMove()) reshuffle(false);
}

/** Wait until the board has real dimensions (screen may still be hidden on first paint). */
async function ensureBoardLayout() {
  for (let i = 0; i < 30; i++) {
    layoutBoard();
    if (cellPx > 0) return;
    await sleep(32);
  }
}

/** Would placing type t at (r,c) create an immediate match during setup? */
function createsMatch(r, c, t) {
  return (c >= 2 && grid[r][c - 1]?.type === t && grid[r][c - 2]?.type === t)
      || (r >= 2 && grid[r - 1][c]?.type === t && grid[r - 2][c]?.type === t);
}

function makeCandy(type, special = null) {
  const el = document.createElement('div');
  el.className = 'candy';
  applyLook(el, type, special);
  return { type, special, el };
}

function applyLook(el, type, special) {
  const t = TYPES[type] || {};
  el.dataset.type = type;
  el.className = `candy ${special ? 'sp-' + special : ''}`;
  if (special === 'color') {
    el.innerHTML = `<span class="c-inner">🌈</span>`;
    el.style.setProperty('--candy-color', '#A855F7');
  } else {
    el.innerHTML = `<span class="c-inner">${t.emoji}</span>`;
    el.style.setProperty('--candy-color', t.color);
  }
}

function layoutBoard() {
  if (!boardEl || !boardEl.isConnected) return;
  const w = boardEl.clientWidth;
  cellPx = w / N;
  boardEl.style.height = `${w}px`;
  boardEl.style.setProperty('--cell', `${cellPx}px`);
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++)
      if (grid[r]?.[c]) setPos(grid[r][c], r, c, true);
}

/** Move a candy element to grid position (r,c). */
function setPos(cell, r, c, instant = false) {
  cell.el.dataset.r = r;
  cell.el.dataset.c = c;
  if (instant) cell.el.classList.add('no-anim');
  cell.el.style.transform = `translate3d(${c * cellPx}px, ${r * cellPx}px, 0)`;
  if (instant) requestAnimationFrame(() => cell.el.classList.remove('no-anim'));
}

/* ============================================================
 * Input — swipe or tap-tap to swap
 * ========================================================== */
function bindInput() {
  boardEl.addEventListener('pointerdown', (e) => {
    if (busy || won) return;
    const el = e.target.closest('.candy');
    if (!el) return;
    drag = { x: e.clientX, y: e.clientY, r: +el.dataset.r, c: +el.dataset.c };
  });

  boardEl.addEventListener('pointermove', (e) => {
    if (!drag || busy || won) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) < 22) return;         // drag threshold
    const { r, c } = drag;
    drag = null;
    clearSelection();
    const horiz = Math.abs(dx) > Math.abs(dy);
    const r2 = horiz ? r : r + (dy > 0 ? 1 : -1);
    const c2 = horiz ? c + (dx > 0 ? 1 : -1) : c;
    if (r2 >= 0 && r2 < N && c2 >= 0 && c2 < N) attemptSwap({ r, c }, { r: r2, c: c2 });
  });

  boardEl.addEventListener('pointerup', (e) => {
    if (!drag || busy || won) { drag = null; return; }
    const { r, c } = drag;
    drag = null;
    // Tap-to-select flow
    if (selected && Math.abs(selected.r - r) + Math.abs(selected.c - c) === 1) {
      const a = selected; clearSelection();
      attemptSwap(a, { r, c });
    } else {
      clearSelection();
      selected = { r, c };
      grid[r][c]?.el.classList.add('selected');
      audio.play('click'); haptic(6);
    }
  });
}

function clearSelection() {
  if (selected) grid[selected.r][selected.c]?.el.classList.remove('selected');
  selected = null;
}

/* ============================================================
 * Swapping
 * ========================================================== */
async function attemptSwap(a, b) {
  const A = grid[a.r][a.c], B = grid[b.r][b.c];
  if (!A || !B) return;
  busy = true;
  audio.play('swap'); haptic(8);
  swapModel(a, b);
  setPos(A, b.r, b.c); setPos(B, a.r, a.c);
  await sleep(210);

  // Colour bomb activations
  if (A.special === 'color' || B.special === 'color') {
    moves++;
    await activateColorBomb(a, b, A, B);
    await resolveCascades();
    endOfTurn();
    return;
  }

  if (findMatches().size === 0) {
    // No match — swap back with a sad wiggle
    swapModel(a, b);
    setPos(A, a.r, a.c); setPos(B, b.r, b.c);
    audio.play('wrong');
    A.el.classList.add('wiggle'); B.el.classList.add('wiggle');
    setTimeout(() => { A.el.classList.remove('wiggle'); B.el.classList.remove('wiggle'); }, 460);
    await sleep(230);
    busy = false;
    return;
  }

  moves++;
  await resolveCascades({ r: b.r, c: b.c });
  endOfTurn();
}

function swapModel(a, b) {
  const tmp = grid[a.r][a.c];
  grid[a.r][a.c] = grid[b.r][b.c];
  grid[b.r][b.c] = tmp;
}

async function endOfTurn() {
  if (won) return;
  if (!hasAnyMove()) await reshuffle(true);
  busy = false;
}

/** Swapping a colour bomb clears every candy of the partner's colour. */
async function activateColorBomb(a, b, A, B) {
  const bomb = A.special === 'color' ? A : B;
  const other = bomb === A ? B : A;
  const set = new Set();
  const bombPos = bomb === A ? b : a;          // after swap, A sits at b
  set.add(`${bombPos.r},${bombPos.c}`);
  if (other.special === 'color') {
    // Double bomb — clear the whole board!
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) set.add(`${r},${c}`);
  } else {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      if (grid[r][c]?.type === other.type) set.add(`${r},${c}`);
  }
  audio.play('special'); haptic([20, 30, 40]);
  await clearSet(expandSpecials(set), [], 1);
  await dropAndRefill();
}

/* ============================================================
 * Match detection
 * ========================================================== */

/** Returns Set of "r,c" keys in any 3+ run (no special expansion). */
function findMatches() {
  const set = new Set();
  scanRuns((cells) => cells.forEach(k => set.add(k)));
  return set;
}

/**
 * Scan all horizontal & vertical runs of 3+. cb(keys[], isRow, type)
 */
function scanRuns(cb) {
  for (let r = 0; r < N; r++) {
    let run = 1;
    for (let c = 1; c <= N; c++) {
      const same = c < N && grid[r][c] && grid[r][c - 1] &&
        grid[r][c].type === grid[r][c - 1].type && grid[r][c].type >= 0;
      if (same) run++;
      else {
        if (run >= 3) cb(Array.from({ length: run }, (_, i) => `${r},${c - run + i}`), true, grid[r][c - 1].type);
        run = 1;
      }
    }
  }
  for (let c = 0; c < N; c++) {
    let run = 1;
    for (let r = 1; r <= N; r++) {
      const same = r < N && grid[r]?.[c] && grid[r - 1]?.[c] &&
        grid[r][c].type === grid[r - 1][c].type && grid[r][c].type >= 0;
      if (same) run++;
      else {
        if (run >= 3) cb(Array.from({ length: run }, (_, i) => `${r - run + i},${c}`), false, grid[r - 1][c].type);
        run = 1;
      }
    }
  }
}

/** Detailed match info: clear set + special candies to spawn. */
function analyzeMatches(swapCell) {
  const set = new Set();
  const runs = [];
  scanRuns((keys, isRow, type) => { runs.push({ keys, isRow, type }); keys.forEach(k => set.add(k)); });
  if (!set.size) return { set, spawns: [] };

  const spawns = [];
  const spawnedAt = new Set();
  const swapKey = swapCell ? `${swapCell.r},${swapCell.c}` : null;

  // Wrapped candy: cell present in both a row-run and a column-run
  const rowCells = new Set(), colCells = new Set();
  runs.forEach(run => run.keys.forEach(k => (run.isRow ? rowCells : colCells).add(k)));
  for (const k of rowCells) {
    if (colCells.has(k) && !spawnedAt.has(k)) {
      const [r, c] = k.split(',').map(Number);
      spawns.push({ r, c, special: 'wrapped', type: grid[r][c].type });
      spawnedAt.add(k);
    }
  }
  // Striped (4) and colour bomb (5+)
  for (const run of runs) {
    if (run.keys.length < 4) continue;
    const k = (swapKey && run.keys.includes(swapKey)) ? swapKey : run.keys[Math.floor(run.keys.length / 2)];
    if (spawnedAt.has(k)) continue;
    const [r, c] = k.split(',').map(Number);
    spawns.push({
      r, c,
      special: run.keys.length >= 5 ? 'color' : (run.isRow ? 'striped-v' : 'striped-h'),
      type: run.type,
    });
    spawnedAt.add(k);
  }
  return { set, spawns };
}

/** Expand a clear set through special candies (chain reactions). */
function expandSpecials(set) {
  const queue = [...set];
  while (queue.length) {
    const k = queue.pop();
    const [r, c] = k.split(',').map(Number);
    const cell = grid[r]?.[c];
    if (!cell) continue;
    const addKey = (rr, cc) => {
      if (rr < 0 || rr >= N || cc < 0 || cc >= N) return;
      const kk = `${rr},${cc}`;
      if (!set.has(kk) && grid[rr][cc]) { set.add(kk); queue.push(kk); }
    };
    if (cell.special === 'striped-h') for (let cc = 0; cc < N; cc++) addKey(r, cc);
    if (cell.special === 'striped-v') for (let rr = 0; rr < N; rr++) addKey(rr, c);
    if (cell.special === 'wrapped')
      for (let rr = r - 1; rr <= r + 1; rr++) for (let cc = c - 1; cc <= c + 1; cc++) addKey(rr, cc);
    if (cell.special === 'color') {
      const t = randInt(0, TYPES.length - 1);     // blasted bomb takes a random colour
      for (let rr = 0; rr < N; rr++) for (let cc = 0; cc < N; cc++)
        if (grid[rr][cc]?.type === t) addKey(rr, cc);
    }
  }
  return set;
}

/* ============================================================
 * Cascade resolution
 * ========================================================== */
async function resolveCascades(swapCell = null) {
  let depth = 0;
  while (true) {
    const { set, spawns } = analyzeMatches(swapCell);
    swapCell = null;
    if (!set.size) break;
    depth++;
    if (depth >= 2) comboText(depth);
    if (depth >= 4) unlockAchievement('combo-master');
    await clearSet(expandSpecials(set), spawns, depth);
    if (won) return;
    await dropAndRefill();
  }
}

/** Clear all cells in the set (with particles), spawn special candies. */
async function clearSet(set, spawns, depth) {
  audio.play('match', { pitch: depth - 1 });
  haptic(depth > 1 ? [10, 20, 15] : 10);
  const boardRect = boardEl.getBoundingClientRect();
  let i = 0;
  for (const k of set) {
    const [r, c] = k.split(',').map(Number);
    const cell = grid[r][c];
    if (!cell) continue;
    grid[r][c] = null;
    if (cell.type >= 0) counts[cell.type] = Math.min(counts[cell.type] + 1, TARGET + 99);
    if (cell.special) audio.play('special');

    cell.el.classList.add('clearing');
    // particles at candy centre (throttled so huge clears stay 60fps)
    if (i % 2 === 0 || set.size < 12) {
      const x = boardRect.left + (c + 0.5) * cellPx;
      const y = boardRect.top + (r + 0.5) * cellPx;
      particles.burstAt(x, y, {
        count: 5, power: 3, kind: 'circle',
        colors: [TYPES[cell.type]?.color || '#A855F7', '#FFFFFF'],
        life: 0.7, gravity: 0.1,
      });
    }
    const el = cell.el;
    setTimeout(() => el.remove(), 280);
    i++;
  }

  // Spawn earned specials in-place (colour bombs are type -1: they match nothing)
  for (const s of spawns) {
    if (grid[s.r][s.c]) continue;
    const cell = makeCandy(s.special === 'color' ? -1 : s.type, s.special);
    grid[s.r][s.c] = cell;
    boardEl.appendChild(cell.el);
    setPos(cell, s.r, s.c, true);
    cell.el.classList.add('spawn-special');
    setTimeout(() => cell.el.classList.remove('spawn-special'), 500);
  }

  renderMeters();
  checkWin();
  await sleep(300);
}

/** Gravity: drop candies into gaps, refill from the top. */
async function dropAndRefill() {
  for (let c = 0; c < N; c++) {
    let write = N - 1;
    for (let r = N - 1; r >= 0; r--) {
      if (grid[r][c]) {
        if (write !== r) {
          grid[write][c] = grid[r][c];
          grid[r][c] = null;
          setPos(grid[write][c], write, c);
        }
        write--;
      }
    }
    // Refill above
    let spawnRow = -1;
    for (let r = write; r >= 0; r--) {
      const cell = makeCandy(randInt(0, TYPES.length - 1));
      grid[r][c] = cell;
      boardEl.appendChild(cell.el);
      // start above the board, then fall in
      cell.el.classList.add('no-anim');
      cell.el.style.transform = `translate3d(${c * cellPx}px, ${spawnRow * cellPx - cellPx}px, 0)`;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        cell.el.classList.remove('no-anim');
        setPos(cell, r, c);
      }));
      spawnRow--;
    }
  }
  await sleep(340);
}

/* ============================================================
 * Combo text, win, shuffle
 * ========================================================== */
function comboText(depth) {
  const words = CONFIG.candy.comboWords;
  const word = words[Math.min(depth - 2, words.length - 1)];
  const r = boardEl.getBoundingClientRect();
  floatText(`${word} x${depth}`, r.left + r.width / 2, r.top + r.height * 0.35, {
    color: ['#EC4899', '#A855F7', '#F59E0B', '#F97316', '#EF4444'][Math.min(depth - 2, 4)],
    size: 26 + depth * 3,
  });
  audio.play('pop', { pitch: depth });
}

function checkWin() {
  if (won) return;
  const winner = counts.findIndex(n => n >= TARGET);
  if (winner === -1) return;
  won = true;
  winSequence(winner);
}

async function winSequence(typeIdx, { fast = false } = {}) {
  busy = true;
  const t = TYPES[typeIdx];
  audio.play('bigwin');
  haptic([30, 60, 30, 60, 80]);

  if (!fast) {
    await sleep(350);
    const boardRect = boardEl.getBoundingClientRect();
    const winners = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      if (grid[r][c]?.type === typeIdx) winners.push({ r, c, cell: grid[r][c] });
    winners.forEach(({ cell }) => cell.el.classList.add('win-pulse'));
    await sleep(600);
    for (const { r, c, cell } of winners) {
      cell.el.classList.add('clearing');
      particles.emojiBurst(
        boardRect.left + (c + 0.5) * cellPx,
        boardRect.top + (r + 0.5) * cellPx,
        t.emoji, 3, 4);
      audio.play('pop', { pitch: randInt(0, 5) });
      await sleep(45);
    }
    particles.celebrate();
    await sleep(700);
  } else {
    particles.celebrate();
  }

  // The reveal
  const { showModal } = await import('../core/ui.js');
  await showModal({
    emoji: '🍽️',
    title: 'Looks like you\'ll be eating…',
    html: `
      <div class="meal-reveal">
        <div class="mr-gift" id="mr-gift">🎁</div>
        <div class="mr-meal hidden" id="mr-meal">
          <div class="mr-emoji">${t.meal.emoji}</div>
          <div class="mr-name">${t.meal.name}</div>
          <div class="mr-sub">matched by your ${t.emoji} candies!</div>
        </div>
      </div>`,
    actions: [{ id: 'go', label: 'Continue the mystery ➜', class: 'btn-gold' }],
    dismissible: false,
  });
  api.complete({ meal: t.meal });
}

/* Reveal animation inside the modal: gift shakes then flips to the meal.
   Wired via MutationObserver so it works whenever the modal appears. */
new MutationObserver(() => {
  const gift = document.getElementById('mr-gift');
  if (gift && !gift.dataset.armed) {
    gift.dataset.armed = '1';
    setTimeout(() => {
      gift.classList.add('mr-pop');
      setTimeout(() => {
        gift.classList.add('hidden');
        const meal = document.getElementById('mr-meal');
        if (meal) meal.classList.remove('hidden');
        audio.play('win');
        particles.hearts(8);
      }, 900);
    }, 500);
  }
}).observe(document.body, { childList: true, subtree: true });

/* ---------- Move availability & shuffle ---------- */
function hasAnyMove() {
  const t = (r, c) => grid[r]?.[c]?.type;
  const sp = (r, c) => grid[r]?.[c]?.special;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (sp(r, c) === 'color') return true;
    for (const [dr, dc] of [[0, 1], [1, 0]]) {
      const r2 = r + dr, c2 = c + dc;
      if (r2 >= N || c2 >= N) continue;
      // simulate swap on types only
      const a = t(r, c), b = t(r2, c2);
      if (a === undefined || b === undefined || a === b) continue;
      swapModel({ r, c }, { r: r2, c: c2 });
      const found = findMatches().size > 0;
      swapModel({ r, c }, { r: r2, c: c2 });
      if (found) return true;
    }
  }
  return false;
}

async function reshuffle(announce) {
  if (announce) {
    const { toast } = await import('../core/ui.js');
    toast('No moves left!', 'Shuffling the candies…', '🔀');
    audio.play('shuffle');
  }
  busy = true;
  boardEl.classList.add('shuffling');
  await sleep(300);
  // Re-deal types in place (keep specials where they are)
  do {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const cell = grid[r][c];
      if (!cell || cell.special === 'color') continue;
      let ty;
      do { ty = randInt(0, TYPES.length - 1); } while (
        (c >= 2 && grid[r][c - 1]?.type === ty && grid[r][c - 2]?.type === ty) ||
        (r >= 2 && grid[r - 1][c]?.type === ty && grid[r - 2][c]?.type === ty));
      cell.type = ty;
      applyLook(cell.el, ty, cell.special);
    }
  } while (!hasAnyMove());
  boardEl.classList.remove('shuffling');
  busy = false;
}
