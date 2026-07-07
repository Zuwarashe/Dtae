# Beyoncé quiz song clips

**Folder:** `Dtae/audio/clips/`

You can drop files with **any download name** — the game also uses short symlink names like `halo.mp3`, `crazy-in-love.mp3`, etc.

The game plays a short hook when she answers a quiz question correctly, and you can pick any of three tracks as **background music** from the bar at the top of the screen.

---

## Copy-paste YouTube links

Open each link → download/trim the hook → save as the matching `.mp3` filename.

### 1. Crazy in Love
**Save as:** `crazy-in-love.mp3`  
**Trim from:** ~0:45 · **Length:** ~16 sec

```
https://www.youtube.com/watch?v=ViwtNLUqkMY
```

### 2. Single Ladies (Put a Ring on It)
**Save as:** `single-ladies.mp3`  
**Trim from:** ~0:30 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=4m1EFMoRFvY
```

### 3. Halo
**Save as:** `halo.mp3`  
**Trim from:** ~0:55 · **Length:** ~16 sec

```
https://www.youtube.com/watch?v=bnVUHWCynig
```

### 4. Formation
**Save as:** `formation.mp3`  
**Trim from:** ~0:40 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=WDZJPJV__bQ
```

### 5. Say My Name (Destiny's Child)
**Save as:** `say-my-name.mp3`  
**Trim from:** ~0:35 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=sQgd6MccwZc
```

### 6. Sweet Dreams (Beyoncé)
**Save as:** `sweet-dreams.mp3`  
**Trim from:** ~0:42 · **Length:** ~12 sec

```
https://www.youtube.com/watch?v=JlxByc0-V40
```

### 7. Run the World (Girls)
**Save as:** `run-the-world.mp3`  
**Trim from:** ~0:48 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=VBmMU_iwe6U
```

### 8. XO
**Save as:** `xo.mp3`  
**Trim from:** ~0:38 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=bGKbu1cK6S4
```

### 9. No Angel
**Save as:** `no-angel.mp3`  
**Trim from:** ~0:50 · **Length:** ~12 sec

```
https://www.youtube.com/watch?v=8zsNikBhI3g
```

### 10. BREAK MY SOUL
**Save as:** `break-my-soul.mp3`  
**Trim from:** ~0:44 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=NRdeUaO9ZDU
```

### 11. TEXAS HOLD 'EM
**Save as:** `texas-hold-em.mp3`  
**Trim from:** ~0:36 · **Length:** ~14 sec

```
https://www.youtube.com/watch?v=jCOX8DjuRAE
```

### 12. Love on Top
**Save as:** `love-on-top.mp3`  
**Trim from:** ~0:52 · **Length:** ~16 sec

```
https://www.youtube.com/watch?v=HoRknyoSB0c
```

---

## Quick checklist

| # | Filename | YouTube |
|---|----------|---------|
| 1 | `crazy-in-love.mp3` | https://www.youtube.com/watch?v=ViwtNLUqkMY |
| 2 | `single-ladies.mp3` | https://www.youtube.com/watch?v=4m1EFMoRFvY |
| 3 | `halo.mp3` | https://www.youtube.com/watch?v=bnVUHWCynig |
| 4 | `formation.mp3` | https://www.youtube.com/watch?v=WDZJPJV__bQ |
| 5 | `say-my-name.mp3` | https://www.youtube.com/watch?v=sQgd6MccwZc |
| 6 | `sweet-dreams.mp3` | https://www.youtube.com/watch?v=JlxByc0-V40 |
| 7 | `run-the-world.mp3` | https://www.youtube.com/watch?v=VBmMU_iwe6U |
| 8 | `xo.mp3` | https://www.youtube.com/watch?v=bGKbu1cK6S4 |
| 9 | `no-angel.mp3` | https://www.youtube.com/watch?v=8zsNikBhI3g |
| 10 | `break-my-soul.mp3` | https://www.youtube.com/watch?v=NRdeUaO9ZDU |
| 11 | `texas-hold-em.mp3` | https://www.youtube.com/watch?v=jCOX8DjuRAE |
| 12 | `love-on-top.mp3` | https://www.youtube.com/watch?v=HoRknyoSB0c |

---

## Trim with ffmpeg (after you download the full song)

```bash
cd audio/clips
ffmpeg -i "Crazy in Love.mp3" -ss 45 -t 16 -c copy crazy-in-love.mp3
```

Repeat for each file (change input name, start time `-ss`, and output filename).

If a clip is missing, the game still works — it just skips playback for that question.
