import { render, loadFonts, samplePanel, sampleAccent, SCRIPT_FONTS, DEFAULTS, W, H } from "./renderer.js";
import { PRESETS, ACCENTS, PANELS } from "./presets.js";
import * as stock from "./stock.js";

const $ = (id) => document.getElementById(id);
const canvas = $("canvas");
const STORE = "asttrolok-banner-studio:v1";

// ---------- state ----------
let state = structuredClone({ ...DEFAULTS, ...PRESETS["A — 3 lines + script word"] });
let heroImg = null;
let heroSrc = null;          // { kind: "preview" | "full" | "upload", url, id? }
let logoImg = null;
let lastSearch = { term: "", page: 1 };

function loadImage(url) {
  return new Promise((res, rej) => {
    const i = new Image();
    i.crossOrigin = "anonymous";
    i.onload = () => res(i);
    i.onerror = () => rej(new Error("Could not load image " + url));
    i.src = url;
  });
}

// ---------- drawing ----------
let pending = false;
function draw() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(async () => {
    pending = false;
    await loadFonts(state);
    render(canvas, state, { hero: heroImg, logo: logoImg, guides: $("guides").checked, scale: 2 });
    save();
  });
}

function save() {
  const keep = { ...state, heroSrc: heroSrc && heroSrc.kind !== "upload" ? heroSrc : null };
  localStorage.setItem(STORE, JSON.stringify(keep));
}

// ---------- headline lines ----------
const tpl = $("lineTpl");
const fontOpts = Object.entries(SCRIPT_FONTS).map(([k, f]) => `<option value="${k}">${f.label}</option>`).join("");

function numOrUndef(v) { return v === "" || v == null ? undefined : Number(v); }

function buildLines() {
  const box = $("lines");
  box.innerHTML = "";
  state.lines.forEach((l, i) => {
    const el = tpl.content.firstElementChild.cloneNode(true);
    const q = (c) => el.querySelector("." + c);
    const isScript = l.script !== undefined;
    const sc = isScript ? l : l.after || null;
    el.classList.toggle("is-script", isScript);
    el.classList.toggle("has-after", !!l.after);
    q("sfont").innerHTML = fontOpts;
    q("kind").value = isScript ? "script" : l.s || "reg";
    q("t").value = isScript ? l.script : l.t || "";
    q("size").value = isScript ? "" : l.size ?? "";
    q("size").disabled = isScript;
    q("key").value = l.key || "";
    q("hasAfter").checked = !!l.after;
    if (sc) {
      q("aw").value = sc.script || "";
      q("sfont").value = sc.font || "sign";
      q("ssize").value = sc.size ?? SCRIPT_FONTS[sc.font || "sign"].size;
      q("sx").value = sc.x ?? 0;
      q("sy").value = sc.y ?? 0;
      q("srot").value = sc.rot ?? 0;
      q("mt").value = l.mt ?? -14;
      q("mb").value = l.mb ?? -14;
    }

    const sync = () => {
      const kind = q("kind").value;
      if (kind === "script") {
        const prev = state.lines[i];
        const base = prev.script !== undefined ? prev : prev.after || {};
        state.lines[i] = {
          script: q("t").value,
          font: q("sfont").value || base.font || "sign",
          size: numOrUndef(q("ssize").value) ?? base.size ?? 52,
          x: numOrUndef(q("sx").value) ?? 0,
          y: numOrUndef(q("sy").value) ?? 0,
          rot: numOrUndef(q("srot").value) ?? -4,
          mt: numOrUndef(q("mt").value) ?? -14,
          mb: numOrUndef(q("mb").value) ?? -14,
        };
      } else {
        const nl = { t: q("t").value, s: kind };
        const size = numOrUndef(q("size").value);
        if (size) nl.size = size;
        if (q("key").value.trim()) nl.key = q("key").value.trim();
        if (q("hasAfter").checked) {
          nl.after = {
            script: q("aw").value || "Word",
            font: q("sfont").value || "sign",
            size: numOrUndef(q("ssize").value) ?? 52,
            x: numOrUndef(q("sx").value) ?? 8,
            y: numOrUndef(q("sy").value) ?? 8,
            rot: numOrUndef(q("srot").value) ?? -4,
          };
        }
        state.lines[i] = nl;
      }
      draw();
    };
    el.querySelectorAll("input:not(.hasAfter), select:not(.kind)").forEach((n) => n.addEventListener("input", sync));
    // Changing the kind or toggling the after-word changes which fields show, so rebuild.
    q("kind").addEventListener("change", () => { sync(); buildLines(); });
    q("hasAfter").addEventListener("change", () => { sync(); buildLines(); });
    q("up").onclick = () => move(i, -1);
    q("down").onclick = () => move(i, 1);
    q("del").onclick = () => { state.lines.splice(i, 1); buildLines(); draw(); };
    box.appendChild(el);
  });
}

