import { el, timecode } from '../lib/util.js';

/** Stands in for a stretch of the timeline that has not been authored yet. */
export function build(shot) {
  const root = el('div', 'shot shot-placeholder');
  const inner = el('div', 'inner');
  inner.appendChild(el('div', 'k', 'Not authored yet'));
  inner.appendChild(el('div', 't', `${timecode(shot.t0)} \u2013 ${timecode(shot.t1)}`));
  inner.appendChild(el('div', 'n', shot.note || 'add a shot to src/shots.js'));
  root.appendChild(inner);
  return { root, update() {} };
}
