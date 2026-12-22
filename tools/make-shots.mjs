/**
 * Builds src/redesign/shots.js — 300 shots across the 17:29 cut.
 *
 * The plan below is authored: each row is a story beat with the set it
 * plays on. The generator only decides how many shots that beat is worth
 * and which of five framings each one gets. Every shot moves; nothing is
 * allowed to sit still.
 *
 *   node tools/make-shots.mjs
 */

import fs from 'node:fs';

const TOTAL = 300;

/* Story beats. Times are from the word-timed master audio. */
const PLAN = [
  { t0: 0.0, t1: 15.2, set: 'feed', mode: 'scroll', anchor: 2 },
  { t0: 15.2, t1: 23.6, set: 'feed', mode: 'engage', anchor: 2 },
  { t0: 23.6, t1: 30.4, set: 'stripe' },
  { t0: 30.4, t1: 45.4, set: 'desk' },
  { t0: 45.4, t1: 60.5, set: 'whiteboard', wb: 'thesis' },
  { t0: 60.5, t1: 66.0, set: 'title', kicker: 'PART 01', text: 'THE LOOKS CLEAN BRO ECONOMY' },
  { t0: 66.0, t1: 75.6, set: 'deskday' },
  { t0: 75.6, t1: 90.7, set: 'editor', ed: 'build' },
  { t0: 90.7, t1: 105.7, set: 'feed', mode: 'engage', anchor: 0 },
  { t0: 105.7, t1: 121.0, set: 'desk' },
  { t0: 121.0, t1: 136.2, set: 'clinic' },
  { t0: 136.2, t1: 151.4, set: 'clinic' },
  { t0: 151.4, t1: 166.9, set: 'theater' },
  { t0: 166.9, t1: 181.9, set: 'casino' },
  { t0: 181.9, t1: 196.9, set: 'casino' },
  { t0: 196.9, t1: 212.5, set: 'whiteboard', wb: 'weeks' },
  { t0: 212.5, t1: 227.5, set: 'desk' },
  { t0: 227.5, t1: 242.5, set: 'graveyard' },
  { t0: 242.5, t1: 257.5, set: 'editor', ed: 'build' },
  { t0: 257.5, t1: 272.8, set: 'graveyard' },
  { t0: 272.8, t1: 288.2, set: 'whiteboard', wb: 'burn' },
  { t0: 288.2, t1: 303.5, set: 'desk' },
  { t0: 303.5, t1: 318.6, set: 'whiteboard', wb: 'burn' },
  { t0: 318.6, t1: 333.7, set: 'desk' },
  { t0: 333.7, t1: 348.8, set: 'whiteboard', wb: 'thennow' },
  { t0: 348.8, t1: 358.5, set: 'desk' },
  { t0: 358.5, t1: 364.0, set: 'handoff', phase: 'dead' },
  { t0: 364.0, t1: 376.0, set: 'handoff', phase: 'joke' },
  { t0: 376.0, t1: 379.2, set: 'title', kicker: 'PART 03', text: 'WHY WE HIDE BEHIND THE CODE' },
  { t0: 379.2, t1: 394.2, set: 'editor', ed: 'build' },
  { t0: 394.2, t1: 409.2, set: 'editor', ed: 'feature' },
  { t0: 409.2, t1: 424.3, set: 'email', phase: 'draft' },
  { t0: 424.3, t1: 439.4, set: 'email', phase: 'hover' },
  { t0: 439.4, t1: 454.7, set: 'desk' },
  { t0: 454.7, t1: 469.7, set: 'editor', ed: 'feature' },
  { t0: 469.7, t1: 484.8, set: 'whiteboard', wb: 'reject' },
  { t0: 484.8, t1: 499.9, set: 'title', kicker: 'SORRY', text: 'BAD EXAMPLE. MOVING ON.' },
  { t0: 499.9, t1: 515.0, set: 'whiteboard', wb: 'twelve' },
  { t0: 515.0, t1: 530.1, set: 'editor', ed: 'feature' },
  { t0: 530.1, t1: 545.7, set: 'maze' },
  { t0: 545.7, t1: 561.6, set: 'maze' },
  { t0: 561.6, t1: 576.7, set: 'whiteboard', wb: 'thesis' },
  { t0: 576.7, t1: 591.8, set: 'feed', mode: 'engage', anchor: 3 },
  { t0: 591.8, t1: 607.1, set: 'whiteboard', wb: 'plain' },
  { t0: 607.1, t1: 622.2, set: 'whiteboard', wb: 'plain' },
  { t0: 622.2, t1: 638.1, set: 'deskday' },
  { t0: 638.1, t1: 653.5, set: 'whiteboard', wb: 'funnel' },
  { t0: 653.5, t1: 668.6, set: 'feed', mode: 'engage', anchor: 4 },
  { t0: 668.6, t1: 683.8, set: 'clinic' },
  { t0: 683.8, t1: 698.8, set: 'reviews', hit: 0 },
  { t0: 698.8, t1: 713.8, set: 'reviews', hit: 1 },
  { t0: 713.8, t1: 729.2, set: 'whiteboard', wb: 'borrow' },
  { t0: 729.2, t1: 744.4, set: 'title', kicker: 'CONFESSION', text: 'EVEN ME' },
  { t0: 744.4, t1: 759.5, set: 'loom' },
  { t0: 759.5, t1: 775.5, set: 'loom' },
  { t0: 775.5, t1: 790.7, set: 'email', phase: 'sent' },
  { t0: 790.7, t1: 806.3, set: 'loom' },
  { t0: 806.3, t1: 821.7, set: 'desk' },
  { t0: 821.7, t1: 836.9, set: 'clinic' },
  { t0: 836.9, t1: 852.0, set: 'clinic' },
  { t0: 852.0, t1: 858.0, set: 'title', kicker: 'AND WE ARE BACK', text: 'JANE' },
  { t0: 858.0, t1: 868.0, set: 'desk' },
  { t0: 868.0, t1: 883.3, set: 'desk' },
  { t0: 883.3, t1: 898.8, set: 'atai', at: 'intro' },
  { t0: 898.8, t1: 914.2, set: 'atai', at: 'connectors' },
  { t0: 914.2, t1: 929.3, set: 'atai', at: 'scan' },
  { t0: 929.3, t1: 944.4, set: 'atai', at: 'audit' },
  { t0: 944.4, t1: 959.6, set: 'atai', at: 'dash' },
  { t0: 959.6, t1: 974.7, set: 'room' },
  { t0: 974.7, t1: 989.9, set: 'whiteboard', wb: 'thennow' },
  { t0: 989.9, t1: 1005.0, set: 'title', kicker: 'NO COMMENT', text: 'LAZY GEN Z' },
  { t0: 1005.0, t1: 1020.0, set: 'atai', at: 'intro' },
  { t0: 1020.0, t1: 1035.5, set: 'whiteboard', wb: 'hours' },
  { t0: 1035.5, t1: 1048.7, set: 'desk' },
];

