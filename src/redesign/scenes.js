/**
 * Scene builders for the redesign stage.
 *
 * Each scene mounts real DOM once and then positions itself from a
 * timestamp. Nothing animates on its own: no transitions, no rAF, no
 * random values. Two renders of the same timestamp are identical.
 */

import { SETS } from './sets.js';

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

/* ------------------------------------------------------------- FEED --- */

const POSTS = [
  { ini: 'MD', c: '#a78bfa', name: 'maya.dev', handle: '@maya_dev', time: '2h',
    body: 'shipped v0.34 — new dark mode, smoother onboarding. this is the one, i can feel it',
    likes: 7, replies: 1 },
  { ini: 'JK', c: '#5eead4', name: 'jake ships', handle: '@jakeships', time: '3h',
    body: 'day 48 of building in public. mrr: $0. motivation: gone. posting anyway',
    likes: 21, replies: 2 },
  { ini: 'B', c: '#6ea8ff', name: '@builder', handle: '@builder', time: '4h',
    key: true,
    body: 'day 34 of building my AI SaaS',
    likes: 14, replies: 3 },
  { ini: 'SD', c: '#fca5a5', name: 'shipping daily', handle: '@shippingdaily', time: '5h',
    body: 'week 3. pivoting. again. new repo, new me',
    likes: 3, replies: 0 },
  { ini: 'AP', c: '#fcd34d', name: 'appguy', handle: '@appguy', time: '6h',
    body: 'just crossed 100 signups across all four apps\n\nrevenue: $0',
    likes: 9, replies: 1 },
];

function icon(kind) {
  const d = {
    reply: 'M1.75 10c0-4.42 3.58-8 8.01-8h4.36a8.13 8.13 0 0 1 0 16.26l-8.05 4.46v-3.69h-.07A8.18 8.18 0 0 1 1.75 10zm8.01-6a6 6 0 0 0 0 12l.35-.01h1.76v2.3l5.09-2.81A6.13 6.13 0 0 0 20.12 10a6.13 6.13 0 0 0-6.13-6H9.76z',
    heart: 'M16.7 5.5c-1.22-.06-2.68.51-3.89 2.16l-.8 1.09-.81-1.09C9.98 6.01 8.53 5.44 7.3 5.5c-1.24.07-2.35.78-2.91 1.91-.55 1.12-.63 2.78.48 4.82 1.07 1.97 3.26 4.27 7.13 6.61 3.87-2.34 6.05-4.64 7.13-6.61 1.11-2.04 1.03-3.7.48-4.82-.56-1.13-1.67-1.84-2.91-1.91zm4.19 7.69c-1.35 2.48-4 5.12-8.38 7.67l-.5.3-.51-.3c-4.38-2.55-7.03-5.19-8.38-7.67-1.36-2.5-1.41-4.86-.51-6.67.89-1.79 2.65-2.91 4.6-3.01 1.65-.09 3.37.56 4.8 2.01 1.43-1.45 3.15-2.1 4.8-2.01 1.95.1 3.71 1.22 4.6 3.01.9 1.81.85 4.17-.52 6.67z',
    repost: 'M4.5 3.88l4.43 4.44-1.41 1.41L5.5 7.71v9.29h10v2H3.5V7.71L1.48 9.73.07 8.32 4.5 3.88zm15 16.24l-4.43-4.44 1.41-1.41 2.02 2.02V6.5h-10v-2h12v11.29l2.02-2.02 1.41 1.41-4.43 4.44z',
  };
  return `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="${d[kind]}"/></svg>`;
}

