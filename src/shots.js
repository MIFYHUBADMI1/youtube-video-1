/**
 * The shot table. One entry per picture on screen; `t0`/`t1` are seconds into
 * the master audio. This file is the edit — everything else is machinery.
 *
 * kinds:  image | type | board | ui | slate | stamp
 * every cue time is taken from the word-timed transcript, not from the script.
 */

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
  { id: 'k-day34', t0: 2.18, t1: 5.48, kind: 'image', src: 'feed-day34', move: 'pushIn' },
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
  { id: 'k-14likes', t0: 14.56, t1: 18.06, kind: 'image', src: 'likes-14', move: 'driftL' },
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
    kind: 'editorial',
    src: 'stripe-zero',
    zoom: 1.22,
    focus: '50% 40%',
    kicker: 'stripe \u00b7 last 30 days',
    lines: [{ text: 'Gross volume *$0.00*', at: 20.0 }],
    body: 'No new customers. No new charges. The last movement on this account was in *October*.',
  },
  {
    id: 'k-tools',
    t0: 24.08,
    t1: 28.72,
    kind: 'logos',
    kicker: 'if you are using',
    items: [
      { src: 'cursor', bg: '#0c0c0f', at: 24.9 },
      { src: 'lovable', bg: '#ffffff', at: 25.6 },
      { src: 'bolt', fit: 'cover', at: 26.3 },
      { text: 'anything at all', at: 27.0 },
    ],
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

  { id: 'wont', t0: 34.96, t1: 37.24, kind: 'type', bg: 'grid',
    lines: [{ text: 'CUSTOMERS WILL *MAGICALLY*', at: 35.3, cls: 'mid' },
            { text: 'SHOW UP', at: 36.0, cls: 'mid' }] },
  {
    id: 'wont-punch',
    t0: 37.24,
    t1: 38.34,
    kind: 'type',
    bg: 'grid',
    trans: { in: 'flash' },
    lines: [{ text: 'THEY *WON\u2019T*.', at: 37.26, cls: 'huge', accent: 'pink' }],
  },

  /* ------------------------------------------- the thesis, cinematic ---- */
  { id: 'p2-hobby', t0: 38.34, t1: 41.12, kind: 'image', src: 'p02-revenue-zero', move: 'pushIn' },
  {
    id: 'p2-hobby-type',
    t0: 41.12,
    t1: 43.94,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'BROKE DEVELOPERS', at: 41.54, cls: 'mid' },
      { text: 'CLAPPING AT EACH OTHER', at: 42.84, cls: 'mid' },
    ],
  },

  /* the subscription checks leave your account whether or not anyone buys */
  { id: 'p2-bills', t0: 43.94, t1: 47.04, kind: 'image', src: 'p02-engineered', move: 'driftR' },

  {
    id: 'p2-roadmap',
    t0: 47.04,
    t1: 53.18,
    kind: 'type',
    bg: 'grid',
    kicker: 'the next 12 minutes',
    lines: [
      { text: 'WHY IT\u2019S *ENGINEERED*', at: 48.78 },
      { text: 'TO KEEP YOU AT *ZERO*', at: 51.44 },
    ],
  },
  {
    id: 'p2-trap',
    t0: 53.18,
    t1: 58.34,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'THE EXACT', at: 54.12, cls: 'mid' },
      { text: '*30-DAY TRAP*', at: 54.98, cls: 'huge', accent: 'pink' },
    ],
    sub: 'almost every AI builder falls into',
    subAt: 56.06,
  },
  {
    id: 'p2-playbook',
    t0: 58.34,
    t1: 62.26,
    kind: 'type',
    bg: 'grid',
    paper: true,
    lines: [
      { text: 'THE FOUR-STEP *PLAYBOOK*', at: 58.68 },
      { text: 'and the exact outreach script', at: 60.8, cls: 'small' },
    ],
  },
  {
    id: 'p2-script',
    t0: 62.26,
    t1: 65.88,
    kind: 'type',
    bg: 'stripe',
    kicker: 'the script',
    lines: [
      { text: 'to get strangers to', at: 62.36, cls: 'mono' },
      { text: 'PULL OUT THEIR *CARD*', at: 64.36, cls: 'mid', accent: 'pink' },
    ],
  },

  /* ------------------------------------------------ part one, slate ---- */
  {
    id: 'part-one',
    t0: 65.88,
    t1: 69.96,
    kind: 'slate',
    num: 'Part one',
    title: 'THE LOOKS CLEAN\nBRO *ECONOMY*',
    sub: 'what building in public actually looks like',
  },
  {
    id: 'p3-95',
    t0: 69.96,
    t1: 75.4,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'WHAT IT ACTUALLY', at: 70.62 },
      { text: '*LOOKS LIKE*', at: 72.4, accent: 'pink' },
    ],
    sub: 'for *95%* of people',
    subAt: 73.62,
  },

  /* friday idea, sunday app */
  {
    id: 'p3-weekend',
    t0: 75.4,
    t1: 80.62,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'FRIDAY NIGHT: AN *IDEA*', at: 76.46 },
      { text: 'SUNDAY: A WHOLE *APP*', at: 78.72 },
    ],
  },

  /* polish the buttons, tweak the spacing */
  {
    id: 'p3-polish',
    t0: 80.62,
    t1: 84.58,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'POLISH THE *BUTTONS*', at: 81.88, cls: 'mid' },
      { text: 'TWEAK THE *SPACING*', at: 83.24, cls: 'mid' },
    ],
  },
  {
    id: 'p3-darkmode',
    t0: 84.58,
    t1: 90.18,
    kind: 'type',
    bg: 'grid',
    paper: true,
    lines: [
      { text: 'ADD *DARK MODE*', at: 84.96 },
      { text: 'because *light mode* is unusable', at: 87.14, cls: 'small' },
    ],
  },

  /* the 15-second video, and the wait */
  {
    id: 'p3-video',
    t0: 90.18,
    t1: 95.84,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'A SLICK *15-SECOND* VIDEO', at: 91.56 },
      { text: 'posted, then *wait*', at: 93.9, cls: 'small' },
    ],
  },
  {
    id: 'p3-notifs',
    t0: 95.84,
    t1: 99.78,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: '10 MINUTES LATER', at: 96.76, cls: 'mono' },
      { text: '*NOTIFICATIONS*', at: 98.38, cls: 'mid' },
    ],
  },
  {
    id: 'p3-quotes',
    t0: 99.78,
    t1: 104.92,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: '\u201cFIRE *UI!*\u201d', at: 99.78 },
      { text: '\u201cLOVE THE *GRADIENTS*, BRO!\u201d', at: 101.48 },
      { text: '\u201cWHAT *STACK*?\u201d', at: 103.14 },
    ],
  },
  {
    id: 'p3-dopamine',
    t0: 104.92,
    t1: 110.58,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'A MASSIVE HIT OF', at: 105.84, cls: 'mid' },
      { text: '*DOPAMINE*', at: 106.74, cls: 'huge', accent: 'pink', pop: true },
    ],
    sub: 'you feel like you\u2019re in *Silicon Valley*',
    subAt: 108.5,
  },

  /* the turn */
  {
    id: 'p3-outloud',
    t0: 110.58,
    t1: 114.22,
    kind: 'type',
    bg: 'stripe',
    lines: [
      { text: 'THE PART NOBODY', at: 111.64, cls: 'small' },
      { text: 'SAYS *OUT LOUD*', at: 112.9 },
    ],
  },
  { id: 'p3-echochamber', t0: 114.22, t1: 120.24, kind: 'image', src: 'p03-echo-chamber', move: 'pushIn' },
  {
    id: 'p3-test',
    t0: 120.24,
    t1: 121.84,
    kind: 'type',
    bg: 'grid',
    trans: { in: 'flash' },
    lines: [{ text: 'LET\u2019S *TEST* THIS.', at: 120.4, cls: 'huge' }],
  },

  /* the dentist in ohio */
  {
    id: 'p3-clinics',
    t0: 121.84,
    t1: 126.36,
    kind: 'type',
    bg: 'glow',
    kicker: 'an appointment reminder app',
    lines: [{ text: 'FOR LOCAL *DENTAL CLINICS*', at: 122.78, cls: 'mid' }],
  },
  {
    id: 'p3-dentist',
    t0: 126.36,
    t1: 127.82,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'A BUSY DENTIST IN *OHIO*', at: 126.4, cls: 'mid' }],
  },
  {
    id: 'p3-scrolling',
    t0: 127.82,
    t1: 132.62,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'SCROLLING X AT *MIDNIGHT*', at: 128.12, cls: 'mid' },
      { text: 'looking at your *Tailwind*?', at: 130.3, cls: 'small' },
    ],
  },
  {
    id: 'p3-supabase',
    t0: 132.62,
    t1: 138.34,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'DO THEY KNOW WHAT', at: 133.12, cls: 'small' },
      { text: '*SUPABASE* IS?', at: 133.38 },
      { text: 'DO THEY CARE *CLAUDE* WROTE IT?', at: 135.66, cls: 'small' },
    ],
  },
  {
    id: 'p3-no',
    t0: 138.34,
    t1: 139.28,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: '*NO.*', at: 138.4, cls: 'huge', accent: 'pink', pop: true }],
  },
  {
    id: 'p3-dontcare',
    t0: 139.28,
    t1: 146.62,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'NOT YOUR *STACK*', at: 140.34 },
      { text: 'NOT YOUR *DARK MODE*', at: 142.2 },
      { text: 'NOT YOUR *WEEKEND*', at: 144.96 },
    ],
  },
  {
    id: 'p3-cleanings',
    t0: 146.62,
    t1: 151.78,
    kind: 'type',
    bg: 'glow',
    paper: true,
    lines: [
      { text: 'THEY WANT NO MISSED', at: 147.9, cls: 'small' },
      { text: '9 A.M. *CLEANINGS*', at: 148.46 },
    ],
  },
  {
    id: 'p3-updates',
    t0: 151.78,
    t1: 156.28,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'POSTING *PRODUCT UPDATES*', at: 152.24 },
      { text: 'to a feed full of *other developers*', at: 154.34, cls: 'small' },
    ],
  },
  {
    id: 'p3-talentshow',
    t0: 156.28,
    t1: 159.22,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'A *TALENT SHOW*', at: 156.3 },
      { text: 'for an audience that will', at: 157.3, cls: 'small' },
      { text: '*NEVER BUY A TICKET*', at: 158.14, accent: 'pink' },
    ],
  },
  {
    id: 'p3-applause',
    t0: 159.22,
    t1: 164.1,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'REAL PROGRESS', at: 160.36, cls: 'mid' },
      { text: 'FOR *CHEAP APPLAUSE*', at: 162.04, cls: 'mid', accent: 'pink' },
    ],
  },

  /* ---------------------------------------------- part two, the casino ---- */
  {
    id: 'part-two',
    t0: 164.1,
    t1: 168.06,
    kind: 'slate',
    num: 'Part two',
    title: 'THE 30-DAY\nAI TOKEN *CASINO*',
    sub: 'a cycle that pays everyone but you',
  },
  { id: 'p4-casino', t0: 168.06, t1: 171.08, kind: 'image', src: 'p04-casino', move: 'pushIn' },
  {
    id: 'p4-luck',
    t0: 171.08,
    t1: 173.42,
    kind: 'type',
    bg: 'grid',
    trans: { in: 'flash' },
    lines: [{ text: 'THIS ISN\u2019T *BAD LUCK*', at: 171.1, cls: 'mid' }],
  },
  { id: 'p4-incentives', t0: 173.42, t1: 177.24, kind: 'image', src: 'p02-incentives', move: 'pushIn' },
  {
    id: 'p4-algos',
    t0: 177.24,
    t1: 184.08,
    kind: 'type',
    bg: 'grid',
    kicker: 'social media',
    lines: [{ text: 'ALGORITHMS LOVE *HUSTLE POSTS*', at: 178.96 }],
    sub: 'because they get engagement from *other builders*',
    subAt: 182.84,
  },
  {
    id: 'p4-platforms',
    t0: 184.08,
    t1: 188.1,
    kind: 'logos',
    kicker: 'and the AI coding platforms?',
    title: 'THEY *WIN BIGGEST*',
    items: [
      { src: 'cursor', bg: '#0c0c0f', at: 184.5 },
      { src: 'bolt', fit: 'cover', at: 184.72 },
      { src: 'lovable', bg: '#ffffff', at: 184.94 },
      { src: 'antigravity', bg: '#000000', at: 185.16 },
      { src: 'replit', bg: '#ffffff', at: 185.38 },
    ],
    note: 'your token bill is their revenue',
    noteAt: 186.9,
  },
  {
    id: 'p4-pitch',
    t0: 188.1,
    t1: 194.16,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: '\u201cANYONE CAN BUILD A', at: 189.84, cls: 'small' },
      { text: 'MILLION-DOLLAR *SAAS*', at: 191.18 },
      { text: 'before *Monday* morning\u201d', at: 192.84, cls: 'small' },
    ],
  },

  /* the whole board, then each week in turn */
  { id: 'p4-map', t0: 194.16, t1: 197.94, kind: 'image', src: 'p04-trap', move: 'pushIn' },
  {
    id: 'p4-week1',
    t0: 197.94,
    t1: 201.66,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'WEEK 1', at: 198.0, cls: 'mono' },
      { text: 'BUILD *APP 1*', at: 199.24 },
    ],
    sub: 'and you\u2019re *hyped*',
    subAt: 200.78,
  },
  {
    id: 'p4-post',
    t0: 201.66,
    t1: 204.98,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'POST IT ON *X*', at: 201.84, cls: 'mid' },
      { text: 'drop it in *two subreddits*', at: 203.58, cls: 'small' },
    ],
  },
  {
    id: 'p4-clicks',
    t0: 204.98,
    t1: 207.64,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: '40 *CLICKS*', at: 205.08, cls: 'huge' },
      { text: 'and *zero* sign-ups', at: 206.2, cls: 'mid' },
    ],
  },
  {
    id: 'p4-week2',
    t0: 207.64,
    t1: 213.0,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'WEEK 2', at: 208.58, cls: 'mono' },
      { text: 'INSTEAD OF TALKING', at: 210.02, cls: 'mid' },
      { text: 'TO *ONE BUYER*', at: 211.78, cls: 'mid' },
    ],
  },
  {
    id: 'p4-ui',
    t0: 213.0,
    t1: 214.82,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'SO THE *UI* MUST BE THE PROBLEM', at: 213.0, cls: 'small' }],
  },
  {
    id: 'p4-tokens',
    t0: 214.82,
    t1: 222.04,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'BURN MORE *TOKENS*', at: 215.54 },
      { text: 'add an AI chat widget *nobody asked for*', at: 219.88, cls: 'small' },
    ],
  },
  {
    id: 'p4-zero',
    t0: 222.04,
    t1: 225.58,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'STILL *ZERO SALES*', at: 222.4, cls: 'mid' },
      { text: 'and *increasing expenses*', at: 223.78, cls: 'small' },
    ],
  },
  {
    id: 'p4-week3',
    t0: 225.58,
    t1: 232.46,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'WEEK 3', at: 226.84, cls: 'mono' },
      { text: 'THE IDEA WASN\u2019T', at: 228.82, cls: 'mid' },
      { text: '*VIRAL ENOUGH*', at: 230.16, cls: 'mid', accent: 'pink' },
    ],
  },
  {
    id: 'p4-abandon',
    t0: 232.46,
    t1: 239.1,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'ABANDON *APP 1*', at: 232.66 },
      { text: 'open a *fresh repo*', at: 234.72, cls: 'mid' },
      { text: 'and start building *app 2*', at: 236.18, cls: 'small' },
    ],
  },

  /* ------------------------------------------ part three, the roast ---- */
  {
    id: 'p5-lost',
    t0: 239.1,
    t1: 246.1,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'LOST IN *MY OWN APPS*', at: 239.9 },
      { text: 'we\u2019re only on the *second one*', at: 242.8, cls: 'small' },
      { text: 'so this will be the *last one*', at: 245.4, cls: 'small' },
    ],
  },
  {
    id: 'p5-history',
    t0: 246.1,
    t1: 256.9,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'CHECK YOUR *HISTORY*', at: 248.5 },
      { text: 'you\u2019re already doing what I\u2019m describing', at: 251.9, cls: 'small' },
    ],
  },
  {
    id: 'p5-thanks',
    t0: 256.9,
    t1: 258.4,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'thanks for watching *even now*', at: 257.2, cls: 'mid' }],
  },
  {
    id: 'p5-work',
    t0: 258.4,
    t1: 260.3,
    kind: 'type',
    bg: 'grid',
    lines: [{ text: 'LET\u2019S GET BACK TO *WORK*', at: 258.5, cls: 'mid' }],
  },
  {
    id: 'p5-week4',
    t0: 260.3,
    t1: 263.4,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'WEEK *4*', at: 260.4, cls: 'huge', accent: 'pink' }],
  },
  { id: 'p5-cards', t0: 263.4, t1: 268.5, kind: 'image', src: 'p05-repo-cards', move: 'pushIn' },
  {
    id: 'p5-bills',
    t0: 268.5,
    t1: 275.4,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'your AI subscription and API bills', at: 268.8, cls: 'small' },
      { text: 'just crossed *$200*', at: 270.6, cls: 'huge', accent: 'pink' },
      { text: 'Stripe is still at *zero*', at: 272.8, cls: 'small' },
    ],
  },
  {
    id: 'p5-spend',
    t0: 275.4,
    t1: 281.2,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'you spend *MORE*', at: 276.7 },
      { text: 'than I earn making these videos', at: 277.6, cls: 'small' },
      { text: 'in an *entire year*', at: 279.0, cls: 'small' },
    ],
  },
  {
    id: 'p5-wrong',
    t0: 281.2,
    t1: 284.1,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [
      { text: 'WHAT\u2019S WRONG WITH YOU?', at: 281.5, cls: 'mid' },
      { text: '*LIKE SERIOUSLY*', at: 282.9, cls: 'mid', accent: 'pink' },
    ],
  },
  {
    id: 'p5-months',
    t0: 284.1,
    t1: 287.7,
    kind: 'type',
    bg: 'grid',
    lines: [{ text: 'SIX MONTHS *GO BY*', at: 285.6, cls: 'mid' }],
  },
  {
    id: 'p5-tally',
    t0: 287.7,
    t1: 294.0,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: '5 *PRODUCTS* LAUNCHED', at: 287.7 },
      { text: '0 *PAYING USERS*', at: 289.6 },
      { text: 'and you forgot *why you started*', at: 291.6, cls: 'small' },
    ],
  },
  {
    id: 'p5-expenses',
    t0: 294.0,
    t1: 297.0,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'and don\u2019t forget', at: 294.5, cls: 'small' },
      { text: '*$200+* in expenses', at: 295.5, cls: 'mid' },
    ],
  },
  {
    id: 'p5-prompter',
    t0: 297.0,
    t1: 306.5,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'you didn\u2019t want to be', at: 299.2, cls: 'small' },
      { text: 'a *FULL-TIME PROMPTER*', at: 300.1 },
      { text: 'now you do it as a *hobby*', at: 302.4, cls: 'small' },
    ],
  },
  {
    id: 'p5-kidding',
    t0: 306.5,
    t1: 308.5,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'BRO, *STOP KIDDING*', at: 307.3, cls: 'huge' }],
  },
  {
    id: 'p5-revolutionary',
    t0: 308.5,
    t1: 315.7,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'the only *revolutionary* thing you do', at: 308.8, cls: 'small' },
      { text: 'is spend more than *I earn*', at: 311.1, cls: 'mid' },
      { text: 'on tokens that make you *no income*', at: 314.1, cls: 'small' },
    ],
  },
  {
    id: 'p5-wanted',
    t0: 315.7,
    t1: 320.1,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'you wanted', at: 316.6, cls: 'small' },
      { text: '*FINANCIAL FREEDOM*', at: 317.0, cls: 'mid' },
      { text: 'or to replace your job', at: 318.6, cls: 'small' },
    ],
  },
  { id: 'p5-real', t0: 320.1, t1: 323.4, kind: 'image', src: 'p05-workspace', move: 'push' },
  {
    id: 'p5-game',
    t0: 323.4,
    t1: 327.8,
    kind: 'type',
    bg: 'grid',
    lines: [{ text: 'AND YOURS IS *DIFFERENT*', at: 324.7, cls: 'mid' }],
  },
  {
    id: 'p5-highscore',
    t0: 327.8,
    t1: 334.3,
    kind: 'board',
    graph: 'counter',
    label: 'high score',
    value: 1240,
    from: 0,
    land: 330.9,
    caption: 'measured in *retweets from strangers*',
    capAt: 330.6,
    cap: false,
  },
  {
    id: 'p5-hobbies',
    t0: 334.3,
    t1: 341.4,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'you think it\u2019s *the next big thing*', at: 336.0, cls: 'small' },
      { text: 'it\u2019s just an *EXPENSIVE HOBBY*', at: 338.9, cls: 'mid', accent: 'pink' },
    ],
  },
  {
    id: 'p5-bank',
    t0: 341.4,
    t1: 345.1,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'IT\u2019S YOUR *BANK ACCOUNT*', at: 342.5, cls: 'mid' },
      { text: 'I\u2019ll leave that there', at: 343.9, cls: 'small' },
    ],
  },
  {
    id: 'p5-passed',
    t0: 345.1,
    t1: 350.7,
    kind: 'type',
    bg: 'glow',
    lines: [{ text: 'take it from someone who has *been through it*', at: 348.2, cls: 'mid' }],
  },
  {
    id: 'p5-copyme',
    t0: 350.7,
    t1: 357.6,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: 'don\u2019t just follow my advice', at: 350.7, cls: 'small' },
      { text: '*COPY ME*', at: 352.3, cls: 'huge' },
      { text: 'your ego is the only thing pulling you back', at: 355.5, cls: 'small' },
    ],
  },
  {
    id: 'p5-part34',
    t0: 357.6,
    t1: 361.5,
    kind: 'type',
    bg: 'grid',
    lines: [{ text: 'parts *three* and *four*', at: 359.1, cls: 'mid' }],
  },
  {
    id: 'p5-emma',
    t0: 361.5,
    t1: 366.9,
    kind: 'image',
    src: 'p05-emma',
    move: 'push',
    tag: 'Emma \u00b7 *cloudy agent*',
    tagAt: 363.3,
    cap: false,
  },
  {
    id: 'p5-jane',
    t0: 366.9,
    t1: 369.2,
    kind: 'type',
    bg: 'glow',
    trans: { in: 'flash' },
    lines: [{ text: 'because *JANE IS DEAD*', at: 367.5, cls: 'huge', accent: 'pink' }],
  },
  {
    id: 'p5-joking',
    t0: 369.2,
    t1: 374.8,
    kind: 'type',
    bg: 'grid',
    lines: [
      { text: 'JUST *JOKING*', at: 369.5, cls: 'mid' },
      { text: 'we want to see if different agents can carry a video', at: 371.8, cls: 'small' },
    ],
  },
  {
    id: 'p5-eleven',
    t0: 374.8,
    t1: 381.4,
    kind: 'type',
    bg: 'glow',
    lines: [
      { text: '11LABS TOKENS ARE *TOO EXPENSIVE*', at: 375.5, cls: 'small' },
      { text: 'so we swap *accounts*', at: 377.6, cls: 'mid' },
    ],
  },
  {
    id: 'p5-part3',
    t0: 381.4,
    t1: 386.1,
    kind: 'slate',
    num: 'Part three',
    title: 'THE REAL REASON\nWE HIDE BEHIND *CODE*',
    sub: 'let\u2019s drop the excuses',
  },
];