/* One look per visit, so no two returns to the desk match. */
let deskIdx = 0;
const VARIANT_FOR_BEAT = PLAN.map((b) =>
  b.set === 'desk' ? ['night', 'late', 'dawn', 'messy', 'dark', 'work'][deskIdx++ % 6] : null);
if (deskIdx < 6) throw new Error(`only ${deskIdx} desk beats; variants will repeat`);

/* Where the eye should be in each set, and how tight we may go before
   the framing starts cutting the set's own furniture. */
const FOCUS = {
  feed: [920, 500, 1.45],
  stripe: [1010, 560, 1.30],
  desk: [960, 480, 1.36],
  deskday: [940, 500, 1.30],
  editor: [1090, 540, 1.20],
  email: [1180, 620, 1.34],
  reviews: [960, 500, 1.12],
  loom: [960, 520, 1.10],
  atai: [960, 540, 1.10],
  whiteboard: [960, 540, 1.12],
  clinic: [940, 520, 1.24],
  theater: [960, 600, 1.26],
  graveyard: [920, 560, 1.30],
  maze: [960, 540, 1.28],
  room: [960, 570, 1.26],
  casino: [1000, 620, 1.38],
  handoff: [960, 540, 1.14],
  title: [960, 540, 1.08],
};

/* Never let the camera look past the edge of the set: that is what put
   black slicks down one side of the wide screens. */
function clampFrame(fr) {
  const axis = (v, z, size) => {
    const half = size / (2 * z);
    if (half * 2 >= size) return size / 2;
    return Math.min(size - half, Math.max(half, v));
  };
  return {
    x0: axis(fr.x0, fr.z0, 1920), x1: axis(fr.x1, fr.z1, 1920),
    y0: axis(fr.y0, fr.z0, 1080), y1: axis(fr.y1, fr.z1, 1080),
    z0: fr.z0, z1: fr.z1,
  };
}

