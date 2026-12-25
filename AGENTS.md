# AGENTS.md

Visuals for the "looks clean, bro" voiceover: a 17:29 talking-head with no
footage, so every frame is built. A shot table authors what appears and when;
the page is driven by a timestamp and screenshotted into ffmpeg.

## Run

```bash
npm run serve                    # static server on :12000
node tools/snapshot.mjs 21.6     # one PNG -> /tmp/frames/
node tools/looks.mjs             # the three look variants -> out/looks/
npm run render:preview           # first 60s -> preview.mp4
npm run render                   # full cut -> out/looks-clean-bro.mp4
```

`http://localhost:12000/` is the player (space = play, drag = scrub).
`?render=1` exposes `window.__renderFrame(t)` and hides the controls.
`/compare.html` shows three treatments of the same moment, keys 1-2-3.

## Three languages, one rule

| Language | Fires when | Kind |
| --- | --- | --- |
| Kinetic type | a claim, a turn, a punchline | `type` |
| Cinematic | an image *is* the evidence | `image` |
| Editorial | a beat has to be explained | `editorial` |

Statement -> kinetic. Proof -> cinematic. Explanation -> editorial.
No card sits longer than ~8s, and every cut lands on a stressed word.

## Layout

| Path | Role |
| --- | --- |
| `docs/parts.md` | The ten-part cut, the mix rule, and the image brief per part. |
| `src/shots.js` | The shot table. Single source of truth for what happens when. |
| `src/main.js` | Mounts the shot for `t`, drives captions, render mode. |
| `src/kinds/*.js` | One file per kind: `type`, `image`, `editorial`, `board`, `ui`, `slate`, `stamp`, `placeholder`. |
| `src/lib/captions.js` | Word-synced karaoke band from the transcript. |
| `src/lib/util.js` | Easing, `el`, `rich`, `fitStage`. |
| `tools/render.mjs` | Frames through ffmpeg's stdin. |
| `tools/plates.py` | Normalises `assets/img` -> `assets/plate` at 1920x1080. |

`archive/v1-visuals` (tag) holds the abandoned canvas-city build.

## Gotchas

- **Times come from the transcript, not the script.** `src/data/transcripts/*.json`
  has per-word timings; cut on a word, never on a round number.
- **The MP3s lie about their length** (VBR header). `full video audio.mp3` is
  1048.957s, measured by decoding. Trust that, not ffprobe.
- **Screenshot cost is the bottleneck**, not drawing: ~25ms/frame with
  `--disable-gpu --disable-accelerated-2d-canvas`. Frames never touch disk.
- **Light cards need the post-FX flipped.** `body.light-shot` dims the vignette,
  switches the grain to multiply and repaints the caption band dark-on-paper.
  A new light kind must set `light: true` or the band goes grey.
- **`rich()` uses single asterisks** for the accent span. `**bold**` renders
  its own asterisks.
- **Counters take `land`**, the absolute time the number should arrive, so it
  lands on the spoken word instead of drifting on a percentage of the shot.
- **Assets are `assets/img` (originals) and `assets/plate` (1920x1080)**, and
  only `assets/plate` is ever read at render time.
