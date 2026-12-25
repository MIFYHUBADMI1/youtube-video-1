/**
 * Frame-by-frame MP4 render.
 *
 * The page is a pure function of time, so each frame is: seek -> screenshot ->
 * pipe straight into ffmpeg. Nothing is written to disk in between.
 *
 *   node tools/render.mjs                        # full video, 1080p
 *   node tools/render.mjs --seconds 60 --out preview.mp4
 *   node tools/render.mjs --from 120 --seconds 30 --scale 0.5
 */

import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import ffmpegBin from '@ffmpeg-installer/ffmpeg';

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};
const num = (name, fallback) => Number(flag(name, fallback));

const FPS = num('fps', 30);
const FROM = num('from', 0);
const SECONDS = num('seconds', 0);
const SCALE = num('scale', 1);
const AUDIO = 'full video audio.mp3';
const OUT = path.join('out', flag('out', 'looks-clean-bro.mp4'));
const PORT = num('port', 12000);
const VW = Math.round(1920 * SCALE);
const VH = Math.round(1080 * SCALE);

fs.mkdirSync(path.dirname(OUT), { recursive: true });

const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--font-render-hinting=none'] });
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
page.setDefaultTimeout(0);

const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto(`http://localhost:${PORT}/?render=1${SCALE !== 1 ? `&scale=${SCALE}` : ''}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true);

const duration = await page.evaluate(() => window.__duration);
const end = SECONDS > 0 ? Math.min(FROM + SECONDS, duration) : duration;
const total = Math.max(1, Math.round((end - FROM) * FPS));

const ffmpeg = spawn(ffmpegBin.path, [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-ss', String(FROM), '-i', AUDIO,
  '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'libx264', '-preset', SCALE < 1 ? 'veryfast' : 'slow', '-crf', SCALE < 1 ? '26' : '18',
  '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2',
  '-g', String(FPS * 2), '-keyint_min', String(FPS),
  '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart',
  '-shortest',
  OUT,
], { stdio: ['pipe', 'inherit', 'inherit'] });

const finished = new Promise((resolve, reject) => {
  ffmpeg.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
});
ffmpeg.stdin.on('error', () => {});

const write = (buf) =>
  ffmpeg.stdin.write(buf) ? Promise.resolve() : new Promise((r) => ffmpeg.stdin.once('drain', r));

console.log(`rendering ${(end - FROM).toFixed(1)}s @ ${FPS}fps at ${VW}x${VH} -> ${total} frames`);

const started = Date.now();
const tick = setInterval(() => {
  const rate = done / ((Date.now() - started) / 1000);
  const eta = rate > 0 ? ((total - done) / rate / 60).toFixed(1) : '?';
  console.log(`  ${done}/${total} (${((done / total) * 100).toFixed(1)}%)  ${rate.toFixed(1)} fps  eta ${eta} min`);
}, 15000);

let done = 0;
for (let i = 0; i < total; i++) {
  await page.evaluate((t) => window.__renderFrame(t), FROM + i / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
  await write(buf);
  done++;
}

clearInterval(tick);
ffmpeg.stdin.end();
await finished;
await browser.close();

const mins = ((Date.now() - started) / 60000).toFixed(1);
const mb = (fs.statSync(OUT).size / 1e6).toFixed(1);
console.log(`done in ${mins} min -> ${OUT} (${mb} MB)`);

if (errors.length) {
  console.log('--- PAGE ERRORS ---');
  console.log([...new Set(errors)].slice(0, 20).join('\n'));
}
