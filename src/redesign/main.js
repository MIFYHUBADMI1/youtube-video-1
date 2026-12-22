/**
 * Redesign stage entry point.
 *
 * window.setTime(t) is the only way the picture changes. Scenes mount once,
 * then position themselves from the timestamp, so the live preview and the
 * exported frames are the same picture.
 */

import { SHOTS, shotAt } from './shots.js';
import { SCENES } from './scenes.js';

const params = new URLSearchParams(location.search);
const scale = Number(params.get('scale') || 1);

const stage = document.getElementById('stage');
const scenesRoot = document.getElementById('scenes');
const capSpoken = document.getElementById('cap-spoken');
const capActive = document.getElementById('cap-active');
const capRest = document.getElementById('cap-rest');

if (scale !== 1) {
  stage.style.transform = `scale(${scale})`;
  stage.style.transformOrigin = '0 0';
  document.body.style.width = `${1920 * scale}px`;
  document.body.style.height = `${1080 * scale}px`;
}

/* ------------------------------------------------------------ scenes */

const mounted = new Map();
let currentKey = null;

function ensure(sceneName, shot) {
  const key = sceneName === 'handoff' ? `handoff:${shot.phase}` : sceneName;
  if (!mounted.has(key)) {
    const el = document.createElement('section');
    scenesRoot.appendChild(el);
    mounted.set(key, { el, api: (SCENES[sceneName] || SCENES.title)(el) });
  }
  if (currentKey !== key) {
    mounted.forEach(({ el }) => el.classList.remove('on'));
    mounted.get(key).el.classList.add('on');
    currentKey = key;
  }
  return mounted.get(key).api;
}

/* ---------------------------------------------------------- captions */

let lines = [];

function buildLines(words) {
  const out = [];
  let cur = [];
  for (const w of words) {
    cur.push(w);
    const gapNext = null;
    const long = cur.length >= 9;
    const pause = cur.length > 2 && /[.?!,]$/.test(cur[cur.length - 1].w);
    if (long || (pause && cur.length > 5)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
}

function joinWords(list) {
  let out = '';
  for (const w of list) {
    if (out && w.startsWith('-')) out += w;
    else out += (out ? ' ' : '') + w;
  }
  return out;
}

function updateCaption(t) {
  let line = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (t >= l[0].s && t < l[l.length - 1].e + 0.35) {
      line = l;
      break;
    }
  }
  if (!line) {
    capSpoken.textContent = '';
    capActive.textContent = '';
    capRest.textContent = '';
    return;
  }
  const spoken = [];
  const rest = [];
  let active = '';
  for (const w of line) {
    if (t >= w.e) spoken.push(w.w);
    else if (t >= w.s && !active) active = w.w;
    else rest.push(w.w);
  }
  capSpoken.textContent = spoken.length ? `${joinWords(spoken)} ` : '';
  capActive.textContent = active ? `${joinWords([active])} ` : '';
  capRest.textContent = joinWords(rest);
}

/* -------------------------------------------------------------- loop */

export function setTime(t) {
  const shot = shotAt(t);
  const api = ensure(shot.scene, shot);
  api.update(t, shot);
  updateCaption(t);
}

window.setTime = setTime;

async function boot() {
  try {
    const res = await fetch('/src/data/transcripts/full%20video%20audio.json');
    const data = await res.json();
    const words = [];
    for (const seg of data.segments) {
      for (const w of seg.words) words.push({ s: w.s, e: w.e, w: w.w.trim() });
    }
    lines = buildLines(words);
  } catch (err) {
    console.error('transcript failed', err);
  }

  await document.fonts.ready;
  setTime(SHOTS[0].t0);

  // laid out and painted; the renderer can start
  window.__ready = true;
}

boot();