/* Infographic boards carry their own words, so a karaoke band under them is
   just noise. Photographs still need the caption. */
const SELF_LETTERED = new Set([
  'p01-the-trap', 'p01-the-lie', 'p02-incentives', 'p02-engineered', 'p02-revenue-zero',
  'p03-echo-chamber', 'p04-casino', 'p04-trap', 'p06-hide-behind-code', 'p07-jackma-police',
  'p07-jackma-jobs', 'p07-jackma-harvard', 'p07-jackma-pivot', 'p07-rejection-winners',
  'p08-escape-plan', 'p10-atai', 'p10-hours',
]);
for (const shot of SHOTS) {
  if (shot.kind === 'logos' || (shot.kind === 'image' && SELF_LETTERED.has(shot.src))) shot.cap = false;
}

/* A card that arrives before its first cue is a blank frame. Slide each type
   shot onto its own first cue and let the shot before it hold the extra beat. */
for (let i = 1; i < SHOTS.length; i++) {
  const shot = SHOTS[i];
  const cue = shot.lines?.[0]?.at;
  if (shot.kind !== 'type' || cue == null) continue;
  const lead = cue - shot.t0;
  if (lead <= 0.25) continue;
  const start = cue - 0.1;
  if (start - SHOTS[i - 1].t0 < 0.6 || shot.t1 - start < 0.6) continue;
  shot.t0 = start;
  SHOTS[i - 1].t1 = start;
}

export const DURATION = 1048.957;
