import { Scene } from './scene.js';
import { CHAPTERS, DURATION } from './cues.js';

const params = new URLSearchParams(location.search);
const RENDER_MODE = params.has('render');
const canvas = document.getElementById('stage');
const audio = document.getElementById('voice');
const playBtn = document.getElementById('play');
const scrub = document.getElementById('scrub');
const clock = document.getElementById('clock');
const muteBtn = document.getElementById('mute');
const exportBtn = document.getElementById('export');

if (RENDER_MODE) document.body.classList.add('render');

const scene = new Scene(canvas);
window.scene = scene;
window.__duration = DURATION;

const fmt = (s) => {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

async function boot() {
  const faces = [
    "800 40px 'Inter'", "700 24px 'Inter'", "600 20px 'Inter'", "500 18px 'Inter'",
    "700 16px 'JetBrains Mono'", "500 16px 'JetBrains Mono'",
  ];
  await Promise.all(faces.map((f) => document.fonts.load(f).catch(() => null)));
  await document.fonts.ready;

  try {
    await scene.loadCaptions('./src/data/transcripts/full%20video%20audio.json');
  } catch (err) {
    console.warn('captions unavailable', err);
  }

  scene.resize();
  buildChapterMarks();

  if (RENDER_MODE) {
    const t0 = Number(params.get('t') || 0);
    scene.render(t0);
    window.__renderFrame = (t) => scene.render(t);
    window.__ready = true;
    return;
  }

  const startAt = Number(params.get('t') || 0);
  if (startAt > 0) audio.currentTime = startAt;

  requestAnimationFrame(loop);
  window.__ready = true;
}

function loop() {
  const t = audio.currentTime || 0;
  scene.render(t);
  updateChrome(t);
  requestAnimationFrame(loop);
}

function updateChrome(t) {
  scrub.value = String(Math.round((t / DURATION) * 1000));
  scrub.style.setProperty('--p', `${(t / DURATION) * 100}%`);
  clock.textContent = `${fmt(t)} / ${fmt(DURATION)}`;
}

function buildChapterMarks() {
  const host = document.getElementById('chapters');
  host.innerHTML = '';
  for (const ch of CHAPTERS.slice(1)) {
    const i = document.createElement('i');
    i.style.left = `${(ch.start / DURATION) * 100}%`;
    i.title = ch.label;
    host.appendChild(i);
  }
}

/* ------------------------------------------------------------- controls */

playBtn.addEventListener('click', () => {
  if (audio.paused) audio.play();
  else audio.pause();
});
audio.addEventListener('play', () => (playBtn.textContent = '❚❚'));
audio.addEventListener('pause', () => (playBtn.textContent = '▶'));

scrub.addEventListener('input', () => {
  audio.currentTime = (Number(scrub.value) / 1000) * DURATION;
  if (RENDER_MODE) return;
  scene.render(audio.currentTime);
});

muteBtn.addEventListener('click', () => {
  audio.muted = !audio.muted;
  muteBtn.textContent = audio.muted ? '🔇' : '🔊';
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (audio.paused) audio.play();
    else audio.pause();
  }
  if (e.code === 'ArrowRight') audio.currentTime = Math.min(DURATION, audio.currentTime + 5);
  if (e.code === 'ArrowLeft') audio.currentTime = Math.max(0, audio.currentTime - 5);
});

/* drag to look around the world */
let dragging = false;
let last = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  dragging = true;
  last = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - last.x;
  const dy = e.clientY - last.y;
  last = { x: e.clientX, y: e.clientY };
  scene.drag.tx = Math.max(-260, Math.min(260, scene.drag.tx - dx * 1.4));
  scene.drag.ty = Math.max(-140, Math.min(140, scene.drag.ty - dy * 1.1));
});
canvas.addEventListener('pointerup', () => (dragging = false));

/* idle: fade the chrome away during playback */
let idleTimer;
function wake() {
  document.body.classList.remove('hide-ui');
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (!audio.paused) document.body.classList.add('hide-ui');
  }, 2600);
}
['pointermove', 'keydown'].forEach((ev) => window.addEventListener(ev, wake));
wake();

/* --------------------------------------------------------------- export */

exportBtn.addEventListener('click', async () => {
  if (!window.MediaRecorder) {
    alert('This browser cannot record. Use the headless renderer (tools/render.mjs).');
    return;
  }
  exportBtn.textContent = 'Recording…';
  exportBtn.disabled = true;

  const stream = canvas.captureStream(30);
  const actx = new AudioContext();
  const src = actx.createMediaElementSource(audio);
  const dest = actx.createMediaStreamDestination();
  src.connect(dest);
  src.connect(actx.destination);
  dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));

  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
    ? 'video/webm;codecs=vp9,opus'
    : 'video/webm';
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 9_000_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'looks-clean-bro.webm';
    a.click();
    exportBtn.textContent = 'Export video';
    exportBtn.disabled = false;
    actx.close();
  };

  audio.currentTime = 0;
  rec.start(1000);
  await audio.play();
  audio.onended = () => rec.stop();
});

window.addEventListener('resize', () => scene.resize());

boot();
