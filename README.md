# 💝 Mystery Date

A polished, mobile-first web game — a surprise gift for a very special date.

Solve four mini-games, collect the clues, and reveal the surprise:
**📍 the restaurant · 📅 the date · 🍽️ the mystery meal**

| # | Game | Reveals |
|---|------|---------|
| 1 | 🍬 **Candy Match** — match-3 with cascades, combos & special candies | The mystery meal |
| 2 | 🔢 **Number Garden** — an easy-but-satisfying Sudoku | The date (9 / 7 / 26) |
| 3 | 👑 **Beyoncé Challenge** — music trivia + letter unscramble | The restaurant |
| 4 | 🐴 **Barn Makeover** — decorate Biscuit's dream barn | The final sign |

Built with **pure HTML5, CSS3 and ES6 modules** — no frameworks, no build tools,
no backend. Just static files.

---

## 🚀 Deploy to Netlify (30 seconds)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
2. Drag **this whole folder** onto the page
3. Done — share the link 💌

That's it. There is no build step; everything runs as-is.

> **Tip:** open the link on her phone in portrait mode for the intended experience.
> Works great installed to the home screen too.

### Run locally

Because the game uses ES modules, open it through any static server
(not `file://`):

```bash
# any one of these, from this folder:
python -m http.server 8000
npx serve .
```

Then visit `http://localhost:8000`.

### Before you share the gift

In [`js/config.js`](js/config.js), set preview features to **off** so the surprise stays locked:

```js
features: {
  unlockAllGames: false,
  showSkipButtons: false,
},
```

You can also toggle **Preview mode** in ⚙️ Settings while testing locally.

---

**Everything editable lives in one file: [`js/config.js`](js/config.js).**

| What | Where in `config.js` |
|------|----------------------|
| Restaurant name, date, final message | `CONFIG.reveal` |
| Meal options (and their secret candy colours) | `CONFIG.candy.types` |
| Candy win target / board size | `CONFIG.candy` |
| Sudoku difficulty (number of givens) & hints | `CONFIG.sudoku` |
| Quiz questions, answers, facts, YouTube links | `CONFIG.quiz.questions` |
| The secret word to unscramble | `CONFIG.quiz.secretWord` |
| Barn items, colours & the horse's name | `CONFIG.barn` |
| Achievements | `CONFIG.achievements` |

### Replacing the audio

All sounds are **synthesized in-browser** by default (zero asset files needed).
To use real audio instead:

1. Drop `music.mp3` into [`/audio`](audio/) → replaces the generated background loop.
2. Add SFX files (e.g. `audio/match.mp3`) and register them in `CONFIG.audio.sfxFiles`:
   ```js
   sfxFiles: { match: 'audio/match.mp3', win: 'audio/win.mp3' }
   ```
   Any sound not listed keeps its built-in synth version.

### Adding images

The game is fully emoji/CSS illustrated out of the box. Put any custom pictures in
[`/images`](images/) and reference them from CSS or `config.js`.

---

## 📁 Project structure

```
/
├── index.html            # single page, all screens
├── css/
│   ├── base.css          # design tokens, themes (light/dark), layout
│   ├── components.css    # buttons, cards, modals, toasts, menu
│   ├── animations.css    # shared keyframes
│   └── candy/sudoku/quiz/barn/ending.css   # per-game styles
├── js/
│   ├── config.js         # ⭐ ALL content & settings — edit me!
│   ├── main.js           # boot, menu, routing, settings, easter eggs
│   ├── core/
│   │   ├── storage.js    # autosave / continue (localStorage)
│   │   ├── audio.js      # synth SFX + music, file-override system
│   │   ├── particles.js  # confetti, fireworks, hearts, bursts
│   │   ├── ui.js         # screens, modals, toasts, haptics, helpers
│   │   └── achievements.js
│   └── games/
│       ├── candy.js      # match-3 engine
│       ├── sudoku.js     # generator + play
│       ├── quiz.js       # trivia + drag-and-drop scramble
│       ├── barn.js       # decorating game
│       └── ending.js     # cinematic finale
├── assets/               # (drop-in folder for extra assets)
├── audio/                # optional replacement sounds
├── images/               # optional custom images
└── README.md
```

## ✨ Features

- 📱 Mobile-first, portrait-optimised, landscape supported, 60 fps animations
- 💾 Automatic progress saving — close the tab and continue later
- 🏆 11 achievements (a few are secret… try tapping the title 👀)
- 🌙 Light & dark mode (auto-follows the system, switchable in ⚙️ Settings)
- 🔊 Mute buttons for SFX and music, vibration support, reduced-motion support
- 🎉 Confetti, fireworks, floating hearts and particle bursts everywhere it counts
- ♿ Focus states, ARIA labels, ≥44px touch targets

Made with 💝 — good luck on the date!
