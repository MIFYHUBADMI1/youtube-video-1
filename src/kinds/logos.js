import { el, clamp, inv, easeOutExpo, rich } from '../lib/util.js';

/**
 * A shelf of tool marks. Each chip keeps its own plate colour so a white
 * wordmark and a black one can sit in the same row without boxes fighting.
 */
export function build(shot) {
  const root = el('div', 'shot shot-logos');
  root.appendChild(el('div', 'bg grid'));

  const stack = el('div', 'stack');
  if (shot.kicker) stack.appendChild(el('div', 'kicker', shot.kicker));

  const head = el('div', 'head');
  rich(head, shot.title || '');
  stack.appendChild(head);

  const row = el('div', 'row');
  const chips = (shot.items || []).map((item, i) => {
    const chip = el('div', `chip${item.src ? '' : ' word'}`);
    const at = item.at ?? shot.t0 + 0.2 + i * 0.22;

    if (item.src) {
      chip.style.background = item.bg || '#0d1018';
      const img = el('img');
      img.src = `assets/logo/${item.src}.png`;
      img.style.objectFit = item.fit || 'contain';
      chip.appendChild(img);
    } else {
      chip.textContent = item.text;
    }
    row.appendChild(chip);
    return { chip, at };
  });
  stack.appendChild(row);

  if (shot.note) {
    const note = el('div', 'note');
    rich(note, shot.note);
    stack.appendChild(note);
  }
  root.appendChild(stack);

  return {
    root,
    update(t) {
      for (const { chip, at } of chips) {
        const p = easeOutExpo(clamp(inv(at, at + 0.5, t)));
        chip.style.opacity = p.toFixed(3);
        chip.style.transform = `translateY(${((1 - p) * 28).toFixed(1)}px) scale(${(0.93 + 0.07 * p).toFixed(3)})`;
      }
      const note = stack.querySelector('.note');
      if (note) {
        const p = clamp(inv(shot.noteAt ?? shot.t0 + 1.2, (shot.noteAt ?? shot.t0 + 1.2) + 0.5, t));
        note.style.opacity = p.toFixed(3);
      }
    },
  };
}
