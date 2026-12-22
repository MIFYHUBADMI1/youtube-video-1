/**
 * The rest of the visual world.
 *
 * Every set mounts once and positions itself from a timestamp. Each one
 * carries a single human detail that the narration does not mention: a
 * cursor that hesitates, a phone nobody answers, a TODO comment, steam
 * off a coffee. Those details are the difference between a diagram and
 * a scene.
 */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const inv = (a, b, v) => clamp((v - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

function h(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* ============================================================ EDITOR == */

const CODE = [
  [['kw', 'export async function '], ['fn', 'createBooking'], ['', '('], ['ty', 'req'], ['', ', '], ['ty', 'res'], ['', ') {']],
  [],
  [['cm', '  // validation, retries, logging, idempotency keys']],
  [['', '  '], ['kw', 'const'], ['', ' slot = '], ['kw', 'await'], ['', 'findSlot('], ['ty', 'req'], ['', '.body)']],
  [['', '  '], ['kw', 'if'], ['', ' (!slot) '], ['kw', 'return'], ['', ' res.status('], ['st', '409'], ['', ').json({ '], ['st', '"taken"'], ['', ' })']],
  [],
  [['cm', '  // TODO: actually talk to a customer before shipping this']],
  [['', '  '], ['kw', 'const'], ['', ' booking = '], ['kw', 'await'], ['', ' db.insert(slot, '], ['ty', 'req'], ['', '.body)']],
  [['', '  '], ['kw', 'return'], ['', ' res.json(booking)']],
  [['', '}']],
];

const ED_FILES = [
  { name: 'bookings.ts', path: 'src › api › bookings.ts', code: CODE },
  {
    name: 'onboarding.tsx',
    path: 'src › app › onboarding.tsx',
    code: [
      [['kw', 'export default function '], ['fn', 'Onboarding'], ['', '() {']],
      [],
      [['cm', '  // six steps. nobody has finished step two.']],
      [['', '  '], ['kw', 'const'], ['', ' [step, setStep] = '], ['fn', 'useState'], ['', '('], ['st', '0'], ['', ')']],
      [['', '  '], ['kw', 'return'], ['', ' (']],
      [['', '    <'], ['ty', 'Card'], ['', '>']],
      [['', '      <'], ['ty', 'Progress'], ['', ' value={step / '], ['st', '6'], ['', '} />']],
      [['', '      <'], ['ty', 'Button'], ['', ' onClick={() => setStep(step + '], ['st', '1'], ['', ')}>']],
      [['', '        Continue']],
      [['', '      </'], ['ty', 'Button'], ['', '>']],
      [['', '    </'], ['ty', 'Card'], ['', '>']],
      [['', '  )']],
      [['', '}']],
    ],
  },
  {
    name: 'pricing.tsx',
    path: 'src › app › pricing.tsx',
    code: [
      [['kw', 'const'], ['', ' plans = [']],
      [['', '  { name: '], ['st', "'Starter'"], ['', ', price: '], ['st', '29'], ['', ', seats: '], ['st', '1'], ['', ' },'],],
      [['', '  { name: '], ['st', "'Growth'"], ['', ', price: '], ['st', '99'], ['', ', seats: '], ['st', '5'], ['', ' },'],],
      [['', ']']],
      [],
      [['cm', '// TODO: nobody has ever clicked Growth']],
    ],
  },
];

function buildEditor(el) {
  el.className = 'ui';
  const chrome = h('div', 'ui-chrome');
  ['#ff5f57', '#febc2e', '#28c840'].forEach((c) => {
    const d = h('div', 'ui-dot');
    d.style.background = c;
    chrome.appendChild(d);
  });
  const title = h('div', 'ui-title', 'booking-service — src › api › bookings.ts');
  chrome.appendChild(title);
  el.appendChild(chrome);

  const body = h('div', 'ed');
  const tree = h('div', 'ed-tree');
  ['src', '  api', '    bookings.ts', '    slots.ts', '  lib', '    db.ts', '    stripe.ts', '  app', '    page.tsx'].forEach((f, i) => {
    const row = h('div', `f${f.trim() === 'bookings.ts' ? ' on' : ''}${!f.startsWith(' ') ? ' dir' : ''}`, f);
    tree.appendChild(row);
  });
  body.appendChild(tree);

  const main = h('div', 'ed-main');
  const tabs = h('div', 'ed-tabs');
  tabs.appendChild(h('div', 'ed-tab on', 'bookings.ts'));
  tabs.appendChild(h('div', 'ed-tab', 'slots.ts'));
  main.appendChild(tabs);

  const code = h('div', 'ed-code');
  main.appendChild(code);

  const term = h('div', 'ed-term');
  main.appendChild(term);
  body.appendChild(main);
  el.appendChild(body);

  const caret = h('span', 'caret');

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const file = ED_FILES[(shot.file || 0) % ED_FILES.length];
      title.textContent = `booking-service — ${file.path}`;
      const visible = Math.floor(inv(0, 1.6, local) * file.code.length);
      code.innerHTML = '';
      file.code.slice(0, visible).forEach((line, i) => {
        const row = h('div');
        row.appendChild(h('span', 'ln', String(i + 1)));
        line.forEach(([cls, text]) => {
          if (!cls) row.appendChild(document.createTextNode(text));
          else row.appendChild(h('span', cls, text));
        });
        code.appendChild(row);
      });
      if (Math.floor(local * 2) % 2 === 0) code.appendChild(caret);

      const lines = [
        ['$ npm test -- bookings', ''],
        ['✔ 14 passing (1.2s)', 'ok'],
        ['✔ coverage 91%', 'ok'],
      ];
      if (shot.mode === 'feature') lines.push(['+ added: recurring bookings', 'ok'], ['! 0 customers affected', 'bad']);
      term.innerHTML = lines
        .filter((_, i) => local > 1.6 + i * 0.7)
        .map(([txt, cls]) => `<div class="${cls}">${txt}</div>`)
        .join('');
    },
  };
}

/* ============================================================= EMAIL == */

const SIGNATURE = 'jane';

function buildEmail(el) {
  el.className = 'ml';
  const nav = h('div', 'ml-nav');
  nav.appendChild(h('div', 'w', 'mail'));
  ['Inbox', 'Starred', 'Sent', 'Drafts', 'Spam'].forEach((t, i) => {
    nav.appendChild(h('div', `ml-item${t === 'Drafts' ? ' on' : ''}`, t));
  });
  el.appendChild(nav);

  const main = h('div', 'ml-main');
  const compose = h('div', 'ml-compose');
  const to = h('div', 'to', 'To: office@brightsmiledental.com');
  compose.appendChild(to);
  const txt = h('div', 'txt');
  txt.innerHTML = `Hi — I noticed you take bookings by phone.<br><br>
  I built a small tool that lets patients book online in about 30 seconds.<br>
  Here is a 60 second video with your clinic name in it.<br><br>
  If it is useful, just reply yes and I will set it up.<br><br>
  — ${SIGNATURE}`;
  compose.appendChild(txt);

  const sendRow = h('div', 'ml-send');
  const btn = h('div', 'ml-btn', 'Send');
  sendRow.appendChild(btn);
  compose.appendChild(sendRow);
  main.appendChild(compose);
  el.appendChild(main);

  const cursor = h('div', 'ml-cursor');
  cursor.innerHTML = `<svg viewBox="0 0 24 30" width="20" height="26"><path d="M2 2l18 10-7 1.6L9.6 22z" fill="#111" stroke="#fff" stroke-width="1.6"/></svg>`;
  el.appendChild(cursor);

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const phase = shot.phase || 'draft';
      const bx = 300;
      const by = 760;

      if (phase === 'hover') {
        // the hand arrives, hovers, and leaves without pressing
        const arrive = ease(inv(0.6, 2.6, local));
        const leave = ease(inv(5.0, 7.4, local));
        const x = lerp(1500, bx, arrive) + leave * 900;
        const y = lerp(980, by, arrive) + leave * 420;
        cursor.style.transform = `translate(${x}px, ${y}px)`;
        cursor.style.opacity = (1 - leave * 0.85).toFixed(2);
        btn.classList.toggle('hot', arrive > 0.9 && leave < 0.1);
      } else if (phase === 'sent') {
        cursor.style.opacity = '0';
        btn.textContent = 'Sent';
        btn.style.background = '#57606a';
        if (local > 2.4) {
          const reply = h('div', 'ml-body');
          reply.style.marginTop = '20px';
          reply.style.fontWeight = '700';
          reply.innerHTML = 'Re: booking — <span style="color:#1a7f37">yes, set it up</span>';
          if (!main.querySelector('.reply')) {
            reply.className += ' reply';
            main.appendChild(reply);
          }
        }
      } else {
        cursor.style.opacity = '0';
      }
    },
  };
}

