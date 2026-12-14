// Headline patterns from STYLE_GUIDE.md section 5. Each preset only sets lang + lines + accent;
// the hero and colours stay as they are.
const sig = (script, o = {}) => ({ script, font: "sign", size: 52, rot: -4, x: 8, y: 8, ...o });

export const PRESETS = {
  "A — 3 lines + script word": {
    lang: "en",
    lines: [
      { t: "Why Marriage", s: "reg" },
      { t: "Gets", s: "reg", after: sig("Delayed", { size: 54, y: 6 }) },
      { t: "Again and Again", s: "reg" },
    ],
  },
  "A — script word on its own line": {
    lang: "en",
    lines: [
      { t: "All Zodiac Signs &", s: "reg" },
      { t: "Their Biggest", s: "reg" },
      { script: "Opportunities", font: "sign", size: 50, rot: -4, x: 48, y: 6, mt: -4, mb: -12 },
      { t: "in 2027", s: "reg" },
    ],
  },
  "A′ — script word leads": {
    lang: "en",
    lines: [
      { script: "Lucky", font: "sign", size: 58, rot: -4, x: 0, y: 6, mt: 0, mb: -14 },
      { t: "Numbers and Colours", s: "reg", size: 29 },
      { t: "for 2027 by Sign", s: "reg", size: 29 },
    ],
  },
  "B — bold title + subtitle": {
    lang: "en",
    lines: [
      { t: "Aja Ekadashi 2026:", s: "bold" },
      { t: "Date, Vrat &", s: "sub" },
      { t: "Spiritual Benefits", s: "sub" },
    ],
  },
  "B+A — bold title + script word": {
    lang: "en",
    lines: [
      { t: "Jupiter", s: "bold" },
      { t: "Transit 2026:", s: "bold" },
      { script: "Effects", font: "sign", size: 52, rot: -4, x: 0, y: 6, mt: -6, mb: -16 },
      { t: "on All Zodiac Signs", s: "reg", size: 29 },
    ],
  },
  "C — bold keyword line": {
    lang: "en",
    lines: [
      { t: "Importance of", s: "reg" },
      { t: "Ekadashi Fasting", s: "bold" },
      { t: "in Vedic Astrology", s: "reg" },
    ],
  },
  "D — accent-coloured keyword": {
    lang: "en",
    lines: [
      { t: "Career Astrology 2027:", s: "reg", key: "Career", size: 28 },
      { t: "Who Will Achieve", s: "reg", size: 28 },
      { t: "Professional", s: "reg", size: 28, after: sig("Success?", { size: 52, y: 10 }) },
    ],
  },
  "H1 — Hindi, accent middle line": {
    lang: "hi",
    accent: "#FFC526",
    lines: [
      { t: "जून 2026 के", s: "reg" },
      { t: "सबसे शुभ दिन", s: "hl" },
      { t: "कौन से हैं?", s: "reg" },
    ],
  },
  "H2 — Hindi, bold first line": {
    lang: "hi",
    lines: [
      { t: "जून 2026:", s: "bold" },
      { t: "ग्रहों का आपकी जिंदगी", s: "reg" },
      { t: "पर बड़ा असर", s: "reg" },
    ],
  },
};

// Accent swatches seen across the reference banners (STYLE_GUIDE.md section 6).
export const ACCENTS = [
  ["Gold", "#F7C21A"], ["Yellow", "#FFC526"], ["Cyan", "#36D8EE"], ["Neon green", "#3CFF4F"],
  ["Lilac", "#E6B8E8"], ["Blush", "#F3B9AE"], ["Orange", "#F08A3C"], ["White", "#FFFFFF"],
];

export const PANELS = [
  ["Black", "#000000"], ["Maroon", "#3A0A0A"], ["Brown", "#2B1607"], ["Navy", "#0A1730"], ["Indigo", "#0E1035"],
];
