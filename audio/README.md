# /audio — optional sound files

The game synthesizes all sounds in-browser, so this folder can stay empty.

## Beyoncé quiz clips (important)

**See:** [`audio/clips/README.md`](clips/README.md)  
Full path: `Dtae/audio/clips/README.md`

That file has every **YouTube link** + the exact **filename** to save each song as.

---

To replace other sounds with your own files:

- `music.mp3` — background music loop (picked up automatically).
- Any SFX file (e.g. `match.mp3`, `win.mp3`) — register it in
  `js/config.js` under `CONFIG.audio.sfxFiles`.

Available SFX names: `tap, click, swap, pop, match, special, wrong,
shuffle, place, letter, unlock, win, bigwin, fanfare`.