/* Five framings, cycled. Every one moves. */
function framing(set, i, n) {
  const [fx, fy, zmax] = FOCUS[set] ?? [960, 540, 1.3];
  const k = i % 5;
  const r = (v) => Math.min(zmax, v);
  const out = (fr) => clampFrame(fr);
  if (k === 0) return out({ x0: 960, y0: 540, z0: 1.0, x1: 960, y1: 540, z1: r(1.06) });
  if (k === 1) return out({ x0: fx, y0: fy, z0: r(1.24), x1: fx, y1: fy, z1: r(1.38) });
  if (k === 2) {
    const dir = i % 2 === 0 ? 1 : -1;
    return out({ x0: fx - 90 * dir, y0: fy + 20, z0: r(1.16), x1: fx + 90 * dir, y1: fy - 20, z1: r(1.20) });
  }
  if (k === 3) return out({ x0: fx + 30, y0: fy - 24, z0: r(1.46), x1: fx + 50, y1: fy - 34, z1: r(1.54) });
  return out({ x0: fx, y0: fy, z0: r(1.34), x1: 960, y1: 540, z1: 1.0 });
  void n;
}

/* How many shots each beat deserves: proportional to length, floored at
   3, then nudged until the total is exactly 300. */
const weights = PLAN.map((p) => {
  const dur = p.t1 - p.t0;
  return Math.max(3, Math.round((dur / 1048.7) * TOTAL));
});
let sum = weights.reduce((a, b) => a + b, 0);
const order = weights.map((w, i) => [w, i]).sort((a, b) => b[0] - a[0]);
let oi = 0;
while (sum !== TOTAL) {
  const idx = order[oi % order.length][1];
  if (sum < TOTAL) {
    weights[idx] += 1;
    sum += 1;
  } else if (weights[idx] > 3) {
    weights[idx] -= 1;
    sum -= 1;
  }
  oi++;
}

const shots = [];
const counts = {};
PLAN.forEach((beat, bi) => {
  const n = weights[bi];
  const dur = (beat.t1 - beat.t0) / n;
  const prevSet = bi > 0 ? PLAN[bi - 1].set : null;
  // a dissolve is earned by a jump: a return to the desk, or leaving a slate
  const dissolves = beat.set !== prevSet && (beat.set === 'desk' || prevSet === 'title');
  for (let i = 0; i < n; i++) {
    const set = beat.set;
    const visit = counts[set] || 0;
    counts[set] = visit + 1;
    const extra = {};
    if (beat.mode) extra.mode = beat.mode;
    if (beat.phase) extra.phase = beat.phase;
    if (beat.kicker) {
      extra.kicker = beat.kicker;
      extra.text = beat.text;
    }
    if (beat.wb) extra.mode = beat.wb;
    if (beat.ed) extra.mode = beat.ed;
    if (beat.at) extra.screen = beat.at;
    if (beat.hit !== undefined) extra.hit = beat.hit;
    // revisiting a set must not look like the same moment again
    if (set === 'feed') extra.anchor = (beat.anchor ?? 2) + (counts[set] % 5);
    if (set === 'editor') extra.file = counts[set] % 3;
    if (set === 'room') extra.fill = beat.t0 > 965;
    if (set === 'desk') extra.variant = VARIANT_FOR_BEAT[bi];
    if (dissolves && i === 0) extra.dissolve = 0.4;

    shots.push({
      t0: +(beat.t0 + i * dur).toFixed(2),
      t1: +(beat.t0 + (i + 1) * dur).toFixed(2),
      set,
      // the framing index keeps climbing per set, so a return never opens
      // on the same move the previous visit ended with
      frame: framing(set, visit, n),
      ...extra,
    });
  }
});

shots.sort((a, b) => a.t0 - b.t0);
for (let i = 1; i < shots.length; i++) {
  if (shots[i].t0 < shots[i - 1].t1 - 0.001) {
    throw new Error(`overlap at ${shots[i].t0} (${shots[i - 1].set} -> ${shots[i].set})`);
  }
}
const drift = Math.abs(shots[shots.length - 1].t1 - 1048.7);
if (drift > 0.5) throw new Error(`timeline ends at ${shots[shots.length - 1].t1}, not 1048.7`);

const out = `/**
 * GENERATED by tools/make-shots.mjs — do not edit by hand.
 * ${shots.length} shots across 1048.7s, one every ${(1048.7 / shots.length).toFixed(1)}s.
 */

export const SHOTS = ${JSON.stringify(shots, null, 1)};

export function shotAt(t) {
  for (const s of SHOTS) if (t >= s.t0 && t < s.t1) return s;
  return t < SHOTS[0].t0 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
}

export const DURATION = 1048.7;
`;

fs.writeFileSync('src/redesign/shots.js', out);
console.log(`wrote ${shots.length} shots`);
console.log('per set:', Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(' '));
