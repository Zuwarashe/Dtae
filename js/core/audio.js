/**
 * Audio — tasteful UI sounds + background music.
 *
 * HOW TO REPLACE SOUNDS WITH YOUR OWN FILES:
 *   1. Drop `music.mp3` into /audio  → replaces the generated ambient loop.
 *   2. Add entries in CONFIG.audio.sfxFiles, e.g.  tap: 'audio/tap.mp3'
 *      → that file plays instead of the built-in synthesized sound.
 *
 * With no files present, everything is synthesized with the Web Audio API,
 * so the game ships silent-asset-free and still sounds great.
 */
import { CONFIG } from '../config.js';
import { state, saveState } from './storage.js';

class AudioManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.musicGain = null;
    this.fileSfx = {};        // name -> HTMLAudioElement (verified loadable)
    this.musicEl = null;      // HTMLAudio for music.mp3 if present
    this.musicTimer = null;   // scheduler for generative music
    this.bar = 0;
    this.started = false;
  }

  /** Must be called from a user gesture (tap) — browsers require it. */
  init() {
    if (this.ctx) { this.resume(); return; }
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = CONFIG.audio.sfxVolume;
      this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = CONFIG.audio.musicVolume;
      this.musicGain.connect(this.master);
      this.probeFiles();
      if (state.settings.music) this.startMusic();
    } catch (e) {
      console.warn('Audio unavailable', e);
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  /** Check for optional replacement files without blocking anything. */
  probeFiles() {
    for (const [name, src] of Object.entries(CONFIG.audio.sfxFiles || {})) {
      const el = new Audio();
      el.src = src;
      el.preload = 'auto';
      el.addEventListener('canplaythrough', () => { this.fileSfx[name] = el; }, { once: true });
    }
    const m = new Audio();
    m.src = CONFIG.audio.musicFile;
    m.loop = true;
    m.volume = CONFIG.audio.musicVolume;
    m.preload = 'auto';
    m.addEventListener('canplaythrough', () => {
      this.musicEl = m;
      // Swap generative music for the real file if music is playing
      if (this.musicTimer) { this.stopGenerative(); if (state.settings.music) m.play().catch(() => {}); }
    }, { once: true });
  }

  /* ================= SFX ================= */

  /**
   * Play a named sound effect.
   * opts.pitch — semitone-ish multiplier step for escalating combos.
   */
  play(name, opts = {}) {
    if (!state.settings.sound || !this.ctx) return;
    this.resume();
    const file = this.fileSfx[name];
    if (file) {
      const el = file.cloneNode();
      el.volume = CONFIG.audio.sfxVolume;
      el.play().catch(() => {});
      return;
    }
    const recipe = RECIPES[name];
    if (recipe) recipe(this, opts);
  }

  /** One synthesized tone. All times are relative seconds. */
  tone({ freq = 440, end = null, type = 'sine', dur = 0.15, vol = 0.5, delay = 0, attack = 0.005 }) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (end) osc.frequency.exponentialRampToValueAtTime(end, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  /* ================= MUSIC ================= */

  startMusic() {
    if (!this.ctx) return;
    if (this.musicEl) { this.musicEl.play().catch(() => {}); return; }
    if (this.musicTimer) return;
    this.bar = 0;
    this.scheduleBar();                       // play immediately
    this.musicTimer = setInterval(() => this.scheduleBar(), 3200);
  }

  stopMusic() {
    if (this.musicEl) this.musicEl.pause();
    this.stopGenerative();
  }

  stopGenerative() {
    if (this.musicTimer) { clearInterval(this.musicTimer); this.musicTimer = null; }
  }

  /** Generative placeholder music: soft dreamy chords + sparkles. */
  scheduleBar() {
    if (!this.ctx || !state.settings.music) return;
    const t = this.ctx.currentTime + 0.05;
    // Cmaj7 → Am9 → Fmaj7 → G6 (frequencies, gentle voicings)
    const CHORDS = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 261.63, 349.23, 440.0],
      [196.0, 246.94, 392.0, 440.0],
    ];
    const chord = CHORDS[this.bar % CHORDS.length];
    chord.forEach((f, i) => this.musicNote(f / 2, t + i * 0.03, 3.4, 0.05));
    // Sparkle melody note from C-pentatonic, most bars
    if (this.bar % 4 !== 3) {
      const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      const n = PENTA[Math.floor(Math.random() * PENTA.length)];
      this.musicNote(n, t + 0.8 + Math.random() * 1.6, 1.6, 0.035, 'triangle');
    }
    this.bar++;
  }

  musicNote(freq, t, dur, vol, type = 'sine') {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  }

  /* ================= Settings ================= */

  setSound(on) { state.settings.sound = on; saveState(); }
  setMusic(on) {
    state.settings.music = on;
    saveState();
    on ? this.startMusic() : this.stopMusic();
  }
}

