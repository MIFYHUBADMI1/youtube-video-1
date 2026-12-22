# AGENTS.md

Code-driven visuals for the "looks clean, bro" YouTube voiceover. A single
Canvas2D scene, animated entirely from timestamps, rendered to MP4 by driving
the page frame by frame.

## Run

```bash
npm run serve            # static server on :12000 (needed for snapshots/render)
npm run snapshot -- 120  # PNG of the frame at t=120s -> /tmp/frames/
npm run render           # full MP4 -> out/looks-clean-bro.mp4
npm run render:preview   # first 60s only
```

Open `http://localhost:12000/` in a browser for the live player with the audio
clock; `?render=1` exposes `window.__renderFrame(t)` for deterministic capture.

## Layout

| Path | Role |
| --- | --- |
| `src/cues.js` | Authored beat timeline, keyed to transcript timestamps. The single source of truth for what happens when. |
| `src/scene.js` | The renderer: 3D floor, skyline, camera, hero card, popups, connectors, captions, prop panels, post-FX. |
| `src/world.js` | Full-frame cutaways: six side-worlds that take over the frame and tell their own story. |
| `src/ambient.js` | Ambient life: drifting app-cards, fly-by cards, corner widgets. |
| `src/lib/engine.js` | Projection, easing, spring physics, text layout, noise. |
| `src/main.js` | Audio clock, controls, render mode. |
| `tools/render.mjs` | Frame-by-frame MP4 renderer (frames piped into ffmpeg stdin). |
| `tools/snapshot.mjs` | Single-frame PNG capture for review. |
| `tools/transcribe.py` | ffmpeg decode + faster-whisper word timestamps. |

`src/data/transcripts/*.json` hold word-level timings used to build captions.

## Gotchas

- **Audio durations**: the MP3s have VBR headers that `ffprobe` reports wrong.
  The real lengths are measured by decoding: `full video audio.mp3` is 17:28.95
  and is the master track (it contains all five parts). Trust that, not ffprobe.
- **`toBlob` is the bottleneck, not drawing.** Canvas2D rasterises lazily, so
  `shadowBlur` and `ctx.filter` costs land in the readback. Anything blurred,
  glowing or full-screen must be pre-rendered into a sprite once
  (`buildSprites`) and blitted. This alone took the render from 2.8fps to ~15fps.
- **Launch Chromium with `--disable-accelerated-2d-canvas --disable-gpu`.**
  GPU-backed canvas readback costs ~200ms/frame here; software costs ~25ms.
- **Keep frames off disk.** 31k 1080p frames is ~9GB. `tools/render.mjs` streams
  them into ffmpeg's stdin, re-ordering by index so a pipelined fetch can't
  interleave them.
- **Popup stack slots must be stable.** Derive a cue's slot from its own start
  time (`slotFor`), never from its index among currently active cues, or the
  remaining popups jump when a neighbour expires.
- **Cutaway timings are transcript-anchored.** They were located by searching
  the word-timed transcript for the actual phrase, not guessed from the script
  order, because the voiceover digresses a lot.
- **Anchor fractions in `ANCHORS` are tied to `drawCard`'s internal offsets.**
  Change the card layout and the connector lines will point at empty space.
