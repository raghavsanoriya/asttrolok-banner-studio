#!/usr/bin/env node
// Asttrolok Banner Studio — tiny zero-dependency server.
// Serves the editor (public/), proxies Magnific stock search so the API key stays on the server,
// and keeps downloaded full-res images in data/heroes so the team reuses them instead of paying twice.

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
loadEnv(path.join(ROOT, ".env"));

const PORT = Number(process.env.PORT) || 4321;
const HOST = process.env.HOST || "127.0.0.1";
const KEY = process.env.MAGNIFIC_API_KEY || "";
const API = (process.env.MAGNIFIC_API_URL || "https://api.magnific.com/v1").replace(/\/$/, "");
const PASSWORD = process.env.APP_PASSWORD || "";
const PUBLIC = path.join(ROOT, "public");
const HEROES = path.resolve(ROOT, process.env.DATA_DIR || "data", "heroes");
fs.mkdirSync(HEROES, { recursive: true });

// Only preview images from the stock CDN may be proxied (they are drawn on the canvas, which needs same-origin).
const PROXY_HOSTS = [/(^|\.)b2bpic\.net$/, /(^|\.)magnific\.com$/, /(^|\.)freepik\.com$/, /(^|\.)fpcdn\.net$/];

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon",
};

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || line.trim().startsWith("#")) continue;
    const v = m[2].replace(/^(['"])(.*)\1$/, "$2");
    if (process.env[m[1]] === undefined) process.env[m[1]] = v;
  }
}

function send(res, code, body, type = "application/json") {
  res.writeHead(code, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function serveFile(res, base, rel, cache = "no-cache") {
  const file = path.resolve(base, "." + path.posix.normalize("/" + rel));
  if (!file.startsWith(base + path.sep) && file !== base) return send(res, 403, { error: "forbidden" });
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, { error: "not found" });
    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream",
      "Content-Length": st.size,
      "Cache-Control": cache,
    });
    fs.createReadStream(file).pipe(res);
  });
}

async function magnific(p) {
  const r = await fetch(API + p, { headers: { "x-magnific-api-key": KEY, "Accept-Language": "en-US" } });
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* not json */ }
  if (!r.ok) {
    const msg = json?.message || text.slice(0, 200);
    const e = new Error(r.status === 401 ? "Magnific rejected the API key — check MAGNIFIC_API_KEY in .env" : `Magnific ${r.status}: ${msg}`);
    e.status = r.status === 401 ? 502 : r.status;
    throw e;
  }
  return json;
}

function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(new Error("body too large")); req.destroy(); }
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function cachedFile(id) {
  return fs.readdirSync(HEROES).find((f) => f.startsWith(id + ".") && !f.endsWith(".json"));
}

function metaFor(id) {
  const p = path.join(HEROES, id + ".json");
  try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return {}; }
}

