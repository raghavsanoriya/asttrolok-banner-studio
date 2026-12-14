// Asttrolok banner renderer — draws a banner config onto a canvas.
// Layout rules follow STYLE_GUIDE.md (800x400, dark panel + fade, left headline, logo top-right).

export const W = 800, H = 400;

export const SCRIPT_FONTS = {
  sign:   { family: "Mrs Saint Delafield", size: 48, label: "Signature (Mrs Saint Delafield)" },
  allura: { family: "Allura",              size: 44, label: "Signature (Allura)" },
  vibes:  { family: "Great Vibes",         size: 40, label: "Signature (Great Vibes)" },
  brush:  { family: "Yellowtail",          size: 36, label: "Brush (Yellowtail)" },
  hand:   { family: "Nothing You Could Do",size: 26, label: "Handwritten (Nothing You Could Do)" },
  caveat: { family: "Caveat",              size: 34, label: "Handwritten (Caveat)", weight: 500 },
};

// Text line styles: [weight, size, lineHeight, letterSpacing, useAccent]
const STYLES_EN = {
  reg:   [400, 31, 1.2, -0.2, false],
  light: [300, 31, 1.2, -0.2, false],
  bold:  [700, 33, 1.18, -0.3, false],
  sub:   [400, 24, 1.3, 0, false],
  hl:    [700, 33, 1.18, -0.3, true],
};
const STYLES_HI = {
  reg:   [400, 30, 1.45, 0, false],
  light: [400, 30, 1.45, 0, false],
  bold:  [700, 38, 1.3, 0, false],
  sub:   [400, 24, 1.4, 0, false],
  hl:    [700, 39, 1.3, 0, true],
};

export const DEFAULTS = {
  lang: "en",
  panel: "#000000",
  accent: "#F7C21A",
  text: "#FFFFFF",
  left: 50,
  fadeStart: 250,
  fadeWidth: 170,
  hero: { zoom: 100, x: 240, y: 50 },   // zoom = % of banner height, x = px from left, y = % (CSS background-position style)
  lines: [],
};

const LOGO_BOX = { x: 724, y: 11, w: 69, h: 69 };

function font(weight, size, family) { return `${weight} ${size}px "${family}"`; }

function metrics(ctx, f, sample = "Hg") {
  ctx.font = f;
  const m = ctx.measureText(sample);
  return { asc: m.fontBoundingBoxAscent, desc: m.fontBoundingBoxDescent };
}

function textFamily(lang) { return lang === "hi" ? "Baloo 2" : "Sora"; }

// Width of a text run with letter spacing applied.
function runWidth(ctx, text, ls) {
  ctx.letterSpacing = ls + "px";
  return ctx.measureText(text).width;
}

function scriptSpec(o) {
  const f = SCRIPT_FONTS[o.font] || SCRIPT_FONTS.sign;
  return { family: f.family, weight: f.weight || 400, size: o.size || f.size };
}

/** Lays the copy block out; returns drawable ops. */
function layout(ctx, cfg) {
  const styles = cfg.lang === "hi" ? STYLES_HI : STYLES_EN;
  const fam = textFamily(cfg.lang);
  const boxes = [];
  for (const l of cfg.lines || []) {
    if (l.script !== undefined) {
      const s = scriptSpec(l);
      const mt = l.mt ?? -14, mb = l.mb ?? -14;
      boxes.push({ kind: "script", l, s, h: s.size, mt, mb });
    } else {
      const [weight, size0, lh, ls, accent] = styles[l.s] || styles.reg;
      const size = l.size || size0;
      boxes.push({ kind: "text", l, weight, size, lh, ls, accent, h: size * lh, mt: 0, mb: 0 });
    }
  }
  const total = boxes.reduce((a, b) => a + b.mt + b.h + b.mb, 0);
  let y = H / 2 - total / 2;
  for (const b of boxes) { y += b.mt; b.top = y; y += b.h + b.mb; }
  return { boxes, fam };
}

function drawScript(ctx, o, s, left, top, color) {
  const f = font(s.weight, s.size, s.family);
  const { asc, desc } = metrics(ctx, f);
  ctx.save();
  ctx.font = f;
  ctx.letterSpacing = "0px";
  ctx.fillStyle = color;
  ctx.translate(left + (o.x || 0), top + s.size / 2 + (o.y || 0));
  ctx.rotate(((o.rot || 0) * Math.PI) / 180);
  const base = -s.size / 2 + (s.size - (asc + desc)) / 2 + asc;
  ctx.fillText(o.script, 0, base);
  ctx.restore();
}

function drawCopy(ctx, cfg) {
  const { boxes, fam } = layout(ctx, cfg);
  const x0 = cfg.left;
  ctx.textBaseline = "alphabetic";
  for (const b of boxes) {
    if (b.kind === "script") {
      drawScript(ctx, b.l, b.s, x0, b.top, cfg.accent);
      continue;
    }
    const l = b.l;
    const base = font(b.weight, b.size, fam);
    const { asc, desc } = metrics(ctx, base);
    const baseline = b.top + (b.h - (asc + desc)) / 2 + asc;
    const color = b.accent ? cfg.accent : cfg.text;
    // Split around the accent keyword (pattern D).
    const parts = [];
    if (l.key && (l.t || "").includes(l.key)) {
      const i = l.t.indexOf(l.key);
      parts.push([l.t.slice(0, i), false], [l.key, true], [l.t.slice(i + l.key.length), false]);
    } else parts.push([l.t || "", false]);
    let x = x0;
    for (const [txt, isKey] of parts) {
      if (!txt) continue;
      ctx.font = isKey ? font(Math.max(600, b.weight), b.size, fam) : base;
      ctx.letterSpacing = b.ls + "px";
      ctx.fillStyle = isKey ? cfg.accent : color;
      ctx.fillText(txt, x, baseline);
      x += ctx.measureText(txt).width;
    }
    if (l.after && l.after.script) {
      const s = scriptSpec(l.after);
      const lineBottom = b.top + b.h;
      drawScript(ctx, l.after, s, x, lineBottom - s.size, cfg.accent);
    }
  }
  ctx.letterSpacing = "0px";
}

