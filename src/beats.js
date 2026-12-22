/**
 * Beat renderer.
 *
 * Every few seconds the whole composition changes: a feed, a tweet, a
 * terminal, a dashboard, a receipt, a repo graveyard, a race chart, a versus
 * split, a wall of NOs, a score screen, kinetic type. Nothing is allowed to
 * sit still, because a frame that looks like the last one loses the viewer.
 *
 * Layouts are pure functions of local time, so the render stays frame-exact.
 */

import { BEATS } from './data/beats.js';
import { clamp, inv, lerp, hash, noise, roundRect, setFont, wrap, easeOutCubic, easeOutQuint, easeOutBack, easeInCubic } from './lib/engine.js';

const CREAM = '#f4efe6';
const INK = '#14161a';

export function beatAt(t) {
  for (let i = 0; i < BEATS.length; i++) {
    const b = BEATS[i];
    if (t >= b.t0 && t < b.t1) return b;
  }
  return BEATS[BEATS.length - 1];
}

/* ------------------------------------------------------------- helpers */

function box(g, x, y, w, h, r, fill, stroke, lw = 1.5) {
  roundRect(g, x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function label(g, text, x, y, size, color, { weight = 600, font = 'JetBrains Mono', align = 'left', baseline = 'alphabetic' } = {}) {
  setFont(g, weight, size, font);
  g.fillStyle = color;
  g.textAlign = align;
  g.textBaseline = baseline;
  g.fillText(text, x, y);
}

function fitText(g, text, max, size) {
  let s = size;
  setFont(g, 700, s);
  while (g.measureText(text).width > max && s > 10) {
    s -= 1;
    setFont(g, 700, s);
  }
  return s;
}

const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);

/* ------------------------------------------------------------ layouts */

const LAYOUTS = {
  /* a feed scrolling past, at three depths */
  feed(g, w, h, lt, p, beat, ch) {
    const cols = [
      { x: w * 0.16, sp: 90, sc: 0.7, a: 0.6 },
      { x: w * 0.5, sp: 150, sc: 1, a: 1 },
      { x: w * 0.84, sp: 118, sc: 0.8, a: 0.72 },
    ];
    const names = ['maya.builds', 'dev.on.weekend', 'shipping.daily', 'appguy', 'indie.hacker', 'vibe.coder'];
    cols.forEach((c, ci) => {
      const cw = 420 * c.sc;
      const chh = 210 * c.sc;
      const gap = 22 * c.sc;
      const total = chh + gap;
      const off = (lt * c.sp) % total;
      for (let i = -1; i < 6; i++) {
        const y = h * 0.5 - chh / 2 + (i * total - off);
        if (y < -chh || y > h + chh) continue;
        const idx = ((i + ci * 7) % 6 + 6) % 6;
        g.save();
        g.globalAlpha *= c.a;
        box(g, c.x - cw / 2, y, cw, chh, 14 * c.sc, 'rgba(240,235,226,0.99)', 'rgba(0,0,0,0.45)', 2);
        g.beginPath();
        g.arc(c.x - cw / 2 + 34 * c.sc, y + 34 * c.sc, 13 * c.sc, 0, 7);
        g.fillStyle = ci === 1 ? '#6ea8ff' : '#c9bff0';
        g.fill();
        label(g, names[idx], c.x - cw / 2 + 56 * c.sc, y + 40 * c.sc, 15 * c.sc, INK, { weight: 700, font: 'Inter' });
        label(g, `Day ${12 + idx * 7} of building my AI SaaS`, c.x - cw / 2 + 18 * c.sc, y + 74 * c.sc, 13 * c.sc, '#6b7280', { font: 'Inter' });
        for (let b = 0; b < 3; b++) {
          box(g, c.x - cw / 2 + 18 * c.sc, y + 92 * c.sc + b * 16 * c.sc, cw * (0.62 - b * 0.11), 7 * c.sc, 3, '#d9d2c6');
        }
        label(g, `♥ ${3 + idx}`, c.x - cw / 2 + 18 * c.sc, y + chh - 16 * c.sc, 13 * c.sc, '#e05a72', { font: 'Inter', weight: 700 });
        label(g, '0 sales', c.x + cw / 2 - 18 * c.sc, y + chh - 16 * c.sc, 12 * c.sc, '#9aa1ad', { font: 'Inter', align: 'right' });
        g.restore();
      }
    });
  },

  /* one tweet, blown up, with the reply thread underneath */
  tweet(g, w, h, lt, p, beat, ch) {
    const cw = Math.min(960, w * 0.58);
    const chh = 430;
    const cx = w / 2;
    const top = h * 0.47 - chh / 2;

    box(g, cx - cw / 2, top, cw, chh, 18, 'rgba(248,244,236,0.99)', 'rgba(0,0,0,0.35)', 2);
    g.beginPath();
    g.arc(cx - cw / 2 + 50, top + 48, 21, 0, 7);
    g.fillStyle = '#6ea8ff';
    g.fill();
    label(g, '@builder', cx - cw / 2 + 82, top + 42, 21, INK, { weight: 800, font: 'Inter' });
    label(g, 'Day 34 · building my AI SaaS', cx - cw / 2 + 82, top + 66, 14, '#7b8290', { font: 'Inter' });

    const body = short(beat.text.replace(/^[a-z]/, (m) => m.toUpperCase()), 116);
    setFont(g, 700, fitText(g, body, cw - 70, 33), 'Inter');
    g.fillStyle = INK;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    wrap(g, body, cw - 70).slice(0, 3).forEach((line, i) => {
      g.fillText(line, cx - cw / 2 + 36, top + 122 + i * 38);
    });

    g.strokeStyle = 'rgba(0,0,0,0.12)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cx - cw / 2 + 30, top + 236);
    g.lineTo(cx + cw / 2 - 30, top + 236);
    g.stroke();

    const replies = [['fireship.fan', 'FIRE UI! love the gradients bro'], ['ohio.dentist', 'what is a supabase']];
    replies.forEach(([who, text], i) => {
      const a = clamp((lt - 0.8 - i * 0.7) * 3);
      if (a <= 0) return;
      g.save();
      g.globalAlpha *= a;
      const ry = top + 268 + i * 52;
      g.beginPath();
      g.arc(cx - cw / 2 + 44, ry + 6, 13, 0, 7);
      g.fillStyle = i === 0 ? '#c9bff0' : '#b8d8c8';
      g.fill();
      label(g, who, cx - cw / 2 + 66, ry, 15, '#41474f', { font: 'Inter', weight: 700 });
      label(g, text, cx - cw / 2 + 66, ry + 22, 17, INK, { font: 'Inter' });
      g.restore();
    });

    const likes = Math.floor(clamp(inv(0.2, 3.5, lt)) * 14);
    label(g, `♥ ${likes}`, cx - cw / 2 + 36, top + chh - 24, 17, '#e05a72', { font: 'Inter', weight: 800 });
    label(g, `3 replies`, cx - cw / 2 + 120, top + chh - 24, 17, '#8b93a1', { font: 'Inter', weight: 700 });
    label(g, '0 paying customers', cx + cw / 2 - 36, top + chh - 24, 15, '#b3b9c4', { font: 'Inter', align: 'right' });
  },

  /* the agent terminal, typing itself */
  terminal(g, w, h, lt, p, beat, ch) {
    const tw = Math.min(1000, w * 0.6);
    const th = 460;
    const x = (w - tw) / 2;
    const y = h * 0.5 - th / 2;
    box(g, x, y, tw, th, 12, 'rgba(11,14,20,0.98)', 'rgba(110,168,255,0.4)', 2);
    g.fillStyle = 'rgba(255,255,255,0.06)';
    g.fillRect(x, y, tw, 34);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => {
      g.beginPath();
      g.arc(x + 20 + i * 18, y + 17, 6, 0, 7);
      g.fillStyle = c;
      g.fill();
    });

    const lines = [
      ['$ npx create-ai-saas app-2', '#c8d4e8', 0],
      ['› scaffolding 42 files…', '#7c8698', 0.6],
      ['› writing landing page (dark mode)', '#7c8698', 1.2],
      ['✔ build finished in 2m 41s', '#4dd4a0', 1.9],
      ['! 0 customers found', '#ff4d5e', 2.6],
    ];
    let ty = y + 78;
    lines.forEach(([text, color, at]) => {
      if (lt < at) return;
      const chars = Math.floor((lt - at) * 46);
      const shown = text.slice(0, chars);
      label(g, shown, x + 28, ty, 20, color, { font: 'JetBrains Mono', weight: 600 });
      if (chars < text.length) {
        g.fillStyle = color;
        g.fillRect(x + 30 + g.measureText(shown).width, ty - 16, 10, 20);
      }
      ty += 46;
    });

    const spin = ['⠋', '⠙', '⠹', '⠸'][Math.floor(lt * 10) % 4];
    label(g, `${spin} agent is thinking…`, x + tw - 28, y + th - 26, 16, 'rgba(124,134,152,0.9)', { font: 'JetBrains Mono', align: 'right' });
  },

  /* stripe, flatlined */
  dash(g, w, h, lt, p, beat, ch) {
    const dw = Math.min(1080, w * 0.64);
    const dh = 440;
    const x = (w - dw) / 2;
    const y = h * 0.5 - dh / 2;
    box(g, x, y, dw, dh, 16, 'rgba(14,18,26,0.98)', 'rgba(255,77,94,0.32)', 2);
    label(g, 'MRR · LAST 90 DAYS', x + 34, y + 46, 14, 'rgba(150,165,190,0.9)', { font: 'JetBrains Mono' });

    const mrr = lt > 2.2 ? '$0.00' : `$${(0).toFixed(2)}`;
    label(g, mrr, x + 34, y + 116, 62, 'rgba(255,255,255,0.95)', { font: 'Inter', weight: 800 });

    const flash = 0.5 + 0.5 * Math.sin(lt * 8);
    box(g, x + dw - 220, y + 74, 186, 44, 22, `rgba(255,77,94,${0.12 + flash * 0.14})`, 'rgba(255,77,94,0.7)', 1.5);
    label(g, 'NO MOVEMENT', x + dw - 127, y + 103, 15, 'rgba(255,120,132,0.98)', { font: 'JetBrains Mono', weight: 700, align: 'center' });

    const gx = x + 34;
    const gy = y + 180;
    const gw = dw - 68;
    const gh = 180;
    g.strokeStyle = 'rgba(255,255,255,0.07)';
    g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      g.beginPath();
      g.moveTo(gx, gy + (gh / 4) * i);
      g.lineTo(gx + gw, gy + (gh / 4) * i);
      g.stroke();
    }
    g.beginPath();
    g.moveTo(gx, gy + gh - 6);
    for (let i = 0; i <= 60; i++) {
      const jitter = Math.sin(i * 1.7 + lt * 3) * 1.4;
      g.lineTo(gx + (gw / 60) * i, gy + gh - 6 + jitter);
    }
    g.strokeStyle = 'rgba(255,77,94,0.95)';
    g.lineWidth = 3;
    g.stroke();

    label(g, 'Jan', gx, y + dh - 22, 12, 'rgba(150,165,190,0.7)', { font: 'JetBrains Mono' });
    label(g, 'Apr', gx + gw - 22, y + dh - 22, 12, 'rgba(150,165,190,0.7)', { font: 'JetBrains Mono' });
  },

  /* the receipt */
  receipt(g, w, h, lt, p, beat, ch) {
    const rw = 430;
    const rh = Math.min(h * 0.82, 640);
    const x = w / 2 - rw / 2;
    const y = h * 0.5 - rh / 2;
    box(g, x, y, rw, rh, 6, 'rgba(250,247,240,0.99)', 'rgba(0,0,0,0.25)', 1.5);

    label(g, 'AI STACK — MONTHLY', w / 2, y + 46, 15, '#6b7280', { font: 'JetBrains Mono', weight: 700, align: 'center' });
    g.strokeStyle = 'rgba(0,0,0,0.15)';
    g.beginPath();
    g.moveTo(x + 26, y + 62);
    g.lineTo(x + rw - 26, y + 62);
    g.stroke();

    const items = [['Cursor Pro', 20], ['Claude Max', 100], ['v0 credits', 47], ['Supabase', 25], ['domain + email', 12]];
    let total = 0;
    items.forEach(([name, cost], i) => {
      const a = clamp((lt - 0.25 - i * 0.34) * 4);
      if (a <= 0) return;
      total += cost;
      const iy = y + 108 + i * 52;
      g.save();
      g.globalAlpha *= a;
      label(g, name, x + 28, iy, 20, INK, { font: 'Inter', weight: 600 });
      label(g, `$${cost}.00`, x + rw - 28, iy, 20, INK, { font: 'JetBrains Mono', weight: 700, align: 'right' });
      g.restore();
    });

    const ty = y + rh - 120;
    g.strokeStyle = 'rgba(0,0,0,0.2)';
    g.setLineDash([6, 5]);
    g.beginPath();
    g.moveTo(x + 26, ty - 26);
    g.lineTo(x + rw - 26, ty - 26);
    g.stroke();
    g.setLineDash([]);

    label(g, 'TOTAL BURN', x + 28, ty, 16, '#6b7280', { font: 'JetBrains Mono', weight: 700 });
    label(g, `$${total}.00`, x + rw - 28, ty, 26, '#ff4d5e', { font: 'JetBrains Mono', weight: 800, align: 'right' });
    label(g, 'REVENUE', x + 28, ty + 46, 16, '#6b7280', { font: 'JetBrains Mono', weight: 700 });
    label(g, '$0.00', x + rw - 28, ty + 46, 26, '#ff4d5e', { font: 'JetBrains Mono', weight: 800, align: 'right' });
  },

  /* repo graveyard */
  repos(g, w, h, lt, p, beat, ch) {
    const cols = 4;
    const cw = 230;
    const chh = 150;
    const gx = w / 2 - (cols * cw + (cols - 1) * 24) / 2;
    const gy = h / 2 - (2 * chh + 24) / 2;
    for (let i = 0; i < 8; i++) {
      const a = clamp((lt - i * 0.22) * 4);
      if (a <= 0) continue;
      const cx = gx + (i % cols) * (cw + 24);
      const cy = gy + Math.floor(i / cols) * (chh + 24);
      const dead = lt > 1.1 + i * 0.18;
      g.save();
      g.globalAlpha *= a;
      const s = lerp(0.85, 1, easeOutBack(a));
      g.translate(cx + cw / 2, cy + chh / 2);
      g.scale(s, s);
      g.translate(-cw / 2, -chh / 2);
      box(g, 0, 0, cw, chh, 10, dead ? 'rgba(22,25,32,0.95)' : 'rgba(30,34,44,0.95)', dead ? 'rgba(255,77,94,0.35)' : 'rgba(255,255,255,0.14)', 1.5);
      label(g, `app-${i + 1}`, 16, 34, 18, dead ? 'rgba(150,160,178,0.85)' : 'rgba(215,225,240,0.95)', { font: 'JetBrains Mono', weight: 700 });
      label(g, '0 ★ · 0 users', 16, 60, 13, 'rgba(140,152,172,0.8)', { font: 'JetBrains Mono' });
      for (let b = 0; b < 2; b++) {
        box(g, 16, 78 + b * 16, cw - 32 - b * 40, 7, 3, 'rgba(255,255,255,0.07)');
      }
      if (dead) {
        label(g, 'ARCHIVED', cw / 2, chh - 18, 15, 'rgba(255,77,94,0.85)');
        g.save();
        setFont(g, 800, 34, 'Inter');
        g.globalAlpha *= 0.16;
        g.fillStyle = '#ff4d5e';
        g.textAlign = 'center';
        g.translate(cw / 2, chh / 2);
        g.rotate(-0.22);
        g.fillText('DEAD', 0, 10);
        g.restore();
      }
      g.restore();
    }
  },

  /* five apps, all at zero */
  bars(g, w, h, lt, p, beat, ch) {
    const gw = Math.min(880, w * 0.54);
    const gh = h * 0.34;
    const gx = w / 2 - gw / 2;
    const baseline = h * 0.70;
    const goalY = baseline - gh;

    label(g, '$0', w / 2, h * 0.26, 120, 'rgba(255,255,255,0.05)', { font: 'Inter', weight: 900, align: 'center' });

    g.strokeStyle = 'rgba(255,255,255,0.08)';
    g.lineWidth = 1;
    for (let i = 0; i <= 3; i++) {
      const y = baseline - (gh / 3) * i;
      g.beginPath();
      g.moveTo(gx, y);
      g.lineTo(gx + gw, y);
      g.stroke();
      label(g, `$${[0, 3, 6, 10][i]}K`, gx - 16, y + 5, 13, 'rgba(140,152,172,0.75)', { font: 'JetBrains Mono', align: 'right' });
    }

    g.strokeStyle = 'rgba(77,212,160,0.75)';
    g.setLineDash([9, 8]);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(gx, goalY);
    g.lineTo(gx + gw, goalY);
    g.stroke();
    g.setLineDash([]);
    label(g, '$10K MRR GOAL', gx + gw, goalY - 12, 14, 'rgba(77,212,160,0.9)', { font: 'JetBrains Mono', align: 'right' });

    for (let i = 0; i < 5; i++) {
      const bw = gw / 5 - 26;
      const bx = gx + i * (bw + 26);
      const wobble = Math.abs(Math.sin(lt * 3.1 + i * 1.7)) * 10;
      const bh = Math.max(5, wobble);
      box(g, bx, baseline - bh, bw, bh, 3, 'rgba(255,180,84,0.9)');
      box(g, bx, baseline - bh, bw, 1.5, 1, 'rgba(255,220,170,0.95)');
      label(g, `app-${i + 1}`, bx + bw / 2, baseline + 26, 14, 'rgba(150,165,190,0.9)', { font: 'JetBrains Mono', align: 'center' });
      label(g, '$0', bx + bw / 2, baseline - bh - 12, 15, 'rgba(255,255,255,0.8)', { font: 'JetBrains Mono', weight: 700, align: 'center' });
    }

    label(g, 'flat for six months', w / 2, baseline + 62, 15, 'rgba(150,165,190,0.7)', { font: 'JetBrains Mono', align: 'center' });
  },

  /* what you shipped vs what they wanted */
  versus(g, w, h, lt, p, beat, ch) {
    const pw = Math.min(560, w * 0.32);
    const ph = 420;
    const cy = h / 2 - ph / 2;
    const leftX = w / 2 - pw - 30;
    const rightX = w / 2 + 30;

    box(g, leftX, cy, pw, ph, 16, 'rgba(240,236,228,0.97)', 'rgba(0,0,0,0.25)', 2);
    label(g, 'WHAT YOU SHIPPED', leftX + 24, cy + 38, 13, '#8a7f6d');
    for (let i = 0; i < 4; i++) {
      const bh = 26 + Math.sin(lt * 2.4 + i) * 6;
      box(g, leftX + 24, cy + 66 + i * 44, pw - 48 - i * 30, bh, 6, i === 0 ? 'rgba(110,168,255,0.55)' : 'rgba(20,22,26,0.12)');
    }
    label(g, 'dark mode · gradients · 42 animations', leftX + 24, cy + ph - 26, 13, '#8a7f6d');

    box(g, rightX, cy, pw, ph, 16, 'rgba(16,20,28,0.97)', 'rgba(110,168,255,0.4)', 2);
    label(g, 'WHAT THEY WANTED', rightX + 24, cy + 38, 13, 'rgba(150,165,190,0.9)');
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const filled = (r * 5 + c) < Math.floor(clamp(inv(0.4, 3, lt)) * 15);
        box(g, rightX + 24 + c * 40, cy + 70 + r * 40, 32, 30, 4,
          filled ? 'rgba(255,77,94,0.28)' : 'rgba(255,255,255,0.05)',
          filled ? 'rgba(255,120,132,0.5)' : 'rgba(255,255,255,0.1)', 1);
      }
    }
    label(g, 'no-shows stopped', rightX + 24, cy + 206, 22, 'rgba(255,255,255,0.95)', { font: 'Inter', weight: 800 });
    label(g, 'revenue kept', rightX + 24, cy + 244, 22, 'rgba(77,212,160,0.95)', { font: 'Inter', weight: 800 });
    label(g, 'nobody asked about your stack', rightX + 24, cy + ph - 26, 13, 'rgba(150,165,190,0.85)');
  },

  /* a wall of NO */
  reject(g, w, h, lt, p, beat, ch) {
    for (let i = 0; i < 22; i++) {
      const r = hash(i * 7.3);
      const delay = r * 2.6;
      const a = clamp((lt - delay) * 2.4);
      if (a <= 0) continue;
      const x = w * (0.08 + hash(i * 3.1) * 0.84);
      const y = h * (0.14 + hash(i * 9.7) * 0.7) - a * 40;
      g.save();
      g.globalAlpha *= a * 0.9;
      const s = lerp(1.9, 1, easeOutCubic(a));
      g.translate(x, y);
      g.scale(s, s);
      g.rotate((hash(i * 5.5) - 0.5) * 0.5);
      setFont(g, 900, 74 + hash(i * 2.2) * 50, 'Inter');
      g.fillStyle = 'rgba(255,77,94,0.9)';
      g.textAlign = 'center';
      g.fillText('NO', 0, 0);
      g.restore();
    }
    const n = Math.floor(clamp(inv(0.2, 3.4, lt)) * 12);
    label(g, `${n}`, w / 2, h * 0.5 + 40, 150, 'rgba(255,255,255,0.08)', { font: 'Inter', weight: 900, align: 'center' });
    label(g, 'REJECTIONS', w / 2, h * 0.5 + 108, 18, 'rgba(255,120,132,0.9)', { font: 'JetBrains Mono', weight: 700, align: 'center' });
  },

  /* the score screen */
  score(g, w, h, lt, p, beat, ch) {
    label(g, 'MRR', w / 2, h * 0.34, 22, 'rgba(150,165,190,0.9)', { font: 'JetBrains Mono', weight: 700, align: 'center' });
    const pulse = 1 + Math.sin(lt * 4) * 0.03;
    g.save();
    g.translate(w / 2, h * 0.5);
    g.scale(pulse, pulse);
    label(g, '$0', 0, 40, 190, 'rgba(255,255,255,0.96)', { font: 'Inter', weight: 900, align: 'center' });
    g.restore();

    const bw = Math.min(760, w * 0.44);
    const bx = w / 2 - bw / 2;
    const by = h * 0.66;
    box(g, bx, by, bw, 22, 11, 'rgba(255,255,255,0.08)');
    box(g, bx, by, Math.max(18, bw * clamp(inv(0.3, 4, lt)) * 0.06), 22, 11, 'rgba(110,168,255,0.9)');
    label(g, 'LVL 1 · 6% to your first paying customer', bx + bw / 2, by + 52, 14, 'rgba(150,165,190,0.9)', { font: 'JetBrains Mono', align: 'center' });
  },

  /* kinetic type */
  hype(g, w, h, lt, p, beat, ch) {
    const words = beat.text.replace(/[^\w\s'$%]/g, '').split(/\s+/).filter(Boolean).slice(0, 14);
    if (!words.length) return;

    const maxW = w * 0.84;
    let size = 118;
    let lines = [];
    for (;;) {
      setFont(g, 900, size, 'Inter');
      lines = [];
      let cur = [];
      for (const wd of words) {
        const test = [...cur, wd].join(' ');
        if (g.measureText(test).width > maxW && cur.length) {
          lines.push(cur);
          cur = [wd];
        } else cur.push(wd);
      }
      if (cur.length) lines.push(cur);
      if (lines.length <= 3 || size <= 30) break;
      size -= 7;
    }

    const lineH = size * 1.16;
    const top = h * 0.5 - ((lines.length - 1) * lineH) / 2;
    let wordIndex = 0;

    lines.forEach((line, li) => {
      const text = line.join(' ');
      setFont(g, 900, size, 'Inter');
      const lineW = g.measureText(text).width;
      let x = w / 2 - lineW / 2;
      const y = top + li * lineH;

      for (const word of line) {
        const at = wordIndex * 0.07;
        const a = clamp((lt - at) * 5);
        setFont(g, 900, size, 'Inter');
        const wd = g.measureText(word).width;
        if (a > 0) {
          const sc = lerp(1.6, 1, easeOutQuint(a));
          const hot = /^(never|zero|nobody|lie|stop|no|not|hiding|hobby|expensive|broke)$/i.test(word);
          g.save();
          g.translate(x + wd / 2, y);
          g.scale(sc, sc);
          g.rotate(lerp(-0.14, 0, a));
          g.globalAlpha *= a;
          g.textAlign = 'center';
          g.textBaseline = 'alphabetic';
          g.fillStyle = hot ? ch.accent : 'rgba(244,239,230,0.97)';
          g.fillText(word, 0, size * 0.35);
          g.restore();
        }
        x += wd + size * 0.24;
        wordIndex += 1;
      }
    });
  },
};

/* ------------------------------------------------------- attention bait */

const BAIT = ['+1', '$0.00', '0 users', 'nice UI!', 'what stack?', '$211', '0 sales', '♥', 'shipped it', 'day 34', 'no reply', '$0', 'pivot!', 'lol', 'again?', 'wow'];

export function drawBait(sc, t, ch) {
  const g = sc.ctx;
  const { w, h } = sc;
  const SLOT = 0.34;
  const LIFE = 2.6;

  const first = Math.floor((t - LIFE) / SLOT);
  const last = Math.floor(t / SLOT);

  for (let i = first; i <= last; i++) {
    const born = i * SLOT;
    const lt = t - born;
    if (lt < 0 || lt > LIFE) continue;

    const r1 = hash(i * 12.9);
    const r2 = hash(i * 5.31);
    const r3 = hash(i * 8.77);

    const edge = r1 < 0.5 ? 'l' : 'r';
    const x0 = edge === 'l' ? w * (0.015 + r2 * 0.145) : w * (0.84 + r2 * 0.145);
    const y0 = h * (0.21 + r3 * 0.5);
    const drift = (edge === 'l' ? 1 : -1) * lt * 26;
    const rise = lt * 46;

    const a = clamp(lt * 3) * clamp(1 - inv(LIFE * 0.55, LIFE, lt));
    const s = lerp(0.6, 1, easeOutBack(clamp(lt * 4)));

    g.save();
    g.globalAlpha = a * 0.85;
    g.translate(x0 + drift, y0 - rise);
    g.scale(s, s);
    g.rotate((r3 - 0.5) * 0.22);
    setFont(g, 800, 17 + r2 * 11, 'Inter');
    g.textAlign = 'center';
    const tone = r2 > 0.66 ? '#ffb454' : r2 > 0.33 ? ch.accent : 'rgba(244,239,230,0.9)';
    g.fillStyle = tone;
    g.fillText(BAIT[((i % BAIT.length) + BAIT.length) % BAIT.length], 0, 0);
    g.restore();
  }
}

/* ------------------------------------------------ beat presentation */

export function drawBeat(sc, t, ch) {
  const g = sc.ctx;
  const { w, h } = sc;
  const beat = beatAt(t);
  const lt = t - beat.t0;
  const dur = Math.max(0.5, beat.t1 - beat.t0);
  const p = clamp(lt / dur);

  const layout = LAYOUTS[beat.type] || LAYOUTS.hype;

  // constant breathing zoom so even a "still" layout is never still
  const zoom = 1.035 + Math.sin(t * 0.62) * 0.02;

  // enter: shove in from a side, and shake off the impact
  const enter = easeOutQuint(clamp(lt / 0.42));
  const dir = hash(beat.t0 * 3.17) > 0.5 ? 1 : -1;
  const slide = (1 - enter) * dir * w * 0.16;
  const pop = lerp(0.94, 1, enter);
  const shakeAmp = (1 - clamp(lt / 0.3)) * 16;
  const shakeX = Math.sin(lt * 90) * shakeAmp;
  const shakeY = Math.cos(lt * 74) * shakeAmp * 0.6;

  // whip streaks while the cut lands
  if (lt < 0.2) {
    const q = 1 - lt / 0.2;
    for (let i = 0; i < 12; i++) {
      const yy = hash(i * 3.3 + beat.t0) * h;
      g.globalAlpha = q * 0.35;
      g.fillStyle = ch.accent;
      g.fillRect(0, yy, w, 2 + hash(i * 7.1) * 6);
    }
    g.globalAlpha = 1;
  }

  g.save();
  g.translate(w / 2 + slide + shakeX, h / 2 + shakeY);
  g.scale(zoom * pop, zoom * pop);
  g.translate(-w / 2, -h / 2);
  layout(g, w, h, lt, p, beat, ch);
  g.restore();
}
