# Asttrolok Banner Studio

A small web app for making Asttrolok blog banners (800 × 400 JPG) in the house style: dark panel fading into a cinematic image, left-aligned headline with one script accent word, and the Asttrolok logo top-right. Hindi banners use **Baloo 2**.

## Two ways to run it

- **Online (GitHub Pages)**: the `public/` folder is a complete static app. Open the site, paste your own Magnific API key once (it stays in your browser and is sent only to Magnific), and go. Images you download are kept in your browser's library. The workflow in `.github/workflows/pages.yml` publishes `public/` on every push to `main`.
- **Your own server (below)**: the key lives on the server, and the whole team shares one image library.

## Quick start (own server)

You need [Node.js](https://nodejs.org) 18 or newer. There is nothing to install with npm.

```bash
git clone <this repo>
cd asttrolok-banner-studio
cp .env.example .env        # then put your Magnific API key in .env
npm start
```

Open **http://localhost:4321**.

On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp`.

## Making a banner

1. **Headline**: pick a pattern (e.g. *A — 3 lines + script word*), choose English or Hindi, and type your lines.
   - *Regular / Light / Bold / Subtitle / Highlight* are the text styles from the style guide.
   - Tick **Script word after this line** for a signature-style word that overlaps the line (e.g. *Delayed*), or add a **Script line** for one on its own line.
   - **Accent word** colours one word of a line in the accent colour.
2. **Image**: search Magnific stock (use mood words: *dark*, *silhouette*, *golden glow*, *night sky*). Clicking a result shows a low-res preview for free; **Use full-res** downloads it (this uses one download from the Magnific plan). Downloaded images appear in **Library** for everyone using the same server, so they are never paid for twice. You can also **Upload** your own image.
3. **Crop**: drag the image in the preview, or use Zoom / Left / Up-down. Keep the subject right of centre.
4. **Colours**: press **Pick colours from image**. The panel becomes the image's darkest tone, and the accent becomes its brightest glow. Then adjust if needed. Turn on **Guides** to see the text limit (red) and the fade start (blue).
5. **Download JPG**. The file name comes from the headline unless you type one.

**Save design** writes a `.json` you can reopen later or hand to a colleague. The `examples/` folder has the 13 banners made so far. Open one to see how a layout is built; its image loads if that image is in the library.

## Settings (`.env`)

| Variable | Default | Meaning |
|---|---|---|
| `MAGNIFIC_API_KEY` | – | Magnific API key. Without it, stock search is off and only uploads work. |
| `PORT` | `4321` | Port to listen on. |
| `HOST` | `127.0.0.1` | Use `0.0.0.0` to let others on your network use it. |
| `APP_PASSWORD` | – | Asks for this password (any username) before showing the app. **Set it whenever `HOST` is not local**, or anyone who can reach the server can spend your Magnific downloads. |
| `DATA_DIR` | `data` | Where downloaded images are kept (`data/heroes`). |

## Running it for the whole team

Run it on one always-on machine or server with `HOST=0.0.0.0` and an `APP_PASSWORD`, then share the address. Everyone shares one key and one image library. Put it behind HTTPS (e.g. a reverse proxy) if it is reachable from the internet.

## Project layout

```
server.js            zero-dependency Node server (static files, Magnific proxy, image library)
public/index.html    editor UI
public/app.js        editor logic
public/renderer.js   draws the banner on a canvas (the layout rules live here)
public/presets.js    headline patterns, accent and panel swatches
public/assets/       Asttrolok logos (white for dark banners, green for light)
docs/STYLE_GUIDE.md  the house style, derived from 40 published banners
examples/            saved designs of past banners
```

## Licensing note

Stock images downloaded through Magnific are licensed to the account that owns the API key. They are kept in `data/` and **must not be committed**. `.gitignore` already excludes them.
