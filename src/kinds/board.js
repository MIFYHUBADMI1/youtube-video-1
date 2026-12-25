import { el, rich, clamp, inv, lerp, easeOut, easeOutExpo } from '../lib/util.js';

const nf = (n, d = 0) =>
  n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

function reveal(node, p) {
  node.style.opacity = p > 0.01 ? '1' : '0';
  node.style.transform = `translateY(${((1 - p) * 22).toFixed(1)}px)`;
}

export function build(shot) {
  const root = el('div', 'shot shot-board');
  root.appendChild(el('div', 'bg'));
  const frame = el('div', 'frame');
  root.appendChild(frame);

  const graph = shot.graph || 'counter';
  const d = Math.max(0.2, shot.t1 - shot.t0);
  const parts = [];

  if (shot.label) frame.appendChild(el('div', 'label', shot.label));

  if (graph === 'counter') {
    const num = el('div', 'num');
    frame.appendChild(num);
    let cap = null;
    if (shot.caption) {
      cap = el('div', 'caption');
      rich(cap, shot.caption);
      frame.appendChild(cap);
    }
    const from = shot.from ?? 0;
    const to = shot.value ?? 0;
    const dec = shot.decimals ?? 0;
    parts.push((t) => {
      const land = shot.land ?? shot.t0 + d * 0.72;
      const p = easeOut(clamp(inv(shot.t0 + 0.15, land, t)));
      const v = lerp(from, to, p);
      num.textContent = `${shot.prefix || ''}${nf(v, dec)}${shot.suffix || ''}`;
      num.style.transform = `scale(${(0.94 + 0.06 * easeOutExpo(clamp(inv(shot.t0, shot.t0 + 0.5, t)))).toFixed(3)})`;
      if (cap) reveal(cap, clamp(inv(shot.capAt ?? shot.t0 + 0.5, (shot.capAt ?? shot.t0 + 0.5) + 0.5, t)));
    });
  }

  if (graph === 'bars') {
    const wrap = el('div', 'bars');
    const items = shot.items || [];
    const max = shot.max ?? Math.max(...items.map((i) => i.value), 1);
    const bars = items.map((item, i) => {
      const bar = el('div', `bar${item.value === 0 ? ' zero' : ''}`);
      bar.style.height = '100%';
      if (item.color) bar.style.background = item.color;
      const value = el('div', 'bar-value', item.display ?? nf(item.value));
      const label = el('div', 'bar-label', item.label);
      bar.appendChild(value);
      bar.appendChild(label);
      wrap.appendChild(bar);
      return { bar, value, item, i };
    });
    frame.appendChild(wrap);
    parts.push((t) => {
      for (const b of bars) {
        const at = shot.t0 + b.i * (shot.stagger ?? 0.14);
        const p = easeOutExpo(clamp(inv(at, at + 0.55, t)));
        const h = (b.item.value / max) * 100;
        b.bar.style.height = `${Math.max(h * p, 0.5).toFixed(2)}%`;
        b.value.style.opacity = p > 0.6 ? '1' : '0';
      }
    });
  }

  if (graph === 'steps') {
    const wrap = el('div', 'steps');
    const rows = (shot.items || []).map((item, i) => {
      const row = el('div', 'step');
      row.appendChild(el('b', null, item.n));
      row.appendChild(el('span', null, item.text));
      wrap.appendChild(row);
      return { row, i };
    });
    frame.appendChild(wrap);
    parts.push((t) => {
      for (const r of rows) {
        const at = shot.t0 + 0.1 + r.i * (shot.stagger ?? 0.42);
        reveal(r.row, easeOutExpo(clamp(inv(at, at + 0.5, t))));
      }
    });
  }

  if (graph === 'funnel') {
    const wrap = el('div', 'funnel');
    const rows = (shot.items || []).map((item, i) => {
      const row = el('div', 'funnel-row');
      const b = el('b');
      row.appendChild(b);
      row.appendChild(el('span', null, item.label));
      wrap.appendChild(row);
      return { b, item, i };
    });
    frame.appendChild(wrap);
    parts.push((t) => {
      for (const r of rows) {
        const at = shot.t0 + 0.1 + r.i * (shot.stagger ?? 0.5);
        const p = easeOut(clamp(inv(at, at + 0.55, t)));
        r.b.textContent = nf(Math.round(lerp(0, r.item.value, p)));
        reveal(r.b.parentElement, p);
      }
    });
  }

  if (graph === 'chips') {
    const wrap = el('div', 'chips');
    const chips = (shot.items || []).map((item, i) => {
      const chip = el('div', `chip${item.hot ? ' hot' : ''}`, item.text);
      wrap.appendChild(chip);
      return { chip, i };
    });
    frame.appendChild(wrap);
    parts.push((t) => {
      for (const c of chips) {
        const at = shot.t0 + 0.1 + c.i * (shot.stagger ?? 0.7);
        const p = easeOutExpo(clamp(inv(at, at + 0.4, t)));
        c.chip.style.opacity = p.toFixed(3);
        c.chip.style.transform = `translateY(${((1 - p) * 26).toFixed(1)}px) scale(${(0.9 + 0.1 * p).toFixed(3)})`;
      }
    });
  }

  if (graph === 'ledger') {
    const wrap = el('div', 'ledger');
    const rows = (shot.items || []).map((item, i) => {
      const row = el('div', 'ledger-row');
      row.appendChild(el('span', null, item.label));
      row.appendChild(el('b', null, item.value));
      wrap.appendChild(row);
      return { row, i };
    });
    frame.appendChild(wrap);
    parts.push((t) => {
      for (const r of rows) {
        const at = shot.t0 + 0.1 + r.i * (shot.stagger ?? 0.3);
        reveal(r.row, easeOutExpo(clamp(inv(at, at + 0.4, t))));
      }
    });
  }

  return {
    root,
    update(t) {
      for (const part of parts) part(t);
    },
  };
}
