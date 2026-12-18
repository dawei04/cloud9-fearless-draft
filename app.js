"use strict";
/* Fearless Draft Board — UI layer. All draft rules live in core.js
   (window.FearlessCore) so they are unit-tested under Node. Sample data only. */
const Core = window.FearlessCore;
const { CHAMPIONS, ROLES, SEQUENCE, GAME_COUNT, champByName } = Core;
const STORAGE_KEY = "fearless-draft-board";

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const verdict = Core.validateState(JSON.parse(raw));
    return verdict.ok ? verdict.state : null;
  } catch { return null; }
}
let state = load() || Core.freshState();
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g,
  ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const game = () => Core.gameAt(state);
const lockedPool = () => Core.lockedPool(state);
const nextStep = () => Core.nextStep(state);
const teamName = side => Core.teamName(state, side);
const editable = () => Core.canEditGame(state);

function choose(name) {
  if (Core.choose(state, name).ok) { save(); render(); }
}

function renderSlots(el, side) {
  const picks = Core.picksOf(game(), side);
  el.innerHTML = ROLES.map((role, i) => {
    const name = picks[i];
    return `<div class="slot ${name ? "filled" : ""}"><span>${esc(name || "—")}</span>` +
      `<span class="role">${name ? esc(champByName.get(name).role) : "Pick " + (i + 1)}</span></div>`;
  }).join("");
}
function renderBans(el, side) {
  const bans = Core.bansOf(game(), side);
  el.innerHTML = bans.length
    ? bans.map(n => `<span class="chip banned">${esc(n)}</span>`).join("")
    : `<span class="chip">No bans yet</span>`;
}
/* Do not clobber the field the user is typing in (cursor jumps / cannot clear). */
function syncNameInput(id, value) {
  const el = $(id);
  if (document.activeElement !== el && el.value !== value) el.value = value;
}

