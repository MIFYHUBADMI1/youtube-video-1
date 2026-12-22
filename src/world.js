/**
 * Side-worlds, presented as full-frame B-roll.
 *
 * The camera drops out of the hero card and into someone else's world for a
 * few seconds: the dentist who never saw your post, the slot machine eating
 * your tokens, the graveyard of dead repos. Each tells its own micro-story
 * while the voiceover keeps talking over it.
 *
 * Timings are anchored to the transcript, not guessed.
 */

import { clamp, inv, lerp, roundRect, setFont, easeOutCubic } from './lib/engine.js';

const FOV = 1080 * 0.92;
const CX = 1920 / 2;
const CY = 1080 * 0.635;

/** World position that projects to (sx, sy) at depth z. */
function at(sx, sy, z) {
  const s = FOV / z;
  return { x: (sx - CX) / s, y: (sy - CY) / s, z };
}

const W = 640;
const H = 340;

function frame(g, k, accent, title, meta, tint) {
  const w = W * k;
  const h = H * k;
  roundRect(g, -w / 2, -h / 2, w, h, 16 * k);
  const grad = g.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, tint);
  grad.addColorStop(1, 'rgba(6,8,13,0.97)');
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = 1.4 * k;
  g.stroke();
  g.fillStyle = accent;
  g.fillRect(-w / 2, -h / 2, 4 * k, h);

  g.textAlign = 'left';
  g.textBaseline = 'top';
  setFont(g, 700, 15 * k, 'JetBrains Mono');
  g.fillStyle = accent;
  g.fillText(title, -w / 2 + 26 * k, -h / 2 + 22 * k);
  if (meta) {
    g.textAlign = 'right';
    setFont(g, 500, 12 * k, 'JetBrains Mono');
    g.fillStyle = 'rgba(150,165,190,0.8)';
    g.fillText(meta, w / 2 - 26 * k, -h / 2 + 24 * k);
    g.textAlign = 'left';
  }
  g.strokeStyle = 'rgba(255,255,255,0.09)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-w / 2 + 26 * k, -h / 2 + 50 * k);
  g.lineTo(w / 2 - 26 * k, -h / 2 + 50 * k);
  g.stroke();

  return { w, h, left: -w / 2, top: -h / 2, right: w / 2, bottom: h / 2 };
}

function footer(g, k, b, text, color) {
  g.textAlign = 'left';
  g.textBaseline = 'alphabetic';
  setFont(g, 600, 14 * k, 'JetBrains Mono');
  g.fillStyle = color;
  g.fillText(text, b.left + 26 * k, b.bottom - 22 * k);
}

