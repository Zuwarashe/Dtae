/**
 * Particles — one full-screen canvas for confetti, fireworks,
 * floating hearts, sparkles and emoji bursts.
 * The RAF loop only runs while particles are alive (battery friendly).
 */

const PALETTE = ['#EC4899', '#A855F7', '#F59E0B', '#38BDF8', '#34D399', '#FB7185', '#FCD34D'];
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

class ParticleSystem {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.parts = [];
    this.running = false;
    this.w = 0; this.h = 0;
  }

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = window.innerWidth; this.h = window.innerHeight;
      canvas.width = this.w * dpr;
      canvas.height = this.h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);
  }

  /** Internal: add particle & ensure the loop is running. */
  add(p) {
    this.parts.push(p);
    if (!this.running) { this.running = true; requestAnimationFrame((t) => this.tick(t)); }
  }

  tick() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    const parts = this.parts;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= 0.016;
      if (p.life <= 0) { parts.splice(i, 1); continue; }

      p.vy += p.gravity;
      p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx; p.y += p.vy;
      p.rot += p.vr;

      // Firework rockets explode at apex
      if (p.kind === 'rocket' && (p.vy > -1.5 || p.life < 0.4)) {
        parts.splice(i, 1);
        this.burstAt(p.x, p.y, { count: 34, power: 6.5, gravity: 0.09, colors: [p.color, '#FFFFFF', PALETTE[(Math.random() * PALETTE.length) | 0]], kind: 'circle', life: 1.4 });
        continue;
      }

      const alpha = p.fade ? Math.min(1, p.life / p.fadeTime) : 1;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      if (p.kind === 'rect') {                    // confetti ribbon
        ctx.fillStyle = p.color;
        const squish = Math.sin(p.life * 9 + p.seed) * 0.6 + 0.6;
        ctx.fillRect(-p.size / 2, (-p.size * squish) / 2, p.size, p.size * squish);
      } else if (p.kind === 'circle' || p.kind === 'rocket') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'emoji') {
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji, 0, 0);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    if (parts.length) requestAnimationFrame(() => this.tick());
    else { this.running = false; ctx.clearRect(0, 0, this.w, this.h); }
  }

  /* ================= Emitters ================= */

  /** Radial burst at a point (CSS px). */
  burstAt(x, y, opts = {}) {
    const {
      count = 16, power = 4, gravity = 0.12, colors = PALETTE,
      kind = 'circle', emoji = '✨', size = null, life = 1.1, spread = Math.PI * 2, angle = -Math.PI / 2,
    } = opts;
    const n = reduceMotion() ? Math.min(4, count) : count;
    for (let i = 0; i < n; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = power * (0.4 + Math.random() * 0.8);
      this.add({
        x, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        vr: (Math.random() - 0.5) * 0.3,
        rot: Math.random() * Math.PI * 2,
        gravity, drag: 0.985,
        size: size || (kind === 'emoji' ? 16 + Math.random() * 14 : 5 + Math.random() * 6),
        color: colors[(Math.random() * colors.length) | 0],
        emoji: Array.isArray(emoji) ? emoji[(Math.random() * emoji.length) | 0] : emoji,
        kind, life: life * (0.7 + Math.random() * 0.6),
        fade: true, fadeTime: 0.45, seed: Math.random() * 10,
      });
    }
  }

  /** Confetti falling from the top of the screen. */
  confetti(count = 90) {
    const n = reduceMotion() ? 12 : count;
    for (let i = 0; i < n; i++) {
      this.add({
        x: Math.random() * this.w,
        y: -20 - Math.random() * this.h * 0.3,
        vx: (Math.random() - 0.5) * 1.6,
        vy: 1.5 + Math.random() * 2.4,
        vr: (Math.random() - 0.5) * 0.25,
        rot: Math.random() * Math.PI * 2,
        gravity: 0.02, drag: 0.995,
        size: 7 + Math.random() * 7,
        color: PALETTE[(Math.random() * PALETTE.length) | 0],
        kind: 'rect',
        life: 3 + Math.random() * 2.5,
        fade: true, fadeTime: 0.7, seed: Math.random() * 10,
      });
    }
  }

  /** Fireworks: rockets that rise then explode. */
  fireworks(count = 3) {
    const n = reduceMotion() ? 1 : count;
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        this.add({
          x: this.w * (0.2 + Math.random() * 0.6),
          y: this.h + 10,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -(9 + Math.random() * 3.5),
          vr: 0, rot: 0,
          gravity: 0.16, drag: 0.992,
          size: 4,
          color: PALETTE[(Math.random() * PALETTE.length) | 0],
          kind: 'rocket', life: 3, fade: false, fadeTime: 1, seed: 0,
        });
      }, i * (260 + Math.random() * 320));
    }
  }

  /** Floating hearts rising from the bottom. */
  hearts(count = 12) {
    const n = reduceMotion() ? 3 : count;
    const HEARTS = ['💖', '💕', '💗', '❤️', '💘'];
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        this.add({
          x: Math.random() * this.w,
          y: this.h + 20,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -(1.6 + Math.random() * 1.6),
          vr: (Math.random() - 0.5) * 0.04,
          rot: (Math.random() - 0.5) * 0.4,
          gravity: -0.004, drag: 0.999,
          size: 18 + Math.random() * 20,
          color: '#fff',
          emoji: HEARTS[(Math.random() * HEARTS.length) | 0],
          kind: 'emoji', life: 3.6, fade: true, fadeTime: 0.9, seed: 0,
        });
      }, i * 120);
    }
  }

  /** Emoji burst at a point — e.g. exploding candies. */
  emojiBurst(x, y, emoji, count = 8, power = 5) {
    this.burstAt(x, y, { count, power, kind: 'emoji', emoji, gravity: 0.14, life: 1.2 });
  }

  /** The works — for big wins. */
  celebrate() {
    this.confetti(110);
    this.fireworks(4);
    this.hearts(10);
  }
}

export const particles = new ParticleSystem();

/** Helper: burst from the centre of a DOM element. */
export function burstFromElement(el, opts = {}) {
  const r = el.getBoundingClientRect();
  particles.burstAt(r.left + r.width / 2, r.top + r.height / 2, opts);
}
