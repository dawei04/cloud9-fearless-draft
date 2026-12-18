# Devpost submission draft — Fearless Draft Board

Category: **Category 2 (LoL): Macro Scouting & Draft Management System**
Blueprint: Modular Draft Organizer supporting Fearless Draft rules.

> Internal note (delete before submitting): the JetBrains-tooling paragraph
> below must only be submitted after the project has actually been opened and
> worked on in a JetBrains IDE / Junie / Air, per the official rules
> ("Build or significantly update a working project using at least one
> JetBrains tool"). Do not submit claims that are not yet true. Repository
> URL, demo URL, and YouTube URL are placeholders to fill in.

## Inspiration

Fearless Draft turned every series into a resource-management puzzle: a
champion picked in game one disappears for the rest of the series. Coaching
staffs still track that with spreadsheets and sticky notes, and one missed
lock can invalidate a whole draft plan. We built the board we wished existed:
the draft order, the locks, and the remaining pool, always in sync.

## What it does

Fearless Draft Board runs a complete best-of-5 Fearless series in the
browser:

- Enforces the standard pro draft order (6 bans, 6 picks, 4 bans, 4 picks)
  with a clear turn banner and progress bar.
- Automatically Fearless-locks every picked champion for both teams in all
  later games, with visible badges and hard prevention of illegal re-picks.
- Provides a searchable, role-filterable pool of 156 champions.
- Suggests top-3 bans/picks with plain-language reasons (fills an open role,
  adds frontline, adds magic damage) from a transparent sample model.
- Exports/imports the full series as JSON for sharing with coaching staff,
  with strict import validation (draft order, duplicates, Fearless breaches
  and unknown champions are rejected with a reason), and persists state
  locally between sessions.
- Locks earlier games read-only once a later game has started, so Fearless
  locks can never be silently invalidated by editing history.

All numeric scores are clearly labelled sample values for demonstration; the
tool contains no live match data and no Riot Games assets.

## How we built it

Zero-dependency HTML, CSS, and JavaScript: a small draft state machine
(sequence, per-game actions, derived Fearless lock set) drives the whole UI,
so the board, pool, recommendations, and summary can never disagree. The
rules live in a pure `core.js` module shared by the browser UI and a
zero-dependency Node test suite (`npm test`, 12 tests covering the draft
order, Fearless locking across games, read-only earlier games, import
validation, recommendations, and the static server). A tiny Node.js static
server is included for local demos; the app also runs by opening
`index.html` directly.

[JetBrains tooling — NOT YET TRUE, verify before submitting: as of
2026-12-19 no JetBrains tool has actually been used on this project yet
(none is installed on the build machine); `.idea/` and `.junie/` are
prepared configuration only, not evidence of use. Replace this bracket with
an accurate account only after the project has genuinely been opened and
worked on in WebStorm / Junie / Air.]

## Methodology

The category problem is spreadsheet chaos during pre-match preparation. Our
approach: model the series, not the single game. Picks are stored per game,
the Fearless lock set is derived from earlier games, and every control
(pool availability, recommendations, summary) reads from that single source
of truth. That makes illegal states unrepresentable instead of merely
warned about — exactly what a coach needs under time pressure.

## Challenges

- Encoding the exact pro draft order, including the second ban/pick phases.
- Making Fearless locking obvious at a glance without cluttering the pool.
- Keeping recommendations explainable: every suggestion carries its reason.

## Accomplishments

- A complete, rule-enforcing Fearless series board that runs anywhere with
  no install and no build step.
- Phone-friendly layout for use on the analyst desk or in the booth.

## What's next

- Optional GRID data integration for real scouting inputs.
- Champion-pool presets per team (comfort picks, target bans).
- Side-by-side comparison of saved draft plans.

## Links (fill in before submitting)

- Code repository: <public GitHub/GitLab/Bitbucket URL>
- Working demo: <demo URL>
- Demo video (YouTube, < 3 min): <YouTube URL>