const EXTRA_POSTS = [
  { ini: 'LC', c: '#93c5fd', name: 'lena codes', handle: '@lenacodes', time: '7h',
    body: 'if one more person tells me to just ship faster i will ship faster and it will be worse', likes: 41, replies: 6 },
  { ini: 'RK', c: '#f9a8d4', name: 'rhea k', handle: '@rheak', time: '8h',
    body: 'my landing page converts at 0.4% and my mum says it looks professional', likes: 88, replies: 12 },
  { ini: 'TM', c: '#a3e635', name: 'tom makes', handle: '@tommakes', time: '9h',
    body: 'day 61. still no revenue. but the animation on the pricing toggle is now perfect', likes: 6, replies: 1 },
  { ini: 'NS', c: '#fbbf24', name: 'nadia ships', handle: '@nadiaships', time: '10h',
    body: 'four apps. four domains. four abandoned roadmaps. one stripe account with 0.00', likes: 33, replies: 4 },
  { ini: 'VG', c: '#c4b5fd', name: 'vibe guy', handle: '@vibeguy', time: '11h',
    body: 'spent 200 on tokens this month to build a tool that nobody has clicked', likes: 17, replies: 2 },
];

function buildFeed(el) {
  el.className = 'feed';
  const inner = h('div', 'feed-inner');
  el.appendChild(inner);

  const rail = h('div', 'feed-rail');
  rail.appendChild(h('div', 'rail-logo', 'X'));
  const RAIL_ICON = {
    Home: 'M12 1.7L2 10.4h3v10h6v-6h2v6h6v-10h3L12 1.7z',
    Explore: 'M10.25 3.75a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zm0-1.75a8.25 8.25 0 1 1 0 16.5 8.25 8.25 0 0 1 0-16.5zm5.9 14.15l4.3 4.3-1.2 1.2-4.3-4.3 1.2-1.2z',
    Notifications: 'M12 1.7a2 2 0 0 0-2 2v.6A6.4 6.4 0 0 0 5.6 10.6v5.1L4 18.2v1.1h16v-1.1l-1.6-2.5v-5.1A6.4 6.4 0 0 0 14 4.3v-.6a2 2 0 0 0-2-2zm-1.5 19.6h3a1.5 1.5 0 0 1-3 0z',
    Messages: 'M2 4.5h20v15H2v-15zm2 2.6v10.4h16V7.1l-8 5.2-8-5.2z',
    Bookmarks: 'M4 2.5h16v19L12 16.6 4 21.5v-19zm2 2v13.6l6-3.6 6 3.6V4.5H6z',
    Communities: 'M9 3.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm7.5 1a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM9 11c3.9 0 7 2 7 4.5v3H2v-3C2 13 5.1 11 9 11zm7.5.5c2.5 0 4.5 1.3 4.5 3.2v3.8h-4v-3.5c0-1.3-.5-2.5-1.4-3.4.3-.1.6-.1.9-.1z',
  };
  ['Home', 'Explore', 'Notifications', 'Messages', 'Bookmarks', 'Communities'].forEach((t, i) => {
    const item = h('div', `rail-item${i === 0 ? ' on' : ''}`);
    item.innerHTML = `<svg viewBox="0 0 24 24" width="23" height="23" fill="currentColor"><path d="${RAIL_ICON[t]}"/></svg>`;
    item.appendChild(h('span', null, t));
    rail.appendChild(item);
  });
  rail.appendChild(h('div', 'rail-post', 'Post'));
  inner.appendChild(rail);

  const col = h('div', 'feed-col');
  const head = h('div', 'feed-head');
  head.appendChild(h('div', 't', 'Home'));
  col.appendChild(head);
  const scroll = h('div', 'feed-scroll');
  col.appendChild(scroll);

  const rows = [];
  let keyEl = null;
  let keyLike = null;
  let keyReply = null;
  let keyLikeIcon = null;
  let keyReplies = null;

  [...POSTS, ...EXTRA_POSTS].forEach((p) => {
    const post = h('div', 'post');
    const pfp = h('div', 'pfp', p.ini);
    pfp.style.background = p.c;
    post.appendChild(pfp);

    const main = h('div');
    const who = h('div', 'who');
    who.appendChild(h('span', 'name', p.name));
    who.appendChild(h('span', 'handle', `${p.handle} · ${p.time}`));
    main.appendChild(who);
    const body = h('div', 'body', p.body);
    body.style.whiteSpace = 'pre-line';
    main.appendChild(body);

    if (p.key) {
      const shot = h('div', 'shot');
      const md = h('div', 'mini-dash');
      const row = h('div', 'row');
      row.appendChild(h('span', null, 'MRR · 90 DAYS'));
      row.appendChild(h('span', null, 'STRIPE'));
      md.appendChild(row);
      md.appendChild(h('div', 'big', '$0.00'));
      md.innerHTML += `<svg viewBox="0 0 300 70" preserveAspectRatio="none">
        <line x1="0" y1="66" x2="300" y2="66" stroke="#1f2733" stroke-width="1"/>
        <path d="M0,64 L300,63.4" stroke="#ff4d5e" stroke-width="2.5" fill="none"/></svg>`;
      shot.appendChild(md);
      main.appendChild(shot);
    }

    const acts = h('div', 'acts');
    const reply = h('span');
    reply.innerHTML = icon('reply');
    const rn = h('span', 'n', String(p.replies));
    reply.appendChild(rn);
    const like = h('span', 'like');
    like.innerHTML = icon('heart');
    const ln = h('span', 'n', String(p.likes));
    like.appendChild(ln);
    const rt = h('span');
    rt.innerHTML = icon('repost');
    rt.appendChild(h('span', 'n', ''));
    acts.appendChild(reply);
    acts.appendChild(rt);
    acts.appendChild(like);
    main.appendChild(acts);

    if (p.key) {
      keyReplies = h('div', 'key-replies');
      keyReplies.style.paddingTop = '8px';
      ['fireship.fan', 'ohio.dentist', 'indie.hacker'].forEach((who2, i) => {
        const r = h('div');
        r.style.cssText = 'display:flex;gap:10px;align-items:baseline;padding:5px 0;font-size:14px;color:#71767b;opacity:0';
        const b = h('b', null, who2);
        b.style.color = '#e7e9ea';
        r.appendChild(b);
        r.appendChild(h('span', null, ['looks clean bro', 'love the gradients', 'what stack?'][i]));
        keyReplies.appendChild(r);
      });
      main.appendChild(keyReplies);
      keyEl = post;
      keyLike = ln;
      keyReply = rn;
      keyLikeIcon = like;
    }

    post.appendChild(main);
    scroll.appendChild(post);
    rows.push(post);
  });

  inner.appendChild(col);

  const side = h('div', 'feed-side');
  const c1 = h('div', 'side-card');
  c1.appendChild(h('h4', null, 'Trending in tech'));
  ['#buildinpublic', '#indiehackers', '#vibecoding', '#saas'].forEach((t) => {
    const r = h('div', 'side-row');
    r.innerHTML = `<b>${t}</b> · 2,481 posts`;
    c1.appendChild(r);
  });
  side.appendChild(c1);
  const c2 = h('div', 'side-card');
  c2.appendChild(h('h4', null, 'Who to follow'));
  ['@fireship', '@levelsio', '@swyx'].forEach((t) => {
    const r = h('div', 'side-row');
    r.innerHTML = `<b>${t}</b><br><span style="font-size:13px">Follows you</span>`;
    c2.appendChild(r);
  });
  side.appendChild(c2);
  const c3 = h('div', 'side-card');
  c3.appendChild(h('h4', null, 'Your account'));
  const r3 = h('div', 'side-row');
  r3.innerHTML = '<b>@builder</b> · 412 followers<br><span style="color:#e05a72">Paying customers: 0</span>';
  c3.appendChild(r3);
  side.appendChild(c3);
  inner.appendChild(side);

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const p = clamp(local / (shot.t1 - shot.t0 + 0.001));

      // each return to the feed lands on a different post
      const a = Math.min(rows.length - 1, Math.max(0, shot.anchor ?? 2));
      const top = rows[a].offsetTop;
      scroll.style.transform = `translateY(${230 - top - local * 7}px)`;

      if (shot.mode === 'engage') {
        const likes = Math.round(lerp(0, 14, inv(1.0, 6.0, local)));
        keyLike.textContent = String(likes);
        keyLikeIcon.classList.toggle('liked', likes > 0);
        keyReply.textContent = String(Math.round(lerp(0, 3, inv(2.2, 7.5, local))));
        [...keyReplies.children].forEach((r, i) => {
          const a = inv(2.4 + i * 1.4, 3.2 + i * 1.4, local);
          r.style.display = a > 0 ? 'flex' : 'none';
          r.style.opacity = a.toFixed(3);
          r.style.transform = `translateX(${(1 - a) * 12}px)`;
        });
      }
    },
  };
}

