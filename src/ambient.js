/**
 * Ambient life.
 *
 * Three layers that keep the frame busy without ever fighting the hero card:
 *   - chatter:  many small app cards drifting through the mid-distance
 *   - flybys:   big cards sweeping past the top/bottom of frame
 *   - widgets:  corner readouts that tick like a live dashboard
 *
 * Everything is a pure function of t, so the render stays frame-accurate.
 */

import { clamp, hash, inv, lerp, noise, roundRect, setFont, easeOutCubic } from './lib/engine.js';

const CHATTER_TONES = ['#6ea8ff', '#4dd4a0', '#ffb454', '#ff4d5e', '#a78bfa', '#8f9bb3'];

const CHATTER_COUNT = 30;

function makeChatter() {
  return Array.from({ length: CHATTER_COUNT }, (_, i) => {
    const r = (n) => hash(i * 37.13 + n * 11.7);
    return {
      x: (r(1) - 0.5) * 7200,
      y: (r(2) - 0.5) * 2600 - 240,
      z: 1500 + r(3) * 3400,
      speed: 26 + r(4) * 46,
      phase: r(5) * 100,
      tone: CHATTER_TONES[i % CHATTER_TONES.length],
      bars: 2 + Math.floor(r(6) * 3),
      wide: 0.7 + r(7) * 0.6,
    };
  });
}

/** Big cards that sweep past the top and bottom bands. */
const FLYBYS = [
  { t: 26, text: 'Day 12 of building my AI SaaS', sub: '0 sales', dir: 1, y: 0.13 },
  { t: 62, text: 'just shipped v0.34', sub: 'nobody noticed', dir: -1, y: 0.86 },
  { t: 104, text: 'what stack did you use?', sub: 'likes: 14', dir: 1, y: 0.1 },
  { t: 176, text: 'added dark mode', sub: 'still $0', dir: -1, y: 0.87 },
  { t: 268, text: 'app #3', sub: 'another pivot', dir: 1, y: 0.11 },
  { t: 344, text: '$211 in API bills', sub: 'this month', dir: -1, y: 0.86 },
  { t: 420, text: 'deleted app 2', sub: 'starting app 3', dir: 1, y: 0.1 },
  { t: 512, text: '12 publishers said no', sub: 'she kept going', dir: -1, y: 0.87 },
  { t: 574, text: '40 cold emails', sub: '0 replies', dir: 1, y: 0.12 },
  { t: 664, text: 'shipped v0.41', sub: 'still 0 users', dir: -1, y: 0.86 },
  { t: 830, text: '"I already use a spreadsheet"', sub: '— your actual buyer', dir: 1, y: 0.1 },
  { t: 962, text: '17 paying customers', sub: 'from 10 looms', dir: -1, y: 0.87 },
];

const WIDGETS = [
  { slot: 'bl', label: 'BUILDERS ONLINE', value: (t) => Math.round(11000 + noise(t * 0.3) * 2600 + t * 3) },
  { slot: 'br', label: 'PAYING CUSTOMERS', value: () => 0, danger: true },
];

export class Ambient {
  constructor() {
    this.chatter = makeChatter();
  }

  /* ------------------------------------------------------- mid-distance */

