/**
 * Shot table for the three prototype sequences.
 * Timestamps are from the master audio. Each row is one composition:
 * nothing here is derived from keywords, these are authored shots.
 */

export const SHOTS = [
  /* ---- P1 · opening hook ------------------------------------------- */
  {
    t0: 0.0, t1: 15.2, scene: 'feed', mode: 'scroll', push: [1.0, 1.06],
    note: 'screen full, feed scrolls, day-34 post settles, slow push in',
  },
  {
    t0: 15.2, t1: 23.6, scene: 'feed', mode: 'engage',
    note: 'hold on the post, likes and replies land',
  },
  {
    t0: 23.6, t1: 30.4, scene: 'stripe',
    note: 'hard cut to payments: zero, flat since October',
  },

  /* ---- P2 · AI token casino ---------------------------------------- */
  {
    t0: 165.0, t1: 195.0, scene: 'casino',
    note: '3D table, stake drains to the house, revenue pinned at zero',
  },

  /* ---- P3 · Jane to Emma handoff ----------------------------------- */
  {
    t0: 348.8, t1: 358.5, scene: 'desk',
    note: 'cinematic stand-in, slow push, freeze imminent',
  },
  {
    t0: 358.5, t1: 364.0, scene: 'handoff', phase: 'dead',
    note: 'picture freezes, name struck through, CONNECTION LOST',
  },
  {
    t0: 364.0, t1: 376.0, scene: 'handoff', phase: 'joke',
    note: 'strike retracts, deadpan, then the name swaps to EMMA',
  },
  {
    t0: 376.0, t1: 379.2, scene: 'title',
    kicker: 'PART 03', text: 'WHY WE HIDE BEHIND THE CODE',
    note: 'slate into Emma body',
  },
];

export function shotAt(t) {
  for (const s of SHOTS) if (t >= s.t0 && t < s.t1) return s;
  return t < SHOTS[0].t0 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
}

export const RANGES = {
  p1: [0, 30.4],
  p2: [165.0, 195.0],
  p3: [348.8, 379.2],
};