/* ----------------------------------------------------------- STRIPE --- */

function buildStripe(el) {
  el.className = 'stripe';
  const bar = h('div', 'stripe-bar');
  bar.appendChild(h('div', 'stripe-logo', 'stripe'));
  bar.appendChild(h('div', 'stripe-search', 'Search payments, customers, invoices'));
  el.appendChild(bar);

  const body = h('div', 'stripe-body');
  const nav = h('div', 'stripe-nav');
  nav.appendChild(h('div', 'sec', 'Business'));
  ['Home', 'Balances', 'Transactions', 'Customers', 'Product catalogue', 'Payment links'].forEach((t, i) => {
    nav.appendChild(h('div', `item${t === 'Transactions' ? ' on' : ''}`, t));
  });
  nav.appendChild(h('div', 'sec', 'Revenue'));
  ['Payments', 'Billing', 'Reports'].forEach((t) => nav.appendChild(h('div', 'item', t)));
  body.appendChild(nav);

  const main = h('div', 'stripe-main');
  main.appendChild(h('div', 'stripe-h1', 'Payments'));
  main.appendChild(h('div', 'stripe-sub', 'All activity across app-one through app-five'));

  const cards = h('div', 'stripe-cards');
  [['Gross volume', '$0.00'], ['Net volume', '$0.00'], ['Successful payments', '0']].forEach(([k, v]) => {
    const c = h('div', 'stripe-card');
    c.appendChild(h('div', 'k', k));
    const val = h('div', 'v', v);
    val.style.color = '#1a1f36';
    c.appendChild(val);
    cards.appendChild(c);
  });
  main.appendChild(cards);

  const chart = h('div', 'stripe-chart');
  const hd = h('div', 'hd');
  hd.appendChild(h('div', 'ttl', 'Net volume'));
  const badge = h('div', 'badge', 'NO MOVEMENT SINCE OCTOBER');
  hd.appendChild(badge);
  chart.appendChild(hd);
  chart.innerHTML += `
    <svg viewBox="0 0 900 210" preserveAspectRatio="none" style="width:100%;height:210px;display:block;margin-top:10px">
      ${[0, 1, 2, 3, 4].map((i) => `<line x1="0" y1="${40 + i * 40}" x2="900" y2="${40 + i * 40}" stroke="#eef1f6" stroke-width="1"/>`).join('')}
      <path d="M0,196 L900,193.5" stroke="#e05a63" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="900" cy="193.5" r="5" fill="#e05a63"/>
    </svg>`;
  main.appendChild(chart);

  const table = h('div', 'stripe-table');
  const trh = h('div', 'tr h');
  ['Amount', 'Status', 'Customer', 'Date'].forEach((t) => trh.appendChild(h('div', null, t)));
  table.appendChild(trh);
  table.appendChild(h('div', 'stripe-empty', 'No payments yet. Once someone pays you, it shows up here.'));
  main.appendChild(table);

  body.appendChild(main);
  el.appendChild(body);

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const p = clamp(local / (shot.t1 - shot.t0 + 0.001));
      // the badge breathes once, so the eye lands on the failure
      const gl = 0.85 + 0.15 * Math.sin(local * 7.5);
      badge.style.opacity = gl.toFixed(3);
    },
  };
}

