/**
 * Shot table for the three prototype sequences.
 *
 * Each row is one framing of a set, not one scene. A 45s sequence is
 * eleven shots, because a shot that holds for ten seconds is a slide.
 *
 * frame: camera on the 1920x1080 set. x/y is the point to centre, z is
 * zoom. Interpolating z0->z1 pushes or pulls; moving x0/y0->x1/y1 pans.
 */

export const SHOTS = [
  /* ============ P1 · opening hook (0:00 - 0:45) ==================== */
  { t0: 0.0, t1: 4.0, scene: 'feed', mode: 'scroll',
    frame: { x0: 960, y0: 540, z0: 1.0, z1: 1.05 },
    note: 'establish the feed, slow push' },
  { t0: 4.0, t1: 8.0, scene: 'feed', mode: 'scroll',
    frame: { x0: 920, y0: 430, z0: 1.34, z1: 1.46 },
    note: 'macro on the post, push to the words' },
  { t0: 8.0, t1: 12.0, scene: 'feed', mode: 'scroll',
    frame: { x0: 920, y0: 570, z0: 1.32, x1: 920, y1: 520, z1: 1.40 },
    note: 'pan down to the action row' },
  { t0: 12.0, t1: 16.5, scene: 'feed', mode: 'engage',
    frame: { x0: 920, y0: 500, z0: 1.42, z1: 1.50 },
    note: 'likes and replies land, held close' },
  { t0: 16.5, t1: 21.0, scene: 'feed', mode: 'engage',
    frame: { x0: 920, y0: 440, z0: 1.52, z1: 1.62 },
    note: 'macro on the zero inside the post' },
  { t0: 21.0, t1: 24.5, scene: 'feed', mode: 'engage',
    frame: { x0: 960, y0: 540, z0: 1.22, z1: 1.00 },
    note: 'pull back to reveal the whole feed' },
  { t0: 24.5, t1: 28.0, scene: 'stripe',
    frame: { x0: 960, y0: 540, z0: 1.0, z1: 1.06 },
    note: 'hard cut to payments' },
  { t0: 28.0, t1: 32.0, scene: 'stripe',
    frame: { x0: 1010, y0: 600, z0: 1.38, x1: 1050, y1: 640, z1: 1.52 },
    note: 'macro on the flat line' },
  { t0: 32.0, t1: 35.0, scene: 'stripe',
    frame: { x0: 1000, y0: 400, z0: 1.30, z1: 1.20 },
    note: 'up to the zero cards' },
  { t0: 35.0, t1: 40.0, scene: 'desk',
    frame: { x0: 960, y0: 520, z0: 1.0, z1: 1.08 },
    note: 'hard cut: alone at the desk' },
  { t0: 40.0, t1: 45.4, scene: 'desk',
    frame: { x0: 960, y0: 430, z0: 1.18, z1: 1.32 },
    note: 'push in on the screen and the face' },

  /* ============ P2 · AI token casino (2:45 - 3:15) ================= */
  { t0: 165.0, t1: 168.0, scene: 'casino',
    frame: { x0: 960, y0: 540, z0: 1.0, z1: 1.06 },
    note: 'establish the table' },
  { t0: 168.0, t1: 172.5, scene: 'casino',
    frame: { x0: 700, y0: 720, z0: 1.45, z1: 1.75 },
    note: 'close on your stack' },
  { t0: 172.5, t1: 177.0, scene: 'casino',
    frame: { x0: 1300, y0: 610, z0: 1.55, x1: 1340, y1: 590, z1: 1.85 },
    note: 'close on the house tower growing' },
  { t0: 177.0, t1: 181.0, scene: 'casino',
    frame: { x0: 960, y0: 560, z0: 1.12, z1: 1.0 },
    note: 'back to wide, chips in flight' },
  { t0: 181.0, t1: 185.0, scene: 'casino',
    frame: { x0: 1150, y0: 290, z0: 1.95, x1: 1230, y1: 250, z1: 2.25 },
    note: 'macro on revenue, still zero' },
  { t0: 185.0, t1: 189.0, scene: 'casino',
    frame: { x0: 960, y0: 540, z0: 1.00, z1: 1.18 },
    note: 'pull wide, table as a whole' },
  { t0: 189.0, t1: 195.0, scene: 'casino',
    frame: { x0: 780, y0: 690, z0: 1.30, x1: 740, y1: 720, z1: 1.62 },
    note: 'end on the one chip you have left' },

  /* ============ P3 · Jane to Emma handoff (5:49 - 6:19) ============ */
  { t0: 348.8, t1: 352.5, scene: 'desk',
    frame: { x0: 960, y0: 540, z0: 1.0, z1: 1.08 },
    note: 'medium on the desk' },
  { t0: 352.5, t1: 356.5, scene: 'desk',
    frame: { x0: 960, y0: 470, z0: 1.15, z1: 1.32 },
    note: 'push toward the monitor and the person' },
  { t0: 356.5, t1: 358.5, scene: 'desk',
    frame: { x0: 960, y0: 520, z0: 1.20, z1: 1.00 },
    note: 'pull back, the freeze is coming' },
  { t0: 358.5, t1: 361.0, scene: 'handoff', phase: 'dead',
    frame: { x0: 960, y0: 540, z0: 1.0, z1: 1.06 },
    note: 'picture freezes, tears, JANE struck' },
  { t0: 361.0, t1: 364.0, scene: 'handoff', phase: 'dead',
    frame: { x0: 960, y0: 540, z0: 1.06, z1: 1.16 },
    note: 'creep in on the dead nameplate' },
  { t0: 364.0, t1: 368.0, scene: 'handoff', phase: 'joke',
    frame: { x0: 960, y0: 540, z0: 1.16, z1: 1.00 },
    note: 'just joking: the strike retracts' },
  { t0: 368.0, t1: 372.0, scene: 'handoff', phase: 'joke',
    frame: { x0: 960, y0: 540, z0: 1.04, z1: 1.12 },
    note: 'EMMA slides in' },
  { t0: 372.0, t1: 376.0, scene: 'handoff', phase: 'joke',
    frame: { x0: 960, y0: 540, z0: 1.12, z1: 1.00 },
    note: 'settle on SAME STORY DIFFERENT AGENT' },
  { t0: 376.0, t1: 379.2, scene: 'title',
    frame: { x0: 960, y0: 540, z0: 1.04, z1: 1.00 },
    kicker: 'PART 03', text: 'WHY WE HIDE BEHIND THE CODE',
    note: 'slate into the body' },
];

export function shotAt(t) {
  for (const s of SHOTS) if (t >= s.t0 && t < s.t1) return s;
  return t < SHOTS[0].t0 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
}

export const RANGES = {
  p1: [0, 45.4],
  p2: [165.0, 195.0],
  p3: [348.8, 379.2],
};
