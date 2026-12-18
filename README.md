# Fearless Draft Board

A browser-based League of Legends draft management tool built for **Category 2
(Macro Scouting & Draft Management System)** of the Cloud9 x JetBrains:
Sky's The Limit Hackathon 2026. It implements a **Modular Draft Organizer
supporting Fearless Draft rules**: champions picked in an earlier game of a
series are locked for both teams in every later game.

> **Sample data notice:** champion names and roles are factual game vocabulary.
> Every numeric score in this project is an illustrative sample value invented
> for demonstration. Nothing here is live or historical match data, and the
> tool makes no claim about real champion strength.

## Features

- **Full pro draft order** — 6 bans, 6 picks, 4 bans, 4 picks, with a turn
  banner and progress bar so coaches never lose track of whose move it is.
- **Fearless rules enforced automatically** — switching to the next game tab
  locks all 10 previously picked champions for both teams; locked champions
  are visibly badged and cannot be picked again.
- **Best-of-5 series management** — five game tabs, editable team names,
  per-game undo and reset.
- **Champion pool** — 156 champions with search, role filter, and an option
  to hide Fearless-locked champions.
- **Sample recommendation model** — top-3 suggested bans/picks with plain
  reasons (fills an open role, adds frontline, adds magic damage).
- **Draft summary** — both compositions and sample average scores at a glance.
- **Export / import** — save the whole series as JSON and share it with
  coaching staff; imports are strictly validated (draft order, duplicates,
  Fearless breaches and unknown champions are rejected with a reason, leaving
  the current series untouched). State also persists in `localStorage`.
- **Series integrity** — once a later game has started, earlier games become
  read-only, so Fearless locks can never be silently invalidated by an edit.
- **Zero dependencies** — plain HTML/CSS/JavaScript, no build step, works on
  phone and desktop.

## Run it

```bash
node server.js
# open http://127.0.0.1:4173
```

Or simply open `index.html` in any modern browser. Node.js 18+ is only needed
for the optional local server and the test suite:

```bash
npm test   # zero-dependency node:test suite (draft order, Fearless locks,
           # import validation, recommendations, static server)
```

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Bright, low-fatigue UI |
| `core.js` | Champion pool, draft state machine, Fearless locking, recommendations, import validation (shared by browser + Node tests) |
| `app.js` | Browser UI layer |
| `test.js` | Automated tests (`npm test`) |
| `server.js` | Zero-dependency local static server |
| `DEVPOST.md` | Draft Devpost submission text (English) |
| `VIDEO_SCRIPT.md` / `VIDEO_ASSETS.md` | Under-3-minute demo video script, storyboard, subtitles, demo data (`video/`) |
| `.idea/`, `.junie/` | JetBrains IDE / Junie project configuration |

## JetBrains tooling

JetBrains project configuration is prepared in `.idea/` (WebStorm) with Junie
guidelines in `.junie/guidelines.md`, as the hackathon rules encourage
committing these folders.

> **Honesty note (update before submitting):** as of 2026-12-19 this project
> has **not yet actually been opened or worked on in a JetBrains IDE, Junie,
> or Air** — no JetBrains tool is installed on the build machine. The config
> folders above are preparation, not evidence of use. Before submission the
> project must genuinely be opened/developed in a JetBrains tool, and this
> note replaced with an accurate description of that use.

## Disclaimer

Fan-made coaching tool. Not affiliated with or endorsed by Riot Games,
Cloud9, or JetBrains. League of Legends champion names belong to Riot Games;
no Riot artwork, assets, or data are included.