/* -------------------------------------------------------------- DESK --- */

function mountDesk(root) {
  root.innerHTML = `
    <div class="desk-room"></div>
    <div class="desk-window"></div>
    <div class="desk-lamp"></div>
    <div class="desk-monitor">
      <div class="glow"></div>
      <div class="code"></div>
    </div>
    <div class="desk-person"><div class="head"></div><div class="torso"></div></div>
    <div class="desk-table"></div>
    <div class="desk-props"></div>`;

  const code = root.querySelector('.code');
  code.innerHTML = [
    'const charge = await stripe.charges.create({',
    '  amount: 2900, currency: "usd",',
    '  customer: req.body.customer,',
    '});',
    'if (!charge) throw new Error("declined");',
  ].map((l, i) => `<div><i style="width:${18 + hash(i) * 120}px;opacity:${0.35 + (i % 3) * 0.15}"></i></div>`).join('');

  for (let i = 0; i < 14; i++) {
    const b = h('div', 'bokeh');
    const sz = 6 + hash(i * 3.1) * 16;
    b.style.width = `${sz}px`;
    b.style.height = `${sz}px`;
    b.style.left = `${hash(i * 7.7) * 44}%`;
    b.style.top = `${8 + hash(i * 9.3) * 50}%`;
    b.style.opacity = (0.12 + hash(i * 2.2) * 0.28).toFixed(2);
    root.appendChild(b);
  }

  return {
    monitor: root.querySelector('.desk-monitor'),
    person: root.querySelector('.desk-person'),
  };
}

