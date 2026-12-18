# Demo video assets — Fearless Draft Board (< 3 min)

Format (per user constraint): screen recording + AI English voice-over +
burned-in English subtitles. No face, no personal voice, no third-party
music, no Riot/Cloud9/JetBrains logos in frame. Upload publicly to YouTube
only with the account owner's authorization; paste the link into Devpost.

## Files in `video/`

| File | Purpose |
| --- | --- |
| `voiceover.txt` | Plain-text narration script, one paragraph per scene — feed to the TTS/AI voice tool |
| `subtitles.srt` | English subtitles timed to the storyboard below (2:40 total) — burn in or upload as captions |
| `demo-series.json` | Importable demo state: Game 1 complete, Game 2 at first pick with 10 Fearless-locked champions. Import via the app's **Import** button to jump straight to the locked-pool scene |
| `capture-screenshots.js` | Zero-dependency screenshot script (headless Chrome via DevTools protocol) |
| `screenshots/01-desktop-fresh.png` | Fresh board, desktop 1280×1000 |
| `screenshots/02-mobile-fresh.png` | Fresh board, phone 390×844 |
| `screenshots/03-game2-locked.png` | Game 2 pick phase, locked champions badged/disabled |

Regenerate screenshots (server must be running):

```bash
node server.js   # terminal 1
CHROME_BIN=/path/to/chrome node video/capture-screenshots.js
```

## Storyboard

| # | Time | On-screen action (exact clicks) | Subtitle / voice-over |
| --- | --- | --- | --- |
| 1 | 0:00–0:15 | Fresh board (Reset series first). Slow scroll over title, game tabs, both team panels. | "Fearless Draft turns every series into a resource puzzle. One missed lock can break a whole draft plan. This is Fearless Draft Board." |
| 2 | 0:15–0:40 | Game 1 ban phase: click Yasuo, Yone, Zed, Katarina, Akali, Fizz. Pause on the turn banner + progress bar each click. | "The board enforces the full pro draft order — six bans, six picks, four bans, four picks — and always shows whose move it is." |
| 3 | 0:40–1:05 | Pick phase: hover/scroll to Recommendations, then click Aatrox, Lee Sin, Ahri, Ashe, Braum, Jinx. Zoom the "sample model" tag. | "Recommendations explain themselves: fills an open role, adds frontline, adds magic damage. Scores are clearly labelled sample values." |
| 4 | 1:05–1:30 | Finish Game 1 (bans Orianna, Azir, Renekton, Sejuani; picks Nautilus, Vi, Sylas, K'Sante), then click the **Game 2** tab. Pause on "10 champions Fearless-locked". Shortcut: Import `video/demo-series.json` instead of clicking all 20. | "Finish game one, switch to game two — and all ten picked champions are automatically Fearless-locked for both teams." |
| 5 | 1:30–1:55 | Game 2: ban Corki, Taliyah, Rumble, Kalista, Varus, Rakan (skip if imported). In pick phase, try Aatrox — disabled with "Fearless locked" badge. Type "ah" in search, set role filter to Mid, toggle "Hide locked". | "Locked champions are badged and cannot be picked again. Search and role filters keep the remaining pool one glance away." |
| 6 | 1:55–2:20 | Scroll to Fearless locked pool + Draft summary. Click **Export JSON**, show the downloaded file name. | "The locked pool and draft summary stay in sync, and the whole series exports as JSON to share with coaching staff." |
| 7 | 2:20–2:40 | Resize to phone width (or cut to `screenshots/02-mobile-fresh.png` recording), scroll the pool, end on the board. | "Zero install, zero dependencies, phone-friendly. Fearless Draft Board — draft sharper, never break a lock." |

## Production checklist

- [ ] Record at 1080p, browser zoom so champion names are readable
- [ ] Generate AI voice-over from `video/voiceover.txt`; check pronunciation of champion names
- [ ] Burn in `video/subtitles.srt` (re-time if the TTS pace differs); total runtime < 3:00
- [ ] No copyrighted music; no Riot/Cloud9/JetBrains logos; sample-data labels stay visible
- [ ] Upload publicly to YouTube (**requires account owner's authorization**)
- [ ] Paste the YouTube link into `DEVPOST.md` / the Devpost form