/* =========================================================== REVIEWS == */

const REVIEWS = [
  ['Dana R.', 'Salon owner · Columbus OH', 1, 'I wasted my whole Sunday chasing invoices. Never again.'],
  ['Priya S.', 'Clinic manager · Leeds', 2, 'Support never answers and my staff hates the calendar.'],
  ['Marcus T.', 'Barber · Atlanta', 1, 'The booking app double booked three clients in one day.'],
  ['Ellen K.', 'Dental office · Ohio', 2, 'Front desk spends forty minutes a day on the phone rescheduling.'],
  ['Sam W.', 'Studio owner · Austin', 3, 'It is fine but nobody trained us on it.'],
];

function buildReviews(el) {
  el.className = 'rv';
  const head = h('div', 'rv-head');
  head.appendChild(h('div', 'rv-logo', 'reviews'));
  const score = h('div', 'rv-score');
  score.appendChild(h('div', 'rv-stars', '★★☆☆☆'));
  score.appendChild(h('div', '', '2.1 · 148 reviews'));
  head.appendChild(score);
  el.appendChild(head);

  const cards = [];
  REVIEWS.forEach(([who, meta, stars, txt]) => {
    const c = h('div', 'rv-card');
    c.appendChild(h('div', 'who', who));
    c.appendChild(h('div', 'meta', meta));
    c.appendChild(h('div', 'stars', '★★★★★'.slice(0, stars) + '☆☆☆☆★'.slice(0, 5 - stars)));
    c.appendChild(h('div', 'txt', txt));
    el.appendChild(c);
    cards.push(c);
  });

  return {
    update(t, shot) {
      const local = t - shot.t0;
      // the camera in shots.js does the moving; one card gets marked
      const hitAt = shot.hit ?? 0;
      cards.forEach((c, i) => {
        c.classList.toggle('hit', i === hitAt && local > 1.2);
      });
    },
  };
}

