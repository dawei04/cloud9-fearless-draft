"use strict";
/* Zero-dependency tests: `node --test test.js` or `npm test`. */
const test = require("node:test");
const assert = require("node:assert/strict");
const Core = require("./core.js");

const names = Core.CHAMPIONS.map(c => c.name);
/* Play a full legal game using the first `count` unused, unlocked champions. */
function playGame(state, offset = 0) {
  let i = offset;
  while (Core.nextStep(state)) {
    const locked = Core.lockedPool(state);
    const used = Core.usedInGame(Core.gameAt(state));
    while (used.has(names[i]) || locked.has(names[i])) i++;
    const verdict = Core.choose(state, names[i++]);
    assert.equal(verdict.ok, true, `choose ${names[i - 1]}`);
  }
  return i;
}

test("champion pool: 156 unique, valid roles/types/scores", () => {
  assert.equal(Core.CHAMPIONS.length, 156);
  assert.equal(new Set(names).size, 156);
  for (const c of Core.CHAMPIONS) {
    assert.ok(Core.ROLES.includes(c.role), c.name);
    assert.equal(typeof c.type, "string");
    assert.ok(c.sampleScore >= 0 && c.sampleScore <= 100, c.name);
  }
  for (const role of Core.ROLES)
    assert.ok(Core.CHAMPIONS.some(c => c.role === role), role);
});

test("draft sequence is exactly 6B/6P/4B/4P, 5 bans + 5 picks per side", () => {
  const kinds = Core.SEQUENCE.map(s => s.kind[0]).join("");
  assert.equal(kinds, "bbbbbb" + "pppppp" + "bbbb" + "pppp");
  for (const side of ["blue", "red"]) {
    assert.equal(Core.SEQUENCE.filter(s => s.side === side && s.kind === "ban").length, 5);
    assert.equal(Core.SEQUENCE.filter(s => s.side === side && s.kind === "pick").length, 5);
  }
  assert.deepEqual(Core.SEQUENCE.slice(6, 12).map(s => s.side),
    ["blue", "red", "red", "blue", "blue", "red"]);
  assert.deepEqual(Core.SEQUENCE.slice(16).map(s => s.side),
    ["red", "blue", "blue", "red"]);
});

test("full game completes; extra/duplicate/unknown choices are rejected", () => {
  const s = Core.freshState();
  assert.equal(Core.choose(s, "Not A Champion").reason, "unknown-champion");
  assert.equal(Core.choose(s, names[0]).ok, true);
  assert.equal(Core.choose(s, names[0]).reason, "already-in-draft");
  playGame(s, 1);
  assert.equal(Core.gameAt(s).actions.length, 20);
  assert.equal(Core.nextStep(s), null);
  assert.equal(Core.choose(s, names[100]).reason, "draft-complete");
  assert.equal(Core.picksOf(Core.gameAt(s), "blue").length, 5);
  assert.equal(Core.picksOf(Core.gameAt(s), "red").length, 5);
  assert.equal(Core.bansOf(Core.gameAt(s), "blue").length, 5);
  assert.equal(Core.bansOf(Core.gameAt(s), "red").length, 5);
});

test("Fearless: game 1 picks lock for both teams in game 2; bans do not lock", () => {
  const s = Core.freshState();
  playGame(s, 0);
  const g1Picks = Core.gameAt(s, 0).actions.filter(a => a.kind === "pick").map(a => a.champion);
  const g1Bans = Core.gameAt(s, 0).actions.filter(a => a.kind === "ban").map(a => a.champion);
  s.currentGame = 1;
  assert.deepEqual([...Core.lockedPool(s)].sort(), [...g1Picks].sort());
  for (const banned of g1Bans) assert.ok(!Core.lockedPool(s).has(banned), banned);
  /* Ban phase: banning a locked champion is legal (if wasteful)... */
  assert.equal(Core.choose(s, g1Picks[0]).ok, true);
  Core.undo(s);
  /* ...but once picks start, locked champions are unpickable. */
  for (let i = 0; i < 6; i++) Core.choose(s, names[40 + i]);
  assert.equal(Core.nextStep(s).kind, "pick");
  assert.equal(Core.choose(s, g1Picks[0]).reason, "fearless-locked");
  assert.equal(Core.choose(s, g1Bans[0]).ok, true, "game-1 ban may be picked in game 2");
});

test("Fearless locks accumulate across the whole series", () => {
  const s = Core.freshState();
  let offset = playGame(s, 0);
  s.currentGame = 1; offset = playGame(s, offset);
  s.currentGame = 2;
  assert.equal(Core.lockedPool(s).size, 20);
  offset = playGame(s, offset);
  s.currentGame = 3;
  assert.equal(Core.lockedPool(s).size, 30);
});

test("earlier game becomes read-only once a later game has started", () => {
  const s = Core.freshState();
  playGame(s, 0);
  s.currentGame = 1;
  assert.equal(Core.canEditGame(s, 0), true, "game 2 not started yet");
  Core.choose(s, names[60]);
  assert.equal(Core.canEditGame(s, 0), false);
  s.currentGame = 0;
  assert.equal(Core.undo(s), false);
  assert.equal(Core.resetGame(s), false);
  assert.equal(Core.gameAt(s, 0).actions.length, 20, "game 1 untouched");
  s.currentGame = 1;
  assert.equal(Core.undo(s), true);
  assert.equal(Core.canEditGame(s, 0), true, "editable again after undoing game 2");
});

