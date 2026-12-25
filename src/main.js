import { SHOTS, CHAPTERS } from './shots.js';
import { captions } from './lib/captions.js';
import { clamp, timecode, fitStage } from './lib/util.js';
import { build as buildImage } from './kinds/image.js';
import { build as buildType } from './kinds/type.js';
import { build as buildBoard } from './kinds/board.js';
import { build as buildUI } from './kinds/ui.js';
import { build as buildSlate } from './kinds/slate.js';
import { build as buildStamp } from './kinds/stamp.js';
import { build as buildEditorial } from './kinds/editorial.js';
import { build as buildPlaceholder } from './kinds/placeholder.js';

const BUILDERS = {
  image: buildImage,
  type: buildType,
  board: buildBoard,
  ui: buildUI,
  slate: buildSlate,
  stamp: buildStamp,
  editorial: buildEditorial,
  placeholder: buildPlaceholder,
};

const RENDER = new URLSearchParams(location.search).has('render');
const DURATION = 1048.957;

const stage = document.getElementById('stage');
const scene = document.getElementById('scene');
const flash = document.getElementById('flash');
const grain = document.getElementById('grain');
const tag = document.getElementById('tag');
const prog = document.querySelector('#prog i');
const capsRoot = document.getElementById('cap-inner');
const capsBox = document.getElementById('caps');

/* ------------------------------------------------------------ shot list */

function withGaps(shots, end) {
  const out = [];
  let cursor = 0;
  for (const s of shots) {
    if (s.t0 > cursor + 0.04) out.push({ id: `gap-${cursor}`, t0: cursor, t1: s.t0, kind: 'placeholder' });
    out.push(s);
    cursor = Math.max(cursor, s.t1);
  }
  if (cursor < end) out.push({ id: `gap-${cursor}`, t0: cursor, t1: end, kind: 'placeholder' });
  return out.sort((a, b) => a.t0 - b.t0);
}

const TIMELINE = withGaps(SHOTS, DURATION);