/* ============================================================== LOOM == */

function buildLoom(el) {
  el.className = 'lm';
  el.innerHTML = `
    <div class="lm-screen" style="background:linear-gradient(150deg,#101a26,#0a1017 60%,#0d141d)"></div>
    <div class="lm-cam"><div class="head"></div><div class="shoulders"></div></div>
    <div class="lm-rec"><span class="dot"></span><span class="time">00:00</span></div>`;

  const script = h('div', 'lm-script');
  el.appendChild(script);

  const time = el.querySelector('.time');
  const dot = el.querySelector('.lm-rec .dot');

  const LINES = [
    ['1.', 'Hey — I saw you take bookings by phone.'],
    ['2.', 'I built a small tool that cuts that to about two minutes.'],
    ['3.', 'Here is how it would look with <b>Bright Smile Dental</b>.'],
    ['4.', 'If it is useful, just reply yes and I will set it up.'],
  ];

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const secs = Math.min(60, Math.floor(local * 2.1));
      time.textContent = `00:${String(secs).padStart(2, '0')}`;
      dot.style.opacity = Math.floor(local * 2) % 2 === 0 ? '1' : '0.35';

      const shown = Math.min(LINES.length, 1 + Math.floor(local / 2.2));
      script.innerHTML = LINES.slice(0, shown)
        .map(([n, txt], i) => {
          const fresh = i === shown - 1 ? 'opacity:1' : 'opacity:0.5';
          return `<div class="l" style="${fresh}"><b>${n}</b> ${txt}</div>`;
        })
        .join('');
    },
  };
}

