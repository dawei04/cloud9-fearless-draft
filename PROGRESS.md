# PROGRESS — Cloud9 x JetBrains submission

Deadline: 2027-01-13 03:00 Beijing time (2027-01-12 11:00 PT).
Category 2 (LoL), Modular Draft Organizer supporting Fearless Draft.
User cannot record voice or appear on camera; Muse completes everything
that can be done without impersonation. Open Agentic Web Challenge is
dropped for submission (official rules require the entrant's own narration,
not AI-generated).

## Official requirements (verified 2026-12-19, cloud9.devpost.com/rules)

- Build with at least one JetBrains tool (IDE / Air / Junie).
- Public open-source repo (GitHub/GitLab/Bitbucket) with license file;
  committing `.idea`, `.junie`, or `.air` encouraged as evidence.
- English text description + methodology write-up.
- Working demo link (website) or judge-accessible build.
- Demo video < 3 min, shows project functioning, publicly on YouTube,
  no third-party trademarks/copyrighted music without permission.
- Optional bonus: AI workflow story (`AI_SHOWCASE.md`).

## Done

- [x] Working app: Bo5 series, pro draft order (6B/6P/4B/4P), Fearless
      locking across games, 156-champion pool with search/role filter,
      sample recommendations with reasons, summary, export/import JSON,
      localStorage persistence. Sample scores labelled everywhere.
- [x] English README, MIT LICENSE, DEVPOST.md draft, VIDEO_SCRIPT.md
      (AI voice-over + subtitles, no face/personal voice).
- [x] `.idea/` WebStorm project config and `.junie/guidelines.md`.
- [x] Verified: `node --check` passes; local server serves index/app/css
      with HTTP 200; 156 unique champions; draft sequence = 20 steps
      (10 bans, 10 picks, 5 per side).
- [x] 2026-12-19 overnight pass (no accounts, no uploads, no spending):
  - Extracted pure rules into `core.js` (browser + Node shared, IIFE-wrapped
    so its top-level consts cannot collide with `app.js` — a real bug caught
    by headless-Chrome screenshots: pool rendered empty before the fix).
  - Series integrity: earlier games become read-only once a later game has
    actions (undo/reset/choose blocked with an on-screen explanation), so
    Fearless locks cannot be silently invalidated. Added Reset series
    (with confirm), reset-game confirm, disabled Undo/Reset when empty.
  - Strict import validation (`validateState`): draft order, duplicates,
    unknown champions, Fearless breaches, >20 actions, bad currentGame /
    team-name types all rejected with a reason; current series untouched.
    Export now uses a versioned envelope; old bare-state exports still import.
    Same validation guards `localStorage` load. All rendered names HTML-escaped.
  - Recommendations never suggest Fearless-locked champions (incl. bans);
    ban reasons now reference the enemy's open roles.
  - Team-name inputs no longer fight the typist (can clear the field; empty
    falls back to Blue/Red Team in labels; 24-char cap).
  - Mobile CSS (<=640px): tighter padding, 3-column pool at 390px, 40px tap
    targets, focus-visible rings, aria-live turn banner, progressbar role.
  - Server hardened: malformed URI -> 400 (was a crash), path-traversal
    prefix check fixed, non-GET/HEAD -> 405, json/srt/svg content types.
  - `test.js` + `package.json`: `npm test` = 12 zero-dependency node:test
    cases, all passing (pool, 6B/6P/4B/4P sequence, full game, Fearless
    lock/ban distinction, lock accumulation, read-only earlier games,
    undo/reset, recommendations, export/import round-trip, 17 corrupt-import
    rejections, name normalization, server incl. traversal).
  - Headless-Chrome verified rendering desktop 1280px + mobile 390px
    (156 champion buttons, tabs, locked badges); screenshots in
    `video/screenshots/`.
  - Video assets ready: `VIDEO_ASSETS.md` storyboard with exact clicks,
    `video/voiceover.txt` (AI TTS script), `video/subtitles.srt` (2:40),
    `video/demo-series.json` (Game 1 done, Game 2 at first pick, 10 locked),
    `video/capture-screenshots.js`.
  - README/DEVPOST corrected to 156 champions, tests/validation documented,
    and JetBrains use honestly marked NOT YET DONE (config prepared only).

## Remaining / blockers

- [ ] **JetBrains tool use must be real before submitting.** No JetBrains
      IDE is installed on this machine and no trial code has been claimed.
      Claiming the All Products Pack / AI Ultimate codes happens through
      the Devpost registration flow; activation may require a JetBrains
      account — if any step asks for card binding or payment, STOP and ask
      the user. The project must actually be opened/worked on in WebStorm
      (or Junie/Air) before the DEVPOST.md tooling paragraph is submitted.
- [ ] Publish public repository (needs user's GitHub/GitLab/Bitbucket
      account authorization) and fill repo URL into DEVPOST.md.
- [ ] Host working demo link (free static hosting; account step may need
      user authorization).
- [ ] Record demo video per VIDEO_SCRIPT.md; upload publicly to YouTube
      (needs user's YouTube account authorization).
- [ ] Optional: AI_SHOWCASE.md for bonus prize (only after real JetBrains
      AI tool use).
- [ ] Final Devpost submission before 2027-01-13 03:00 Beijing time.

## How to run

```bash
cd ~/workspace/projects/cloud9-fearless-draft
node server.js   # http://127.0.0.1:4173
```
