import { el, rich, clamp, easeOutExpo, inv } from '../lib/util.js';

/**
 * Kinetic statement. Lines rise out of a mask on their own cue; nothing is on
 * a timer except the cues in the shot table, so a line can land exactly on a
 * spoken word.
 */
export function build(shot) {
  const root = el('div', `shot shot-type${shot.paper ? ' paper' : ''}`);

  const bg = el('div', `bg ${shot.bg || 'glow'}`);
  root.appendChild(bg);

  const stack = el('div', 'stack');
  if (shot.kicker) stack.appendChild(el('div', 'kicker', shot.kicker));

  const lines = [];
  for (const line of shot.lines || []) {
    const wrap = el('div', `line${line.cls ? ` ${line.cls}` : ''}`);
    const inner = el('span');
    rich(inner, line.text, line.accent ? `accent ${line.accent}` : 'accent');
    wrap.appendChild(inner);
    stack.appendChild(wrap);
    lines.push({ wrap, inner, at: line.at });
  }

  let sub = null;
  if (shot.sub) {
    sub = el('div', 'sub');
    rich(sub, shot.sub);
    stack.appendChild(sub);
  }

  root.appendChild(stack);

  const rise = 1.06;

  return {
    root,
    update(t) {
      for (const line of lines) {
        const p = easeOutExpo(inv(line.at ?? shot.t0, (line.at ?? shot.t0) + 0.55, t));
        const pop = line.pop ? 1 + 0.14 * (1 - easeOutExpo(inv(line.at, line.at + 0.45, t))) : 1;
        line.inner.style.transform = `translateY(${((1 - p) * 108).toFixed(2)}%) scale(${pop.toFixed(3)})`;
        line.inner.style.opacity = p > 0.02 ? '1' : '0';
        line.wrap.style.opacity = p > 0.02 ? '1' : '0';
      }
      if (sub) {
        const p = clamp(inv((shot.subAt ?? shot.t0 + 1.1), (shot.subAt ?? shot.t0 + 1.1) + 0.5, t));
        sub.style.opacity = p.toFixed(3);
        sub.style.transform = `translateY(${((1 - p) * 14).toFixed(1)}px)`;
      }
      const push = clamp((t - shot.t0) / Math.max(0.1, shot.t1 - shot.t0));
      stack.style.transform = `scale(${(rise - 0.06 * push).toFixed(4)})`;
    },
  };
}
