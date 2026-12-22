/**
 * Render the scene to an MP4, frame by frame.
 *
 * The page draws each frame deterministically from a timestamp, encodes it as
 * JPEG and POSTs it to a local sink. The sink re-orders frames and streams them
 * straight into ffmpeg's stdin, so no frame images are ever written to disk.
 *
 *   node tools/render.mjs                      # full video
 *   node tools/render.mjs --seconds 60         # first 60s only
 *   node tools/render.mjs --from 120 --seconds 30
 */

import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const str = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const arg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : Number(argv[i + 1]);
};

const FPS = arg('fps', 30);
const FROM = arg('from', 0);
const SECONDS = arg('seconds', 0);
const AUDIO = 'full video audio.mp3';
const OUT_DIR = 'out';
const SCALE = arg('scale', 1);
const VW = Math.round(1920 * SCALE);
const VH = Math.round(1080 * SCALE);
const OUT_FILE = path.join(OUT_DIR, str('out', 'looks-clean-bro.mp4'));
const PAGE = `http://localhost:12000/?render=1${SCALE !== 1 ? `&scale=${SCALE}` : ''}`;
const SINK_PORT = 12001;

fs.mkdirSync(OUT_DIR, { recursive: true });

/* ------------------------------------------------------------------ sink */

let ffmpeg;
let ffmpegDone;
let bytesIn = 0;
let framesIn = 0;
let writeChain = Promise.resolve();
const pending = new Map();
let nextIndex = 0;

function startFfmpeg() {
  ffmpeg = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-i', AUDIO,
    '-c:v', 'libx264', '-preset', SCALE < 1 ? 'veryfast' : 'medium', '-crf', SCALE < 1 ? '28' : '20',
    '-pix_fmt', 'yuv420p', '-g', String(FPS * 2),
    '-c:a', 'aac', '-b:a', '192k',
    '-movflags', '+faststart',
    '-shortest',
    OUT_FILE,
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  ffmpegDone = new Promise((resolve, reject) => {
    ffmpeg.on('close', (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`)));
  });
  ffmpeg.stdin.on('error', () => {});
}

function writeFrame(buf) {
  bytesIn += buf.length;
  if (ffmpeg.stdin.write(buf)) return Promise.resolve();
  return new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
}

function flushInOrder() {
  while (pending.has(nextIndex)) {
    const buf = pending.get(nextIndex);
    pending.delete(nextIndex);
    nextIndex++;
    framesIn = nextIndex;
    writeChain = writeChain.then(() => writeFrame(buf));
  }
}

const sink = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Access-Control-Max-Age', '600');
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }
  if (req.method !== 'POST') {
    res.writeHead(404);
    return res.end();
  }
  const index = Number(new URL(req.url, 'http://localhost').searchParams.get('i') ?? -1);
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    if (index < 0) {
      res.writeHead(400);
      return res.end('missing index');
    }
    pending.set(index, Buffer.concat(chunks));
    flushInOrder();
    res.writeHead(200);
    res.end('ok');
  });
});

/* ------------------------------------------------------------------ main */

const started = Date.now();
await new Promise((r) => sink.listen(SINK_PORT, r));
startFfmpeg();

// Software 2D canvas: GPU-backed canvas readback costs ~200ms/frame here,
// software costs a fraction of that. Same pixels, far faster.
const browser = await chromium.launch({
  args: ['--disable-accelerated-2d-canvas', '--disable-gpu', '--force-color-profile=srgb'],
});
const page = await browser.newPage({
  viewport: { width: VW, height: VH },
  deviceScaleFactor: 1,
});
page.setDefaultTimeout(0);

const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto(PAGE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true);

const duration = await page.evaluate(() => window.__duration ?? 1049);
const end = SECONDS > 0 ? Math.min(FROM + SECONDS, duration) : duration;
const total = Math.max(1, Math.round((end - FROM) * FPS));

console.log(`rendering ${(end - FROM).toFixed(1)}s @ ${FPS}fps -> ${total} frames`);

const tick = setInterval(() => {
  const rate = framesIn / ((Date.now() - started) / 1000);
  const pct = ((framesIn / total) * 100).toFixed(1);
  const eta = rate > 0 ? ((total - framesIn) / rate / 60).toFixed(1) : '?';
  console.log(`  ${framesIn}/${total} (${pct}%)  ${rate.toFixed(1)} fps  eta ${eta} min`);
}, 20000);

await page.evaluate(async ({ from, end, fps }) => {
  const canvas = document.getElementById('stage');
  const total = Math.round((end - from) * fps);
  const WINDOW = 8;
  const inflight = [];

  for (let i = 0; i < total; i++) {
    window.__renderFrame(from + i / fps);
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
    const buf = await blob.arrayBuffer();
    inflight.push(
      fetch(`http://localhost:12001/frame?i=${i}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: buf,
      }).then((r) => r.text()),
    );
    if (inflight.length >= WINDOW) await inflight.shift();
  }
  await Promise.all(inflight);
}, { from: FROM, end, fps: FPS });

clearInterval(tick);
await writeChain;
console.log(`frames sent (${(bytesIn / 1e6).toFixed(0)} MB). finalising...`);

ffmpeg.stdin.end();
await ffmpegDone;
await browser.close();
sink.close();

const mins = ((Date.now() - started) / 60000).toFixed(1);
const size = (fs.statSync(OUT_FILE).size / 1e6).toFixed(1);
console.log(`done in ${mins} min -> ${OUT_FILE} (${size} MB)`);
if (errors.length) {
  console.log('--- PAGE ERRORS ---');
  console.log([...new Set(errors)].slice(0, 20).join('\n'));
}