  drawChatter(sc, t, ch) {
    const g = sc.ctx;
    const cam = sc.cam;

    for (const c of this.chatter) {
      const depth = sc.streamDepth(t, c.z, c.speed, c.phase * 90);
      if (depth < 260 || depth > 5200) continue;
      const p = cam.project(c.x, c.y + Math.sin(t * 0.22 + c.phase) * 22, depth);
      if (p.d < 260) continue;
      const k = p.s;
      const w = 210 * k * c.wide;
      const h = 120 * k;
      if (p.x + w < -40 || p.x - w > sc.w + 40) continue;
      if (p.y + h < -40 || p.y - h > sc.h + 40) continue;

      const fog = clamp(1 - (p.d - 900) / 4400);
      if (fog <= 0.02) continue;
      const a = fog * 0.5;

      g.save();
      g.globalAlpha = a;
      g.translate(p.x, p.y);
      g.rotate(Math.sin(c.phase) * 0.05);

      roundRect(g, -w / 2, -h / 2, w, h, 7 * k);
      g.fillStyle = 'rgba(15,19,28,0.92)';
      g.fill();
      g.strokeStyle = sc.alpha(c.tone, 0.34);
      g.lineWidth = Math.max(0.4, 1 * k);
      g.stroke();

      g.fillStyle = sc.alpha(c.tone, 0.75);
      g.fillRect(-w / 2, -h / 2, w, Math.max(1, 3 * k));

      g.fillStyle = 'rgba(200,212,232,0.5)';
      g.fillRect(-w / 2 + 10 * k, -h / 2 + 14 * k, w * 0.52, Math.max(1, 5 * k));
      for (let i = 0; i < c.bars; i++) {
        g.fillStyle = 'rgba(150,165,190,0.32)';
        g.fillRect(-w / 2 + 10 * k, -h / 2 + 30 * k + i * 12 * k, w * (0.34 + 0.16 * ((i * 7 + c.bars) % 3)), Math.max(1, 4 * k));
      }
      g.restore();
    }
  }

  /* ------------------------------------------------------------- fly-bys */

  drawFlybys(sc, t, ch) {
    const g = sc.ctx;
    const { w, h } = sc;

    for (const f of FLYBYS) {
      const LIFE = 5.2;
      const lt = t - f.t;
      if (lt < 0 || lt > LIFE) continue;
      const p = clamp(lt / LIFE);
      const ease = easeOutCubic(p);

      const bw = 520;
      const bh = 108;
      const y = h * f.y - bh / 2;
      const x = f.dir > 0
        ? lerp(-bw - 80, w + 80, ease)
        : lerp(w + 80, -bw - 80, ease);

      const fade = clamp(inv(0, 0.12, p)) * clamp(1 - inv(0.82, 1, p));
      const a = fade * 0.92;

      g.save();
      g.globalAlpha = a;
      g.translate(x, y);
      g.transform(1, 0, f.dir * 0.05, 1, 0, 0);

      roundRect(g, 0, 0, bw, bh, 14);
      g.fillStyle = 'rgba(12,16,24,0.95)';
      g.fill();
      g.strokeStyle = sc.alpha(ch.accent, 0.4);
      g.lineWidth = 1.2;
      g.stroke();
      g.fillStyle = sc.alpha(ch.accent, 0.9);
      g.fillRect(0, 0, 4, bh);

      g.textAlign = 'left';
      g.textBaseline = 'middle';
      setFont(g, 600, 26);
      g.fillStyle = 'rgba(233,240,250,0.96)';
      g.fillText(f.text, 26, bh / 2 - 14);
      setFont(g, 500, 16, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.85)';
      g.fillText(f.sub, 26, bh / 2 + 18);
      g.restore();
    }
  }

  /* ------------------------------------------------------------ widgets */

  drawWidgets(sc, t, ch) {
    const g = sc.ctx;
    const { w, h } = sc;
    const s = Math.min(w / 1920, h / 1080);

    for (const wd of WIDGETS) {
      const right = wd.slot === 'br';
      const x = right ? w - 40 * s : 40 * s;
      const y = h - 78 * s;
      const value = wd.value(t);

      g.save();
      g.textAlign = right ? 'right' : 'left';
      g.textBaseline = 'alphabetic';
      setFont(g, 700, 20 * s, 'JetBrains Mono');
      g.fillStyle = wd.danger ? 'rgba(255,90,105,0.85)' : 'rgba(200,214,235,0.8)';
      g.fillText(String(value), x, y);
      setFont(g, 500, 10 * s, 'JetBrains Mono');
      g.fillStyle = 'rgba(130,145,168,0.65)';
      g.fillText(wd.label, x, y + 16 * s);
      g.restore();
    }
  }
}
