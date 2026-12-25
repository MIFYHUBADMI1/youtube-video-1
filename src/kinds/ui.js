import { el, clamp, inv, lerp, easeOut, easeOutExpo } from '../lib/util.js';

function chrome(title, w, h) {
  const win = el('div', 'win');
  win.style.width = `${w}px`;
  win.style.height = `${h}px`;
  const bar = el('div', 'bar');
  bar.append(el('i', 'dot r'), el('i', 'dot y'), el('i', 'dot g'), el('span', 'title', title));
  win.appendChild(bar);
  return win;
}

/* ------------------------------------------------------------ editor --- */

const CODE = [
  [['kw', 'export async function '], ['fn', 'createBooking'], ['', '('], ['ty', 'req'], ['', ', '], ['ty', 'res'], ['', ') {']],
  [],
  [['cm', '  // validate, retry, log, idempotency keys']],
  [['', '  '], ['kw', 'const'], ['', ' slot = '], ['kw', 'await'], ['', 'findSlot('], ['ty', 'req'], ['', '.body)']],
  [['', '  '], ['kw', 'if'], ['', ' (!slot) '], ['kw', 'return'], ['', ' res.status('], ['st', '409'], ['', ').json({ '], ['st', '"taken"'], ['', ' })']],
  [],
  [['cm', '  // TODO: talk to one customer before shipping this']],
  [['', '  '], ['kw', 'const'], ['', ' booking = '], ['kw', 'await'], ['', ' db.insert(slot, '], ['ty', 'req'], ['', '.body)']],
  [['', '  '], ['kw', 'return'], ['', ' res.json(booking)']],
  [['', '}']],
];

function editor(shot) {
  const win = chrome('booking-service / src/bookings/create.ts', 1460, 800);
  const body = el('div', 'body');
  win.appendChild(body);

  const rows = CODE.map((tokens, i) => {
    const row = el('div', 'row');
    row.appendChild(el('span', 'ln', String(i + 1)));
    const code = el('span', 'code');
    const spans = tokens.map(([cls, text]) => {
      const s = el('span', cls || null, '');
      s.dataset.text = text;
      code.appendChild(s);
      return s;
    });
    row.appendChild(code);
    body.appendChild(row);
    return { row, spans, code };
  });

  const cursor = el('i', 'cursor');
  const cps = shot.cps ?? 34;

  return {
    root: win,
    update(t) {
      let budget = Math.max(0, Math.floor((t - shot.t0 - 0.25) * cps));
      let lastRow = null;
      for (const r of rows) {
        let used = 0;
        for (const s of r.spans) {
          const text = s.dataset.text;
          const take = clamp(budget - used, 0, text.length);
          s.textContent = text.slice(0, take);
          used += take;
        }
        budget -= used;
        if (used > 0 || r.spans.length === 0) lastRow = r;
        r.row.style.opacity = budget >= 0 || used > 0 ? '1' : '0.35';
      }
      if (lastRow) lastRow.code.appendChild(cursor);
    },
  };
}

/* ------------------------------------------------------------- email --- */

