"use strict";
/* Zero-dependency static server for local demo use. */
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
                ".js": "text/javascript; charset=utf-8", ".md": "text/plain; charset=utf-8",
                ".json": "application/json; charset=utf-8",
                ".srt": "text/plain; charset=utf-8", ".svg": "image/svg+xml" };
const port = Number(process.env.PORT || 4173);

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { "Content-Type": "text/plain", Allow: "GET, HEAD" });
    return res.end("Method not allowed");
  }
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain" });
    return res.end("Bad request");
  }
  const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
  const file = path.resolve(root, rel);
  if ((file !== root && !file.startsWith(root + path.sep)) ||
      !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    return res.end("Not found");
  }
  res.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream",
                       "Cache-Control": "no-cache" });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file).pipe(res);
});

if (require.main === module) {
  server.listen(port, "127.0.0.1", () =>
    console.log(`Fearless Draft Board running at http://127.0.0.1:${port}`));
}
module.exports = server;
