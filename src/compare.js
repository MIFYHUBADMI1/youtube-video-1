/**
 * Three looks for the same moment, so the decision is made by eye, not by
 * description. Keys 1/2/3 switch, arrows scrub time.
 */

import { captions } from './lib/captions.js';
import { el, clamp, fitStage } from './lib/util.js';
import { build as buildImage } from './kinds/image.js';
import { build as buildType } from './kinds/type.js';

const T0 = 2.62;
const T1 = 8.14;

const scene = document.getElementById('scene');
const capsRoot = document.getElementById('cap-inner');
const tag = document.getElementById('tag');
const grain = document.getElementById('grain');
const pick = document.getElementById('pick');

let t = 5.4;
let variant = 0;
let mounted = null;
let caps = null;

/* ------------------------------------------------- C: editorial card --- */

function editorial() {
  const root = el('div', 'shot');
  root.style.cssText = 'background:#F1EDE4;';

  const card = el('div');
  card.style.cssText =
    'position:absolute;left:72px;top:84px;width:1180px;border-radius:22px;overflow:hidden;box-shadow:0 40px 90px rgba(20,16,10,.28),0 0 0 1px rgba(20,16,10,.08);';
  const img = el('img');
  img.src = 'assets/plate/feed-day34.jpg';
  img.style.cssText = 'display:block;width:100%;height:auto;';
  card.appendChild(img);
  root.appendChild(card);

  const cap = el('div');
  cap.style.cssText =
    'position:absolute;left:72px;top:800px;width:1180px;font-size:58px;font-weight:800;letter-spacing:-.02em;line-height:1.12;color:#141A26;';
  cap.innerHTML = 'Day 34 of building my AI SaaS. <span style="color:#B4453B">14 likes. $0 revenue.</span>';
  root.appendChild(cap);

  return { root, update() {} };
}

/* ------------------------------------------------------------ variants --- */

const VARIANTS = [
  {
    name: 'A · cinematic',
    build: () => buildImage({ t0: T0, t1: T1, src: 'feed-day34', move: 'pushIn' }),
    light: false,
    cap: true,
  },
  {
    name: 'B · kinetic type',
    build: () =>
      buildType({
        t0: T0,
        t1: T1,
        bg: 'grid',
        lines: [
          { text: 'DAY *34*', at: T0 + 0.1, cls: 'huge' },
          { text: 'OF BUILDING MY AI SAAS', at: T0 + 0.9, cls: 'small' },
        ],
        sub: '14 likes. 3 replies. *$0*.',
        subAt: T0 + 2.6,
      }),
    light: false,
    cap: false,
  },
  {
    name: 'C · editorial',
    build: editorial,
    light: true,
    cap: false,
  },
];

function mount() {
  if (mounted) mounted.root.remove();
  const v = VARIANTS[variant];
  mounted = v.build();
  scene.appendChild(mounted.root);
  document.body.classList.toggle('light', v.light);
  document.querySelectorAll('#pick span').forEach((n) => n.classList.toggle('on', Number(n.dataset.i) === variant));
  tag.textContent = v.name;
}

function frame() {
  mounted.update(t);
  caps.setEnabled(VARIANTS[variant].cap);
  caps.update(t);
  grain.style.backgroundPosition = `${(Math.round(t * 30) * 37) % 160}px ${(Math.round(t * 30) * 61) % 160}px`;
}

/* ----------------------------------------------------------------- boot */

async function boot() {
  const data = await fetch('src/data/transcripts/full%20video%20audio.json').then((r) => r.json());
  caps = captions(data.segments, capsRoot);
  const img = new Image();
  img.src = 'assets/plate/feed-day34.jpg';
  await img.decode().catch(() => {});
  await document.fonts.ready;

  document.querySelectorAll('#pick span').forEach((n) => {
    n.addEventListener('click', () => {
      variant = Number(n.dataset.i);
      mount();
      frame();
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '1' || e.key === '2' || e.key === '3') {
      variant = Number(e.key) - 1;
      mount();
      frame();
    }
    if (e.key === 'ArrowRight') t = clamp(t + 0.5, T0, T1);
    if (e.key === 'ArrowLeft') t = clamp(t - 0.5, T0, T1);
    frame();
  });

  const stage = document.getElementById('stage');
  fitStage(stage);
  window.addEventListener('resize', () => fitStage(stage));

  if (new URLSearchParams(location.search).has('render')) {
    document.getElementById('pick').style.display = 'none';
  }

  window.__setLook = (i) => {
    variant = i;
    mount();
    frame();
  };
  window.__setT = (tt) => {
    t = tt;
    frame();
  };

  mount();
  frame();
  window.__ready = true;
}

boot();