function shotAt(t) {
  let lo = 0;
  let hi = TIMELINE.length - 1;
  let hit = TIMELINE[0];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (TIMELINE[mid].t0 <= t) {
      hit = TIMELINE[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return hit;
}

/* --------------------------------------------------------------- grain */

function grainTile() {
  const c = document.createElement('canvas');
  c.width = c.height = 160;
  const g = c.getContext('2d');
  const img = g.createImageData(160, 160);
  let seed = 0x9e3779b9;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = (seed >>> 24) & 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

grain.style.backgroundImage = `url(${grainTile()})`;
grain.style.backgroundSize = '160px 160px';

/* ------------------------------------------------------------- mounting */

let current = null;

function mount(shot) {
  if (current) current.inst.root.remove();
  const inst = BUILDERS[shot.kind](shot);
  scene.appendChild(inst.root);
  current = { shot, inst };
}

function overlay(t, shot) {
  let op = 0;
  let color = '#fff';
  const tin = shot.trans?.in;
  const tout = shot.trans?.out;

  if (tin === 'flash') {
    const p = clamp((t - shot.t0) / 0.22);
    op = 0.92 * Math.pow(1 - p, 2);
  } else if (tin === 'dip') {
    color = '#000';
    op = 1 - clamp((t - shot.t0) / 0.32);
  }
  if (tout === 'dip') {
    color = '#000';
    op = Math.max(op, clamp((t - (shot.t1 - 0.32)) / 0.32));
  } else if (tout === 'flash') {
    op = Math.max(op, clamp((t - (shot.t1 - 0.18)) / 0.18));
  }

  flash.style.background = color;
  flash.style.opacity = op.toFixed(3);
}

function hud(t) {
  let chapter = CHAPTERS[0];
  let index = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (CHAPTERS[i].t <= t) {
      chapter = CHAPTERS[i];
      index = i;
    }
  }
  const label = chapter.label;
  if (tag.dataset.label !== label) {
    tag.dataset.label = label;
    tag.textContent = label;
  }
  prog.style.width = `${((t / DURATION) * 100).toFixed(2)}%`;
  void index;
}

/* ---------------------------------------------------------------- clock */

let caps = null;

function setTime(t) {
  const time = clamp(t, 0, DURATION);
  const shot = shotAt(time);
  if (!current || current.shot.id !== shot.id) mount(shot);

  current.inst.update(time);
  overlay(time, shot);
  hud(time);

  if (caps) {
    // Big type and chapter slates already say the words; a caption under them
    // is pure duplication. Every other shot keeps the karaoke band.
    const capOn = shot.cap ?? !(shot.kind === 'type' || shot.kind === 'slate');
    document.body.classList.toggle('light-shot', Boolean(shot.light || shot.paper || shot.kind === 'editorial'));
    caps.setEnabled(capOn);
    caps.update(time);
  }

  const frame = Math.round(time * 30);
  grain.style.backgroundPosition = `${(frame * 37) % 160}px ${(frame * 61) % 160}px`;
}

/* ------------------------------------------------------------------ boot */

function fitPreview() {
  if (RENDER) return;
  fitStage(stage, 72);
}

async function boot() {
  if (RENDER) document.body.classList.add('render');
  fitPreview();
  window.addEventListener('resize', fitPreview);

  const data = await fetch('src/data/transcripts/full%20video%20audio.json').then((r) => r.json());
  caps = captions(data.segments, capsRoot);

  const sources = new Set();
  for (const s of SHOTS) if (s.src) sources.add(`assets/plate/${s.src}.jpg`);
  await Promise.all(
    [...sources].map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => (img.decode ? img.decode().then(resolve, resolve) : resolve());
          img.onerror = resolve;
          img.src = src;
        }),
    ),
  );
  await document.fonts.ready;

  setTime(RENDER ? 0 : Number(new URLSearchParams(location.search).get('t') || 0));
  window.__duration = DURATION;
  window.__ready = true;

  if (!RENDER) startPlayer();
}

/* --------------------------------------------------------------- player */

function startPlayer() {
  const audio = document.getElementById('voice');
  const play = document.getElementById('play');
  const mute = document.getElementById('mute');
  const scrub = document.getElementById('scrub');
  const clock = document.getElementById('clock');

  scrub.max = String(Math.round(DURATION * 10));
  let playing = false;
  let manual = 0;

  const paint = () => {
    const t = playing ? audio.currentTime : manual;
    setTime(t);
    scrub.value = String(Math.round(t * 10));
    clock.textContent = `${timecode(t)} / ${timecode(DURATION)}`;
  };

  const loop = () => {
    paint();
    if (playing) requestAnimationFrame(loop);
  };

  const toggle = () => {
    if (playing) {
      audio.pause();
      playing = false;
      play.textContent = '▶';
    } else {
      audio.currentTime = manual;
      audio.play();
      playing = true;
      play.textContent = '❚❚';
      requestAnimationFrame(loop);
    }
  };

  play.addEventListener('click', toggle);
  mute.addEventListener('click', () => {
    audio.muted = !audio.muted;
    mute.textContent = audio.muted ? '🔇' : '🔊';
  });
  scrub.addEventListener('input', () => {
    manual = Number(scrub.value) / 10;
    if (playing) audio.currentTime = manual;
    if (!playing) paint();
  });
  audio.addEventListener('timeupdate', () => {
    if (playing) manual = audio.currentTime;
  });
  audio.addEventListener('ended', () => {
    playing = false;
    play.textContent = '▶';
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      toggle();
    }
    if (e.code === 'ArrowRight') {
      manual = Math.min(DURATION, manual + 5);
      audio.currentTime = manual;
      if (!playing) paint();
    }
    if (e.code === 'ArrowLeft') {
      manual = Math.max(0, manual - 5);
      audio.currentTime = manual;
      if (!playing) paint();
    }
  });

  paint();
}

window.__renderFrame = (t) => setTime(t);
boot();