/* ============================================================== ATAI == */

const CONNECTORS = ['Cursor', 'Lovable', 'Bolt', 'Replit'];

function buildAtai(el) {
  el.className = 'at';
  const bar = h('div', 'at-bar');
  bar.appendChild(h('div', 'at-logo', 'atai'));
  bar.appendChild(h('div', 'at-tag', 'PRODUCT TOUR'));
  el.appendChild(bar);

  const body = h('div', 'at-body');
  const title = h('h3', '', '');
  const sub = h('p', 'sub', '');
  body.appendChild(title);
  body.appendChild(sub);

  const row = h('div', 'at-row');
  const conns = CONNECTORS.map((name) => {
    const c = h('div', 'at-conn');
    c.appendChild(h('div', 'b'));
    c.appendChild(h('div', '', name));
    row.appendChild(c);
    return c;
  });
  body.appendChild(row);

  const cards = h('div', 'at-cards');
  const cardEls = [
    ['CONNECTED APP', 'app-04'],
    ['PAYING CUSTOMERS', '0'],
    ['READINESS', '34%'],
  ].map(([k, v]) => {
    const c = h('div', 'at-card');
    c.appendChild(h('div', 'k', k));
    const val = h('div', 'v', v);
    c.appendChild(val);
    cards.appendChild(c);
    return val;
  });
  body.appendChild(cards);

  const finds = h('div');
  body.appendChild(finds);
  el.appendChild(body);

  const note = h('div', 'at-note', 'ILLUSTRATIVE UI — REPLACE WITH REAL CAPTURES');
  el.appendChild(note);

  const FINDINGS = [
    ['ok', 'Landing page value proposition is readable'],
    ['warn', 'Onboarding asks for a card before showing value'],
    ['warn', 'Pricing page uses the words "AI-powered hub"'],
    ['ok', 'Checkout completes in 3 steps'],
  ];

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const screen = shot.screen || 'intro';
      const copy = {
        intro: ['Connect what you already built', 'No rewrite. No migration. It reads your live product.'],
        connectors: ['Point it at your app', 'Cursor, Lovable, Bolt, Replit — it connects to what exists.'],
        scan: ['Scan a competitor URL', 'It crawls the site and understands what they actually sell.'],
        audit: ['An honest read of your product', 'What is working, what is confusing, in plain English.'],
        dash: ['Customers and payments, one place', 'The number you keep avoiding, finally on screen.'],
      }[screen];

      title.textContent = copy[0];
      sub.textContent = copy[1];

      const lit = Math.floor(inv(0.6, 6.5, local) * CONNECTORS.length);
      conns.forEach((c, i) => c.classList.toggle('on', i < lit));

      const reveal = local > 2.2;
      cards.style.opacity = reveal ? '1' : '0.15';

      finds.innerHTML = '';
      FINDINGS.forEach(([kind, text], i) => {
        if (local < 2.8 + i * 0.9) return;
        const f = h('div', `at-find${kind === 'warn' ? ' warn' : ''}`);
        f.innerHTML = `<i>${kind === 'ok' ? '✓' : '!'}</i><span>${text}</span>`;
        finds.appendChild(f);
      });
    },
  };
}

/* ========================================================= WHITEBOARD == */