/* ---------- Synth recipes for every game sound ---------- */
const RECIPES = {
  tap:     (a) => a.tone({ freq: 620, end: 350, type: 'triangle', dur: 0.07, vol: 0.25 }),
  click:   (a) => a.tone({ freq: 900, end: 700, type: 'sine', dur: 0.05, vol: 0.18 }),
  swap:    (a) => a.tone({ freq: 300, end: 520, type: 'triangle', dur: 0.1, vol: 0.25 }),
  pop:     (a, o) => {
    const p = 1 + (o.pitch || 0) * 0.14;
    a.tone({ freq: 420 * p, end: 880 * p, type: 'sine', dur: 0.12, vol: 0.4 });
    a.tone({ freq: 840 * p, end: 1400 * p, type: 'triangle', dur: 0.09, vol: 0.15, delay: 0.02 });
  },
  match:   (a, o) => {
    const p = Math.pow(1.1225, Math.min(o.pitch || 0, 8));      // rises with combo
    [523.25, 659.25, 783.99].forEach((f, i) =>
      a.tone({ freq: f * p, type: 'sine', dur: 0.18, vol: 0.3, delay: i * 0.045 }));
  },
  special: (a) => {
    [880, 1108.7, 1318.5, 1760].forEach((f, i) =>
      a.tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.22, delay: i * 0.05 }));
  },
  wrong:   (a) => {
    a.tone({ freq: 220, end: 160, type: 'sawtooth', dur: 0.18, vol: 0.12 });
    a.tone({ freq: 165, end: 120, type: 'sawtooth', dur: 0.2, vol: 0.1, delay: 0.05 });
  },
  shuffle: (a) => {
    for (let i = 0; i < 6; i++)
      a.tone({ freq: 300 + i * 90, type: 'triangle', dur: 0.08, vol: 0.12, delay: i * 0.045 });
  },
  place:   (a) => {
    a.tone({ freq: 240, end: 180, type: 'sine', dur: 0.12, vol: 0.4 });
    a.tone({ freq: 660, end: 990, type: 'triangle', dur: 0.1, vol: 0.2, delay: 0.04 });
  },
  letter:  (a) => {
    a.tone({ freq: 987.77, type: 'sine', dur: 0.25, vol: 0.3 });
    a.tone({ freq: 1975.5, type: 'sine', dur: 0.2, vol: 0.12, delay: 0.03 });
  },
  unlock:  (a) => {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      a.tone({ freq: f, type: 'triangle', dur: 0.25, vol: 0.25, delay: i * 0.06 }));
  },
  win:     (a) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      a.tone({ freq: f, type: 'triangle', dur: 0.3, vol: 0.3, delay: i * 0.11 }));
    a.tone({ freq: 1046.5, type: 'sine', dur: 0.6, vol: 0.25, delay: 0.44 });
  },
  bigwin:  (a) => {
    const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    seq.forEach((f, i) => a.tone({ freq: f, type: 'triangle', dur: 0.32, vol: 0.3, delay: i * 0.13 }));
    seq.forEach((f, i) => a.tone({ freq: f / 2, type: 'sine', dur: 0.32, vol: 0.18, delay: i * 0.13 }));
    a.tone({ freq: 1568, type: 'sine', dur: 1.0, vol: 0.22, delay: 0.91 });
  },
  fanfare: (a) => {
    [392, 392, 392, 523.25, 659.25, 783.99].forEach((f, i) =>
      a.tone({ freq: f, type: 'square', dur: 0.22, vol: 0.1, delay: i * 0.15 }));
    [784, 784, 784, 1046.5, 1318.5, 1568].forEach((f, i) =>
      a.tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.2, delay: i * 0.15 }));
  },
};

export const audio = new AudioManager();
