import { el, rich, clamp, inv, easeOutExpo } from '../lib/util.js';

export function build(shot) {
  const root = el('div', 'shot shot-slate');
  root.appendChild(el('div', 'bg'));

  const inner = el('div', 'inner');
  const num = el('div', 'num', shot.num || '');
  const rule = el('div', 'rule');
  const title = el('div', 'title');
  rich(title, shot.title || '');
  inner.append(num, rule, title);

  let sub = null;
  if (shot.sub) {
    sub = el('div', 'sub');
    rich(sub, shot.sub);
    inner.appendChild(sub);
  }
  root.appendChild(inner);

  return {
    root,
    update(t) {
      const pNum = easeOutExpo(clamp(inv(shot.t0, shot.t0 + 0.45, t)));
      const pRule = easeOutExpo(clamp(inv(shot.t0 + 0.12, shot.t0 + 0.75, t)));
      const pTitle = easeOutExpo(clamp(inv(shot.t0 + 0.28, shot.t0 + 0.95, t)));

      num.style.opacity = pNum.toFixed(3);
      rule.style.transform = `scaleX(${pRule.toFixed(4)})`;
      title.style.opacity = pTitle.toFixed(3);
      title.style.transform = `translateY(${((1 - pTitle) * 34).toFixed(1)}px)`;
      if (sub) {
        const p = easeOutExpo(clamp(inv(shot.t0 + 0.5, shot.t0 + 1.1, t)));
        sub.style.opacity = p.toFixed(3);
        sub.style.transform = `translateY(${((1 - p) * 16).toFixed(1)}px)`;
      }
    },
  };
}
