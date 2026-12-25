/**
 * The shot table. One entry per picture on screen; `t0`/`t1` are seconds into
 * the master audio. This file is the edit — everything else is machinery.
 *
 * kinds:  image | type | board | ui | slate | stamp
 * every cue time is taken from the word-timed transcript, not from the script.
 */

export const CHAPTERS = [
  { t: 0, label: '00 · Cold open' },
  { t: 65.88, label: '01 · The looks clean bro economy' },
  { t: 164.1, label: '02 · The 30-day AI token casino' },
  { t: 357.6, label: '03 · Emma takes over' },
  { t: 379.4, label: '04 · Hiding behind the code' },
  { t: 557.3, label: '05 · The four-step escape plan' },
  { t: 852.6, label: '06 · Running the business' },
];

export const SHOTS = [
  /* ---------------------------------------------------- cold open ---- */
  {
    id: 'k-guy',
    t0: 0.0,
    t1: 2.18,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'THERE\u2019S A GUY', at: 0.05, cls: 'small' },
      { text: 'ON YOUR *FEED*', at: 1.38 },
    ],
  },
  {
    id: 'k-day34',
    t0: 2.18,
    t1: 5.48,
    kind: 'board',
    graph: 'counter',
    label: 'right now, posting',
    value: 34,
    land: 3.3,
    prefix: 'DAY ',
    caption: 'of building my AI SaaS',
    capAt: 5.5,
  },
  {
    id: 'k-saas',
    t0: 5.48,
    t1: 9.28,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'OF BUILDING MY', at: 5.98, cls: 'mid' },
      { text: '*AI SAAS*', at: 6.6, cls: 'mid', pop: true },
      { text: 'or *e-commerce* site', at: 8.14, cls: 'small' },
    ],
  },
  {
    id: 'k-checkfeed',
    t0: 9.28,
    t1: 11.34,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'JUST CHECK YOUR FEED', at: 9.32, cls: 'mid' },
      { text: 'AFTER WATCHING', at: 10.34, cls: 'small' },
    ],
  },
  {
    id: 'k-ifleave',
    t0: 11.34,
    t1: 14.56,
    kind: 'type',
    paper: true,
    trans: { in: 'flash' },
    lines: [
      { text: 'IF YOU LEAVE,', at: 11.5 },
      { text: 'WHO WILL WATCH', at: 12.32 },
      { text: 'THIS VIDEO?', at: 12.9, accent: 'pink' },
    ],
  },
  {
    id: 'k-14likes',
    t0: 14.56,
    t1: 18.06,
    kind: 'board',
    graph: 'counter',
    label: 'he\u2019s got',
    value: 14,
    land: 15.9,
    caption: 'three replies, all saying',
    capAt: 16.6,
  },
  {
    id: 'k-looksclean',
    t0: 18.06,
    t1: 19.46,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'LOOKS CLEAN, *BRO*', at: 18.1, pop: true, accent: 'pink' }],
  },
  {
    id: 'k-stripe',
    t0: 19.46,
    t1: 24.08,
    kind: 'board',
    graph: 'counter',
    label: 'and a stripe dashboard',
    value: 0,
    decimals: 2,
    prefix: '$',
    caption: 'flat since *October*',
    capAt: 21.4,
  },
  {
    id: 'k-tools',
    t0: 24.08,
    t1: 28.72,
    kind: 'board',
    graph: 'chips',
    label: 'if you are using',
    items: [
      { text: 'Cursor' },
      { text: 'Lovable' },
      { text: 'Bolt' },
      { text: 'anything at all' },
    ],
    stagger: 0.72,
  },
  {
    id: 'lie',
    t0: 28.72,
    t1: 31.88,
    kind: 'type',
    bg: 'grid',
    kicker: 'the pitch',
    lines: [
      { text: 'YOU\u2019VE BEEN SOLD', at: 28.9, cls: 'small' },
      { text: 'THE BIGGEST *LIE* IN TECH', at: 29.9, accent: 'pink', pop: true },
    ],
  },
  {
    id: 'lie-detail',
    t0: 31.88,
    t1: 34.96,
    kind: 'type',
    bg: 'stripe',
    lines: [
      { text: 'code fast \u2192 build in public', at: 32.1, cls: 'mono' },
      { text: 'and customers *magically* appear', at: 33.2, cls: 'small' },
    ],
  },

  { id: 'wont', t0: 34.96, t1: 37.24, kind: 'image', src: 'no-customers', move: 'push' },
  {
    id: 'wont-punch',
    t0: 37.24,
    t1: 38.34,
    kind: 'type',
    bg: 'grid',
    trans: { in: 'flash' },
    lines: [{ text: 'THEY *WON\u2019T*.', at: 37.26, cls: 'huge', accent: 'pink' }],
  },

  { id: 'startup', t0: 38.34, t1: 41.12, kind: 'image', src: 'effort-vs-results', move: 'pull' },
  {
    id: 'hobby',
    t0: 41.12,
    t1: 44.18,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'YOU HAVE', at: 41.2, cls: 'small' },
      { text: 'AN EXPENSIVE *HOBBY*', at: 41.9, accent: 'amber' },
    ],
  },
  { id: 'checks', t0: 44.18, t1: 47.04, kind: 'image', src: 'effort-vs-results', move: 'hold' },

  {
    id: 'next-12',
    t0: 47.04,
    t1: 53.18,
    kind: 'type',
    bg: 'grid',
    kicker: 'In the next',
    lines: [{ text: '12 MINUTES', at: 47.5, cls: 'huge' }],
    sub: 'why building in public is engineered to keep you at *zero*',
    subAt: 50.4,
  },

  {
    id: 'roadmap',
    t0: 53.18,
    t1: 59.5,
    kind: 'board',
    graph: 'steps',
    label: 'What we are breaking down',
    items: [
      { n: '01', text: 'The exact 30-day trap' },
      { n: '02', text: 'The four-step playbook' },
      { n: '03', text: 'The outreach script' },
    ],
    stagger: 0.9,
  },

  {
    id: 'script-tease',
    t0: 59.5,
    t1: 65.88,
    kind: 'ui',
    app: 'email',
    list: [
      { who: 'Summit Dental', subj: 'Re: appointment reminders', unread: true },
      { who: 'Northside Salon', subj: 'Re: your Sunday invoices', unread: true },
      { who: 'Bright Smiles', subj: 'Re: double bookings' },
    ],
    text:
      'Hi Dana — I saw you are still taking bookings by phone.\n\n' +
      'I built a small thing that stops double bookings at the front desk.\n\n' +
      'It takes 20 minutes to set up. Want me to do it for you?\n\n' +
      'Just reply yes and it is done.',
    cps: 30,
  },

  {
    id: 'part-one',
    t0: 65.88,
    t1: 71.0,
    kind: 'slate',
    num: 'Part one',
    title: 'THE LOOKS CLEAN\nBRO *ECONOMY*',
    sub: 'what building in public actually looks like',
  },

  { id: 'p1-feed', t0: 71.0, t1: 73.4, kind: 'image', src: 'feed-grid', move: 'driftL' },
  {
    id: 'p1-95',
    t0: 73.4,
    t1: 76.5,
    kind: 'board',
    graph: 'counter',
    label: 'Building in public, honestly',
    value: 95,
    suffix: '%',
    caption: 'of people, not of outcomes',
  },

  {
    id: 'p1-friday',
    t0: 76.5,
    t1: 80.08,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'IDEA ON *FRIDAY*', at: 76.9 },
      { text: 'SHIPPED BY *SUNDAY*', at: 78.7 },
    ],
  },

  { id: 'p1-prompt', t0: 80.08, t1: 86.22, kind: 'image', src: 'vibe-tools', move: 'orbit' },
  {
    id: 'p1-darkmode',
    t0: 86.22,
    t1: 89.0,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'ADD *DARK MODE*', at: 86.4 },
      { text: 'obviously', at: 87.6, cls: 'mono' },
    ],
    sub: 'nobody can use an app in light mode',
    subAt: 87.9,
  },

  { id: 'p1-record', t0: 89.0, t1: 94.24, kind: 'image', src: 'phone-feed', fit: 'phone', move: 'rise' },

  { id: 'p1-notifs', t0: 94.24, t1: 99.0, kind: 'image', src: 'comments-superclean', move: 'push' },
  { id: 'p1-stack', t0: 99.0, t1: 102.32, kind: 'image', src: 'comments-clean', move: 'hold' },
  { id: 'p1-feed2', t0: 102.32, t1: 106.0, kind: 'image', src: 'feed-grid', move: 'driftR' },
  {
    id: 'p1-dopamine',
    t0: 106.0,
    t1: 108.38,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: '*DOPAMINE*', at: 106.05, cls: 'huge', accent: 'lime' }],
  },

  {
    id: 'p1-sayit',
    t0: 108.38,
    t1: 115.02,
    kind: 'type',
    bg: 'grid',
    kicker: 'The part nobody says out loud',
    lines: [
      { text: 'YOUR CUSTOMERS', at: 110.4 },
      { text: 'ARE NOT ON', at: 112.0, cls: 'small' },
      { text: '*TECH TWITTER*', at: 112.9, accent: 'pink' },
    ],
  },

  {
    id: 'p1-test',
    t0: 115.02,
    t1: 118.2,
    kind: 'type',
    bg: 'glow',
    lines: [{ text: 'LET\u2019S *TEST* THIS.', at: 115.2 }],
  },
  {
    id: 'p1-dental',
    t0: 118.2,
    t1: 121.84,
    kind: 'type',
    bg: 'stripe',
    lines: [
      { text: 'AN APPOINTMENT REMINDER APP', at: 118.4, cls: 'small' },
      { text: 'for local *dental clinics*', at: 119.9, cls: 'small' },
    ],
  },
  {
    id: 'p1-ohio',
    t0: 121.84,
    t1: 126.36,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'A DENTIST IN OHIO', at: 122.4 },
      { text: 'IS NOT SCROLLING X', at: 124.0, cls: 'small' },
      { text: 'AT *MIDNIGHT*', at: 125.2, cls: 'small' },
    ],
  },
  {
    id: 'p1-supabase',
    t0: 126.36,
    t1: 133.12,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'DO THEY KNOW WHAT *SUPABASE* IS?', at: 126.6, cls: 'small' },
      { text: 'DO THEY CARE THAT *CLAUDE*', at: 129.6, cls: 'small' },
      { text: 'WROTE YOUR BACKEND?', at: 131.4, cls: 'small' },
    ],
  },
  {
    id: 'p1-no',
    t0: 133.12,
    t1: 136.4,
    kind: 'type',
    bg: 'grid',
    lines: [{ text: 'NO.', at: 133.3, cls: 'huge' }],
  },
  {
    id: 'p1-stamp',
    t0: 136.4,
    t1: 139.92,
    kind: 'stamp',
    src: 'no-customers',
    text: 'NOBODY CARES',
    sub: 'tech stack · dark mode · shipped in a weekend',
    delay: 0.12,
  },
  {
    id: 'p1-care',
    t0: 139.92,
    t1: 144.62,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'NOT YOUR TECH STACK.', at: 140.1, cls: 'small' },
      { text: 'NOT YOUR DARK MODE.', at: 141.6, cls: 'small' },
      { text: 'NOT YOUR *WEEKEND*.', at: 143.0, cls: 'small', accent: 'pink' },
    ],
  },
  {
    id: 'p1-cleanings',
    t0: 144.62,
    t1: 149.96,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'THEY WANT PATIENTS', at: 144.9, cls: 'small' },
      { text: 'TO STOP MISSING', at: 146.6, cls: 'small' },
      { text: '*9 A.M. CLEANINGS*', at: 148.2 },
    ],
  },
  { id: 'p1-updates', t0: 149.96, t1: 155.0, kind: 'image', src: 'feed-grid', move: 'driftL' },
];
