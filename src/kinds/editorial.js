import { el, rich, clamp, easeOutExpo, inv } from '../lib/util.js';

/**
 * Editorial spread: the still is evidence, framed on paper, and the point is
 * written next to it. Used when a beat has to be explained rather than shouted.
 */
export function build(shot) {
  const root = el('div', `shot shot-editorial${shot.flip ? ' flip' : ''}`);

  const plate = el('div', 'plate');
  const img = el('img');
  img.src = `assets/plate/${shot.src}.jpg`;
  if (shot.zoom || shot.focus) {
    img.style.transform = `scale(${shot.zoom ?? 1})`;
    img.style.transformOrigin = shot.focus ?? '50% 50%';
  }
  plate.appendChild(img);
  root.appendChild(plate);

  const copy = el('div', 'copy');
  if (shot.kicker) copy.appendChild(el('div', 'kick', shot.kicker));

  const heads = [];
  for (const line of shot.lines || []) {
    const head = el('div', 'head');
    rich(head, line.text);
    copy.appendChild(head);
    heads.push({ head, at: line.at });
  }

  if (shot.body) {
    const body = el('div', 'body');
    rich(body, shot.body);
    copy.appendChild(body);
  }

  root.appendChild(copy);

  return {
    root,
    update(t) {
      const pin = easeOutExpo(clamp(inv(shot.t0, shot.t0 + 0.9, t)));
      plate.style.opacity = pin.toFixed(3);
      plate.style.transform = `translateY(${((1 - pin) * 18).toFixed(1)}px) scale(${(1.02 - 0.02 * pin).toFixed(4)})`;

      for (const h of heads) {
        const p = easeOutExpo(clamp(inv(h.at ?? shot.t0 + 0.2, (h.at ?? shot.t0 + 0.2) + 0.55, t)));
        h.head.style.opacity = p.toFixed(3);
        h.head.style.transform = `translateY(${((1 - p) * 22).toFixed(1)}px)`;
      }
    },
  };
}