function move(i, d) {
  const j = i + d;
  if (j < 0 || j >= state.lines.length) return;
  [state.lines[i], state.lines[j]] = [state.lines[j], state.lines[i]];
  buildLines(); draw();
}

$("addText").onclick = () => { state.lines.push({ t: "New line", s: "reg" }); buildLines(); draw(); };
$("addScript").onclick = () => {
  state.lines.push({ script: "Word", font: "sign", size: 52, x: 40, y: 4, rot: -4, mt: -6, mb: -12 });
  buildLines(); draw();
};

// ---------- presets & language ----------
for (const name of Object.keys(PRESETS)) $("preset").add(new Option(name, name));
$("preset").onchange = (e) => {
  const p = PRESETS[e.target.value];
  if (!p) return;
  state = { ...state, ...structuredClone(p) };
  e.target.value = "";
  syncControls(); buildLines(); draw();
};
$("lang").onchange = (e) => { state.lang = e.target.value; draw(); };

// ---------- colours & layout controls ----------
const sliders = [
  ["zoom", () => state.hero.zoom, (v) => (state.hero.zoom = v), "%"],
  ["heroX", () => (state.hero.x === "right" ? Math.round(rightX()) : state.hero.x), (v) => (state.hero.x = v), "px"],
  ["heroY", () => state.hero.y, (v) => (state.hero.y = v), "%"],
  ["fadeStart", () => state.fadeStart, (v) => (state.fadeStart = v), "px"],
  ["fadeWidth", () => state.fadeWidth, (v) => (state.fadeWidth = v), "px"],
  ["left", () => state.left, (v) => (state.left = v), "px"],
];
for (const [id, , set, unit] of sliders) {
  $(id).addEventListener("input", (e) => {
    set(Number(e.target.value));
    $(id + "Out").textContent = e.target.value + unit;
    draw();
  });
}
for (const id of ["panel", "accent", "text"]) {
  $(id).addEventListener("input", (e) => { state[id] = e.target.value.toUpperCase(); draw(); });
}
function swatches(boxId, list, key) {
  const box = $(boxId);
  for (const [name, hex] of list) {
    const b = document.createElement("button");
    b.style.background = hex;
    b.title = `${name} ${hex}`;
    b.onclick = () => { state[key] = hex; syncControls(); draw(); };
    box.appendChild(b);
  }
}
swatches("panelSwatches", PANELS, "panel");
swatches("accentSwatches", ACCENTS, "accent");

function rightX() {
  if (!heroImg) return 240;
  const h = (H * state.hero.zoom) / 100;
  return W - (heroImg.naturalWidth / heroImg.naturalHeight) * h;
}
$("alignRight").onclick = () => { state.hero.x = Math.round(rightX()); syncControls(); draw(); };

$("autoColours").onclick = () => {
  if (!heroImg) return alert("Pick an image first.");
  state.panel = samplePanel(heroImg);
  state.accent = sampleAccent(heroImg);
  syncControls(); draw();
};
$("guides").onchange = draw;

function syncControls() {
  if (state.hero.x === "right") state.hero.x = Math.round(rightX());
  for (const [id, get, , unit] of sliders) {
    $(id).value = get();
    $(id + "Out").textContent = get() + unit;
  }
  for (const id of ["panel", "accent", "text"]) $(id).value = state[id];
  $("lang").value = state.lang;
}

// Drag the image in the preview to pan it.
let drag = null;
canvas.addEventListener("pointerdown", (e) => {
  if (!heroImg) return;
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add("dragging");
  drag = { x: e.clientX, y: e.clientY, hx: state.hero.x, hy: state.hero.y };
});
canvas.addEventListener("pointermove", (e) => {
  if (!drag) return;
  const k = W / canvas.getBoundingClientRect().width;
  const dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k;
  state.hero.x = Math.round(drag.hx + dx);
  const h = (H * state.hero.zoom) / 100;
  if (h !== H) state.hero.y = Math.max(0, Math.min(100, Math.round(drag.hy + (dy / (H - h)) * 100)));
  syncControls(); draw();
});
const endDrag = () => { drag = null; canvas.classList.remove("dragging"); };
canvas.addEventListener("pointerup", endDrag);
canvas.addEventListener("pointercancel", endDrag);

// ---------- image sources ----------
function setBadge(text) {
  const b = $("heroBadge");
  b.hidden = !text;
  b.textContent = text || "";
}