test("undo and reset on the current game", () => {
  const s = Core.freshState();
  assert.equal(Core.undo(s), false);
  Core.choose(s, names[0]); Core.choose(s, names[1]);
  assert.equal(Core.undo(s), true);
  assert.equal(Core.gameAt(s).actions.length, 1);
  assert.equal(Core.resetGame(s), true);
  assert.equal(Core.gameAt(s).actions.length, 0);
});

test("recommendations: 3, legal, explained, never locked/used", () => {
  const s = Core.freshState();
  playGame(s, 0);
  s.currentGame = 1;
  for (let step = 0; step < 20; step++) {
    const recs = Core.recommendations(s);
    assert.equal(recs.length, 3);
    const locked = Core.lockedPool(s);
    const used = Core.usedInGame(Core.gameAt(s));
    for (const r of recs) {
      assert.ok(!locked.has(r.champ.name), r.champ.name);
      assert.ok(!used.has(r.champ.name), r.champ.name);
      assert.ok(r.reason.length > 0);
    }
    assert.ok(recs[0].score >= recs[1].score && recs[1].score >= recs[2].score);
    Core.choose(s, recs[0].champ.name);
  }
  assert.deepEqual(Core.recommendations(s), [], "none after draft completes");
});

test("export/import round-trips through the envelope and bare state", () => {
  const s = Core.freshState();
  s.blueName = "Alpha"; s.redName = "Omega";
  playGame(s, 0);
  s.currentGame = 1;
  Core.choose(s, names[60]);
  const payload = Core.exportPayload(s, new Date("2026-12-19T00:00:00Z"));
  assert.equal(payload.format, "fearless-draft-board");
  assert.equal(payload.exportedAt, "2026-12-19T00:00:00.000Z");
  const viaEnvelope = Core.validateState(JSON.parse(JSON.stringify(payload)));
  assert.equal(viaEnvelope.ok, true, viaEnvelope.error);
  assert.deepEqual(viaEnvelope.state, s);
  const viaBare = Core.validateState(JSON.parse(JSON.stringify(s)));
  assert.equal(viaBare.ok, true, viaBare.error);
  assert.deepEqual(viaBare.state, s);
});

test("import validation rejects corrupt or rule-breaking data", () => {
  const good = () => {
    const s = Core.freshState(); playGame(s, 0);
    s.currentGame = 1; playGame(s, 40);
    return JSON.parse(JSON.stringify(s));
  };
  const bad = [
    null, 42, "x", [], {},
    { games: [] },
    { ...good(), currentGame: 5 },
    { ...good(), currentGame: 1.5 },
    { ...good(), blueName: 123 },
    { format: "other", version: 1, state: good() },
    { format: "fearless-draft-board", version: 99, state: good() }
  ];
  const dup = good(); dup.games[0].actions[1].champion = dup.games[0].actions[0].champion;
  bad.push(dup);
  const unknown = good(); unknown.games[0].actions[0].champion = "<script>alert(1)</script>";
  bad.push(unknown);
  const wrongOrder = good(); wrongOrder.games[0].actions[0].side = "red";
  bad.push(wrongOrder);
  const tooMany = good();
  tooMany.games[0].actions.push({ side: "blue", kind: "ban", champion: names[100] });
  bad.push(tooMany);
  const fearlessBreach = good();
  const g1Pick = fearlessBreach.games[0].actions.find(a => a.kind === "pick").champion;
  const g2PickIdx = fearlessBreach.games[1].actions.findIndex(a => a.kind === "pick");
  fearlessBreach.games[1].actions[g2PickIdx].champion = g1Pick;
  bad.push(fearlessBreach);
  const notList = good(); notList.games[2] = { actions: "nope" };
  bad.push(notList);
  for (const input of bad) {
    const verdict = Core.validateState(input);
    assert.equal(verdict.ok, false, JSON.stringify(input).slice(0, 80));
    assert.equal(typeof verdict.error, "string");
  }
});

test("import normalizes team names and defaults", () => {
  const s = Core.freshState();
  s.blueName = "  " + "A".repeat(40) + "  ";
  delete s.currentGame;
  const verdict = Core.validateState(JSON.parse(JSON.stringify(s)));
  assert.equal(verdict.ok, true, verdict.error);
  assert.equal(verdict.state.blueName.length, Core.MAX_TEAM_NAME);
  assert.equal(verdict.state.currentGame, 0);
  const blank = Core.freshState(); blank.blueName = "   ";
  assert.equal(Core.validateState(blank).state.blueName, "Blue Team");
  assert.equal(Core.teamName({ blueName: "", redName: null }, "blue"), "Blue Team");
});

test("static server serves the app and blocks traversal", async () => {
  const server = require("./server.js");
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const p of ["/", "/index.html", "/app.js", "/core.js", "/styles.css"]) {
      const res = await fetch(base + p);
      assert.equal(res.status, 200, p);
      assert.ok((await res.text()).length > 0, p);
    }
    assert.equal((await fetch(base + "/nope.txt")).status, 404);
    assert.equal((await fetch(base + "/..%2f..%2fetc%2fpasswd")).status, 404);
    assert.equal((await fetch(base + "/%E0%A4%A")).status, 400);
    assert.equal((await fetch(base + "/", { method: "POST" })).status, 405);
    assert.equal((await fetch(base + "/", { method: "HEAD" })).status, 200);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
