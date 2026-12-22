import {
  Camera, Spring, clamp, hash, inv, lerp, noise, roundRect, setFont, smoothstep, wrap,
  easeOutBack, easeOutCubic, easeOutQuint, easeInOutSine,
} from './lib/engine.js';
import { CUES, DURATION, activeCues, chapterAt } from './cues.js';
import { Ambient } from './ambient.js';
import { cutawayAt, drawCutaway, drawDistantPosts } from './world.js';
import { drawBeat, drawBait } from './beats.js';

const C = {
  bgTop: '#04050a',
  bgMid: '#080d18',
  cream: '#f4efe6',
  creamDim: '#e6dfd2',
  ink: '#14161a',
  muted: '#7c8698',
  blue: '#6ea8ff',
  danger: '#ff4d5e',
  green: '#4dd4a0',
  amber: '#ffb454',
};

/** Fractions of the card box, aligned to the glyphs drawn in drawCard. */
const ANCHORS = {
  likes: { x: 0.052, y: 0.645 },
  replies: { x: 0.138, y: 0.645 },
  mrr: { x: 0.05, y: 0.94 },
  stripe: { x: 0.05, y: 0.94 },
  chart: { x: 0.93, y: 0.525 },
  title: { x: 0.5, y: 0.2 },
};

export class Scene {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.cam = new Camera();
    this.drag = { x: 0, y: 0, tx: 0, ty: 0 };
    this.captionWords = [];
    this.glowLevel = new Spring(0.35, 60, 12);
    this.grain = this.makeGrain();
    this.ghosts = this.makeGhosts();
    this.dust = this.makeDust();
    this.ambient = new Ambient();
    this.sprites = {};
    this.resize();
  }

  /* ---------------------------------------------------------------- setup */

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || 1920;
    const h = this.canvas.clientHeight || 1080;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.h = h;
    this.cam.cx = w / 2;
    this.cam.cy = h * 0.635;
    this.cam.fov = h * 0.92;
    this.sprites = {};
  }

  /**
   * Canvas2D rasterises lazily, so every blur/shadow we record gets paid for
   * again at readback. Pre-render the expensive ones once per accent change.
   */
  buildSprites(accent, card) {
    const { w, h } = this;

    const vig = document.createElement('canvas');
    vig.width = Math.round(w / 2);
    vig.height = Math.round(h / 2);
    const vg = vig.getContext('2d');
    const vgr = vg.createRadialGradient(
      vig.width / 2, vig.height / 2, vig.height * 0.32,
      vig.width / 2, vig.height / 2, vig.height * 0.95,
    );
    vgr.addColorStop(0, 'rgba(0,0,0,0)');
    vgr.addColorStop(1, 'rgba(0,0,0,0.72)');
    vg.fillStyle = vgr;
    vg.fillRect(0, 0, vig.width, vig.height);

    const pad = 190;
    const glow = document.createElement('canvas');
    glow.width = Math.round(card.w + pad * 2);
    glow.height = Math.round(card.h + pad * 2);
    const gg = glow.getContext('2d');
    const gx = glow.width / 2;
    const gy = glow.height / 2;
    const gr = gg.createRadialGradient(gx, gy, 0, gx, gy, Math.max(glow.width, glow.height) * 0.5);
    gr.addColorStop(0, this.alpha(accent, 0.26));
    gr.addColorStop(0.5, this.alpha(accent, 0.10));
    gr.addColorStop(1, this.alpha(accent, 0));
    gg.fillStyle = gr;
    gg.fillRect(0, 0, glow.width, glow.height);

    const ghostSprites = this.ghosts.map((gh) => {
      const W = 380;
      const H = 208;
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const g = c.getContext('2d');
      roundRect(g, 10, 10, W - 20, H - 20, 24);
      g.fillStyle = '#141a26';
      g.fill();
      g.strokeStyle = this.alpha(accent, 0.34);
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = 'rgba(190,205,230,0.85)';
      g.font = "700 42px 'Inter', sans-serif";
      g.textBaseline = 'top';
      g.fillText(gh.label, 30, 26);
      g.fillStyle = 'rgba(150,165,190,0.7)';
      g.font = "500 30px 'Inter', sans-serif";
      g.fillText('♥ ' + gh.likes + '  ·  0 sales', 30, 88);

      const blurred = document.createElement('canvas');
      blurred.width = W;
      blurred.height = H;
      const bg = blurred.getContext('2d');
      bg.filter = 'blur(5px)';
      bg.drawImage(c, 0, 0);
      return blurred;
    });

    const overlay = document.createElement('canvas');
    overlay.width = Math.round(w);
    overlay.height = Math.round(h);
    const og = overlay.getContext('2d');
    og.drawImage(vig, 0, 0, overlay.width, overlay.height);
    og.globalAlpha = 0.05;
    og.fillStyle = og.createPattern(this.grain, 'repeat');
    og.fillRect(0, 0, overlay.width, overlay.height);

    this.sprites = { vig, glow, ghostSprites, overlay };
    this.spritesAccent = accent;
  }

  makeGrain() {
    const c = document.createElement('canvas');
    c.width = c.height = 220;
    const g = c.getContext('2d');
    const img = g.createImageData(220, 220);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 120 + Math.floor(hash(i * 0.37) * 135);
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  makeGhosts() {
    const labels = ['Day 1', 'Day 6', 'Day 12', 'Day 19', 'Day 28', 'Day 34', 'Day 41'];
    return labels.map((label, i) => ({
      label,
      x: (hash(i * 3.1) - 0.5) * 2300,
      y: (hash(i * 7.7) - 0.5) * 1250,
      z: 1500 + hash(i * 5.3) * 1700,
      rot: (hash(i * 2.2) - 0.5) * 0.34,
      speed: 14 + hash(i * 9.1) * 26,
      likes: Math.floor(hash(i * 4.4) * 30) + 2,
      phase: hash(i * 8.8) * 100,
    }));
  }

  makeDust() {
    return Array.from({ length: 170 }, (_, i) => ({
      x: (hash(i * 1.7) - 0.5) * 4200,
      y: (hash(i * 2.9) - 0.5) * 2200,
      z: 240 + hash(i * 6.1) * 2600,
      r: 0.7 + hash(i * 3.3) * 2.1,
      phase: hash(i * 5.5) * 10,
    }));
  }

  async loadCaptions(url) {
    const data = await fetch(url).then((r) => r.json());
    const words = [];
    for (const seg of data.segments) {
      for (const w of seg.words) {
        const text = w.w.trim();
        if (text) words.push({ text, s: w.s, e: w.e });
      }
    }
    this.captionWords = words;
  }

  /* ------------------------------------------------------------- captions */

  captionAt(t) {
    const words = this.captionWords;
    if (!words.length) return null;
    let i = 0;
    let lo = 0;
    let hi = words.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (words[mid].s <= t) {
        i = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    if (t < words[0].s - 0.4) return null;
    // group into lines of at most 7 words, never splitting a long pause
    let a = i;
    let b = i;
    const maxWords = 7;
    while (a > 0 && i - a < maxWords && words[a].s - words[a - 1].e < 0.7 && words[i].s - words[a - 1].s < 3.4) a--;
    while (b < words.length - 1 && b - i < maxWords && words[b + 1].s - words[b].e < 0.7 && words[b + 1].e - words[a].s < 3.6) b++;
    const group = words.slice(a, b + 1);
    if (t > group[group.length - 1].e + 0.6) return null;
    return { words: group, current: i };
  }

  /* --------------------------------------------------------------- render */

  render(t) {
    const { ctx, w, h } = this;
    const ch = chapterAt(t);
    this.chapterAccent = ch.accent;
    this.drag.x = lerp(this.drag.x, this.drag.tx, 0.08);
    this.drag.y = lerp(this.drag.y, this.drag.ty, 0.08);

    const cam = this.cam;
    cam.x = Math.sin(t * 0.11) * 46 + this.drag.x;
    cam.y = Math.sin(t * 0.071) * 20 + this.drag.y;
    cam.yaw = Math.sin(t * 0.037) * 0.055 + this.drag.x * 0.00035;
    cam.pitch = 0.012 + Math.sin(t * 0.023) * 0.006;

    const pulses = this.pulse(t);
    this.glowLevel.target = 0.28 + pulses * 0.7;
    this.glowLevel.step(1 / 60);

    const card = this.cardRect();
    if (this.spritesAccent !== ch.accent || !this.sprites.glow) {
      this.buildSprites(ch.accent, card);
    }

    this.drawBackground(t, ch);
    this.drawGrid(t, ch);
    this.ambient.drawChatter(this, t, ch);
    this.drawWorldLayer(t, ch);
    this.drawDust(t, ch);
    this.drawGhosts(t, ch);

    const cues = activeCues(t);
    const placed = this.placeCues(cues, card);
    const cutting = cutawayAt(t);

    if (cutting) {
      drawCutaway(this, t, ch);
    } else {
      drawBeat(this, t, ch);
      drawBait(this, t, ch);
      this.drawQuips(t, ch, cues);
    }
    this.drawCaption(t, ch, card);
    this.ambient.drawFlybys(this, t, ch);
    this.ambient.drawWidgets(this, t, ch);
    this.drawHud(t, ch);
    this.drawPostFx(t, ch);
  }

  pulse(t) {
    let p = 0;
    for (const c of CUES) {
      if (c.kind !== 'dark') continue;
      const age = t - c.t;
      if (age > 0 && age < 0.55) p = Math.max(p, 1 - age / 0.55);
    }
    return p;
  }


  /** Jokes and dark thoughts, pinned to the side columns. */
  drawQuips(t, ch, cues) {
    const g = this.ctx;
    const { w } = this;

    for (const kind of ['light', 'dark']) {
      const mine = cues
        .filter((c) => c.kind === kind)
        .sort((a, b) => a.t - b.t);

      mine.forEach((c, i) => {
        const grow = easeOutBack(clamp(c.age * 5));
        const fade = 1 - clamp(inv(c.life - 0.45, c.life, c.age));
        if (fade <= 0.01) return;

        const left = kind === 'light';
        const bw = 384;
        setFont(g, 700, 19, 'Inter');
        const lines = wrap(g, c.text, bw - 44).slice(0, 3);
        const bh = 46 + lines.length * 26;
        const x = left ? 36 : w - 36 - bw;
        const y = 178 + i * 132;

        g.save();
        g.globalAlpha = fade;
        g.translate(x + bw / 2, y + bh / 2);
        g.scale(lerp(0.82, 1, grow), lerp(0.82, 1, grow));
        g.rotate((left ? -1 : 1) * 0.012);
        g.translate(-bw / 2, -bh / 2);

        if (left) {
          roundRect(g, 0, 0, bw, bh, 16);
          g.fillStyle = 'rgba(244,239,230,0.98)';
          g.fill();
          g.fillStyle = 'rgba(0,0,0,0.12)';
          g.fillRect(0, bh - 4, bw, 4);
        } else {
          roundRect(g, 0, 0, bw, bh, 10);
          g.fillStyle = 'rgba(14,9,12,0.96)';
          g.fill();
          g.strokeStyle = 'rgba(255,77,94,0.55)';
          g.lineWidth = 1.5;
          g.stroke();
          g.fillStyle = 'rgba(255,77,94,0.9)';
          g.fillRect(0, 0, 3, bh);
        }

        setFont(g, 700, 19, 'Inter');
        g.fillStyle = left ? C.ink : 'rgba(236,240,248,0.96)';
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
        lines.forEach((line, li) => {
          g.fillText(line, 22, 38 + li * 26);
        });

        setFont(g, 600, 11, 'JetBrains Mono');
        g.fillStyle = left ? 'rgba(20,22,26,0.45)' : 'rgba(255,110,124,0.75)';
        g.fillText(left ? 'WHAT YOU TELL YOURSELF' : 'REALITY_CHECK', 22, bh - 18);
        g.restore();
      });
    }
  }

  drawWorldLayer(t, ch) {
    drawDistantPosts(this, t, ch);
  }

  cardRect() {
    const s = Math.min(this.w / 1920, this.h / 1080);
    const cw = 720 * s;
    const chh = 520 * s;
    const cx = this.w / 2 - this.cam.x * 0.32 + Math.sin(this.cam.z * 0.004) * 5;
    const cy = this.h * 0.47 - this.cam.y * 0.28;
    return { x: cx - cw / 2, y: cy - chh / 2, w: cw, h: chh, cx, cy, s };
  }

  /* ----------------------------------------------------------- background */

  /**
   * Depth for a world object that streams toward the camera and recycles.
   * Returns depth in (NEAR..SPAN]; objects fade out before they reach NEAR,
   * so the recycle happens off-screen and never pops.
   */
  streamDepth(t, baseZ, speed, phase) {
    const SPAN = 2600;
    const cycle = (t * speed + phase) % SPAN;
    return SPAN - cycle;
  }

  projectAt(x, y, d) {
    return this.cam.project(x, y, d);
  }

  drawBackground(t, ch) {
    const { ctx, w, h } = this;
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#04050a');
    g.addColorStop(0.42, '#070c16');
    g.addColorStop(0.72, '#060911');
    g.addColorStop(1, '#030407');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.9);
    g2.addColorStop(0, this.alpha(ch.accent, 0.05 + this.glowLevel.value * 0.05));
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  }

  alpha(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* ----------------------------------------------------------------- grid */

  /**
   * The floor is a real plane in 3D, so yaw bends the perspective instead of
   * sliding a flat image around.
   */
  /** Distant towers: they parallax with yaw, which sells the world's scale. */
  drawSkyline(t, ch, horizon) {
    const { ctx, w } = this;
    const cam = this.cam;

    for (let layer = 0; layer < 2; layer++) {
      const zBase = layer === 0 ? 13000 : 8200;
      const count = layer === 0 ? 34 : 26;
      const alpha = layer === 0 ? 0.55 : 0.85;
      ctx.fillStyle = `rgba(3,4,8,${alpha})`;

      for (let i = 0; i < count; i++) {
        const bx = (i - count / 2) * (layer === 0 ? 980 : 760) + Math.sin(i * 2.7) * 260;
        const z = zBase + (i % 4) * 900;
        const base = cam.project(bx, 300, z);
        const hgt = 520 + hash(i * 3.71 + layer * 17) * 1500;
        const top = cam.project(bx, 300 - hgt, z);
        const bw = (300 + hash(i * 5.13) * 340) * base.s;
        const bh = base.y - top.y;
        if (bh <= 1) continue;
        ctx.fillRect(base.x - bw / 2, top.y, bw, bh);

        if (layer === 1) {
          ctx.fillStyle = this.alpha(ch.accent, 0.10);
          ctx.fillRect(base.x - bw / 2, top.y, bw, Math.max(1, 1.5));
          ctx.fillStyle = `rgba(3,4,8,${alpha})`;
        }
      }
    }

    // ground haze so the towers sit in atmosphere
    const g = ctx.createLinearGradient(0, horizon - 1, 0, horizon + 40);
    g.addColorStop(0, this.alpha(ch.accent, 0.22));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, horizon - 1, w, 42);
  }

  drawGrid(t, ch) {
    const { ctx, w, h } = this;
    const cam = this.cam;
    const accent = ch.accent;
    const GROUND = 300;
    const horizon = cam.cy;

    const hz = ctx.createLinearGradient(0, horizon - h * 0.22, 0, horizon + h * 0.02);
    hz.addColorStop(0, 'rgba(0,0,0,0)');
    hz.addColorStop(0.72, this.alpha(accent, 0.30));
    hz.addColorStop(1, this.alpha(accent, 0.10));
    ctx.fillStyle = hz;
    ctx.fillRect(0, horizon - h * 0.22, w, h * 0.26);

    this.drawSkyline(t, ch, horizon);

    ctx.save();
    ctx.lineWidth = 1;

    const scroll = (t * 0.8) % 1;
    const RUNGS = 30;
    for (let i = 0; i < RUNGS; i++) {
      const k = i + scroll;
      const z = 150 * Math.pow(1.27, k);
      if (z > 14000) break;
      const a = cam.project(-12000, GROUND, z);
      const b = cam.project(12000, GROUND, z);
      const fade = clamp(1 - k / RUNGS);
      ctx.strokeStyle = this.alpha(accent, 0.025 + fade * 0.15);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    const SPACING = 360;
    const off = ((cam.x / SPACING) % 1) * SPACING;
    for (let i = -16; i <= 16; i++) {
      const x = i * SPACING - off;
      const a = cam.project(x, GROUND, 150);
      const b = cam.project(x, GROUND, 14000);
      const fade = clamp(1 - Math.abs(i) / 17);
      ctx.strokeStyle = this.alpha(accent, 0.02 + fade * 0.11);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawDust(t, ch) {
    const { ctx } = this;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const d of this.dust) {
      const depth = this.streamDepth(t, d.z, 16 + d.r * 5, d.phase * 90);
      if (depth < 260) continue;
      const p = this.projectAt(d.x, d.y + Math.sin(t * 0.3 + d.phase) * 12, depth);
      if (p.x < -40 || p.x > this.w + 40 || p.y < -40 || p.y > this.h + 40) continue;
      const depthFade = smoothstep(inv(260, 700, depth)) * (1 - smoothstep(inv(1900, 2600, depth)));
      const a = (0.05 + clamp(1 - depth / 2600) * 0.34) * depthFade;
      if (a <= 0.005) continue;
      ctx.fillStyle = this.alpha(ch.accent, a);
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.4, d.r * p.s * 1.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /* --------------------------------------------------------------- ghosts */

  drawGhosts(t, ch) {
    const { ctx } = this;
    for (const gh of this.ghosts) {
      const depth = this.streamDepth(t, gh.z, gh.speed * 0.55, gh.phase * 40);
      if (depth < 520) continue;
      const p = this.projectAt(gh.x, gh.y + Math.sin(t * 0.18 + gh.phase) * 26, depth);
      if (p.x < -260 || p.x > this.w + 260 || p.y < -220 || p.y > this.h + 220) continue;
      const s = p.s;
      const cw = 190 * s;
      const chh = 104 * s;
      if (cw < 14) continue;
      const bottomFade = 1 - smoothstep(inv(this.h * 0.62, this.h * 0.95, p.y));
      if (bottomFade <= 0.01) continue;
      const depthFade = smoothstep(inv(520, 1000, depth));
      const dn = clamp(1 - depth / 2600);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(gh.rot);
      ctx.globalAlpha = (0.045 + dn * 0.13) * bottomFade * depthFade;
      ctx.drawImage(this.sprites.ghostSprites[this.ghosts.indexOf(gh)], -cw / 2, -chh / 2, cw, chh);
      ctx.restore();
    }
  }

  /* ---------------------------------------------------------- prop panels */

  drawPropPanel(t, ch, cues) {
    if (ch.id === 'hook' || ch.id === 'p1') return;
    const { ctx, w, h } = this;
    const local = t - ch.start;
    const appear = easeOutCubic(inv(0, 1.2, local));
    if (appear <= 0.01) return;

    const s = Math.min(w / 1920, h / 1080);
    const pw = 430 * s;
    const ph = 268 * s;
    const px = 76 * s - (1 - appear) * 70;
    const py = h * 0.44;

    ctx.save();
    ctx.globalAlpha = 0.94 * appear;
    ctx.translate(px, py);
    ctx.rotate(-0.045);
    ctx.transform(1, 0.06, 0, 1, 0, 0);

    roundRect(ctx, 0, 0, pw, ph, 14 * s);
    ctx.fillStyle = 'rgba(10,14,22,0.92)';
    ctx.fill();
    ctx.strokeStyle = this.alpha(ch.accent, 0.28);
    ctx.lineWidth = 1;
    ctx.stroke();

    const pad = 20 * s;
    if (ch.id === 'p2') this.propTokens(ctx, t, ch, pw, ph, pad, s);
    if (ch.id === 'p3') this.propEditor(ctx, t, ch, pw, ph, pad, s);
    if (ch.id === 'p4') this.propChecklist(ctx, t, ch, pw, ph, pad, s);
    if (ch.id === 'p5') this.propDashboard(ctx, t, ch, pw, ph, pad, s);
    ctx.restore();
  }

  propTokens(ctx, t, ch, pw, ph, pad, s) {
    setFont(ctx, 700, 13 * s, 'JetBrains Mono');
    ctx.fillStyle = this.alpha(C.amber, 0.9);
    ctx.textBaseline = 'top';
    ctx.fillText('TOKEN BURN', pad, pad);

    const p = inv(ch.start, ch.end, t);
    const weeks = ['W1', 'W2', 'W3', 'W4'];
    const bw = (pw - pad * 2) / 4 - 10 * s;
    weeks.forEach((wk, i) => {
      const active = p * 4 >= i;
      const bh = (26 + i * 40) * s * (active ? 1 : 0.25);
      const x = pad + i * (bw + 10 * s);
      const y = ph - pad - 34 * s - bh;
      roundRect(ctx, x, y, bw, bh, 4 * s);
      ctx.fillStyle = active ? this.alpha(C.amber, 0.38 + i * 0.14) : 'rgba(255,255,255,0.05)';
      ctx.fill();
      ctx.strokeStyle = active ? this.alpha(C.amber, 0.55) : 'rgba(255,255,255,0.08)';
      ctx.stroke();
      setFont(ctx, 600, 12 * s, 'JetBrains Mono');
      ctx.fillStyle = 'rgba(180,195,215,0.8)';
      ctx.fillText(wk, x, ph - pad - 26 * s);
    });

    setFont(ctx, 700, 26 * s, 'JetBrains Mono');
    ctx.fillStyle = C.danger;
    const spent = Math.round(212 * easeOutQuint(p));
    ctx.fillText('$' + spent, pw - pad - ctx.measureText('$212').width, pad - 4 * s);
    setFont(ctx, 500, 11 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(160,175,195,0.65)';
    ctx.fillText('REVENUE  $0.00', pw - pad - 96 * s, pad + 26 * s);
  }

  propEditor(ctx, t, ch, pw, ph, pad, s) {
    setFont(ctx, 600, 12 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(160,175,195,0.75)';
    ctx.textBaseline = 'top';
    ['•', '•', '•'].forEach((d, i) => {
      ctx.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][i];
      ctx.beginPath();
      ctx.arc(pad + i * 15 * s, pad + 3 * s, 4 * s, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(150,165,190,0.55)';
    ctx.fillText('feature_6.tsx', pad + 58 * s, pad - 4 * s);

    const lines = [
      ['const', ' value ', '=', ' await ', 'claude.generate()'],
      ['if', ' (users ', '===', ' 0) {'],
      ['  ', 'addFeature', '(', '"more polish"', ')'],
      ['  ', 'refactor', '(', 'again', ')'],
      ['}'],
    ];
    const colors = ['#c792ea', '#82aaff', '#89ddff', '#c3e88d', '#546e7a'];
    lines.forEach((parts, i) => {
      let x = pad;
      const y = pad + (30 + i * 26) * s;
      const reveal = clamp((t - ch.start - 1 - i * 0.4) / 0.5);
      if (reveal <= 0) return;
      parts.forEach((part, j) => {
        setFont(ctx, 500, 15 * s, 'JetBrains Mono');
        ctx.fillStyle = colors[j % colors.length];
        ctx.globalAlpha = reveal;
        ctx.fillText(part, x, y);
        x += ctx.measureText(part).width;
      });
      ctx.globalAlpha = 1;
    });

    // "no one rejects me here" stamp
    const st = inv(ch.start + 6, ch.start + 7.2, t);
    if (st > 0) {
      ctx.save();
      ctx.globalAlpha = st * 0.85;
      ctx.translate(pw - pad - 70 * s, ph - pad - 40 * s);
      ctx.rotate(-0.12);
      ctx.strokeStyle = this.alpha(C.danger, 0.8);
      ctx.lineWidth = 2 * s;
      roundRect(ctx, -76 * s, -18 * s, 152 * s, 36 * s, 5 * s);
      ctx.stroke();
      setFont(ctx, 700, 14 * s, 'JetBrains Mono');
      ctx.fillStyle = this.alpha(C.danger, 0.95);
      ctx.textAlign = 'center';
      ctx.fillText('NO REJECTION', 0, -5 * s);
      ctx.restore();
    }
  }

  propChecklist(ctx, t, ch, pw, ph, pad, s) {
    setFont(ctx, 700, 12 * s, 'JetBrains Mono');
    ctx.fillStyle = this.alpha(C.green, 0.9);
    ctx.textBaseline = 'top';
    ctx.fillText('ESCAPE PLAN', pad, pad);

    const steps = ['PLAIN ENGLISH', 'MINE COMPLAINTS', '10 UGLY LOOMS', '5 CONVERSATIONS'];
    const marks = [610, 697, 754, 821];
    steps.forEach((label, i) => {
      const y = pad + (36 + i * 40) * s;
      const done = t >= marks[i];
      const pulse = clamp((t - marks[i]) / 0.5);
      roundRect(ctx, pad, y, 22 * s, 22 * s, 6 * s);
      ctx.strokeStyle = done ? this.alpha(C.green, 0.9) : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.4 * s;
      ctx.stroke();
      if (done) {
        ctx.fillStyle = this.alpha(C.green, 0.18 + (1 - pulse) * 0.5);
        ctx.fill();
        ctx.strokeStyle = this.alpha(C.green, 0.95);
        ctx.beginPath();
        ctx.moveTo(pad + 6 * s, y + 11 * s);
        ctx.lineTo(pad + 10 * s, y + 16 * s);
        ctx.lineTo(pad + 17 * s, y + 7 * s);
        ctx.stroke();
      }
      setFont(ctx, 600, 13 * s, 'JetBrains Mono');
      ctx.fillStyle = done ? 'rgba(222,240,230,0.96)' : 'rgba(176,190,208,0.85)';
      ctx.fillText(label, pad + 34 * s, y + 3 * s);
    });
  }

  propDashboard(ctx, t, ch, pw, ph, pad, s) {
    setFont(ctx, 700, 12 * s, 'JetBrains Mono');
    ctx.fillStyle = this.alpha(C.blue, 0.9);
    ctx.textBaseline = 'top';
    ctx.fillText('ATTI · LIVE PRODUCT', pad, pad);

    setFont(ctx, 800, 30 * s, 'Inter');
    ctx.fillStyle = 'rgba(235,242,252,0.95)';
    const mrr = Math.round(easeOutQuint(inv(ch.start, ch.end, t)) * 1240);
    ctx.fillText('$' + mrr.toLocaleString('en-US'), pad, pad + 22 * s);
    setFont(ctx, 500, 11 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(160,175,195,0.6)';
    ctx.fillText('MRR · LIVE', pad, pad + 58 * s);

    const bars = 12;
    const bw = (pw - pad * 2) / bars;
    for (let i = 0; i < bars; i++) {
      const hh = (18 + noise(i * 1.7 + t * 0.2) * 74) * s * clamp((t - ch.start - i * 0.25) / 1.5);
      roundRect(ctx, pad + i * bw, ph - pad - hh, bw * 0.62, hh, 3 * s);
      ctx.fillStyle = this.alpha(C.blue, 0.25 + (i / bars) * 0.55);
      ctx.fill();
    }
  }

  /* ----------------------------------------------------------- connectors */

  drawConnectors(t, placed, card) {
    const { ctx } = this;
    for (const { cue: c, geo } of placed) {
      if (!c.anchor) continue;
      const a = ANCHORS[c.anchor];
      if (!a) continue;
      const tx = card.x + card.w * a.x;
      const ty = card.y + card.h * a.y;
      const sx = c.kind === 'light' ? geo.x + geo.w : geo.x;
      const sy = geo.y + geo.h * 0.5;
      const mx = (sx + tx) / 2;
      const grow = easeOutCubic(clamp(c.age / 0.5));
      const fade = clamp(1 - inv(c.life - 0.5, c.life, c.age));

      ctx.save();
      ctx.globalAlpha = 0.5 * fade * grow;
      ctx.strokeStyle = c.kind === 'light' ? 'rgba(226,232,240,0.7)' : this.alpha(C.danger, 0.75);
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 7]);
      ctx.lineDashOffset = -t * 26;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(mx, sy, mx, ty, tx, ty);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = c.kind === 'light' ? 'rgba(240,244,250,0.95)' : this.alpha(C.danger, 0.95);
      ctx.beginPath();
      ctx.arc(tx, ty, 3.4, 0, 7);
      ctx.fill();
      const halo = 8 + Math.sin(t * 6) * 2.4;
      ctx.globalAlpha *= 0.3;
      ctx.beginPath();
      ctx.arc(tx, ty, halo, 0, 7);
      ctx.fill();
      ctx.restore();
    }
  }

  /* -------------------------------------------------------------- popups */

  popupRect(c, card) {
    const { ctx } = this;
    const s = card.s;
    const maxW = 400 * s;
    const wdt = Math.min(maxW, 150 * s + c.text.length * 9.4 * s);
    const pad = 22 * s;

    if (c.kind === 'light') {
      setFont(ctx, 600, 22 * s);
      const lines = wrap(ctx, c.text, wdt - pad * 2).slice(0, 2);
      const hgt = pad + lines.length * 28 * s + 26 * s;
      return {
        x: card.x - wdt - 46 * s,
        y: card.y - 40 * s + (c.stack || 0) * 112 * s,
        w: wdt,
        h: hgt,
        lines,
      };
    }

    setFont(ctx, 500, 19 * s, 'JetBrains Mono');
    const lines = wrap(ctx, c.text, wdt - 36 * s).slice(0, 3);
    const hgt = 36 * s + lines.length * 24 * s + 16 * s;
    return {
      x: card.x + card.w + 46 * s,
      y: card.y - 30 * s + (c.stack || 0) * 128 * s,
      w: wdt,
      h: hgt,
      lines,
    };
  }

  /** Slot for a cue, fixed for its whole life so neighbours never shift it. */
  slotFor(c) {
    let slot = 0;
    for (const o of CUES) {
      if (o === c) break;
      if (o.kind !== c.kind) continue;
      const dur = o.dur ?? 5;
      if (o.t <= c.t && c.t <= o.t + dur) slot++;
    }
    return slot;
  }

  placeCues(cues, card) {
    const out = [];
    for (const c of cues) {
      if (c.kind !== 'light' && c.kind !== 'dark') continue;
      const geo = this.popupRect({ ...c, stack: this.slotFor(c) }, card);
      out.push({ cue: c, geo });
    }
    return out;
  }

  drawPopups(t, placed, card) {
    const s = card.s;
    for (const { cue, geo } of placed) {
      if (cue.kind === 'light') this.drawBubble(t, cue, geo, s);
      else this.drawTerminal(t, cue, geo, s);
    }
  }

  drawBubble(t, c, geo, s) {
    const { ctx } = this;
    const pop = easeOutBack(clamp(c.age / 0.42), 2.2);
    const fade = clamp(1 - inv(c.life - 0.3, c.life, c.age));

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(geo.x + geo.w / 2 - (1 - pop) * 34 * s, geo.y + geo.h / 2);
    ctx.scale(pop, pop);

    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 16 * s;
    ctx.shadowOffsetY = 10 * s;
    roundRect(ctx, -geo.w / 2, -geo.h / 2, geo.w, geo.h, 18 * s);
    ctx.fillStyle = '#fbfcfe';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // thought trail on the card-facing side
    ctx.fillStyle = 'rgba(251,252,254,0.95)';
    for (let i = 0; i < 3; i++) {
      const r = (5.5 - i * 1.3) * s;
      ctx.beginPath();
      ctx.arc(geo.w / 2 + (10 + i * 15) * s, -geo.h * 0.18 + i * 13 * s, r, 0, 7);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    setFont(ctx, 600, 22 * s);
    ctx.fillStyle = '#12151b';
    geo.lines.forEach((ln, i) => {
      ctx.fillText(ln, -geo.w / 2 + 22 * s, -geo.h / 2 + 22 * s + i * 28 * s);
    });

    setFont(ctx, 500, 11.5 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(96,106,120,0.9)';
    ctx.fillText('WHAT YOU TELL YOURSELF', -geo.w / 2 + 22 * s, geo.h / 2 - 22 * s);
    ctx.restore();
  }

  drawTerminal(t, c, geo, s) {
    const { ctx } = this;
    const slam = clamp(c.age / 0.18);
    const fade = clamp(1 - inv(c.life - 0.3, c.life, c.age));
    const shake = (1 - clamp(c.age / 0.4)) * 7 * s * Math.sin(c.age * 90);

    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(geo.x + geo.w / 2 + shake, geo.y + geo.h / 2);
    ctx.scale(lerp(1.1, 1, easeOutQuint(slam)), lerp(1.1, 1, easeOutQuint(slam)));

    ctx.shadowColor = this.alpha(C.danger, 0.34);
    ctx.shadowBlur = 18 * s;
    roundRect(ctx, -geo.w / 2, -geo.h / 2, geo.w, geo.h, 12 * s);
    ctx.fillStyle = 'rgba(9,9,11,0.96)';
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = this.alpha(C.danger, 0.42);
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // header band + left signal edge
    ctx.save();
    roundRect(ctx, -geo.w / 2, -geo.h / 2, geo.w, geo.h, 12 * s);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,77,94,0.10)';
    ctx.fillRect(-geo.w / 2, -geo.h / 2, geo.w, 26 * s);
    ctx.fillStyle = this.alpha(C.danger, 0.85);
    ctx.fillRect(-geo.w / 2, -geo.h / 2, 3 * s, geo.h);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = this.alpha(C.danger, 0.95);
    ctx.beginPath();
    ctx.moveTo(-geo.w / 2 + 14 * s, -geo.h / 2 + 8 * s);
    ctx.lineTo(-geo.w / 2 + 21 * s, -geo.h / 2 + 18 * s);
    ctx.lineTo(-geo.w / 2 + 7 * s, -geo.h / 2 + 18 * s);
    ctx.closePath();
    ctx.fill();

    setFont(ctx, 700, 10.5 * s, 'JetBrains Mono');
    ctx.fillStyle = this.alpha(C.danger, 0.9);
    ctx.fillText('REALITY_CHECK', -geo.w / 2 + 30 * s, -geo.h / 2 + 13.5 * s);

    // typewriter body
    const reveal = clamp((c.age - 0.12) / 0.55);
    const chars = Math.floor(c.text.length * reveal);
    const shown = c.text.slice(0, chars);
    setFont(ctx, 500, 19 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(206,214,226,0.96)';
    ctx.textBaseline = 'top';
    const lines = wrap(ctx, shown, geo.w - 36 * s).slice(0, 3);
    lines.forEach((ln, i) => {
      ctx.fillText(ln, -geo.w / 2 + 18 * s, -geo.h / 2 + 38 * s + i * 24 * s);
    });
    if (reveal < 1) {
      const last = lines[lines.length - 1] || '';
      const cx = -geo.w / 2 + 18 * s + ctx.measureText(last).width + 3 * s;
      const cy = -geo.h / 2 + 38 * s + (lines.length - 1) * 24 * s;
      ctx.fillStyle = this.alpha(C.danger, 0.9);
      ctx.fillRect(cx, cy, 8 * s, 17 * s);
    }
    ctx.restore();
  }

  /* --------------------------------------------------------------- chips */

  drawChips(t, cues, card) {
    const { ctx, w, h } = this;
    const s = card.s;
    let idx = 0;
    for (const c of cues) {
      if (c.kind !== 'chip') continue;
      const slot = idx++;
      const appear = easeOutCubic(clamp(c.age / 0.5));
      const fade = clamp(1 - inv(c.life - 0.5, c.life, c.age));
      const alpha = appear * fade;
      if (alpha <= 0.01) continue;

      setFont(ctx, 700, 13 * s, 'JetBrains Mono');
      const labelW = ctx.measureText(c.text).width;
      setFont(ctx, 500, 11.5 * s, 'JetBrains Mono');
      const subW = c.sub ? ctx.measureText(c.sub).width : 0;
      const bw = Math.max(labelW, subW) + 44 * s;
      const bh = (c.sub ? 50 : 32) * s;
      const cx = w / 2;
      const cy = h * 0.078 + slot * (bh + 9 * s) + (1 - appear) * -18 * s;

      ctx.save();
      ctx.globalAlpha = alpha;
      roundRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, 8 * s);
      ctx.fillStyle = 'rgba(10,14,22,0.82)';
      ctx.fill();
      ctx.strokeStyle = this.alpha(this.chapterAccent, 0.3);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = this.alpha(this.chapterAccent, 0.95);
      ctx.fillRect(cx - bw / 2, cy - bh / 2 + 7 * s, 2.4 * s, bh - 14 * s);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      setFont(ctx, 700, 13 * s, 'JetBrains Mono');
      ctx.fillStyle = 'rgba(232,239,250,0.96)';
      ctx.fillText(c.text, cx + 2 * s, c.sub ? cy - 8 * s : cy + 1 * s);
      if (c.sub) {
        setFont(ctx, 500, 11.5 * s, 'JetBrains Mono');
        ctx.fillStyle = 'rgba(152,170,194,0.92)';
        ctx.fillText(c.sub, cx + 2 * s, cy + 12 * s);
      }
      ctx.restore();
    }
  }

  /* ---------------------------------------------------------------- card */

  cardState(ch, t) {
    const base = {
      copy: 'shipped v0.34 — new dark mode, smoother onboarding',
      likes: 14,
      replies: 3,
      buyers: 0,
      impressions: '1.2K',
      visits: '38',
      mrr: '$0.00',
      bills: '$212.40',
      badge: '0 paying customers',
    };
    switch (ch.id) {
      case 'p2':
        return { ...base, copy: 'week 3: pivoting to app #2', likes: 22, replies: 5, visits: '41' };
      case 'p3':
        return {
          ...base, copy: 'refactored the onboarding flow. again. v0.41',
          likes: 31, replies: 7, impressions: '2.4K', visits: '51',
        };
      case 'p4':
        return {
          ...base, copy: 'day 42 — still posting updates',
          likes: 9, replies: 1, impressions: '860', visits: '12',
        };
      case 'p5': {
        const mrr = Math.round(easeOutQuint(inv(ch.start, ch.end, t)) * 1240);
        const buyers = Math.max(1, Math.round((mrr / 1240) * 17));
        return {
          ...base,
          copy: 'connected atti.ink — letting real buyers in',
          likes: 6, replies: 2, impressions: '3.1K', visits: '214',
          buyers: mrr > 0 ? buyers : 0,
          mrr: '$' + mrr.toLocaleString('en-US'),
          badge: mrr > 0 ? `${buyers} paying customers` : '0 paying customers',
        };
      }
      default:
        return base;
    }
  }

  drawCard(t, ch, cues, card) {
    const { ctx } = this;
    const s = card.s;
    const st = this.cardState(ch, t);
    const float = Math.sin(t * 0.85) * 5 * s;
    const tilt = Math.sin(t * 0.5) * 0.008;
    const bump = this.pulse(t);
    const dark = ch.id === 'p3' || ch.id === 'p5';

    ctx.save();
    ctx.translate(card.cx, card.cy + float);
    ctx.rotate(tilt);
    ctx.scale(1 + bump * 0.008, 1 + bump * 0.008);

    const w = card.w;
    const h = card.h;
    const x = -w / 2;
    const y = -h / 2;

    const gl = this.sprites.glow;
    ctx.drawImage(gl, x + w / 2 - gl.width / 2, y + h / 2 - gl.height / 2);

    // body
    roundRect(ctx, x, y, w, h, 30 * s);
    const bodyGrad = ctx.createLinearGradient(x, y, x, y + h);
    if (dark) {
      bodyGrad.addColorStop(0, '#f2eee7');
      bodyGrad.addColorStop(1, '#ddd6c9');
    } else {
      bodyGrad.addColorStop(0, '#fbf7ef');
      bodyGrad.addColorStop(1, '#ece5d7');
    }
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // ---- header row
    const pad = 30 * s;
    const av = 52 * s;
    ctx.save();
    const ag = ctx.createLinearGradient(x + pad, y + pad, x + pad + av, y + pad + av);
    ag.addColorStop(0, '#8ab4ff');
    ag.addColorStop(1, '#c58bff');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(x + pad + av / 2, y + pad + av / 2, av / 2, 0, 7);
    ctx.fill();
    setFont(ctx, 800, 21 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B', x + pad + av / 2, y + pad + av / 2 + 1 * s);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    setFont(ctx, 800, 23 * s);
    ctx.fillStyle = C.ink;
    ctx.fillText('@builder', x + pad + av + 16 * s, y + pad + 4 * s);
    setFont(ctx, 500, 16 * s);
    ctx.fillStyle = 'rgba(70,80,95,0.9)';
    ctx.fillText('Day 34 of building my AI SaaS', x + pad + av + 16 * s, y + pad + 32 * s);

    setFont(ctx, 800, 26 * s);
    ctx.fillStyle = 'rgba(70,80,95,0.5)';
    ctx.textAlign = 'right';
    ctx.fillText('···', x + w - pad, y + pad + 2 * s);
    ctx.textAlign = 'left';

    // ---- post copy
    const bodyY = y + pad + av + 22 * s;
    setFont(ctx, 600, 24 * s);
    ctx.fillStyle = 'rgba(24,27,33,0.94)';
    const copy = st.copy;
    wrap(ctx, copy, w - pad * 2).forEach((ln, i) => {
      ctx.fillText(ln, x + pad, bodyY + i * 32 * s);
    });

    // ---- mini app screenshot
    const shotY = bodyY + 46 * s;
    const shotH = 148 * s;
    roundRect(ctx, x + pad, shotY, w - pad * 2, shotH, 14 * s);
    ctx.fillStyle = '#0e1219';
    ctx.fill();
    ctx.save();
    roundRect(ctx, x + pad, shotY, w - pad * 2, shotH, 14 * s);
    ctx.clip();
    // sidebar
    ctx.fillStyle = 'rgba(255,255,255,0.045)';
    ctx.fillRect(x + pad, shotY, 92 * s, shotH);
    for (let i = 0; i < 5; i++) {
      roundRect(ctx, x + pad + 14 * s, shotY + 18 * s + i * 22 * s, 64 * s, 8 * s, 4 * s);
      ctx.fillStyle = i === 1 ? 'rgba(110,168,255,0.7)' : 'rgba(255,255,255,0.12)';
      ctx.fill();
    }
    // cards
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, x + pad + 110 * s + i * 104 * s, shotY + 18 * s, 90 * s, 50 * s, 8 * s);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fill();
      roundRect(ctx, x + pad + 110 * s + i * 104 * s, shotY + 76 * s, 90 * s, 8 * s, 4 * s);
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fill();
    }
    // flatline chart with pulsing red dot
    const gx = x + pad + 110 * s;
    const gy = shotY + shotH - 26 * s;
    const gw = w - pad * 2 - 130 * s;
    const live = st.buyers > 0;
    const lineColor = live ? C.green : C.danger;
    ctx.strokeStyle = this.alpha(lineColor, 0.85);
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    if (live) {
      const pts = 22;
      for (let i = 0; i <= pts; i++) {
        const px = gx + (gw * i) / pts;
        const py = gy - (i / pts) * 40 * s - noise(i * 0.7 + 3) * 10 * s;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
    } else {
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
    }
    ctx.stroke();
    const dotPulse = 3 + Math.sin(t * 4.4) * 1.8;
    ctx.fillStyle = lineColor;
    ctx.beginPath();
    const dotY = live ? gy - 40 * s - noise(22 * 0.7 + 3) * 10 * s : gy;
    ctx.arc(gx + gw, dotY, 4 * s, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.arc(gx + gw, dotY, (7 + dotPulse * 2) * s, 0, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    setFont(ctx, 600, 11 * s, 'JetBrains Mono');
    ctx.fillStyle = this.alpha(lineColor, 0.9);
    ctx.fillText('MRR ' + st.mrr, gx + gw - 74 * s, gy - 22 * s);
    ctx.restore();

    // ---- engagement row
    const engY = shotY + shotH + 26 * s;
    const likes = st.likes;
    const heartX = x + pad + 6 * s;
    const beat = 1 + Math.sin(t * 3.2) * 0.06;
    ctx.save();
    ctx.translate(heartX, engY + 10 * s);
    ctx.scale(beat, beat);
    this.heart(ctx, 0, 0, 11 * s, this.alpha(C.danger, 0.92));
    ctx.restore();
    setFont(ctx, 700, 19 * s);
    ctx.fillStyle = 'rgba(60,70,85,0.95)';
    ctx.fillText(String(likes), heartX + 18 * s, engY);

    ctx.fillStyle = 'rgba(70,80,95,0.8)';
    roundRect(ctx, heartX + 62 * s, engY + 2 * s, 20 * s, 16 * s, 4 * s);
    ctx.strokeStyle = 'rgba(70,80,95,0.55)';
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();
    setFont(ctx, 700, 19 * s);
    ctx.fillStyle = 'rgba(60,70,85,0.95)';
    ctx.fillText(String(st.replies), heartX + 92 * s, engY);
    setFont(ctx, 500, 16 * s);
    ctx.fillStyle = 'rgba(90,100,115,0.85)';
    ctx.fillText(st.badge, heartX + 132 * s, engY + 2 * s);

    // ---- funnel strip (the actual scoreboard)
    const fy = engY + 44 * s;
    roundRect(ctx, x + pad, fy, w - pad * 2, 56 * s, 10 * s);
    ctx.fillStyle = 'rgba(20,24,32,0.055)';
    ctx.fill();
    const cols = [
      ['IMPRESSIONS', st.impressions, 'rgba(60,70,85,0.95)'],
      ['PROFILE VISITS', st.visits, 'rgba(60,70,85,0.95)'],
      ['PAYING CUSTOMERS', String(st.buyers), st.buyers ? this.alpha(C.green, 0.95) : this.alpha(C.danger, 0.95)],
    ];
    const colW = (w - pad * 2) / 3;
    cols.forEach(([label, value, color], i) => {
      const cxp = x + pad + colW * i + colW / 2;
      ctx.textAlign = 'center';
      setFont(ctx, 800, 20 * s);
      ctx.fillStyle = color;
      ctx.fillText(value, cxp, fy + 10 * s);
      setFont(ctx, 600, 10 * s, 'JetBrains Mono');
      ctx.fillStyle = 'rgba(110,120,135,0.9)';
      ctx.fillText(label, cxp, fy + 36 * s);
    });
    ctx.textAlign = 'left';

    // ---- reply bubble
    const ry = y + h - 96 * s;
    roundRect(ctx, x + pad, ry, w - pad * 2, 46 * s, 12 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fill();
    setFont(ctx, 600, 17 * s);
    ctx.fillStyle = 'rgba(40,48,60,0.92)';
    ctx.fillText('looks clean, bro', x + pad + 18 * s, ry + 13 * s);
    setFont(ctx, 500, 14 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(120,132,148,0.8)';
    ctx.textAlign = 'right';
    ctx.fillText('♥ ' + st.likes, x + w - pad - 16 * s, ry + 16 * s);
    ctx.textAlign = 'left';

    // ---- bottom status
    setFont(ctx, 700, 11 * s, 'JetBrains Mono');
    ctx.fillStyle = 'rgba(120,132,148,0.75)';
    ctx.fillText('STRIPE  ' + st.mrr, x + pad, y + h - 30 * s);
    ctx.textAlign = 'right';
    ctx.fillText('API BILLS  ' + st.bills, x + w - pad, y + h - 30 * s);
    ctx.textAlign = 'left';

    ctx.restore();
  }

  heart(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.72);
    ctx.bezierCurveTo(x - r * 1.5, y - r * 0.35, x - r * 0.45, y - r * 1.15, x, y - r * 0.32);
    ctx.bezierCurveTo(x + r * 0.45, y - r * 1.15, x + r * 1.5, y - r * 0.35, x, y + r * 0.72);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  /* -------------------------------------------------------------- cursor */

  drawCursor(t, card, cues) {
    const { ctx } = this;
    const s = card.s;
    const show = t > 96 && t < 116;
    if (!show) return;
    const k = inv(96, 100, t);
    const hx = card.x + card.w * ANCHORS.likes.x;
    const hy = card.y + card.h * ANCHORS.likes.y;
    const startX = card.x + card.w * 0.82;
    const startY = card.y + card.h * 0.28;
    const cx = lerp(startX, hx, easeInOutSine(k)) + Math.sin(t * 5) * 3;
    const cy = lerp(startY, hy, easeInOutSine(k)) + Math.cos(t * 4) * 3;

    // heart burst on click
    const clickAt = 100.6;
    if (t > clickAt && t < clickAt + 1.6) {
      const age = t - clickAt;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.3;
        const r = age * 130 * s * (0.5 + hash(i) * 0.8);
        const px = hx + Math.cos(a) * r;
        const py = hy + Math.sin(a) * r - age * 26 * s;
        ctx.save();
        ctx.globalAlpha = clamp(1 - age / 1.6) * 0.9;
        this.heart(ctx, px, py, (5 + hash(i * 2) * 5) * s, this.alpha(C.danger, 0.9));
        ctx.restore();
      }
      const ring = age * 300 * s;
      ctx.save();
      ctx.globalAlpha = clamp(1 - age / 0.8) * 0.5;
      ctx.strokeStyle = this.alpha(C.danger, 0.9);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, hy, ring, 0, 7);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 10 * s;
    ctx.shadowOffsetY = 4 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 26 * s);
    ctx.lineTo(7 * s, 20 * s);
    ctx.lineTo(12 * s, 31 * s);
    ctx.lineTo(17 * s, 28 * s);
    ctx.lineTo(12 * s, 17.5 * s);
    ctx.lineTo(20 * s, 17 * s);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,24,32,0.9)';
    ctx.lineWidth = 1.6 * s;
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------ captions */

  /**
   * The 4-line Loom script is the payoff the hook promised, so it takes the
   * frame over entirely while the voiceover reads the lines out.
   */
  drawLoomScript(t, card) {
    const START = 767.5;
    const END = 793;
    if (t < START || t > END) return;

    const { ctx } = this;
    const s = card.s;
    const enter = easeOutCubic(inv(START, START + 0.6, t));
    const exit = 1 - easeOutCubic(inv(END - 0.6, END, t));
    const alpha = Math.min(enter, exit);

    const w = card.w;
    const h = 356 * s;
    const cx = card.cx;
    const cy = card.cy;
    const x = cx - w / 2;
    const y = cy - h / 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);
    ctx.scale(lerp(0.97, 1, enter), lerp(0.97, 1, enter));
    ctx.translate(-cx, -cy);

    // scrim must cover the whole hero card, not just the panel
    ctx.fillStyle = '#04060b';
    roundRect(ctx, card.x - 40 * s, card.y - 40 * s, card.w + 80 * s, card.h + 80 * s, 40 * s);
    ctx.fill();

    roundRect(ctx, x, y, w, h, 22 * s);
    const bg = ctx.createLinearGradient(x, y, x, y + h);
    bg.addColorStop(0, 'rgba(13,18,26,0.99)');
    bg.addColorStop(1, 'rgba(8,11,17,0.99)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = this.alpha(C.green, 0.45);
    ctx.lineWidth = 1.3;
    ctx.stroke();

    const pad = 34 * s;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // header
    const rec = 0.55 + Math.sin(t * 6) * 0.45;
    ctx.fillStyle = this.alpha(C.danger, rec);
    ctx.beginPath();
    ctx.arc(x + pad + 5 * s, y + pad + 7 * s, 5 * s, 0, 7);
    ctx.fill();
    setFont(ctx, 700, 12 * s, 'JetBrains Mono');
    ctx.fillStyle = this.alpha(C.green, 0.95);
    ctx.fillText('THE 60-SECOND LOOM', x + pad + 20 * s, y + pad);
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(150,165,190,0.7)';
    ctx.fillText('4 LINES · 10 BUSINESSES', x + w - pad, y + pad);
    ctx.textAlign = 'left';

    const rows = [
      { at: 769.5, n: '01', text: 'Hey {name} — I noticed you handle {task} by hand.' },
      { at: 775.2, n: '02', text: 'I built a small tool that cuts that to two minutes.' },
      { at: 780.2, n: '03', text: 'Here is the one feature that matters, with your logo.' },
      { at: 785.9, n: '04', text: 'Free for two weeks — just reply yes.' },
    ];

    const rowH = 68 * s;
    rows.forEach((r, i) => {
      const ry = y + pad + 40 * s + i * rowH;
      const a = clamp((t - r.at) / 0.45);
      if (a <= 0) return;
      const slide = (1 - easeOutCubic(a)) * 18 * s;

      ctx.save();
      ctx.globalAlpha = alpha * a;
      ctx.translate(slide, 0);

      roundRect(ctx, x + pad, ry, w - pad * 2, rowH - 12 * s, 10 * s);
      ctx.fillStyle = 'rgba(255,255,255,0.035)';
      ctx.fill();
      ctx.fillStyle = this.alpha(C.green, 0.9);
      ctx.fillRect(x + pad, ry + 8 * s, 2.4 * s, rowH - 28 * s);

      setFont(ctx, 700, 13 * s, 'JetBrains Mono');
      ctx.fillStyle = this.alpha(C.green, 0.95);
      ctx.textBaseline = 'top';
      ctx.fillText(r.n, x + pad + 16 * s, ry + 14 * s);

      setFont(ctx, 600, 21 * s);
      ctx.fillStyle = 'rgba(233,240,250,0.97)';
      ctx.fillText(r.text, x + pad + 52 * s, ry + 12 * s);
      ctx.restore();
    });

    ctx.restore();
  }

  drawCaption(t, ch, card) {
    const { ctx, w, h } = this;
    const cap = this.captionAt(t);
    if (!cap) return;
    const s = card.s;

    const fontSize = 46 * s;
    setFont(ctx, 800, fontSize);
    const text = cap.words.map((x) => x.text).join(' ');
    const lines = wrap(ctx, text, w * 0.74);
    const lineH = fontSize * 1.24;
    const blockH = lines.length * lineH;
    const baseY = h - 118 * s - blockH;

    // backdrop
    const bgH = blockH + 44 * s;
    const grad = ctx.createLinearGradient(0, baseY - 30 * s, 0, baseY + bgH + 20 * s);
    grad.addColorStop(0, 'rgba(3,5,9,0)');
    grad.addColorStop(0.35, 'rgba(3,5,9,0.72)');
    grad.addColorStop(1, 'rgba(3,5,9,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, baseY - 34 * s, w, bgH + 60 * s);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    setFont(ctx, 800, fontSize);
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 18 * s;
    ctx.shadowOffsetY = 4 * s;

    let wi = cap.words[0] === undefined ? 0 : 0;
    const currentIdx = cap.current;
    const firstIdx = this.captionWords.indexOf(cap.words[0]);
    let lineIdx = 0;
    let cursorX = 0;

    // measure each line to center word-by-word
    const lineWidths = lines.map((ln) => {
      ctx.font = `${800} ${fontSize}px 'Inter', sans-serif`;
      return ctx.measureText(ln).width;
    });

    // walk words, tracking which line each lands on
    let wordCursor = 0;
    let lineStartWord = 0;
    const perLine = [];
    for (const ln of lines) {
      const count = ln.split(' ').length;
      perLine.push(cap.words.slice(lineStartWord, lineStartWord + count));
      lineStartWord += count;
    }

    perLine.forEach((lineWords, li) => {
      const lw = lineWidths[li];
      let x = w / 2 - lw / 2;
      const y = baseY + li * lineH;
      lineWords.forEach((word, k) => {
        const globalIdx = firstIdx + (wordCursor + k);
        const isNow = globalIdx === currentIdx;
        const spoken = globalIdx < currentIdx;
        ctx.textAlign = 'left';
        ctx.fillStyle = isNow
          ? ch.accent
          : spoken
            ? 'rgba(214,223,236,0.9)'
            : 'rgba(146,160,180,0.55)';
        if (isNow) {
          ctx.shadowColor = this.alpha(ch.accent, 0.9);
          ctx.shadowBlur = 30 * s;
        } else {
          ctx.shadowColor = 'rgba(0,0,0,0.85)';
          ctx.shadowBlur = 14 * s;
        }
        ctx.fillText(word.text, x, y);
        x += ctx.measureText(word.text + ' ').width;
      });
      wordCursor += lineWords.length;
    });
    ctx.restore();
  }

  /* ----------------------------------------------------------------- hud */

  drawHud(t, ch) {
    const { ctx, w, h } = this;
    const s = Math.min(w / 1920, h / 1080);

    // chapter pill
    const label = ch.label;
    setFont(ctx, 700, 12.5 * s, 'JetBrains Mono');
    const tw = ctx.measureText(label).width;
    const px = 56 * s;
    const py = 44 * s;
    roundRect(ctx, px, py, tw + 34 * s, 30 * s, 7 * s);
    ctx.fillStyle = 'rgba(8,11,18,0.6)';
    ctx.fill();
    ctx.strokeStyle = this.alpha(ch.accent, 0.28);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = this.alpha(ch.accent, 0.95);
    ctx.beginPath();
    ctx.arc(px + 14 * s, py + 15 * s, 3.2 * s, 0, 7);
    ctx.fill();
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(214,225,240,0.9)';
    ctx.fillText(label, px + 24 * s, py + 16 * s);

    // progress hairline
    const prog = clamp(t / DURATION);
    const barY = h - 4 * s;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(0, barY, w, 3 * s);
    const pg = ctx.createLinearGradient(0, 0, w, 0);
    pg.addColorStop(0, this.alpha(ch.accent, 0.85));
    pg.addColorStop(1, this.alpha(ch.accent, 0.35));
    ctx.fillStyle = pg;
    ctx.fillRect(0, barY, w * prog, 3 * s);
  }

  /* ------------------------------------------------------------- post fx */

  drawPostFx(t, ch) {
    const { ctx, w, h } = this;
    ctx.drawImage(this.sprites.overlay, 0, 0, w, h);

    // dark-truth flash
    const p = this.pulse(t);
    if (p > 0.01) {
      ctx.fillStyle = this.alpha(C.danger, p * 0.05);
      ctx.fillRect(0, 0, w, h);
    }
  }
}