async function useHero(url, src, { fresh = true } = {}) {
  heroImg = await loadImage(url);
  heroSrc = src;
  if (fresh) {
    // Sensible first crop: fill the height, subject pushed right of centre.
    state.hero.zoom = 100;
    const w = (heroImg.naturalWidth / heroImg.naturalHeight) * H;
    state.hero.x = Math.round(Math.max(W - w, Math.min(240, W - w * 0.62)));
    state.hero.y = 50;
  }
  setBadge(src.kind === "preview" ? "Preview only (low-res) — click “Use full-res” before exporting" : "");
  syncControls(); draw();
}

document.querySelectorAll(".tabs button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll(".tabs button").forEach((x) => x.classList.toggle("on", x === b));
    document.querySelectorAll(".tab").forEach((t) => (t.hidden = t.dataset.tab !== b.dataset.tab));
    if (b.dataset.tab === "library") loadLibrary();
  };
});

async function search(page = 1) {
  const term = $("searchTerm").value.trim();
  if (!term) return;
  lastSearch = { term, page };
  $("searchBtn").disabled = true;
  try {
    const j = await stock.search(term, page);
    const grid = $("results");
    if (page === 1) grid.innerHTML = "";
    for (const it of j.items) grid.appendChild(resultItem(it));
    $("moreBtn").hidden = !j.more;
    if (!j.items.length && page === 1) grid.innerHTML = `<p class="hint">No results.</p>`;
  } catch (e) {
    alert("Search failed: " + e.message);
  } finally {
    $("searchBtn").disabled = false;
  }
}

function resultItem(it) {
  const d = document.createElement("div");
  d.className = "item";
  d.title = it.title || "";
  const im = document.createElement("img");
  im.loading = "lazy"; im.alt = ""; im.src = it.preview;
  const lic = document.createElement("span");
  lic.className = "lic"; lic.textContent = it.licence || "";
  d.append(im, lic);
  d.onclick = async (ev) => {
    if (ev.target.classList.contains("use")) return;
    document.querySelectorAll("#results .item").forEach((x) => x.classList.toggle("on", x === d));
    document.querySelectorAll("#results .use").forEach((x) => x.remove());
    const btn = document.createElement("button");
    btn.className = "use";
    btn.textContent = it.cached ? "Use full-res (in library)" : "Use full-res";
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = "Downloading…";
      try {
        const url = await stock.download(it.id, it.preview);
        const keep = heroSrc && heroSrc.kind === "preview" && heroSrc.id === it.id;
        await useHero(url, { kind: "full", url: stock.getMode() === "server" ? url : `${it.id}.jpg`, id: it.id }, { fresh: !keep });
        it.cached = true;
        btn.textContent = "✓ Full-res in use";
      } catch (e) {
        btn.disabled = false; btn.textContent = "Use full-res";
        alert("Download failed: " + e.message);
      }
    };
    d.appendChild(btn);
    try {
      await useHero(stock.previewUrl(it.preview), { kind: "preview", url: it.preview, id: it.id });
    } catch (e) { alert(e.message); }
  };
  return d;
}

$("searchBtn").onclick = () => search(1);
$("searchTerm").addEventListener("keydown", (e) => e.key === "Enter" && search(1));
$("moreBtn").onclick = () => search(lastSearch.page + 1);

async function loadLibrary() {
  const box = $("library");
  box.innerHTML = `<p class="hint">Loading…</p>`;
  try {
    const items = await stock.library();
    box.innerHTML = items.length ? "" : `<p class="hint">Nothing downloaded yet.</p>`;
    for (const it of items) {
      const d = document.createElement("div");
      d.className = "item";
      const im = document.createElement("img");
      im.loading = "lazy"; im.alt = ""; im.src = it.thumb;
      d.append(im);
      d.onclick = () => {
        document.querySelectorAll("#library .item").forEach((x) => x.classList.toggle("on", x === d));
        useHero(it.url, { kind: "full", url: stock.getMode() === "server" ? it.url : `${it.id}.jpg`, id: it.id });
      };
      box.appendChild(d);
    }
  } catch (e) {
    box.innerHTML = `<p class="hint">${e.message}</p>`;
  }
}

$("upload").onchange = (e) => {
  const f = e.target.files[0];
  if (f) useHero(URL.createObjectURL(f), { kind: "upload", url: f.name });
};