const DESK_LOOKS = {
  night: {
    room: 'radial-gradient(74% 60% at 50% 46%, rgba(120,160,220,0.42) 0%, rgba(6,8,13,0) 74%), linear-gradient(#04050a,#070a11 60%,#04050a)',
    rain: true, screen: 'code', cans: 0, papers: 0, slump: 0, glow: 'rgba(110,168,255,0.26)',
  },
  late: {
    room: 'radial-gradient(60% 46% at 50% 52%, rgba(90,120,180,0.26) 0%, rgba(3,4,7,0) 70%), linear-gradient(#020305,#05070c 60%,#020305)',
    rain: true, screen: 'zero', cans: 3, papers: 0, slump: 14, glow: 'rgba(90,140,220,0.18)',
  },
  dawn: {
    room: 'radial-gradient(70% 60% at 74% 30%, rgba(255,196,140,0.46) 0%, rgba(20,16,12,0) 70%), linear-gradient(#2a2018,#1c1611 60%,#120e0a)',
    rain: false, screen: 'code', cans: 0, papers: 2, slump: 0, glow: 'rgba(255,190,130,0.22)',
  },
  messy: {
    room: 'radial-gradient(66% 54% at 44% 48%, rgba(110,150,210,0.34) 0%, rgba(5,7,11,0) 72%), linear-gradient(#04060a,#0a0d14 60%,#04060a)',
    rain: true, screen: 'zero', cans: 1, papers: 5, slump: 6, glow: 'rgba(110,168,255,0.22)',
  },
  dark: {
    room: 'radial-gradient(48% 40% at 50% 50%, rgba(60,80,120,0.18) 0%, rgba(2,3,4,0) 68%), linear-gradient(#020304,#04050a 65%,#020304)',
    rain: false, screen: 'off', cans: 2, papers: 1, slump: 10, glow: 'rgba(60,90,140,0.10)',
  },
  work: {
    room: 'radial-gradient(80% 64% at 50% 44%, rgba(140,180,240,0.50) 0%, rgba(8,10,16,0) 72%), linear-gradient(#060810,#0b111c 58%,#05070c)',
    rain: false, screen: 'code', cans: 0, papers: 0, slump: 0, glow: 'rgba(140,190,255,0.34)',
  },
};

const DESK_VARIANTS = Object.keys(DESK_LOOKS);

