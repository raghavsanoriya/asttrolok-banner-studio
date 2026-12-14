# Asttrolok Blog Banner – Style Guide

Derived from a frame-by-frame read of the 40 reference banners (1–20 = June 2026 batch, 21–40 = August 2026 batch).

---

## 1. Canvas

| Property | Value |
|---|---|
| Size | **800 × 400 px** (2:1). August batch exported at 801 × 401 – treat 800 × 400 as the master. |
| Format | JPG, high quality (~85–90) |
| Safe area | Text never crosses ~45 % of the width (x ≤ 360). Logo lives in the top-right 70 × 70 px. |

## 2. Layout (identical on all 40)

```
┌──────────────────────────────────────────────────────────────┐
│ DARK SOLID PANEL      │  FADE   │      HERO IMAGE      [logo] │
│                       │ ~150px  │                             │
│  Headline block       │ ◄──────►│   focal subject centred     │
│  (left, v-centred)    │         │   around x ≈ 500–600        │
│                       │         │                             │
└──────────────────────────────────────────────────────────────┘
 0                    ~260      ~420                          800
```

- **Left panel**: flat colour from x = 0 to ~240–300, then a soft horizontal feather (~120–200 px) into the photo. The fade is organic (follows the image's own shadows), never a hard edge.
- **Panel colour = darkest tone of the hero image**, not always black:
  - Pure black `#000000` – default (cosmic, deity, night scenes) – ~80 % of banners
  - Deep maroon `#3A0A0A` – red kalash/muhurat (#22)
  - Dark brown `#2B1607` – warm photo of hands/keys (#34, #35)
  - Deep navy `#0A1730` – blue zodiac wheel (#38)
  - Navy-indigo `#0E1035` – purple/blue zodiac hands (#39)
- **Headline block**: left-aligned, vertically centred (block sits roughly y = 130–280). Left margin **x ≈ 30 px** (June batch) or **x ≈ 55 px** (August batch) – use **~50 px** going forward.
- **Hero subject** sits right-of-centre; nothing important behind the text.

## 3. Logo

- Asttrolok mark (stylised lowercase **"a"** in yellow/orange with red–blue–white flag stripes and a small swoosh on top) + wordmark **"asttrolok"** in white, bold, ~11 px, centred below.
- Position: top-right, mark ≈ 32 px tall, block occupies roughly x 735–792, y 14–68.
- Always present, never recoloured, no background plate.
- Files: `public/assets/asttrolok-logo.png` = **white** version (white bird + white wordmark, transparent 315×315): use it on every dark banner. `public/assets/asttrolok-logo-green.png` = green version, for light backgrounds only.
- Template placement (checked against reference #18 to within ~1 px): img 69×69 at left 724, top 11.

## 4. Typography

### Fonts
| Role | Font (closest Google Font match) | Notes |
|---|---|---|
| Headline (Latin) | **Sora** – Light 300 / Regular 400 | Geometric, open, wide. Used on every English banner. |
| Headline bold | **Sora** SemiBold 600 / Bold 700 | For titles in hierarchy styles B/C/D. |
| Hindi (Devanagari) | **Poppins** (has Devanagari) or **Hind** | Regular 400 for normal lines, SemiBold/Bold 600–700 for highlighted line. |
| Script accent – signature (most common) | **Mrs Saint Delafield**, **Allura**, **Great Vibes** | Thin flourish script with long swashes (#2, 3, 8, 9, 10, 11, 12, 15, 17, 18, 20, 23, 27, 39, 40). |
| Script accent – brush | **Yellowtail**, **Kaushan Script** | Heavier brush italic (#14, 22, 38). |
| Script accent – handwritten | **Caveat**, **Nothing You Could Do** | Casual pen (#21, 28, 34, 35, 36, 37). |

### Sizes (at 800 × 400)
- Regular headline: **30–34 px**, line-height **1.15–1.2**, 3 lines (sometimes 4).
- Bold title line: **32–36 px**.
- Subtitle under bold title: **22–26 px** regular.
- Script accent word: visually **1.2–1.6×** the cap height of the headline (≈ 34–48 px font-size), often rotated **-3° to -8°**.
- Hindi: normal lines ~30 px, highlighted line ~38–40 px bold.

### Text colour
- Default: **pure white `#FFFFFF`**.
- Occasionally tinted to harmonise with the hero: cream `#FFF3C4` (#24 rakhi), pale moon-blue `#C8DCEF` (#26 Shravan).

## 5. Headline hierarchy patterns

| Code | Pattern | Examples |
|---|---|---|
| **A** | 3 lines regular white + **one script accent word** in accent colour, overlapping the lines | #2, 3, 8, 9, 10, 11, 12, 15, 17, 18, 21, 22, 23, 34, 35, 36, 37, 38, 39 |
| **A′** | Script word **leads** the headline (on line 1 or sitting above it) | #14 "Astrology Myths", #27 "Krishna", #40 "Lucky" |
| **B** | **Bold title** (1–2 lines, often ends with ":") + smaller **regular subtitle** (1–2 lines) | #19, 24, 26, 29, 31, 32, 33 |
| **B+A** | Bold title + regular lines + script accent | #20 "Jupiter Transit 2026: *Effects* on All Zodiac Signs" |
| **C** | Regular line + **bold white keyword** line | #25 "Zodiac Remedies for / **Raksha Bandhan**", #30 "Importance of / **Ekadashi Fasting** / in Vedic Astrology" |
| **D** | Keyword in **accent-coloured semibold sans** (+ optional script) | #13 "**Career** *Choices:*", #16 "*Through* **Kundali**" |
| **H1** | Hindi: line 1 white regular, **line 2 bold, larger, accent colour**, line 3 white regular | #1 (cyan), #4 (yellow), #5 (cyan), #6 (yellow) |
| **H2** | Hindi: **line 1 bold white large** (ends ":"), lines 2–3 regular | #7 |

### Script accent placement rules
- The script word is the **emotional/keyword** of the title (Delayed, Love, Predictions, Success, Effects, muhurat, horoscope, growth, Sign, Lucky, fasting, calendar, transits…).
- It **overlaps** neighbouring lines: hangs off the baseline of the line above, or tucks between two lines, swashes crossing into the regular text. It is *not* boxed into its own clean line.
- Commonly placed **right after the last word of a line** (inline continuation) or **centred under a line**, shifted right.
- Only **one** script word per banner.

## 6. Accent colour

The accent (script word / highlighted Hindi line / coloured keyword) is **sampled from the hero image's glow/highlight colour**:

| Image mood | Accent | Examples |
|---|---|---|
| Teal / cyan cosmic, moonlight, blue | Cyan `#36D8EE` / `#22C9F0` | #1, 3, 5, 18, 27 |
| Gold glow, sun, Shiva, temple | Gold-yellow `#F7C21A` / `#FFD23F` | #9, 11, 12, 13, 14, 16, 17, 22, 23, 38, 40 |
| Red / maroon, warm festive | Yellow `#FFC526` (Hindi) | #6 |
| Green-black mystic | Neon green `#3CFF4F` | #8 |
| Pink / magenta / purple | Lilac `#E6B8E8` / blush `#F3B9AE` | #2, 10, 15 |
| Orange planet / fire | Orange `#F08A3C` | #21 |
| Brown / neutral photo | Warm yellow `#F5C542` | #34, 35, 36 |
| Low-key monochrome | White (script only) | #37, 39 |
| Kundali/scroll | Gold `#F6B91D` | #16 |

## 7. Hero imagery

- **Photoreal or high-end AI cinematic**, low-key lighting, deep blacks, one strong light source / rim light / glow.
- Single clear focal subject on the right half; left 35 % of the image naturally dark (so the fade looks seamless).
- Recurring subjects:
  - **Cosmic**: galaxies, star dust, eclipses, planets (Jupiter, Mars), zodiac wheels, constellations, glowing silhouettes.
  - **Devotional**: Hindu deities in rich painterly/3D devotional style (Gayatri, Shiva, Krishna, Vishnu-Lakshmi on Sheshnag, Shiv-Parvati), often against a starry sky or full moon.
  - **Ritual props**: brass kalash with coconut & marigolds, rakhis, diyas, kumkum & rice, puja thali.
  - **Life topics**: hands with keys (house/vehicle), mehendi hands with ring (marriage), businessmen looking at stars (career), suited man + glowing stairs (growth), lottery ball with crown (luck).
  - **Village/festival scenes**: women around banyan tree, decorated jhula, rishis by river at dusk.
- Colour grade per topic: teal-blue cosmic, gold-amber sacred, crimson festive, purple mystic, warm-brown photographic.
- No text, no watermark inside the hero.

## 8. Do / Don't

**Do**
- Keep everything left-aligned, max 3–4 short lines, title-case (English).
- Use the year (2026) and month in the headline when the post is time-bound.
- Match accent colour to the image's glow.
- Keep the left panel a single flat colour that feathers into the photo.

**Don't**
- Add buttons, borders, badges, drop shadows, outlines or gradients on text.
- Use more than one accent colour or more than one script word.
- Put text over the bright part of the photo.
- Centre the headline.

## 9. Production checklist

1. Write headline (≤ 10 words) → pick the keyword for the accent.
2. Choose pattern (A / A′ / B / C / D / H1 / H2).
3. Generate / source hero image 800 × 400 (or larger, 2:1) with dark left side and subject on the right.
4. Sample the panel colour (darkest image tone) and accent colour (image glow).
5. Compose in Banner Studio → Download JPG (800 × 400).
6. Check: logo top-right, text inside x ≤ 360, script word overlaps naturally, fade seamless.

## 10. Making a banner

Use Banner Studio (see the README): pick a pattern, type the headline, search or upload a hero, press **Pick colours from image**, nudge the crop, then **Download JPG**.