// ---------- Magnific key (browser mode) ----------
function refreshStockUi() {
  const browser = stock.getMode() === "browser";
  $("keyBox").hidden = !browser;
  $("searchBtn").disabled = !stock.enabled();
  $("keyState").textContent = stock.getKey() ? "Key saved in this browser." : "No key yet.";
  $("clearKey").hidden = !stock.getKey();
  if (!stock.enabled()) {
    $("stockHint").textContent = browser
      ? "Add your Magnific API key above to search stock photos. You can still upload images."
      : "Stock search is off: set MAGNIFIC_API_KEY in .env on the server. You can still upload images.";
  } else {
    $("stockHint").textContent = "Use mood words — “dark”, “silhouette”, “golden glow”, “night sky”. Click a result to try it; “Use full-res” downloads it.";
  }
}
$("saveKey").onclick = () => {
  const k = $("keyInput").value.trim();
  if (!k) return;
  stock.setKey(k);
  $("keyInput").value = "";
  refreshStockUi();
};
$("clearKey").onclick = () => { stock.setKey(""); refreshStockUi(); };

// ---------- export ----------
function slug(s) {
  return (s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
function fileBase() {
  const typed = $("fileName").value.trim();
  if (typed) return slug(typed) || typed;
  const words = state.lines.map((l) => (l.script !== undefined ? l.script : (l.t || "") + " " + (l.after?.script || ""))).join(" ");
  const s = slug(words);
  // Devanagari headlines slug to almost nothing, so fall back to a dated name.
  if ((s.match(/[a-z]/g) || []).length < 3) return `asttrolok-banner-${state.lang}-${new Date().toISOString().slice(0, 10)}`;
  return s;
}

async function exportImage(type) {
  if (heroSrc?.kind === "preview" && !confirm("The image is still the low-res preview. Export anyway?")) return;
  await loadFonts(state);
  const c = document.createElement("canvas");
  render(c, state, { hero: heroImg, logo: logoImg, scale: Number($("exportScale").value) });
  const q = Math.min(100, Math.max(50, Number($("quality").value) || 90)) / 100;
  c.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${fileBase()}.${type === "image/png" ? "png" : "jpg"}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, type, q);
}
$("exportJpg").onclick = () => exportImage("image/jpeg");
$("exportPng").onclick = () => exportImage("image/png");

$("saveJson").onclick = () => {
  const data = { ...state, heroSrc: heroSrc && heroSrc.kind !== "upload" ? heroSrc : null };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  a.download = `${fileBase()}.json`;
  a.click();
};

// Accepts Studio designs and the older CLI configs (heroSize / heroPos strings).
function normalise(c) {
  const out = { ...structuredClone(DEFAULTS), ...c };
  out.hero = { ...DEFAULTS.hero, ...(c.hero && typeof c.hero === "object" ? c.hero : {}) };
  if (typeof c.heroSize === "string") {
    const m = /auto\s+(\d+(?:\.\d+)?)%/.exec(c.heroSize);
    if (m) out.hero.zoom = Number(m[1]);
  }
  if (typeof c.heroPos === "string") {
    const [px, py] = c.heroPos.split(/\s+/);
    out.hero.x = px === "right" ? "right" : parseFloat(px) || 0;
    out.hero.y = py ? parseFloat(py) : 50;
  }
  if (typeof c.hero === "string" && c.hero) {
    const file = c.hero.split("/").pop();
    out.heroSrc = { kind: "full", url: file, id: (/^(\d+)\./.exec(file) || [])[1] };
  }
  delete out.heroSize; delete out.heroPos;
  if (typeof out.hero === "string") out.hero = { ...DEFAULTS.hero };
  return out;
}

async function applyDesign(c) {
  state = normalise(c);
  const src = state.heroSrc;
  delete state.heroSrc;
  heroImg = null; heroSrc = null; setBadge("");
  if (src?.url && src.kind !== "upload") {
    const url = await stock.resolveSaved(src);
    if (!url) { setBadge("Image not in this library — search or upload it again"); syncControls(); buildLines(); draw(); return; }
    try {
      const keepX = state.hero.x;
      await useHero(url, src, { fresh: false });
      state.hero.x = keepX;
    } catch { setBadge("Image not found on this server — pick one again"); }
  }
  syncControls(); buildLines(); draw();
}

$("loadJson").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try { await applyDesign(JSON.parse(await f.text())); } catch (err) { alert("Not a valid design file: " + err.message); }
  e.target.value = "";
};

// ---------- boot ----------
(async function boot() {
  logoImg = await loadImage("assets/asttrolok-logo.png").catch(() => null);
  await stock.init();
  refreshStockUi();
  const saved = localStorage.getItem(STORE);
  if (saved) {
    try { await applyDesign(JSON.parse(saved)); return; } catch { /* fall through */ }
  }
  syncControls(); buildLines(); draw();
})();
