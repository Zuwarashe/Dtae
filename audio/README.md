# /audio — optional sound files

The game synthesizes all sounds in-browser, so this folder can stay empty.

To replace sounds with your own royalty-free files:

- `music.mp3` — background music loop (picked up automatically).
- Any SFX file (e.g. `match.mp3`, `win.mp3`) — register it in
  `js/config.js` under `CONFIG.audio.sfxFiles`.

Available SFX names: `tap, click, swap, pop, match, special, wrong,
shuffle, place, letter, unlock, win, bigwin, fanfare`.
