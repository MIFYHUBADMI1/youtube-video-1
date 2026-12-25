import { el, clamp, inv, easeOutExpo, hash } from '../lib/util.js';

/**
 * A punchline interrupt: freeze the picture, slam a mark onto it. The shake is
 * a decaying function of time since impact, so it is reproducible.
 */
export function build(shot) {
  const root = el('div', 'shot shot-stamp');

  const base = el('div', 'base');
  if (shot.src) {
    const img = el('img');
    img.src = `assets/plate/${shot.src}.jpg`;
    base.appendChild(img);
  }
  root.appendChild(base);

  const mark = el('div', 'mark', shot.text || 'NO');
  mark.style.color = shot.color || '';
  mark.style.borderColor = shot.color || '';
  root.appendChild(mark);

  const sub = shot.sub ? el('div', 'sub', shot.sub) : null;
  if (sub) root.appendChild(sub);

  const impact = shot.t0 + (shot.delay ?? 0.18);

  return {
    root,
    update(t) {
      const p = easeOutExpo(clamp(inv(impact, impact + 0.22, t)));
      const scale = 2.3 - 1.3 * p;
      const rot = (shot.rot ?? -7) * (1 - p) - (shot.rot ?? -7) * 0.35;
      mark.style.opacity = p > 0.02 ? '1' : '0';
      mark.style.transform = `translate(-50%,-50%) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(2)}deg)`;
      mark.style.filter = p < 0.98 ? `blur(${((1 - p) * 14).toFixed(1)}px)` : 'none';

      const since = t - impact;
      if (since > 0 && since < 0.42) {
        const k = Math.pow(1 - since / 0.42, 2) * 22;
        base.style.transform = `translate(${((hash(t * 91) - 0.5) * k).toFixed(2)}px,${((hash(t * 57 + 3) - 0.5) * k).toFixed(2)}px)`;
        base.style.filter = `brightness(${(1 + 0.5 * Math.pow(1 - since / 0.42, 3)).toFixed(2)})`;
      } else {
        base.style.transform = 'none';
        base.style.filter = 'none';
      }

      if (sub) {
        const q = easeOutExpo(clamp(inv(impact + 0.12, impact + 0.6, t)));
        sub.style.opacity = q.toFixed(3);
        sub.style.transform = `translateY(${((1 - q) * 16).toFixed(1)}px)`;
      }
    },
  };
}
