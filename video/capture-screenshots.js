"use strict";
/* Capture demo screenshots for the video / Devpost gallery.
   Prereqs: app server running (`node server.js`), a Chrome/Chromium binary.
   Usage:  CHROME_BIN=/path/to/chrome node video/capture-screenshots.js [baseUrl]
   Writes video/screenshots/{01-desktop-fresh,02-mobile-fresh,03-game2-locked}.png
   No dependencies: drives Chrome over the DevTools protocol (Node 18+ fetch/WebSocket). */
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const baseUrl = process.argv[2] || "http://127.0.0.1:4173";
const chromeBin = process.env.CHROME_BIN || "google-chrome";
const outDir = path.join(__dirname, "screenshots");
const demoState = JSON.parse(
  fs.readFileSync(path.join(__dirname, "demo-series.json"), "utf8")).state;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const chrome = spawn(chromeBin, ["--headless=new", "--no-sandbox", "--disable-gpu",
    "--remote-debugging-port=9223", "--user-data-dir=/tmp/fearless-chrome-profile",
    "about:blank"], { stdio: "ignore" });
  try {
    let targets;
    for (let i = 0; i < 50; i++) {
      try { targets = await (await fetch("http://127.0.0.1:9223/json")).json(); break; }
      catch { await sleep(200); }
    }
    const page = targets.find(t => t.type === "page");
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise(r => ws.addEventListener("open", r, { once: true }));
    let id = 0;
    const pending = new Map();
    ws.addEventListener("message", ev => {
      const msg = JSON.parse(ev.data);
      if (pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    });
    const send = (method, params = {}) => new Promise(resolve => {
      const mid = ++id; pending.set(mid, resolve);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
    const evaluate = expr => send("Runtime.evaluate",
      { expression: expr, returnByValue: true, awaitPromise: true });
    const shot = async (name, width, height) => {
      await send("Emulation.setDeviceMetricsOverride",
        { width, height, deviceScaleFactor: 1, mobile: width < 600 });
      await sleep(400);
      const res = await send("Page.captureScreenshot", { format: "png" });
      fs.writeFileSync(path.join(outDir, name),
        Buffer.from(res.result.data, "base64"));
      console.log("wrote", name);
    };

    await send("Page.enable");
    await send("Page.navigate", { url: baseUrl });
    await sleep(1200);
    await evaluate("localStorage.removeItem('fearless-draft-board'); location.reload()");
    await sleep(1200);
    await shot("01-desktop-fresh.png", 1280, 1000);
    await shot("02-mobile-fresh.png", 390, 844);
    await evaluate(`localStorage.setItem('fearless-draft-board', ` +
      `${JSON.stringify(JSON.stringify(demoState))}); location.reload()`);
    await sleep(1200);
    await shot("03-game2-locked.png", 1280, 1000);
    const check = await evaluate(
      "document.querySelectorAll('.champ').length + ' champions, ' +" +
      "document.getElementById('turnLabel').textContent");
    console.log("page check:", check.result.result.value);
    ws.close();
  } finally {
    chrome.kill();
  }
}
main().catch(err => { console.error(err); process.exit(1); });