function email(shot) {
  const win = chrome('Mail — Drafts', 1420, 790);
  win.classList.add('email');

  const list = el('div', 'list');
  for (const item of shot.list || []) {
    const it = el('div', `item${item.unread ? ' unread' : ''}`);
    it.appendChild(el('div', 'who', item.who));
    it.appendChild(el('div', 'subj', item.subj));
    list.appendChild(it);
  }
  win.appendChild(list);

  const pane = el('div', 'pane');
  pane.appendChild(el('div', 'field', 'To: ')).innerHTML = 'To: <b>owner@summitdental.com</b>';
  pane.appendChild(el('div', 'field', 'Subject: ')).innerHTML = 'Subject: <b>2 missed calls a week</b>';
  const compose = el('div', 'compose');
  pane.appendChild(compose);
  const send = el('button', 'send', 'Send');
  pane.appendChild(send);
  const pointer = el('div', 'pointer');
  pane.appendChild(pointer);
  win.appendChild(pane);

  const text = shot.text || '';
  const cps = shot.cps ?? 30;

  return {
    root: win,
    update(t) {
      const n = Math.floor(clamp((t - shot.t0 - 0.3) * cps, 0, text.length));
      compose.textContent = text.slice(0, n);
      const hover = easeOutExpo(clamp(inv(shot.t0 + 1.2, shot.t0 + 2.4, t)));
      const hx = lerp(1140, 200, hover);
      const hy = lerp(700, 726, hover);
      pointer.style.left = `${hx.toFixed(1)}px`;
      pointer.style.top = `${hy.toFixed(1)}px`;
      pointer.style.opacity = (0.25 + 0.75 * hover).toFixed(3);
      send.style.boxShadow = `0 0 ${(60 * hover).toFixed(0)}px rgba(91,140,255,${(0.55 * hover).toFixed(2)})`;
    },
  };
}

/* ----------------------------------------------------------- reviews --- */

function reviews(shot) {
  const win = chrome('trustpilot · summit dental', 1400, 810);
  win.classList.add('reviews');
  const body = el('div', 'body');
  win.appendChild(body);

  const cards = (shot.items || []).map((item, i) => {
    const card = el('div', `review${item.hot ? ' hot' : ''}`);
    card.appendChild(el('div', 'stars', '★'.repeat(item.stars ?? 1) + '☆'.repeat(5 - (item.stars ?? 1))));
    card.appendChild(el('div', 'text', item.text));
    card.appendChild(el('div', 'meta', item.meta || ''));
    body.appendChild(card);
    return { card, i, item };
  });

  return {
    root: win,
    update(t) {
      for (const c of cards) {
        const at = shot.t0 + 0.15 + c.i * (shot.stagger ?? 0.75);
        const p = easeOutExpo(clamp(inv(at, at + 0.5, t)));
        c.card.style.opacity = p.toFixed(3);
        c.card.style.transform = `translateY(${((1 - p) * 26).toFixed(1)}px)`;
      }
    },
  };
}

/* -------------------------------------------------------------- loom --- */

function loom(shot) {
  const win = chrome('Loom · recording', 1460, 810);
  win.classList.add('loom');
  const body = el('div', 'body');
  win.appendChild(body);

  const rec = el('div', 'rec');
  rec.append(el('i'), el('span', null, 'REC'));
  body.appendChild(rec);

  const clock = el('div', 'time', '0:00');
  body.appendChild(clock);

  const bubble = el('div', 'bubble', '🙂');
  body.appendChild(bubble);

  const script = el('div', 'script');
  const lines = (shot.items || []).map((text, i) => {
    const d = el('div', null, text);
    script.appendChild(d);
    return { d, i };
  });
  body.appendChild(script);

  return {
    root: win,
    update(t) {
      const elapsed = Math.max(0, t - shot.t0) + (shot.offset ?? 0);
      clock.textContent = `${Math.floor(elapsed / 60)}:${String(Math.floor(elapsed % 60)).padStart(2, '0')}`;
      rec.style.opacity = (Math.floor(elapsed * 2) % 2 === 0 ? 1 : 0.25).toFixed(2);
      for (const l of lines) {
        const at = shot.t0 + 0.2 + l.i * (shot.stagger ?? 0.9);
        const p = easeOutExpo(clamp(inv(at, at + 0.45, t)));
        l.d.style.opacity = p.toFixed(3);
        l.d.style.transform = `translateY(${((1 - p) * 18).toFixed(1)}px)`;
      }
    },
  };
}

const APPS = { editor, email, reviews, loom };

export function build(shot) {
  const root = el('div', 'shot shot-ui');
  const app = (APPS[shot.app] || editor)(shot);
  root.appendChild(app.root);
  return { root, update: (t) => app.update(t) };
}