const CUTAWAYS = [
  /* ------------------------------------------- the Ohio dentist (part 1) */
  {
    id: 'dental',
    cut: [121, 141],
    tag: 'MEANWHILE · OHIO',
    tint: 'rgba(24,44,74,0.55)',
    accent: '#6ea8ff',
    draw(g, k, lt, accent) {
      const b = frame(g, k, accent, 'OHIO · DENTAL CLINIC', 'TUE · 9:00 AM', 'rgba(16,28,48,0.95)');

      const slots = [['9:00', 'Sarah M.'], ['9:40', 'Devon P.'], ['10:20', 'Aiko R.'], ['11:00', '—'], ['11:40', 'Marcus T.']];
      const missed = Math.min(slots.length, Math.floor(clamp(inv(1.2, 11, lt)) * slots.length + 1));

      const colW = 360 * k;
      slots.forEach(([time, who], i) => {
        const ry = b.top + 70 * k + i * 46 * k;
        const gone = i < missed;
        const a = clamp((lt - i * 0.9) * 2.5);
        if (a <= 0) return;
        g.save();
        g.globalAlpha *= a;
        roundRect(g, b.left + 26 * k, ry, colW, 38 * k, 6 * k);
        g.fillStyle = gone ? 'rgba(255,77,94,0.13)' : 'rgba(255,255,255,0.045)';
        g.fill();
        if (gone) {
          g.strokeStyle = 'rgba(255,77,94,0.45)';
          g.lineWidth = 1;
          g.stroke();
        }
        setFont(g, 700, 15 * k, 'JetBrains Mono');
        g.fillStyle = gone ? 'rgba(255,130,142,0.95)' : 'rgba(205,218,238,0.9)';
        g.textBaseline = 'middle';
        g.fillText(time, b.left + 40 * k, ry + 19 * k);
        setFont(g, 500, 13 * k, 'JetBrains Mono');
        g.fillStyle = 'rgba(150,165,190,0.75)';
        g.fillText(who, b.left + 100 * k, ry + 19 * k);
        g.textAlign = 'right';
        g.fillStyle = gone ? 'rgba(255,130,142,0.95)' : 'rgba(140,155,175,0.6)';
        g.fillText(gone ? 'NO SHOW' : 'CONFIRMED', b.left + 26 * k + colW - 14 * k, ry + 19 * k);
        g.textAlign = 'left';
        g.restore();
      });

      // right column: the money that walked out
      const rx = b.left + 420 * k;
      const lost = missed * 180;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('WALKED OUT THE DOOR', rx, b.top + 70 * k);
      setFont(g, 700, 44 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(255,110,124,0.98)';
      g.fillText('−$' + lost, rx, b.top + 92 * k);

      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('HOURS ON X TODAY', rx, b.top + 170 * k);
      setFont(g, 700, 30 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(205,218,238,0.9)';
      g.fillText('0.0', rx, b.top + 190 * k);

      footer(g, k, b, 'this is the buyer your post never reached', 'rgba(140,160,190,0.85)');
    },
  },

  /* ---------------------------------------------- the token casino (part 2) */
  {
    id: 'casino',
    cut: [176, 194],
    tag: 'MEANWHILE · THE HOUSE',
    tint: 'rgba(56,38,14,0.55)',
    accent: '#ffb454',
    draw(g, k, lt, accent) {
      const b = frame(g, k, accent, 'AI TOKEN CASINO', 'ALWAYS OPEN', 'rgba(24,17,9,0.95)');

      const spin = clamp(inv(0.6, 8, lt));
      const faces = ['TOKENS', '$0.00', 'NO SALE'];
      const rw = 150 * k;
      const rh = 130 * k;
      const gap = 26 * k;
      const totalW = rw * 3 + gap * 2;
      const startX = -totalW / 2;

      for (let i = 0; i < 3; i++) {
        const rx = startX + i * (rw + gap);
        roundRect(g, rx, b.top + 76 * k, rw, rh, 8 * k);
        g.fillStyle = 'rgba(255,180,84,0.07)';
        g.fill();
        g.strokeStyle = 'rgba(255,180,84,0.35)';
        g.lineWidth = 1.2 * k;
        g.stroke();

        g.save();
        g.beginPath();
        g.rect(rx + 2, b.top + 78 * k, rw - 4, rh - 4);
        g.clip();
        const speed = (1 - spin) * (520 + i * 180) + 40;
        const step = 48 * k;
        const offset = (lt * speed) % step;
        setFont(g, 700, 17 * k, 'JetBrains Mono');
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        for (let j = -1; j < 4; j++) {
          const ty = b.top + 76 * k + j * step + offset;
          const idx = ((i + j + 9) % 3);
          g.fillStyle = idx === 2 ? 'rgba(255,120,132,0.75)' : 'rgba(255,205,150,0.7)';
          g.fillText(faces[idx], rx + rw / 2, ty + step / 2);
        }
        g.restore();
        g.textAlign = 'left';
      }

      const spent = Math.round(clamp(inv(1, 14, lt)) * 211);
      g.textAlign = 'left';
      g.textBaseline = 'top';
      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('BALANCE', b.left + 26 * k, b.top + 240 * k);
      setFont(g, 700, 34 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(255,180,84,0.98)';
      g.fillText('$' + spent, b.left + 26 * k, b.top + 258 * k);

      g.textAlign = 'right';
      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('PAYOUT', b.right - 26 * k, b.top + 240 * k);
      setFont(g, 700, 34 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(255,110,124,0.98)';
      g.fillText('$0', b.right - 26 * k, b.top + 258 * k);
      g.textAlign = 'left';

      footer(g, k, b, 'the house is not the one paying for tokens', 'rgba(255,190,120,0.85)');
    },
  },

  /* ---------------------------------------------- repo graveyard (part 2) */
  {
    id: 'graveyard',
    cut: [262, 280],
    tag: 'MEANWHILE · THE GRAVEYARD',
    tint: 'rgba(26,28,36,0.6)',
    accent: '#8f9bb3',
    draw(g, k, lt, accent) {
      const b = frame(g, k, accent, 'REPO GRAVEYARD', '5 PLOTS · 0 VISITORS', 'rgba(16,18,24,0.96)');

      const repos = ['app-1', 'app-2', 'app-3', 'app-4', 'app-5'];
      const cellW = 100 * k;
      const gap = 14 * k;
      const totalW = cellW * 5 + gap * 4;
      const startX = -totalW / 2;
      const baseY = b.top + 260 * k;

      repos.forEach((r, i) => {
        const a = clamp((lt - i * 1.5) * 2);
        if (a <= 0) return;
        const x = startX + i * (cellW + gap);
        const rise = (1 - easeOutCubic(a)) * 26 * k;
        g.save();
        g.globalAlpha *= a;
        g.beginPath();
        g.moveTo(x, baseY + rise);
        g.lineTo(x, b.top + 120 * k + rise);
        g.quadraticCurveTo(x + cellW / 2, b.top + 88 * k + rise, x + cellW, b.top + 120 * k + rise);
        g.lineTo(x + cellW, baseY + rise);
        g.closePath();
        g.fillStyle = 'rgba(28,32,42,0.98)';
        g.fill();
        g.strokeStyle = 'rgba(143,155,179,0.55)';
        g.lineWidth = 1.2 * k;
        g.stroke();

        g.textAlign = 'center';
        g.textBaseline = 'top';
        setFont(g, 700, 13 * k, 'JetBrains Mono');
        g.fillStyle = 'rgba(200,210,228,0.92)';
        g.fillText(r, x + cellW / 2, b.top + 140 * k + rise);
        setFont(g, 500, 11 * k, 'JetBrains Mono');
        g.fillStyle = 'rgba(140,155,175,0.8)';
        g.fillText('0 ★', x + cellW / 2, b.top + 164 * k + rise);
        g.fillStyle = 'rgba(140,155,175,0.45)';
        g.fillText('RIP', x + cellW / 2, b.top + 186 * k + rise);
        g.restore();
      });

      g.textAlign = 'left';
      footer(g, k, b, 'collecting dead repos like pokémon cards', 'rgba(160,172,195,0.9)');
    },
  },

  /* ----------------------------------------------- the cold inbox (part 3) */
  {
    id: 'inbox',
    cut: [400, 416],
    tag: 'MEANWHILE · YOUR INBOX',
    tint: 'rgba(52,18,24,0.55)',
    accent: '#ff4d5e',
    draw(g, k, lt, accent) {
      const b = frame(g, k, accent, 'OUTREACH · SENT', '40 EMAILS', 'rgba(22,12,15,0.96)');

      const rows = [
        ['dentist@ohio-smiles.com', 'Hey — I built a tool for…'],
        ['office@brightdental.co', 'Quick question about your…'],
        ['hi@9amcleanings.com', 'I noticed you handle…'],
        ['team@salonleeds.co.uk', 'Would this save you time?'],
      ];
      rows.forEach(([addr, sub], i) => {
        const a = clamp((lt - i * 1.1) * 2.4);
        if (a <= 0) return;
        const ry = b.top + 68 * k + i * 52 * k;
        g.save();
        g.globalAlpha *= a;
        roundRect(g, b.left + 26 * k, ry, 470 * k, 44 * k, 6 * k);
        g.fillStyle = 'rgba(255,255,255,0.04)';
        g.fill();
        setFont(g, 600, 13 * k, 'JetBrains Mono');
        g.textBaseline = 'top';
        g.fillStyle = 'rgba(210,222,240,0.92)';
        g.fillText(addr, b.left + 42 * k, ry + 8 * k);
        setFont(g, 500, 11 * k, 'JetBrains Mono');
        g.fillStyle = 'rgba(150,165,190,0.7)';
        g.fillText(sub, b.left + 42 * k, ry + 26 * k);
        g.textAlign = 'right';
        g.fillStyle = 'rgba(255,110,124,0.9)';
        g.fillText('SEEN · NO REPLY', b.left + 26 * k + 470 * k - 14 * k, ry + 16 * k);
        g.textAlign = 'left';
        g.restore();
      });

      g.textAlign = 'left';
      g.textBaseline = 'top';
      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('REPLIES', b.left + 530 * k, b.top + 68 * k);
      setFont(g, 700, 54 * k);
      g.fillStyle = 'rgba(255,110,124,0.98)';
      g.fillText('0', b.left + 530 * k, b.top + 88 * k);

      footer(g, k, b, 'code never leaves you on read. people do.', 'rgba(255,150,160,0.9)');
    },
  },

  /* ------------------------------------------- the spreadsheet (part 4) */
  {
    id: 'sheet',
    cut: [833, 848],
    tag: 'MEANWHILE · THE OBJECTION',
    tint: 'rgba(16,44,36,0.55)',
    accent: '#4dd4a0',
    draw(g, k, lt, accent) {
      const b = frame(g, k, accent, 'YOUR BUYER, RIGHT NOW', 'NOT ON X', 'rgba(10,24,20,0.96)');

      const cols = 6;
      const rows = 5;
      const gw = 460 * k;
      const gh = 170 * k;
      const gx = b.left + 26 * k;
      const gy = b.top + 68 * k;
      const cw = gw / cols;
      const ch = gh / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const hot = r === 2 && c === 2;
          const lit = clamp((lt - 2) * 1.5) > 0 && hot;
          roundRect(g, gx + c * cw, gy + r * ch, cw - 3 * k, ch - 3 * k, 3 * k);
          g.fillStyle = hot && lit ? 'rgba(77,212,160,0.22)' : 'rgba(255,255,255,0.04)';
          g.fill();
          if (hot && lit) {
            g.strokeStyle = accent;
            g.lineWidth = 1.6 * k;
            g.stroke();
          }
        }
      }

      const qx = b.left + 510 * k;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      setFont(g, 700, 16 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(77,212,160,0.98)';
      g.fillText('"I already use', qx, b.top + 80 * k);
      g.fillText('a spreadsheet"', qx, b.top + 102 * k);

      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.8)';
      g.fillText('— not an objection', qx, b.top + 140 * k);
      g.fillText('an invitation', qx, b.top + 158 * k);

      footer(g, k, b, 'ask what annoys them about it. that is the whole product.', 'rgba(150,215,195,0.9)');
    },
  },

  /* ----------------------------------------------- the empty room (part 5) */
  {
    id: 'empty',
    cut: [866, 882],
    tag: 'MEANWHILE · THE ROOM',
    tint: 'rgba(20,28,48,0.55)',
    accent: '#6ea8ff',
    draw(g, k, lt, accent) {
      const b = frame(g, k, accent, 'THE ROOM', 'LIVE', 'rgba(11,15,26,0.96)');

      const cx = -110 * k;
      const micY = b.top + 130 * k;
      roundRect(g, cx - 22 * k, micY - 70 * k, 44 * k, 96 * k, 22 * k);
      g.fillStyle = 'rgba(200,214,235,0.5)';
      g.fill();
      g.strokeStyle = 'rgba(200,214,235,0.55)';
      g.lineWidth = 3 * k;
      g.beginPath();
      g.arc(cx, micY - 14 * k, 46 * k, 0.2, Math.PI - 0.2);
      g.stroke();
      g.beginPath();
      g.moveTo(cx, micY + 34 * k);
      g.lineTo(cx, micY + 74 * k);
      g.stroke();

      // sound waves that go nowhere
      for (let i = 0; i < 3; i++) {
        const p = ((lt * 0.5 + i * 0.33) % 1);
        g.strokeStyle = sc_alpha(accent, 0.35 * (1 - p));
        g.lineWidth = 1.5 * k;
        g.beginPath();
        g.arc(cx, micY - 10 * k, (50 + p * 130) * k, -0.6, 0.6);
        g.stroke();
      }

      const seats = 6;
      for (let i = 0; i < seats; i++) {
        const sx = b.left + 90 * k + i * 78 * k;
        const sy = b.top + 250 * k;
        g.beginPath();
        g.arc(sx, sy, 17 * k, 0, 7);
        g.fillStyle = 'rgba(110,168,255,0.07)';
        g.fill();
        g.strokeStyle = 'rgba(110,168,255,0.28)';
        g.lineWidth = 1.2 * k;
        g.stroke();
        g.beginPath();
        g.arc(sx, sy + 34 * k, 26 * k, Math.PI, 0);
        g.stroke();
      }

      const qx = b.left + 470 * k;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('LISTENING', qx, b.top + 96 * k);
      setFont(g, 700, 58 * k);
      g.fillStyle = 'rgba(110,168,255,0.98)';
      g.fillText('0', qx, b.top + 116 * k);
      setFont(g, 500, 11 * k, 'JetBrains Mono');
      g.fillStyle = 'rgba(150,165,190,0.75)';
      g.fillText('SEATS FILLED', qx, b.top + 186 * k);

      footer(g, k, b, 'the hardest part is not knowing. it is doing it alone.', 'rgba(150,180,225,0.9)');
    },
  },
];

function sc_alpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Faint "day N" posts floating in the distance during part 1. */
const DISTANT_POSTS = [
  { t0: 26, t1: 96, pos: at(1660, 150, 3600), label: 'Day 12', sub: 'building my AI SaaS' },
  { t0: 34, t1: 100, pos: at(260, 168, 3300), label: 'Day 7', sub: 'shipped v0.2' },
  { t0: 44, t1: 104, pos: at(1830, 300, 4200), label: 'Day 51', sub: '0 sales' },
  { t0: 110, t1: 190, pos: at(240, 320, 3900), label: 'Day 34', sub: '0 paying users' },
];

export function cutawayAt(t) {
  return CUTAWAYS.find((c) => t >= c.cut[0] && t <= c.cut[1]) || null;
}

/**
 * Full-frame B-roll: the camera drops into one of the side worlds for a few
 * seconds, tells its micro-story, then hands the frame back to the hero card.
 */
export function drawCutaway(sc, t, ch) {
  const world = cutawayAt(t);
  if (!world) return false;

  const g = sc.ctx;
  const { w, h } = sc;
  const [a, b] = world.cut;
  const lt = t - a;
  const enter = clamp(inv(a, a + 0.55, t));
  const exit = 1 - clamp(inv(b - 0.55, b, t));
  const on = Math.min(enter, exit);

  g.save();
  g.globalAlpha = on;
  const bg = g.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#05070c');
  bg.addColorStop(0.55, world.tint);
  bg.addColorStop(1, '#05070c');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);

  const cam = sc.cam;
  g.globalAlpha = on * 0.45;
  for (let i = 0; i < 20; i++) {
    const z = 300 * Math.pow(1.32, i);
    const p0 = cam.project(-12000, 300, z);
    const p1 = cam.project(12000, 300, z);
    g.strokeStyle = sc_alpha(world.accent, 0.04 + 0.08 * clamp(1 - i / 20));
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.stroke();
  }
  g.restore();

  const k = Math.min((w * 0.74) / W, (h * 0.7) / H) * lerp(0.94, 1, enter) * lerp(1, 1.03, 1 - exit);

  g.save();
  g.globalAlpha = on;
  g.translate(w / 2, h * 0.42);
  g.rotate(lerp(-0.018, 0, enter));
  world.draw(g, k, lt, world.accent);
  g.restore();

  g.save();
  g.globalAlpha = on;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  setFont(g, 700, 14, 'JetBrains Mono');
  const tagY = h * 0.42 - (H * k) / 2 - 32;
  g.fillStyle = sc_alpha(world.accent, 0.92);
  g.fillText(world.tag, w / 2, tagY);
  g.fillStyle = sc_alpha(world.accent, 0.28);
  g.fillRect(w / 2 - 150, tagY + 15, 300, 1);
  g.restore();

  return true;
}

/** Distant "day N" posts, kept as background flavour. */
export function drawDistantPosts(sc, t, ch) {
  const g = sc.ctx;
  const cam = sc.cam;
  for (const p of DISTANT_POSTS) {
    const on = clamp(inv(p.t0, p.t0 + 1.2, t)) * clamp(1 - inv(p.t1 - 1.2, p.t1, t));
    if (on <= 0.001) continue;
    const pr = cam.project(p.pos.x, p.pos.y, p.pos.z);
    if (pr.d < 400) continue;
    const k = pr.s * 1.1;
    const fog = clamp((9000 - pr.d) / 6000);
    g.save();
    g.globalAlpha = on * fog * 0.45;
    g.translate(pr.x, pr.y);
    g.rotate(-0.04);
    const bw = 190 * k;
    const bh = 78 * k;
    roundRect(g, -bw / 2, -bh / 2, bw, bh, 10 * k);
    g.fillStyle = 'rgba(16,20,29,0.9)';
    g.fill();
    g.strokeStyle = sc_alpha(ch.accent, 0.3);
    g.lineWidth = 1;
    g.stroke();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    setFont(g, 700, Math.max(5, 20 * k));
    g.fillStyle = 'rgba(200,212,232,0.85)';
    g.fillText(p.label, 0, -8 * k);
    setFont(g, 500, Math.max(4, 12 * k));
    g.fillStyle = 'rgba(150,165,190,0.7)';
    g.fillText(p.sub, 0, 16 * k);
    g.restore();
  }
}

export { CUTAWAYS, W as PANEL_W, H as PANEL_H };
