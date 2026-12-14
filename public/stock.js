// Stock images + library, in two modes:
//  • server mode — the Node server (server.js) holds the Magnific key and a shared image library.
//  • browser mode — static hosting (GitHub Pages): each person enters their own Magnific key,
//    which stays in this browser's localStorage; downloaded images are kept in IndexedDB.
// Magnific's API and CDNs send `Access-Control-Allow-Origin: *`, so the browser can call them directly.

const API = "https://api.magnific.com/v1";
const KEY_STORE = "asttrolok-banner-studio:magnific-key";
const DB_NAME = "asttrolok-banner-studio";

let mode = "browser";
let serverStock = false;

export async function init() {
  try {
    const r = await fetch("api/config", { cache: "no-store" });
    if (r.ok && (r.headers.get("content-type") || "").includes("json")) {
      const j = await r.json();
      mode = "server";
      serverStock = Boolean(j.stock);
    }
  } catch { /* static hosting */ }
  return { mode, enabled: enabled() };
}

export const getMode = () => mode;
export const getKey = () => localStorage.getItem(KEY_STORE) || "";
export function setKey(k) {
  if (k) localStorage.setItem(KEY_STORE, k.trim());
  else localStorage.removeItem(KEY_STORE);
}
export const enabled = () => (mode === "server" ? serverStock : Boolean(getKey()));

class StockError extends Error {}

async function serverJson(path, opts) {
  const r = await fetch(path, opts);
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new StockError(j.error || r.statusText);
  return j;
}

async function magnific(path) {
  const key = getKey();
  if (!key) throw new StockError("Add your Magnific API key first.");
  const r = await fetch(API + path, { headers: { "x-magnific-api-key": key, "Accept-Language": "en-US" } });
  const j = await r.json().catch(() => null);
  if (!r.ok) {
    if (r.status === 401) throw new StockError("Magnific rejected the API key — check it under “Magnific API key”.");
    throw new StockError(`Magnific ${r.status}: ${j?.message || r.statusText}`);
  }
  return j;
}

// ---------- IndexedDB library (browser mode) ----------
function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("heroes", { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idb(op, ...args) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction("heroes", op === "get" || op === "getAll" || op === "getAllKeys" ? "readonly" : "readwrite");
    const req = tx.objectStore("heroes")[op](...args);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
const urls = new Map();
function blobUrl(id, blob) {
  if (!urls.has(id)) urls.set(id, URL.createObjectURL(blob));
  return urls.get(id);
}

// ---------- public API ----------
/** @returns {Promise<{items:{id,title,licence,preview,cached}[], more:boolean}>} */
export async function search(term, page = 1) {
  if (mode === "server") return serverJson(`api/search?term=${encodeURIComponent(term)}&page=${page}`);
  const q = `/resources?term=${encodeURIComponent(term)}&page=${page}&limit=24` +
    `&filters[content_type][photo]=1&filters[orientation][landscape]=1`;
  const j = await magnific(q);
  const have = new Set(await idb("getAllKeys"));
  const items = (j.data || []).map((d) => ({
    id: String(d.id), title: d.title, licence: d.licenses?.[0]?.type,
    preview: d.image?.source?.url, cached: have.has(String(d.id)),
  })).filter((d) => d.preview);
  const last = j.meta?.last_page ?? j.meta?.pagination?.last_page;
  return { items, more: last ? page < last : items.length === 24 };
}

/** URL the canvas can draw for a low-res preview. */
export function previewUrl(preview) {
  if (mode === "server") return `api/proxy?url=${encodeURIComponent(preview)}`;
  return preview.replace(/^http:/, "https:");
}

/** Downloads the full-res file (or reuses the library copy). @returns {Promise<string>} usable image URL */
export async function download(id, preview) {
  if (mode === "server") {
    const j = await serverJson("api/download", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, preview }),
    });
    return j.url;
  }
  const hit = await idb("get", id);
  if (hit) return blobUrl(id, hit.blob);
  const j = await magnific(`/resources/${id}/download`);
  const fileUrl = j.data?.url;
  if (!fileUrl) throw new StockError("Magnific returned no download URL.");
  const ext = ((j.data.filename || "").split(".").pop() || "").toLowerCase();
  if (!["jpg", "jpeg", "png", "webp"].includes(ext)) throw new StockError(`This asset is a .${ext} file, not a photo the editor can use.`);
  const r = await fetch(fileUrl);
  if (!r.ok) throw new StockError(`File download failed (${r.status}).`);
  const blob = await r.blob();
  await idb("put", { id, blob, preview: preview || null, filename: j.data.filename, at: new Date().toISOString() });
  return blobUrl(id, blob);
}

/** @returns {Promise<{id,url,thumb}[]>} newest first */
export async function library() {
  if (mode === "server") return (await serverJson("api/library")).items;
  const all = await idb("getAll");
  return all.sort((a, b) => b.at.localeCompare(a.at)).map((h) => ({
    id: h.id, url: blobUrl(h.id, h.blob), thumb: h.preview ? previewUrl(h.preview) : blobUrl(h.id, h.blob),
  }));
}

export async function removeFromLibrary(id) {
  if (mode !== "browser") return;
  await idb("delete", id);
  if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); }
}

/** Resolve a saved design's image reference to a URL in the current mode, or null. */
export async function resolveSaved(src) {
  if (!src?.url) return null;
  if (src.kind === "preview") return previewUrl(src.url);
  const id = src.id || (/(\d+)\.(jpe?g|png|webp)$/.exec(src.url) || [])[1];
  if (mode === "server") return id ? `heroes/${src.url.split("/").pop()}` : null;
  if (!id) return null;
  const hit = await idb("get", id);
  return hit ? blobUrl(id, hit.blob) : null;
}