function drawHero(ctx, img, hero) {
  if (!img) return;
  const h = (H * hero.zoom) / 100;
  const w = (img.naturalWidth / img.naturalHeight) * h;
  const x = hero.x === "right" ? W - w : hero.x;
  const y = ((H - h) * hero.y) / 100;
  ctx.drawImage(img, x, y, w, h);
}

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  const n = m ? parseInt(m[1], 16) : 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function drawFade(ctx, cfg) {
  const [r, g, b] = hexToRgb(cfg.panel);
  const fs = cfg.fadeStart, fw = cfg.fadeWidth;
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, `rgba(${r},${g},${b},1)`);
  grad.addColorStop(Math.min(fs / W, 1), `rgba(${r},${g},${b},1)`);
  grad.addColorStop(Math.min((fs + fw * 0.45) / W, 1), `rgba(${r},${g},${b},0.7)`);
  grad.addColorStop(Math.min((fs + fw) / W, 1), `rgba(${r},${g},${b},0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
}

/**
 * Render a banner.
 * @param {HTMLCanvasElement} canvas
 * @param {object} cfg   banner config (see DEFAULTS)
 * @param {{hero?:HTMLImageElement, logo?:HTMLImageElement, scale?:number, guides?:boolean}} assets
 */
export function render(canvas, cfg, { hero, logo, scale = 1, guides = false } = {}) {
  cfg = { ...DEFAULTS, ...cfg, hero: { ...DEFAULTS.hero, ...(cfg.hero || {}) } };
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = cfg.panel;
  ctx.fillRect(0, 0, W, H);
  drawHero(ctx, hero, cfg.hero);
  drawFade(ctx, cfg);
  drawCopy(ctx, cfg);
  if (logo) ctx.drawImage(logo, LOGO_BOX.x, LOGO_BOX.y, LOGO_BOX.w, LOGO_BOX.h);
  if (guides) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,80,80,.8)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(360, 0); ctx.lineTo(360, H); ctx.stroke();
    ctx.strokeStyle = "rgba(80,200,255,.6)";
    ctx.beginPath(); ctx.moveTo(cfg.fadeStart, 0); ctx.lineTo(cfg.fadeStart, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    ctx.restore();
  }
}

/** Fonts the canvas needs; await before rendering so text uses the right faces. */
export async function loadFonts(cfg) {
  const fam = textFamily(cfg.lang);
  const sample = cfg.lang === "hi" ? "हिंदी 2027" : "Ag 2027";
  const loads = [400, 600, 700].map((w) => document.fonts.load(`${w} 30px "${fam}"`, sample));
  if (cfg.lang !== "hi") loads.push(document.fonts.load(`300 30px "Sora"`, sample));
  const scripts = new Set();
  for (const l of cfg.lines || []) {
    if (l.script !== undefined) scripts.add(l.font || "sign");
    if (l.after?.script) scripts.add(l.after.font || "sign");
  }
  for (const k of scripts) {
    const f = SCRIPT_FONTS[k] || SCRIPT_FONTS.sign;
    loads.push(document.fonts.load(`${f.weight || 400} 40px "${f.family}"`, "Abc"));
  }
  await Promise.all(loads);
}

/** Darkest tone along the left 15% of the image — the house rule for the panel colour. */
export function samplePanel(img) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 36;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(img, 0, 0, 64, 36);
  const d = x.getImageData(0, 0, 64, 36).data;
  let best = null;
  for (let i = 0; i < d.length; i += 4) {
    const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    if (!best || lum < best[3]) best = [d[i], d[i + 1], d[i + 2], lum];
  }
  // Average the darkest band so the colour is not a single noisy pixel.
  const thr = best[3] + 6;
  let n = 0, r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) {
    const lum = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
    if (lum <= thr) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  }
  return toHex(r / n, g / n, b / n);
}

/** Brightest saturated colour in the image — the glow used for the accent. */
export function sampleAccent(img) {
  const c = document.createElement("canvas");
  c.width = 80; c.height = 45;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(img, 0, 0, 80, 45);
  const d = x.getImageData(0, 0, 80, 45).data;
  let best = null;
  for (let i = 0; i < d.length; i += 4) {
    const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max ? (max - min) / max : 0;
    const score = sat * 0.6 + (max / 255) * 0.4;
    if (max > 120 && sat > 0.35 && (!best || score > best[3])) best = [r, g, b, score];
  }
  if (!best) return "#F7C21A";
  // Lift to a bright, readable tint of that hue.
  const [r, g, b] = best;
  const k = 235 / Math.max(r, g, b);
  return toHex(Math.min(255, r * k), Math.min(255, g * k), Math.min(255, b * k));
}

function toHex(r, g, b) {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();
}