function buildDesk(el) {
  el.className = 'desk';
  const { monitor, person } = mountDesk(el);
  const room = el.querySelector('.desk-room');
  const win = el.querySelector('.desk-window');
  const props = el.querySelector('.desk-props');
  const code = el.querySelector('.code');
  let current = null;

  function apply(variant) {
    const look = DESK_LOOKS[variant] || DESK_LOOKS.night;
    if (current === variant) return;
    current = variant;

    room.style.background = look.room;
    monitor.style.boxShadow = `0 0 150px 46px ${look.glow}, 0 40px 80px rgba(0,0,0,0.7)`;

    if (look.rain) {
      win.style.background = 'linear-gradient(190deg, #0a1220 0%, #101c2e 42%, #0a1120 100%)';
      win.style.filter = 'blur(2px)';
      win.style.opacity = '0.85';
    } else {
      win.style.background = 'linear-gradient(190deg, #ffd9a8 0%, #f0a86a 46%, #c97a4a 100%)';
      win.style.filter = 'blur(14px)';
      win.style.opacity = '0.5';
    }

    if (look.screen === 'off') {
      code.innerHTML = '';
      code.style.opacity = '0';
      monitor.style.background = 'linear-gradient(160deg, #0a0d13, #06080c)';
    } else if (look.screen === 'zero') {
      code.style.opacity = '1';
      monitor.style.background = 'linear-gradient(160deg, #16202e, #0b1018)';
      code.innerHTML = [
        '<div style="font-family:Inter;font-size:13px;letter-spacing:.18em;color:#5b6472">STRIPE · LAST 90 DAYS</div>',
        '<div style="font-family:Inter;font-weight:800;font-size:64px;color:#fff;margin-top:10px">$0.00</div>',
        '<div style="height:3px;background:#ff4d5e;margin-top:26px;border-radius:2px"></div>',
      ].join('');
      code.style.fontSize = '13px';
    } else {
      code.style.opacity = '1';
      monitor.style.background = 'linear-gradient(160deg, #16202e, #0b1018)';
    }

    props.innerHTML = '';
    for (let i = 0; i < look.cans; i++) {
      const can = h('div');
      can.style.cssText = `position:absolute;left:${18 + i * 7}%;bottom:${16 + (i % 2) * 1.4}%;
        width:26px;height:52px;border-radius:3px;background:linear-gradient(90deg,#2c3440,#4a5666 40%,#232a34);
        box-shadow:0 8px 16px rgba(0,0,0,0.5)`;
      props.appendChild(can);
    }
    for (let i = 0; i < look.papers; i++) {
      const sheet = h('div');
      sheet.style.cssText = `position:absolute;left:${40 + hash(i * 3.3) * 34}%;bottom:${17 + hash(i * 5.1) * 3}%;
        width:${90 + hash(i) * 60}px;height:${60 + hash(i * 2) * 40}px;border-radius:2px;
        background:linear-gradient(150deg,#e8e2d6,#c9c1b2);opacity:.85;
        transform:rotate(${(hash(i * 7.7) - 0.5) * 26}deg);box-shadow:0 6px 14px rgba(0,0,0,0.45)`;
      props.appendChild(sheet);
    }
    person.style.transform = `translateX(-50%) translateY(${look.slump}px)`;
  }

  return {
    update(t, shot) {
      const local = t - shot.t0;
      apply(shot.variant || 'night');
      const look = DESK_LOOKS[shot.variant || 'night'];
      monitor.style.filter = `brightness(${(1 + Math.sin(local * 1.6) * 0.03).toFixed(3)})`;
      if (look.slump) {
        person.style.transform = `translateX(-50%) translateY(${look.slump + Math.sin(local * 0.9) * 2}px)`;
      } else {
        person.style.transform = `translateX(-50%) translateY(${Math.sin(local * 0.9) * 2}px)`;
      }
    },
  };
}

export { DESK_VARIANTS };

/* ----------------------------------------------------------- HANDOFF --- */