function buildWhiteboard(el) {
  el.className = 'wb';
  const inner = h('div', 'wb-inner');
  el.appendChild(inner);

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const p = clamp(local / (shot.t1 - shot.t0));
      const mode = shot.mode || 'thesis';
      inner.innerHTML = '';

      if (mode === 'thesis') {
        inner.innerHTML = `
          <div class="kick">THE THESIS</div>
          <h2>Building in public is engineered<br>to keep you at zero.</h2>
          <div class="wb-grid">
            ${['THE FEED\nattention from people who never buy',
               'THE TOKEN BILL\ncost that scales with effort',
               'THE REPOS\nfive products, no customers',
               'THE FIX\nfour things that actually sell']
              .map((s, i) => {
                const [t1, d] = s.split('\n');
                return `<div class="wb-card"><div class="n">0${i + 1}</div><div class="t">${t1}</div><div class="d">${d}</div></div>`;
              }).join('')}
          </div>`;
      } else if (mode === 'weeks') {
        const wk = 1 + Math.floor(p * 3.999);
        inner.innerHTML = `
          <div class="kick">THE 30 DAY TRAP</div>
          <h2>Week ${wk}. Same place.</h2>
          <div class="wb-bars">
            ${[['40', 'clicks', 0.34], ['12', 'signups', 0.12], ['0', 'revenue', 0.012], ['0', 'customers', 0.012]]
              .map(([v, l, hgt]) => `<div class="wb-bar" style="height:${hgt * 300}px;background:${l === 'revenue' ? '#ff4d5e' : '#ffb454'}"><span>${v}</span><em>${l}</em></div>`).join('')}
          </div>`;
      } else if (mode === 'burn') {
        const burn = Math.round(lerp(0, 204, p));
        inner.innerHTML = `
          <div class="kick">MONTH TO DATE</div>
          <h2>$${burn}.00 out.<br><span style="color:#ff4d5e">$0.00 in.</span></h2>
          <div class="wb-bars">
            <div class="wb-bar" style="height:${20 + p * 250}px;background:#ff4d5e"><span>$${burn}</span><em>API + subs</em></div>
            <div class="wb-bar" style="height:8px;background:#4dd4a0"><span>$0</span><em>revenue</em></div>
          </div>`;
      } else if (mode === 'reject') {
        const n = Math.floor(p * 12);
        inner.innerHTML = `
          <div class="kick">REJECTIONS</div>
          <h2 style="font-size:180px;line-height:1">${n}</h2>
          <h2 style="font-size:34px;color:#ff4d5e;margin-top:-10px">and that was just one week</h2>`;
        for (let i = 0; i < n; i++) {
          const s = h('div', '', 'NO');
          s.style.cssText = `position:absolute;left:${8 + hash(i * 3.1) * 78}%;top:${12 + hash(i * 7.7) * 66}%;
            font-size:${54 + hash(i * 2.2) * 60}px;font-weight:900;color:rgba(255,77,94,${0.10 + hash(i) * 0.16});
            transform:rotate(${(hash(i * 5.5) - 0.5) * 26}deg)`;
          inner.appendChild(s);
        }
      } else if (mode === 'twelve') {
        inner.innerHTML = `
          <div class="kick">HARRY POTTER · 1995</div>
          <h2>Twelve publishers said no.</h2>
          <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:16px;margin-top:38px">
            ${Array.from({ length: 12 }).map((_, i) => {
              const on = i < Math.floor(p * 13);
              return `<div style="height:96px;border-radius:6px;background:${on ? 'rgba(255,77,94,0.16)' : 'rgba(255,255,255,0.05)'};
                border:1px solid ${on ? 'rgba(255,77,94,0.5)' : 'rgba(255,255,255,0.12)'};
                display:grid;place-items:center;font-family:'JetBrains Mono',monospace;font-size:13px;
                color:${on ? '#ff7a86' : '#5d6b80'}">${on ? 'NO' : '—'}</div>`;
            }).join('')}
          </div>`;
      } else if (mode === 'funnel') {
        inner.innerHTML = `
          <div class="kick">THE FUNNEL</div>
          <h2>100 people see it. One calls.</h2>
          <div class="wb-bars" style="align-items:center;height:280px">
            ${[['100', 'saw it', 300, '#6ea8ff'], ['9', 'clicked', 150, '#ffb454'], ['1', 'called', 60, '#4dd4a0']]
              .map(([v, l, wd, c]) => `<div style="flex:1;display:grid;place-items:center">
                <div style="width:${wd * 0.9}px;height:74px;border-radius:10px;background:${c};opacity:0.85;display:grid;place-items:center;font-weight:800;font-size:26px;color:#08121f">${v}</div>
                <div style="margin-top:12px;font-family:'JetBrains Mono',monospace;font-size:13px;color:#8b9bb4">${l}</div></div>`).join('')}
          </div>`;
      } else if (mode === 'plain') {
        const struck = p > 0.45;
        inner.innerHTML = `
          <div class="kick">STEP 01 · THE PLAIN ENGLISH TEST</div>
          <h2 style="font-size:54px;line-height:1.25">
            <span class="${struck ? 'wb-strike' : ''}">An AI-powered operational hub<br>for short-term rental hosts</span>
            ${struck ? '<div style="margin-top:26px;color:#4dd4a0">Stops double bookings. That is it.</div>' : ''}
          </h2>`;
      } else if (mode === 'borrow') {
        inner.innerHTML = `
          <div class="kick">STEP 02 · BORROW THE WORDS</div>
          <div style="font-size:22px;color:#8b9bb4;margin-top:10px">from a one-star review:</div>
          <h2 style="font-size:46px;margin-top:14px;color:#ffd9a0">"I wasted my whole Sunday<br>chasing invoices."</h2>
          <div class="wb-arrow" style="margin:26px 0">↓</div>
          <div style="font-size:16px;color:#8b9bb4">becomes your headline:</div>
          <h2 style="font-size:46px;margin-top:10px">Stop chasing invoices.<br>Get paid in one click.</h2>`;
      } else if (mode === 'thennow') {
        inner.innerHTML = `
          <div class="kick">TEN YEARS AGO VS NOW</div>
          <h2>From a team and a runway<br>to a bedroom and a weekend.</h2>
          <div class="wb-grid">
            <div class="wb-card"><div class="n">2015</div><div class="t">$180,000</div><div class="d">two engineers, four months, one server bill</div></div>
            <div class="wb-card"><div class="n">NOW</div><div class="t">$204</div><div class="d">one person, one weekend, mostly tokens</div></div>
          </div>`;
      } else if (mode === 'hours') {
        inner.innerHTML = `
          <div class="kick">THE ONLY COMPARISON THAT MATTERS</div>
          <h2>Hours building vs hours talking.</h2>
          <div class="wb-bars">
            <div class="wb-bar" style="height:300px;background:#6ea8ff"><span>187</span><em>building</em></div>
            <div class="wb-bar" style="height:${8 + p * 22}px;background:#4dd4a0"><span>2</span><em>talking to customers</em></div>
          </div>`;
      }
    },
  };
}

/* ============================================================ CLINIC == */

function buildClinic(el) {
  el.className = 'cl';
  el.innerHTML = `
    <div class="cl-room"></div>
    <div class="cl-desk"></div>
    <div class="cl-mon">
      <div class="hh">Bright Smile Dental · Today</div>
      ${[
        ['09:00', 'M. Alvarez · check-up', ''],
        ['09:30', '— cancelled —', 'COLLECT'],
        ['10:00', 'J. Reyes · filling', ''],
        ['10:30', '— cancelled —', 'COLLECT'],
        ['11:00', 'A. Patel · cleaning', ''],
      ].map(([tm, who, tag], i) => `<div class="row"><div>${tm}</div><div>${who}</div><div>${tag ? `<span class="tag">${tag}</span>` : ''}</div></div>`).join('')}
    </div>
    <div class="cl-person"><div class="h"></div><div class="b"></div></div>
    <div class="cl-plant"><i style="left:0;transform:rotate(-14deg)"></i><i style="left:48px;transform:rotate(6deg)"></i><i style="left:94px;transform:rotate(18deg)"></i></div>`;

  const person = el.querySelector('.cl-person');

  return {
    update(t, shot) {
      const local = t - shot.t0;
      // she is talking to someone in the room, not to a screen
      person.style.transform = `translateY(${Math.sin(local * 1.4) * 3}px)`;
      const mon = el.querySelector('.cl-mon');
      mon.style.filter = `brightness(${(1 + Math.sin(local * 0.6) * 0.02).toFixed(3)})`;
    },
  };
}

/* ========================================================== DESK DAY == */

function buildDeskDay(el) {
  el.className = 'desk';
  el.innerHTML = `
    <div class="desk-room" style="background:
      radial-gradient(70% 60% at 62% 30%, rgba(255,226,180,0.30) 0%, rgba(20,18,16,0) 72%),
      linear-gradient(#2a2118, #1a1512 55%, #0f0c0a)"></div>
    <div class="desk-window" style="background:linear-gradient(190deg,#ffe9c4,#f7c98a 42%,#e9a86a);filter:blur(12px);opacity:0.55;width:52%;height:70%"></div>
    <div class="desk-monitor" style="top:22%">
      <div class="glow"></div><div class="code"></div>
    </div>
    <div class="desk-person"><div class="head" style="background:#241a14;box-shadow:0 -3px 0 rgba(255,214,160,0.45)"></div>
      <div class="torso" style="background:#1a1410;box-shadow:inset 0 3px 0 rgba(255,214,160,0.30)"></div></div>
    <div class="desk-table"></div>
    <div class="coffee"></div>
    <div class="steam s1"></div><div class="steam s2"></div><div class="steam s3"></div>`;
  el.querySelector('.code').innerHTML = Array.from({ length: 8 })
    .map((_, i) => `<div><i style="width:${20 + hash(i) * 140}px;opacity:${0.35 + (i % 3) * 0.15}"></i></div>`).join('');

  const coffee = el.querySelector('.coffee');
  coffee.style.cssText = 'position:absolute;left:26%;bottom:17%;width:56px;height:64px;border-radius:4px 4px 22px 22px;background:linear-gradient(#f6f1e8,#d8cfc0);box-shadow:0 10px 20px rgba(0,0,0,0.5)';
  const steams = [...el.querySelectorAll('.steam')];
  steams.forEach((s, i) => {
    s.style.cssText = `position:absolute;left:${26 + 1.4 + i * 0.6}%;bottom:${24 + i * 0.4}%;width:8px;height:34px;
      border-radius:50%;background:rgba(255,255,255,0.22);filter:blur(6px)`;
  });

  return {
    update(t, shot) {
      const local = t - shot.t0;
      steams.forEach((s, i) => {
        const ph = (local * 0.5 + i * 0.33) % 1;
        s.style.bottom = `${23 + ph * 7}%`;
        s.style.opacity = (Math.sin(ph * Math.PI) * 0.5).toFixed(2);
      });
    },
  };
}

/* =========================================================== THEATER == */

function buildTheater(el) {
  el.className = 'scene3d';
  el.innerHTML = '<div class="th-stage"></div><div class="th-spot"></div>';
  const floor = h('div', 'th-floor');
  el.appendChild(floor);

  // rows of empty seats, receding
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 11; c++) {
      const s = h('div', 'seat');
      const sc = 1 - r * 0.12;
      s.style.left = `${50 + (c - 5) * 7.2 * sc}%`;
      s.style.top = `${58 + r * 8.4}%`;
      s.style.transform = `translate(-50%,-50%) scale(${sc})`;
      s.style.opacity = (0.9 - r * 0.12).toFixed(2);
      el.appendChild(s);
    }
  }

  return {
    update(t, shot) {
      const local = t - shot.t0;
      floor.style.transform = `rotateX(66deg) translateY(${Math.sin(local * 0.3) * 4}px)`;
    },
  };
}

/* ========================================================= GRAVEYARD == */

function buildGraveyard(el) {
  el.className = 'scene3d';
  el.innerHTML = '<div class="gr-floor"></div>';
  const names = ['app-01', 'app-02', 'app-03', 'app-04', 'app-05'];
  const stones = names.map((n, i) => {
    const s = h('div', 'stone');
    s.appendChild(h('span', '', n));
    const col = i % 3;
    const row = Math.floor(i / 3);
    s.style.left = `${50 + (col - 1) * 17 + (row ? 8 : 0)}%`;
    s.style.top = `${50 + row * 15}%`;
    s.style.transform = `translate(-50%,-50%) perspective(700px) rotateY(${(col - 1) * -9}deg) scale(${1 - row * 0.18})`;
    s.style.opacity = '0';
    el.appendChild(s);
    return s;
  });
  const fog = h('div', 'gr-fog');
  el.appendChild(fog);

  return {
    update(t, shot) {
      const local = t - shot.t0;
      stones.forEach((s, i) => {
        const a = clamp((local - 0.4 - i * 0.55) * 2);
        s.style.opacity = (a * (1 - i * 0.06)).toFixed(2);
        s.style.marginTop = `${(1 - a) * 40}px`;
      });
      fog.style.opacity = (0.6 + Math.sin(local * 0.5) * 0.2).toFixed(2);
    },
  };
}

/* ============================================================== MAZE == */

function buildMaze(el) {
  el.className = 'scene3d';
  el.style.background = 'radial-gradient(60% 50% at 50% 45%, #0d141d 0%, #050709 75%)';
  const wrap = h('div', 'mz-corridor');
  el.appendChild(wrap);

  // the same window, repeated, is the point
  for (let i = 0; i < 9; i++) {
    const w = h('div', 'win');
    const depth = i % 3;
    const side = Math.floor(i / 3);
    const sc = 1 - depth * 0.26;
    w.style.width = `${420 * sc}px`;
    w.style.height = `${280 * sc}px`;
    w.style.left = `${(side - 1) * 470 * sc}px`;
    w.style.top = `${-140 * sc + depth * 40}px`;
    w.style.transform = `translate(-50%,-50%) scale(${sc})`;
    w.style.opacity = (0.95 - depth * 0.25).toFixed(2);
    w.innerHTML = '<div class="bar"></div>' + Array.from({ length: 4 })
      .map(() => `<div class="ln" style="width:${40 + hash(i + 1) * 50}%"></div>`).join('');
    wrap.appendChild(w);
  }

  return {
    update(t, shot) {
      const local = t - shot.t0;
      wrap.style.transform = `translate(-50%,-50%) perspective(900px) rotateX(6deg) translateZ(${Math.sin(local * 0.4) * 30}px)`;
    },
  };
}

/* ============================================================== ROOM == */

function buildRoom(el) {
  el.className = 'scene3d';
  el.innerHTML = '<div class="rm-floor"></div>';
  const chairs = [];
  for (let i = 0; i < 24; i++) {
    const c = h('div', 'rm-chair');
    c.innerHTML = '<div class="s"></div><div class="b"></div>';
    const col = i % 6;
    const row = Math.floor(i / 6);
    const sc = 1 - row * 0.17;
    c.style.left = `${50 + (col - 2.5) * 15 * sc}%`;
    c.style.top = `${54 + row * 11}%`;
    c.style.transform = `translate(-50%,-50%) scale(${sc})`;
    c.style.opacity = '0';
    el.appendChild(c);
    chairs.push(c);
  }

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const fill = shot.fill === false ? 0 : clamp((local - 1.0) / 5);
      chairs.forEach((c, i) => {
        const a = clamp(fill * 26 - i);
        c.style.opacity = a.toFixed(2);
      });
    },
  };
}

export const SETS = {
  editor: buildEditor,
  email: buildEmail,
  reviews: buildReviews,
  loom: buildLoom,
  atai: buildAtai,
  whiteboard: buildWhiteboard,
  clinic: buildClinic,
  deskday: buildDeskDay,
  theater: buildTheater,
  graveyard: buildGraveyard,
  maze: buildMaze,
  room: buildRoom,
};
