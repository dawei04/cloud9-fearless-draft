"use strict";
/* Fearless Draft Board core logic — shared by the browser app (window.FearlessCore)
   and the Node test suite (require). Zero dependencies.
   Champion names/roles are factual game vocabulary; every numeric score is an
   illustrative sample value invented for this demo, not real match data. */
/* IIFE: keep top-level consts out of the shared browser global scope. */
(() => {
const CHAMPIONS = [
  ["Aatrox","Top","Fighter",72],["Ahri","Mid","Mage",78],["Akali","Mid","Assassin",70],
  ["Alistar","Support","Tank",68],["Amumu","Jungle","Tank",66],["Annie","Mid","Mage",64],
  ["Ashe","ADC","Marksman",74],["Aurora","Mid","Mage",76],["Azir","Mid","Mage",73],
  ["Bard","Support","Support",69],["Bel'Veth","Jungle","Fighter",71],["Blitzcrank","Support","Support",67],
  ["Brand","Support","Mage",65],["Braum","Support","Tank",70],["Caitlyn","ADC","Marksman",75],
  ["Camille","Top","Fighter",72],["Cassiopeia","Mid","Mage",68],["Cho'Gath","Top","Tank",63],
  ["Corki","Mid","Marksman",71],["Darius","Top","Fighter",69],["Diana","Jungle","Assassin",70],
  ["Draven","ADC","Marksman",68],["Ekko","Jungle","Assassin",69],["Elise","Jungle","Mage",72],
  ["Ezreal","ADC","Marksman",77],["Fiora","Top","Fighter",70],["Fizz","Mid","Assassin",66],
  ["Galio","Mid","Tank",71],["Gnar","Top","Fighter",68],["Gragas","Jungle","Fighter",70],
  ["Graves","Jungle","Marksman",73],["Gwen","Top","Fighter",71],["Hecarim","Jungle","Fighter",67],
  ["Heimerdinger","Mid","Mage",62],["Hwei","Mid","Mage",74],["Irelia","Top","Fighter",71],
  ["Ivern","Jungle","Support",64],["Janna","Support","Support",69],["Jarvan IV","Jungle","Fighter",72],
  ["Jax","Top","Fighter",73],["Jayce","Top","Fighter",72],["Jhin","ADC","Marksman",74],
  ["Jinx","ADC","Marksman",76],["Kai'Sa","ADC","Marksman",78],["Kalista","ADC","Marksman",70],
  ["Karma","Support","Mage",72],["Karthus","Jungle","Mage",66],["Kassadin","Mid","Assassin",68],
  ["Katarina","Mid","Assassin",67],["Kayle","Top","Marksman",65],["Kayn","Jungle","Fighter",70],
  ["Kennen","Top","Mage",68],["Kha'Zix","Jungle","Assassin",71],["Kindred","Jungle","Marksman",69],
  ["Kog'Maw","ADC","Marksman",66],["K'Sante","Top","Tank",74],["LeBlanc","Mid","Assassin",72],
  ["Lee Sin","Jungle","Fighter",75],["Leona","Support","Tank",72],["Lillia","Jungle","Fighter",73],
  ["Lissandra","Mid","Mage",69],["Lucian","ADC","Marksman",73],["Lulu","Support","Support",71],
  ["Lux","Support","Mage",68],["Malphite","Top","Tank",67],["Malzahar","Mid","Mage",66],
  ["Maokai","Jungle","Tank",70],["Master Yi","Jungle","Fighter",62],["Milio","Support","Support",70],
  ["Miss Fortune","ADC","Marksman",72],["Mordekaiser","Top","Fighter",68],["Morgana","Support","Mage",67],
  ["Naafiri","Jungle","Assassin",65],["Nami","Support","Support",73],["Nasus","Top","Fighter",63],
  ["Nautilus","Support","Tank",74],["Neeko","Mid","Mage",71],["Nidalee","Jungle","Mage",69],
  ["Nilah","ADC","Marksman",68],["Nocturne","Jungle","Assassin",70],["Nunu & Willump","Jungle","Tank",66],
  ["Olaf","Top","Fighter",68],["Orianna","Mid","Mage",75],["Ornn","Top","Tank",72],
  ["Pantheon","Jungle","Fighter",69],["Poppy","Jungle","Tank",70],["Pyke","Support","Assassin",67],
  ["Qiyana","Mid","Assassin",68],["Quinn","Top","Marksman",63],["Rakan","Support","Support",74],
  ["Rammus","Jungle","Tank",64],["Rek'Sai","Jungle","Fighter",67],["Rell","Support","Tank",70],
  ["Renata Glasc","Support","Support",71],["Renekton","Top","Fighter",72],["Rengar","Jungle","Assassin",68],
  ["Riven","Top","Fighter",69],["Rumble","Top","Mage",73],["Ryze","Mid","Mage",70],
  ["Samira","ADC","Marksman",71],["Sejuani","Jungle","Tank",71],["Senna","Support","Marksman",69],
  ["Seraphine","Support","Mage",68],["Sett","Top","Fighter",69],["Shaco","Jungle","Assassin",61],
  ["Shen","Top","Tank",68],["Shyvana","Jungle","Fighter",64],["Singed","Top","Tank",62],
  ["Sion","Top","Tank",66],["Sivir","ADC","Marksman",70],["Skarner","Jungle","Tank",69],
  ["Smolder","ADC","Marksman",72],["Sona","Support","Support",65],["Soraka","Support","Support",66],
  ["Swain","Mid","Mage",67],["Sylas","Mid","Mage",72],["Syndra","Mid","Mage",73],
  ["Tahm Kench","Support","Tank",68],["Taliyah","Mid","Mage",72],["Talon","Mid","Assassin",66],
  ["Taric","Support","Support",64],["Teemo","Top","Marksman",60],["Thresh","Support","Support",73],
  ["Tristana","ADC","Marksman",72],["Trundle","Jungle","Fighter",67],["Tryndamere","Top","Fighter",63],
  ["Twisted Fate","Mid","Mage",70],["Twitch","ADC","Marksman",67],["Udyr","Jungle","Fighter",69],
  ["Urgot","Top","Fighter",67],["Varus","ADC","Marksman",73],["Vayne","ADC","Marksman",69],
  ["Veigar","Mid","Mage",65],["Vel'Koz","Support","Mage",63],["Vex","Mid","Mage",67],
  ["Vi","Jungle","Fighter",74],["Viego","Jungle","Fighter",72],["Viktor","Mid","Mage",71],
  ["Vladimir","Mid","Mage",68],["Volibear","Jungle","Fighter",68],["Warwick","Jungle","Fighter",65],
  ["Wukong","Jungle","Fighter",71],["Xayah","ADC","Marksman",74],["Xerath","Mid","Mage",66],
  ["Xin Zhao","Jungle","Fighter",70],["Yasuo","Mid","Fighter",69],["Yone","Mid","Fighter",72],
  ["Yorick","Top","Fighter",64],["Yuumi","Support","Support",63],["Zac","Jungle","Tank",70],
  ["Zed","Mid","Assassin",68],["Zeri","ADC","Marksman",73],["Ziggs","Mid","Mage",67],
  ["Zilean","Support","Support",66],["Zoe","Mid","Mage",68],["Zyra","Support","Mage",69]
].map(([name, role, type, sampleScore]) => ({ name, role, type, sampleScore }));

const ROLES = ["Top", "Jungle", "Mid", "ADC", "Support"];
/* Standard pro draft order: 6 bans, 6 picks, 4 bans, 4 picks. */
const SEQUENCE = [
  ...["blue","red","blue","red","blue","red"].map(side => ({ side, kind: "ban" })),
  ...["blue","red","red","blue","blue","red"].map(side => ({ side, kind: "pick" })),
  ...["red","blue","red","blue"].map(side => ({ side, kind: "ban" })),
  ...["red","blue","blue","red"].map(side => ({ side, kind: "pick" }))
];
const GAME_COUNT = 5;


const champByName = new Map(CHAMPIONS.map(c => [c.name, c]));
const MAX_TEAM_NAME = 24;
const EXPORT_FORMAT = "fearless-draft-board";
const EXPORT_VERSION = 1;

function emptyGame() { return { actions: [] }; }
function freshState() {
  return { blueName: "Blue Team", redName: "Red Team", currentGame: 0,
           games: Array.from({ length: GAME_COUNT }, emptyGame) };
}
function gameAt(state, index) {
  return state.games[index === undefined ? state.currentGame : index];
}
function picksOf(g, side) {
  return g.actions.filter(a => a.kind === "pick" && a.side === side).map(a => a.champion);
}
function bansOf(g, side) {
  return g.actions.filter(a => a.kind === "ban" && a.side === side).map(a => a.champion);
}
function usedInGame(g) { return new Set(g.actions.map(a => a.champion)); }
/* Fearless: champions picked in any earlier game are locked for both teams. */
function lockedPool(state, gameIndex) {
  const upto = gameIndex === undefined ? state.currentGame : gameIndex;
  const locked = new Set();
  for (let i = 0; i < upto; i++)
    for (const a of state.games[i].actions) if (a.kind === "pick") locked.add(a.champion);
  return locked;
}
function nextStep(state) {
  const n = gameAt(state).actions.length;
  return n < SEQUENCE.length ? SEQUENCE[n] : null;
}
/* A game may only be edited while no later game has started; otherwise editing
   an earlier game could silently break Fearless locks already relied on. */
function canEditGame(state, gameIndex) {
  const idx = gameIndex === undefined ? state.currentGame : gameIndex;
  for (let i = idx + 1; i < GAME_COUNT; i++)
    if (state.games[i].actions.length) return false;
  return true;
}
function canChoose(state, name) {
  const step = nextStep(state);
  if (!step) return { ok: false, reason: "draft-complete" };
  if (!champByName.has(name)) return { ok: false, reason: "unknown-champion" };
  if (!canEditGame(state)) return { ok: false, reason: "later-game-started" };
  if (usedInGame(gameAt(state)).has(name)) return { ok: false, reason: "already-in-draft" };
  if (step.kind === "pick" && lockedPool(state).has(name))
    return { ok: false, reason: "fearless-locked" };
  return { ok: true, step };
}
function choose(state, name) {
  const verdict = canChoose(state, name);
  if (!verdict.ok) return verdict;
  gameAt(state).actions.push(
    { side: verdict.step.side, kind: verdict.step.kind, champion: name });
  return { ok: true, step: verdict.step };
}
function undo(state) {
  if (!canEditGame(state) || !gameAt(state).actions.length) return false;
  gameAt(state).actions.pop();
  return true;
}
function resetGame(state) {
  if (!canEditGame(state)) return false;
  state.games[state.currentGame] = emptyGame();
  return true;
}
function teamName(state, side) {
  const raw = side === "blue" ? state.blueName : state.redName;
  const trimmed = typeof raw === "string" ? raw.trim() : "";
  return trimmed || (side === "blue" ? "Blue Team" : "Red Team");
}

function recommendations(state) {
  const step = nextStep(state);
  if (!step) return [];
  const g = gameAt(state);
  const used = usedInGame(g);
  const locked = lockedPool(state);
  const mine = picksOf(g, step.side).map(n => champByName.get(n));
  const theirs = picksOf(g, step.side === "blue" ? "red" : "blue")
    .map(n => champByName.get(n));
  const myRoles = new Set(mine.map(c => c.role));
  const theirRoles = new Set(theirs.map(c => c.role));
  return CHAMPIONS
    /* Locked champions are never recommended: unpickable, and banning one is wasted. */
    .filter(c => !used.has(c.name) && !locked.has(c.name))
    .map(c => {
      let score = c.sampleScore;
      const reasons = [];
      if (step.kind === "pick") {
        if (!myRoles.has(c.role)) { score += 8; reasons.push(`fills open ${c.role}`); }
        if (c.type === "Tank" && !mine.some(p => p.type === "Tank")) {
          score += 4; reasons.push("adds frontline");
        }
        if (c.type === "Mage" && !mine.some(p => p.type === "Mage")) {
          score += 4; reasons.push("adds magic damage");
        }
      } else {
        if (!theirRoles.has(c.role)) {
          score += 6; reasons.push(`denies an open ${c.role} pick`);
        }
        if (c.sampleScore >= 74) reasons.push("high sample priority");
      }
      if (!reasons.length)
        reasons.push(step.kind === "ban" ? "denies a comfort pick" : "strong sample score");
      return { champ: c, score, reason: reasons.join(" · ") };
    })
    .sort((a, b) => b.score - a.score || a.champ.name.localeCompare(b.champ.name))
    .slice(0, 3);
}

function exportPayload(state, now) {
  return { format: EXPORT_FORMAT, version: EXPORT_VERSION,
           exportedAt: (now || new Date()).toISOString(),
           state: JSON.parse(JSON.stringify(state)) };
}

/* Strictly validate + normalize an imported / persisted state. Accepts the
   export envelope or a bare state object (older exports). Returns
   { ok: true, state } or { ok: false, error } — never throws. */
function validateState(input) {
  const fail = error => ({ ok: false, error });
  if (!input || typeof input !== "object" || Array.isArray(input))
    return fail("not an object");
  let raw = input;
  if (raw.format !== undefined || raw.state !== undefined) {
    if (raw.format !== EXPORT_FORMAT) return fail("unknown export format");
    if (raw.version !== EXPORT_VERSION) return fail("unsupported export version");
    raw = raw.state;
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
      return fail("export has no state");
  }
  if (!Array.isArray(raw.games) || raw.games.length !== GAME_COUNT)
    return fail(`expected ${GAME_COUNT} games`);
  const cleanName = (value, fallback) => {
    if (value === undefined) return fallback;
    if (typeof value !== "string") return null;
    return value.trim().slice(0, MAX_TEAM_NAME) || fallback;
  };
  const blueName = cleanName(raw.blueName, "Blue Team");
  const redName = cleanName(raw.redName, "Red Team");
  if (blueName === null || redName === null) return fail("team names must be text");
  let currentGame = 0;
  if (raw.currentGame !== undefined) {
    if (!Number.isInteger(raw.currentGame) ||
        raw.currentGame < 0 || raw.currentGame >= GAME_COUNT)
      return fail("currentGame out of range");
    currentGame = raw.currentGame;
  }
  const games = [];
  const fearlessLocked = new Set();
  for (let gi = 0; gi < GAME_COUNT; gi++) {
    const g = raw.games[gi];
    if (!g || typeof g !== "object" || !Array.isArray(g.actions))
      return fail(`game ${gi + 1} has no actions list`);
    if (g.actions.length > SEQUENCE.length)
      return fail(`game ${gi + 1} has too many actions`);
    const seen = new Set();
    const actions = [];
    for (let ai = 0; ai < g.actions.length; ai++) {
      const a = g.actions[ai];
      const expected = SEQUENCE[ai];
      if (!a || typeof a !== "object") return fail(`game ${gi + 1} action ${ai + 1} is invalid`);
      if (a.side !== expected.side || a.kind !== expected.kind)
        return fail(`game ${gi + 1} action ${ai + 1} breaks the draft order`);
      if (typeof a.champion !== "string" || !champByName.has(a.champion))
        return fail(`game ${gi + 1} action ${ai + 1} names an unknown champion`);
      if (seen.has(a.champion))
        return fail(`${a.champion} appears twice in game ${gi + 1}`);
      if (a.kind === "pick" && fearlessLocked.has(a.champion))
        return fail(`${a.champion} is Fearless-locked before game ${gi + 1}`);
      seen.add(a.champion);
      actions.push({ side: a.side, kind: a.kind, champion: a.champion });
    }
    for (const a of actions) if (a.kind === "pick") fearlessLocked.add(a.champion);
    games.push({ actions });
  }
  return { ok: true, state: { blueName, redName, currentGame, games } };
}

const FearlessCore = { CHAMPIONS, ROLES, SEQUENCE, GAME_COUNT, MAX_TEAM_NAME,
  EXPORT_FORMAT, EXPORT_VERSION, champByName, emptyGame, freshState, gameAt,
  picksOf, bansOf, usedInGame, lockedPool, nextStep, canEditGame, canChoose,
  choose, undo, resetGame, teamName, recommendations, exportPayload, validateState };
if (typeof module !== "undefined" && module.exports) module.exports = FearlessCore;
if (typeof window !== "undefined") window.FearlessCore = FearlessCore;
})();