function render() {
  syncNameInput("blueName", state.blueName);
  syncNameInput("redName", state.redName);
  $("gameTabs").innerHTML = state.games.map((g, i) => {
    const done = g.actions.length >= SEQUENCE.length;
    const label = `Game ${i + 1}${done ? " ✓" : g.actions.length ? " ·" : ""}`;
    return `<button type="button" role="tab" aria-selected="${i === state.currentGame}" ` +
      `class="gameTab ${i === state.currentGame ? "active" : ""}" data-game="${i}">${label}</button>`;
  }).join("");
  document.querySelectorAll(".gameTab").forEach(btn =>
    btn.addEventListener("click", () => {
      state.currentGame = Number(btn.dataset.game); save(); render();
    }));

  const locked = lockedPool();
  const canEdit = editable();
  $("seriesMeta").textContent =
    `Best of ${GAME_COUNT} · Game ${state.currentGame + 1} · ${locked.size} champions Fearless-locked`;

  const step = nextStep();
  const doneCount = game().actions.length;
  $("progressFill").style.width = `${(doneCount / SEQUENCE.length) * 100}%`;
  $("progressBar").setAttribute("aria-valuenow", String(doneCount));
  $("undoBtn").disabled = !canEdit || doneCount === 0;
  $("resetGameBtn").disabled = !canEdit || doneCount === 0;
  if (!canEdit) {
    $("phaseLabel").textContent = "Read-only — later game started";
    $("turnLabel").textContent = `Game ${state.currentGame + 1} is locked in`;
    $("phaseHint").textContent =
      "A later game already has actions, so this game can no longer be edited " +
      "(that would break Fearless locks). Use Reset series to start over.";
  } else if (step) {
    $("phaseLabel").textContent = doneCount < 6 ? "Ban phase 1" : doneCount < 12 ? "Pick phase 1"
      : doneCount < 16 ? "Ban phase 2" : "Pick phase 2";
    $("turnLabel").textContent = `${teamName(step.side)} ${step.kind === "ban" ? "bans" : "picks"}`;
    $("phaseHint").textContent = step.kind === "pick"
      ? "Fearless-locked champions from earlier games cannot be picked again."
      : "Banning a Fearless-locked champion is allowed but usually wasted.";
  } else {
    $("phaseLabel").textContent = "Draft complete";
    $("turnLabel").textContent = state.currentGame < GAME_COUNT - 1
      ? `Switch to Game ${state.currentGame + 2}` : "Series draft complete";
    $("phaseHint").textContent = "All 10 picks become Fearless-locked for the rest of the series.";
  }

  renderSlots($("blueSlots"), "blue");
  renderSlots($("redSlots"), "red");
  renderBans($("blueBans"), "blue");
  renderBans($("redBans"), "red");

  const query = $("search").value.trim().toLowerCase();
  const role = $("roleFilter").value;
  const hideLocked = $("hideLocked").checked;
  const used = Core.usedInGame(game());
  const pool = CHAMPIONS.filter(c =>
    (!query || c.name.toLowerCase().includes(query)) &&
    (!role || c.role === role) &&
    !(hideLocked && locked.has(c.name)));
  $("pool").innerHTML = pool.length ? pool.map(c => {
    const isUsed = used.has(c.name);
    const isLocked = locked.has(c.name);
    const disabled = !step || !canEdit || isUsed || (step.kind === "pick" && isLocked);
    const badge = isUsed ? `<span class="badge used">In draft</span>`
      : isLocked ? `<span class="badge lock">Fearless locked</span>`
      : `<span class="badge">Sample ${c.sampleScore}</span>`;
    return `<button type="button" class="champ" data-name="${esc(c.name)}" ${disabled ? "disabled" : ""}>` +
      `<div class="name">${esc(c.name)}</div>` +
      `<div class="meta">${esc(c.role)} · ${esc(c.type)}</div>${badge}</button>`;
  }).join("") : `<p class="fine">No champions match the current filters.</p>`;
  document.querySelectorAll(".champ").forEach(btn =>
    btn.addEventListener("click", () => choose(btn.dataset.name)));

  const recs = canEdit ? Core.recommendations(state) : [];
  $("recommendations").innerHTML = recs.length ? recs.map(r =>
    `<div class="rec"><span class="score">${r.score}</span><b>${esc(r.champ.name)}</b>` +
    `<p>${esc(r.champ.role)} · ${esc(r.champ.type)}<br>${esc(r.reason)}</p></div>`).join("")
    : `<p class="fine">${canEdit
        ? "Draft complete — no further recommendations."
        : "Recommendations resume in the latest game of the series."}</p>`;

  $("lockedList").innerHTML = locked.size
    ? [...locked].sort().map(n => `<span class="chip locked">${esc(n)}</span>`).join("")
    : `<span class="chip">Nothing locked yet — finish Game 1 picks</span>`;

  const bp = Core.picksOf(game(), "blue"), rp = Core.picksOf(game(), "red");
  const avg = arr => arr.length
    ? Math.round(arr.reduce((s, n) => s + champByName.get(n).sampleScore, 0) / arr.length) : "—";
  $("summary").innerHTML =
    `<b>${esc(teamName("blue"))}</b> picks: ${esc(bp.join(", ") || "none")} (sample avg ${avg(bp)})<br>` +
    `<b>${esc(teamName("red"))}</b> picks: ${esc(rp.join(", ") || "none")} (sample avg ${avg(rp)})<br>` +
    `Actions this game: ${doneCount}/${SEQUENCE.length}`;
}

$("search").addEventListener("input", render);
$("roleFilter").addEventListener("change", render);
$("hideLocked").addEventListener("change", render);
for (const [id, key] of [["blueName", "blueName"], ["redName", "redName"]]) {
  $(id).addEventListener("input", e => {
    state[key] = e.target.value.slice(0, Core.MAX_TEAM_NAME);
    save(); render();
  });
  $(id).addEventListener("blur", () => render());
}
$("undoBtn").addEventListener("click", () => { if (Core.undo(state)) { save(); render(); } });
$("resetGameBtn").addEventListener("click", () => {
  if (!game().actions.length) return;
  if (!confirm(`Reset Game ${state.currentGame + 1}? Its bans and picks will be cleared.`)) return;
  if (Core.resetGame(state)) { save(); render(); }
});
$("resetSeriesBtn").addEventListener("click", () => {
  if (!confirm("Reset the whole series? All five games will be cleared.")) return;
  const names = { blueName: state.blueName, redName: state.redName };
  state = Object.assign(Core.freshState(), names);
  save(); render();
});
$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(Core.exportPayload(state), null, 2)],
    { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "fearless-series.json";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("importFile").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const verdict = Core.validateState(JSON.parse(await file.text()));
    if (!verdict.ok) throw new Error(verdict.error);
    state = verdict.state; save(); render();
  } catch (err) {
    alert(`Import failed: ${err && err.message ? err.message : "not a valid export"}. ` +
      "Your current series was left unchanged.");
  }
  e.target.value = "";
});

render();