function buildHandoff(el) {
  el.className = 'handoff';

  // the desk is frozen behind the joke, so the cut does not feel like a card
  const freeze = h('div', 'freeze');
  mountDesk(freeze);
  el.appendChild(freeze);

  el.appendChild(h('div', 'scan'));

  const wrap = h('div', 'slate-wrap');
  const plate = h('div', 'plate dead');
  plate.appendChild(h('div', 'role', 'NARRATOR'));
  const who = h('div', 'who', 'JANE');
  plate.appendChild(who);
  const stroke = h('div', 'stroke');
  plate.appendChild(stroke);
  wrap.appendChild(plate);
  el.appendChild(wrap);

  const note = h('div', 'dead-note', 'CONNECTION LOST');
  el.appendChild(note);

  const tear = h('div', 'tear');
  el.appendChild(tear);
  for (let i = 0; i < 9; i++) {
    const b = h('i');
    b.style.top = `${i * 120 + 60}px`;
    b.style.height = '2px';
    b.style.background = 'rgba(255,255,255,0.85)';
    tear.appendChild(b);
  }

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const dead = shot.phase === 'dead';

      // freeze + drain the colour out of the picture
      freeze.style.filter = `grayscale(${clamp(local * 2.2).toFixed(2)}) brightness(${(1 - 0.55 * clamp(local)).toFixed(2)}) contrast(1.05)`;
      freeze.style.transform = `scale(${lerp(1.07, 1.11, clamp(local / 12)).toFixed(3)})`;
      freeze.style.transformOrigin = '50% 55%';

      const tearAmt = dead ? 1 - clamp(local / 0.5) : 0;
      [...tear.children].forEach((band, i) => {
        band.style.transform = `translateX(${(hash(i) - 0.5) * 300 * tearAmt}px)`;
        band.style.opacity = (tearAmt * 0.9).toFixed(2);
      });

      if (dead) {
        const draw = clamp((local - 0.2) / 0.45);
        stroke.style.opacity = '1';
        stroke.style.width = `calc(${draw * 100}% - 60px)`;
        stroke.style.left = '30px';
        note.style.opacity = clamp((local - 0.45) * 3).toFixed(2);
        note.textContent = 'CONNECTION LOST';
        note.style.color = 'rgba(255,77,94,0.9)';
        who.style.color = '#7d8697';
      } else {
        const back = clamp((local - 1.3) / 0.5);
        stroke.style.width = `calc(${(1 - back) * 100}% - 60px)`;
        stroke.style.opacity = back >= 1 ? '0' : '1';
        note.style.opacity = (1 - clamp(local * 2.5)).toFixed(2);
        note.textContent = 'CONNECTION LOST';

        const swap = clamp((local - 3.2) / 0.4);
        if (swap > 0) {
          who.textContent = 'EMMA';
          plate.classList.remove('dead');
          plate.style.borderColor = 'rgba(110,168,255,0.6)';
          who.style.color = '#ffffff';
          note.textContent = 'SAME STORY · DIFFERENT AGENT';
          note.style.color = 'rgba(110,168,255,0.95)';
          note.style.opacity = clamp((swap - 0.5) * 3).toFixed(2);
        } else {
          who.style.color = back > 0.5 ? '#ffffff' : '#7d8697';
          plate.classList.toggle('dead', back < 0.6);
        }
        plate.style.transform = `translateX(${((1 - ease(clamp(local / 0.45))) * 50).toFixed(1)}px)`;
      }
    },
  };
}

/* ------------------------------------------------------------- TITLE --- */

function buildTitle(el) {
  el.className = 'title';
  const inner = h('div', 'inner');
  const kicker = h('div', 'kicker', '');
  const big = h('div', 'big', '');
  const rule = h('div', 'rule', '');
  inner.appendChild(kicker);
  inner.appendChild(big);
  inner.appendChild(rule);
  el.appendChild(inner);

  return {
    update(t, shot) {
      const local = t - shot.t0;
      kicker.textContent = shot.kicker || '';
      big.textContent = shot.text || '';
      const a = clamp(local / 0.45);
      const y = (1 - ease(a)) * 26;
      inner.style.opacity = a.toFixed(3);
      inner.style.transform = `translateY(${y}px)`;
      rule.style.width = `${40 + ease(clamp(local / 0.8)) * 80}px`;
    },
  };
}

/* ------------------------------------------------------------ CASINO --- */

