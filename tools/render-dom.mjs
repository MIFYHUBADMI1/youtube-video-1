/**
 * Render the redesign stage to MP4 by screenshotting the page.
 *
 * The old renderer pulled pixels out of a canvas. This one screenshots the
 * real DOM, which is why the interfaces are actual interfaces and not
 * drawings of interfaces.
 *
 *   node tools/render-dom.mjs --from 165 --seconds 30 --scale 0.5 --out p2.mp4
 */

import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const argv = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : Number(argv[i + 1]);
};
const str = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? fallback : argv[i + 1];
};

const FPS = arg('fps', 30);
const FROM = arg('from', 0);
const SECONDS = arg('seconds', 30);
const SCALE = arg('scale', 0.5);
const OUT = path.join('out', str('out', 'proto.mp4'));
// prefer the loudness-matched copy; the untouched master is the fallback
const MATCHED = 'out/audio-master-loudness-matched.wav';
const AUDIO = fs.existsSync(MATCHED) ? MATCHED : 'full video audio.mp3';
const VW = Math.round(1920 * SCALE);
const VH = Math.round(1080 * SCALE);

fs.mkdirSync(path.dirname(OUT), { recursive: true });

const cacheFile = path.join('node_modules', '@ffmpeg-installer', 'linux-x64', 'ffmpeg');
const FFMPEG = fs.existsSync(cacheFile) ? cacheFile : 'ffmpeg';

const ffmpeg = spawn(FFMPEG, [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
  '-ss', String(FROM), '-t', String(SECONDS), '-i', AUDIO,
  '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20',
  '-pix_fmt', 'yuv420p', '-g', String(FPS * 2),
  '-c:a', 'aac', '-b:a', '192k',
  '-movflags', '+faststart', '-shortest',
  OUT,
], { stdio: ['pipe', 'inherit', 'inherit'] });

ffmpeg.stdin.on('error', () => {});
const ffmpegDone = new Promise((res, rej) =>
  ffmpeg.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg ${c}`)))));

const started = Date.now();
const browser = await chromium.launch({
  args: ['--force-color-profile=srgb', '--hide-scrollbars'],
});
const page = await browser.newPage({
  viewport: { width: VW, height: VH },
  deviceScaleFactor: 1,
});

const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto(`http://localhost:12000/redesign.html?scale=${SCALE}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__ready === true);

const total = Math.round(SECONDS * FPS);
console.log(`rendering ${SECONDS}s @ ${FPS}fps at ${VW}x${VH} -> ${total} frames`);

const tick = setInterval(() => {
  const done = Math.round((Date.now() - started) / 1000 * 0);
  void done;
}, 5000);

for (let i = 0; i < total; i++) {
  const t = FROM + i / FPS;
  await page.evaluate((tt) => window.setTime(tt), t);
  const buf = await page.screenshot({ type: 'jpeg', quality: 94 });
  if (!ffmpeg.stdin.write(buf)) {
    await new Promise((r) => ffmpeg.stdin.once('drain', r));
  }
  if (i % 60 === 0) {
    const rate = i / ((Date.now() - started) / 1000);
    const eta = rate > 0 ? ((total - i) / rate / 60).toFixed(1) : '?';
    console.log(`  ${i}/${total}  ${rate.toFixed(1)} fps  eta ${eta} min`);
  }
}

clearInterval(tick);
ffmpeg.stdin.end();
await ffmpegDone;
await browser.close();

const mins = ((Date.now() - started) / 60000).toFixed(1);
const mb = (fs.statSync(OUT).size / 1e6).toFixed(1);
console.log(`done in ${mins} min -> ${OUT} (${mb} MB)`);
console.log(`last frame t=${(FROM + (total - 1) / FPS).toFixed(2)}s`);
if (errors.length) {
  console.log('--- PAGE ERRORS ---');
  console.log([...new Set(errors)].slice(0, 20).join('\n'));
}