function authorised(req) {
  if (!PASSWORD) return true;
  const h = req.headers.authorization || "";
  const [scheme, b64] = h.split(" ");
  if (scheme !== "Basic" || !b64) return false;
  const pass = Buffer.from(b64, "base64").toString("utf8").split(":").slice(1).join(":");
  const a = Buffer.from(pass), b = Buffer.from(PASSWORD);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const routes = {
  "GET /api/config": async () => ({ stock: Boolean(KEY) }),

  "GET /api/search": async (req, url) => {
    if (!KEY) throw Object.assign(new Error("Stock search is not configured (MAGNIFIC_API_KEY)"), { status: 400 });
    const term = (url.searchParams.get("term") || "").trim().slice(0, 120);
    const page = Math.max(1, Math.min(50, Number(url.searchParams.get("page")) || 1));
    if (!term) throw Object.assign(new Error("term is required"), { status: 400 });
    const q = `/resources?term=${encodeURIComponent(term)}&page=${page}&limit=24` +
      `&filters[content_type][photo]=1&filters[orientation][landscape]=1`;
    const j = await magnific(q);
    const items = (j.data || []).map((d) => ({
      id: String(d.id),
      title: d.title,
      licence: d.licenses?.[0]?.type,
      preview: d.image?.source?.url,
      cached: Boolean(cachedFile(String(d.id))),
    })).filter((d) => d.preview);
    const meta = j.meta || {};
    const last = meta.last_page ?? meta.pagination?.last_page;
    return { items, more: last ? page < last : items.length === 24 };
  },

  "POST /api/download": async (req) => {
    if (!KEY) throw Object.assign(new Error("Stock search is not configured (MAGNIFIC_API_KEY)"), { status: 400 });
    let body;
    try { body = JSON.parse(await readBody(req)); } catch { throw Object.assign(new Error("invalid JSON"), { status: 400 }); }
    const id = String(body.id || "");
    if (!/^\d{1,15}$/.test(id)) throw Object.assign(new Error("invalid id"), { status: 400 });
    const existing = cachedFile(id);
    if (existing) return { url: `/heroes/${existing}`, cached: true };
    const j = await magnific(`/resources/${id}/download`);
    const fileUrl = j.data?.url;
    if (!fileUrl) throw new Error("Magnific returned no download URL");
    const r = await fetch(fileUrl);
    if (!r.ok) throw new Error(`file download failed (${r.status})`);
    const buf = Buffer.from(await r.arrayBuffer());
    let ext = path.extname(j.data.filename || "").toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
      throw Object.assign(new Error(`This asset is a ${ext || "non-image"} file, not a photo the editor can use`), { status: 415 });
    }
    if (ext === ".jpeg") ext = ".jpg";
    fs.writeFileSync(path.join(HEROES, id + ext), buf);
    fs.writeFileSync(path.join(HEROES, id + ".json"), JSON.stringify({
      id, filename: j.data.filename, preview: typeof body.preview === "string" ? body.preview : null,
      downloadedAt: new Date().toISOString(),
    }, null, 1));
    return { url: `/heroes/${id}${ext}`, cached: false };
  },

  "GET /api/library": async () => {
    const files = fs.readdirSync(HEROES).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
    const items = files.map((f) => {
      const id = path.parse(f).name;
      const m = metaFor(id);
      const st = fs.statSync(path.join(HEROES, f));
      return {
        id, url: `/heroes/${f}`, at: m.downloadedAt || st.mtime.toISOString(),
        thumb: m.preview ? `/api/proxy?url=${encodeURIComponent(m.preview)}` : `/heroes/${f}`,
      };
    }).sort((a, b) => b.at.localeCompare(a.at));
    return { items };
  },

  "GET /api/proxy": async (req, url, res) => {
    let target;
    try { target = new URL(url.searchParams.get("url") || ""); } catch { throw Object.assign(new Error("bad url"), { status: 400 }); }
    if (!["http:", "https:"].includes(target.protocol) || !PROXY_HOSTS.some((re) => re.test(target.hostname))) {
      throw Object.assign(new Error("host not allowed"), { status: 403 });
    }
    target.protocol = "https:";
    const r = await fetch(target);
    const type = r.headers.get("content-type") || "";
    if (!r.ok || !type.startsWith("image/")) throw Object.assign(new Error("image not available"), { status: 502 });
    const buf = Buffer.from(await r.arrayBuffer());
    res.writeHead(200, { "Content-Type": type, "Content-Length": buf.length, "Cache-Control": "public, max-age=86400" });
    res.end(buf);
    return undefined;
  },
};

const server = http.createServer(async (req, res) => {
  if (!authorised(req)) {
    res.writeHead(401, { "WWW-Authenticate": 'Basic realm="Banner Studio"' });
    return res.end("Password required");
  }
  const url = new URL(req.url, "http://localhost");
  const route = routes[`${req.method} ${url.pathname}`];
  if (route) {
    try {
      const out = await route(req, url, res);
      if (out !== undefined) send(res, 200, out);
    } catch (e) {
      if (!res.headersSent) send(res, e.status || 500, { error: e.message });
    }
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, { error: "method not allowed" });
  if (url.pathname.startsWith("/heroes/")) return serveFile(res, HEROES, decodeURIComponent(url.pathname.slice(8)), "public, max-age=31536000, immutable");
  const rel = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
  serveFile(res, PUBLIC, rel);
});

server.listen(PORT, HOST, () => {
  console.log(`Asttrolok Banner Studio → http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
  console.log(KEY ? "Magnific stock search: on" : "Magnific stock search: off (set MAGNIFIC_API_KEY in .env)");
  if (HOST !== "127.0.0.1" && HOST !== "localhost" && !PASSWORD) {
    console.warn("Warning: listening beyond this computer with no APP_PASSWORD — anyone who can reach it can spend your Magnific downloads.");
  }
});