function buildCasino(el) {
  el.className = 'casino';
  el.innerHTML = '<div class="space"></div><div class="cone"></div>';

  const table = h('div', 'table');
  table.appendChild(h('div', 'felt'));
  table.appendChild(h('div', 'inlay'));
  table.appendChild(h('div', 'deck'));
  const cards = [
    { x: -150, y: -330, r: -14 },
    { x: -70, y: -370, r: 6 },
    { x: 10, y: -320, r: 24 },
  ];
  cards.forEach((c) => {
    const card = h('div', 'card');
    card.style.transform = `translate(-50%,-50%) translate(${c.x}px,${c.y}px) rotate(${c.r}deg)`;
    table.appendChild(card);
  });
  const glass = h('div', 'glass');
  glass.style.transform = 'translate(-50%,-50%) translate(430px,-330px)';
  table.appendChild(glass);

  const chips = [];
  const makeChip = (cls, label) => {
    const c = h('div', `chip ${cls}`, label);
    table.appendChild(c);
    return c;
  };
  for (let i = 0; i < 7; i++) chips.push({ node: makeChip('red', 'TOK'), side: 'player', i });
  for (let i = 0; i < 16; i++) {
    const c = { node: makeChip('blue', 'TOK'), side: 'house', i };
    c.node.style.opacity = '0';
    chips.push(c);
  }
  const circle = h('div', 'inlay');
  circle.style.cssText = 'position:absolute;left:50%;top:50%;width:340px;height:340px;margin:-170px 0 0 -470px;border-radius:50%;border:3px dashed rgba(214,178,110,0.28)';
  table.appendChild(circle);
  el.appendChild(table);

  const hud = h('div', 'hud');
  const mk = (k, color) => {
    const s2 = h('div', 'stat');
    s2.appendChild(h('div', 'k', k));
    const v = h('div', 'v', '');
    v.style.color = color;
    s2.appendChild(v);
    hud.appendChild(s2);
    return v;
  };
  const spentEl = mk('TOKENS SPENT', '#ffb454');
  const revEl = mk('REVENUE', '#ff4d5e');
  el.appendChild(hud);

  const motes = [];
  for (let i = 0; i < 12; i++) {
    const m = h('div', 'mote');
    el.appendChild(m);
    motes.push(m);
  }

  const PLAYER = { x: -330, y: 150 };
  const HOUSE = { x: 300, y: -120 };

  return {
    update(t, shot) {
      const local = t - shot.t0;
      const dur = shot.t1 - shot.t0 + 0.001;

      // a slow arc so the table reads as a volume, not a backdrop
      const arc = lerp(0, 1, clamp(local / dur));
      el.style.perspectiveOrigin = `${44 + arc * 12}% 42%`;
      table.style.transform = `rotateX(62deg) rotateZ(${lerp(-5, 5, arc).toFixed(2)}deg)`;

      chips.forEach((c) => {
        if (c.side === 'player') {
          if (c.i === 6) {
            // the last chip never leaves
            c.node.style.transform = `translate(-50%,-50%) translate(${PLAYER.x}px,${PLAYER.y}px)`;
            c.node.style.opacity = '1';
            return;
          }
          const start = 3.5 + c.i * 2.4;
          const p = ease(clamp((local - start) / 1.7));
          const x = lerp(PLAYER.x, HOUSE.x, p);
          const y = lerp(PLAYER.y - c.i * 3, HOUSE.y + c.i * 4, p) - Math.sin(p * Math.PI) * 90;
          c.node.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`;
          c.node.style.opacity = p > 0.97 ? '0' : '1';
        } else {
          const a = clamp((local - (4.4 + c.i * 1.75)) / 0.5);
          const x = HOUSE.x + (hash(c.i * 3.7) - 0.5) * 46;
          const y = HOUSE.y + c.i * 7.2;
          c.node.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px)`;
          c.node.style.opacity = a.toFixed(2);
        }
      });

      spentEl.textContent = `$${Math.round(lerp(0, 211, inv(3.0, 26.0, local)))}`;
      revEl.textContent = '$0.00';

      motes.forEach((m, i) => {
        const ph = (local * 0.3 + hash(i * 5.5)) % 1;
        m.style.left = `${14 + hash(i * 2.1) * 72}%`;
        m.style.top = `${70 - ph * 44}%`;
        m.style.opacity = (Math.sin(ph * Math.PI) * 0.7).toFixed(2);
      });
    },
  };
}

export const SCENES = {
  feed: buildFeed,
  stripe: buildStripe,
  desk: buildDesk,
  handoff: buildHandoff,
  title: buildTitle,
  casino: buildCasino,
  ...SETS,
};
