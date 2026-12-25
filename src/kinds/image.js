import { el, rich, clamp, lerp, inv, easeInOut } from '../lib/util.js';

/**
 * Camera moves for stills. Every move starts and ends still, so a cut between
 * two shots never lands mid-pan. `z` is scale, `x`/`y` are pixels, `ry` is a
 * small yaw in degrees — enough to give the flat plates depth without making
 * them look like they are floating.
 */
const MOVES = {
  fit:    { z: [1, 1] },
  hold:   { z: [1.03, 1.035] },
  push:   { z: [1.02, 1.11] },
  pushIn: { z: [1.06, 1.2] },
  pull:   { z: [1.13, 1.02] },
  driftL: { z: [1.09, 1.11], x: [46, -46] },
  driftR: { z: [1.09, 1.11], x: [-46, 46] },
  rise:   { z: [1.06, 1.08], y: [34, -34] },
  sink:   { z: [1.06, 1.08], y: [-34, 34] },
  tiltL:  { z: [1.05, 1.09], ry: [4, -1], x: [10, -10] },
  tiltR:  { z: [1.05, 1.09], ry: [-4, 1], x: [-10, 10] },
  orbit:  { z: [1.07, 1.12], ry: [3, -3], x: [-24, 24] },
};

export function build(shot) {
  const root = el('div', 'shot shot-image');
  const cam = el('div', 'cam');
  const src = `assets/plate/${shot.src}.jpg`;

  if (shot.fit === 'phone') {
    root.classList.add('phone');
    const backdrop = el('div', 'backdrop');
    const bimg = el('img');
    bimg.src = src;
    backdrop.appendChild(bimg);
    root.appendChild(backdrop);

    const frame = el('div', 'frame');
    const img = el('img');
    img.src = src;
    frame.appendChild(img);
    cam.appendChild(frame);
  } else {
    const img = el('img', 'plate');
    img.src = src;
    cam.appendChild(img);
  }

  root.appendChild(cam);
  let tag = null;
  if (shot.tag) {
    tag = el('div', 'tag');
    rich(tag, shot.tag);
    root.appendChild(tag);
  }

  const sheen = el('div', 'sheen');
  root.appendChild(sheen);
  root.appendChild(el('div', 'shade'));

  const move = MOVES[shot.move] || MOVES.hold;
  const span = Math.min(shot.t1 - shot.t0, 7);

  return {
    root,
    update(t) {
      const p = easeInOut(clamp((t - shot.t0) / span));
      const z = lerp(move.z[0], move.z[1], p) + 0.004 * Math.sin(t * 0.7);
      const x = lerp(move.x?.[0] ?? 0, move.x?.[1] ?? 0, p);
      const y = lerp(move.y?.[0] ?? 0, move.y?.[1] ?? 0, p);
      const ry = lerp(move.ry?.[0] ?? 0, move.ry?.[1] ?? 0, p);
      cam.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${z.toFixed(4)}) rotateY(${ry.toFixed(3)}deg)`;
      if (tag) {
        const at = shot.tagAt ?? shot.t0 + 0.5;
        tag.style.opacity = clamp(inv(at, at + 0.6, t)).toFixed(3);
      }
      sheen.style.setProperty('--sx', `${(50 + 26 * Math.sin(t * 0.32)).toFixed(1)}%`);
      sheen.style.setProperty('--sy', `${(38 + 14 * Math.cos(t * 0.24)).toFixed(1)}%`);
    },
  };
}
