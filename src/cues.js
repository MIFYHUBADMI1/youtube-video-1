/**
 * Beat timeline for "full video audio.mp3" (1049s).
 *
 * kind: 'light'  -> what the viewer tells themselves (soft chat bubble, left)
 *       'dark'   -> the truth underneath (monospace system warning, right)
 *       'chip'   -> floating metric that drifts in the world
 * anchor: which part of the main card a connector line points at
 */

export const DURATION = 1049;

export const CHAPTERS = [
  { id: 'hook', label: 'THE FEED', start: 0, end: 65.9, accent: '#6ea8ff' },
  { id: 'p1', label: 'PART 01 · THE "LOOKS CLEAN, BRO" ECONOMY', start: 65.9, end: 164.1, accent: '#f4efe6' },
  { id: 'p2', label: 'PART 02 · THE 30-DAY AI TOKEN CASINO', start: 164.1, end: 379.4, accent: '#ffb454' },
  { id: 'p3', label: 'PART 03 · WHY WE HIDE BEHIND THE CODE', start: 379.4, end: 557.3, accent: '#ff4d5e' },
  { id: 'p4', label: 'PART 04 · THE 4-STEP ESCAPE PLAN', start: 557.3, end: 852.6, accent: '#4dd4a0' },
  { id: 'p5', label: 'PART 05 · RUNNING THE BUSINESS', start: 852.6, end: DURATION, accent: '#6ea8ff' },
];

export const CUES = [
  // ---------- HOOK ----------
  { t: 3.2, kind: 'chip', text: 'DAY 34', sub: 'of building my AI SaaS' },
  { t: 11.6, kind: 'light', text: '14 likes. 3 replies. We are COOKING.', anchor: 'likes', dur: 5.5 },
  { t: 14.2, kind: 'dark', text: 'the dashboard has not moved since October', anchor: 'chart', dur: 6 },
  { t: 24.4, kind: 'chip', text: 'CURSOR · LOVABLE · BOLT', sub: 'the same promise, four logos' },
  { t: 29.0, kind: 'dark', text: 'biggest lie in tech: code fast → customers appear', dur: 6 },
  { t: 36.2, kind: 'light', text: 'I am building in public. That counts as marketing.', anchor: 'title', dur: 5.5 },
  { t: 40.0, kind: 'dark', text: 'you do not have a startup. you have an expensive hobby.', anchor: 'mrr', dur: 7 },
  { t: 47.4, kind: 'chip', text: '17 MIN', sub: 'why building in public keeps you at zero' },
  { t: 54.0, kind: 'light', text: 'ok but this video will finally fix me', dur: 4.5 },
  { t: 60.0, kind: 'chip', text: 'THE 4-STEP PLAYBOOK', sub: 'including the outreach script' },

  // ---------- PART 1 : LOOKS CLEAN, BRO ----------
  { t: 68.0, kind: 'chip', text: 'FRIDAY 11:48 PM', sub: 'you get an idea' },
  { t: 76.0, kind: 'chip', text: 'SUNDAY', sub: 'the whole app exists now' },
  { t: 81.5, kind: 'light', text: 'just polishing the buttons. then I ship.', anchor: 'title', dur: 5 },
  { t: 86.4, kind: 'light', text: 'adding dark mode, obviously. nobody uses light mode.', dur: 5 },
  { t: 90.0, kind: 'dark', text: 'nobody can find the app, but sure — dark mode', dur: 5 },
  { t: 95.0, kind: 'chip', text: '15-SECOND DEMO', sub: 'posted to X and LinkedIn' },
  { t: 98.5, kind: 'light', text: 'FIRE UI! Love the gradients bro!', anchor: 'likes', dur: 4.5 },
  { t: 100.4, kind: 'light', text: 'What stack did you use?', anchor: 'replies', dur: 4.5 },
  { t: 103.0, kind: 'dark', text: '0 of those 14 people have a credit card out', anchor: 'likes', dur: 6 },
  { t: 106.5, kind: 'light', text: 'this dopamine hit means traction is building', dur: 5 },
  { t: 109.6, kind: 'dark', text: 'you are addicted to applause, not building a business', anchor: 'mrr', dur: 7 },
  { t: 115.4, kind: 'chip', text: 'TEST', sub: 'an appointment app for dental clinics' },
  { t: 122.2, kind: 'dark', text: 'dentists do not care about your Tailwind animations', dur: 6.5 },
  { t: 127.5, kind: 'light', text: 'they asked about my stack — they must be interested', dur: 5 },
  { t: 130.0, kind: 'dark', text: 'they do not know what Supabase is', dur: 5.5 },
  { t: 134.2, kind: 'dark', text: 'Claude wrote your backend in 3 hours. nobody cares.', dur: 6 },
  { t: 140.6, kind: 'light', text: 'shipped in a weekend = serious founder energy', dur: 5 },
  { t: 145.0, kind: 'chip', text: 'WHAT THEY ACTUALLY WANT', sub: 'fewer missed 9am cleanings' },
  { t: 150.6, kind: 'light', text: 'posting updates to my dev feed is basically marketing', anchor: 'likes', dur: 5.5 },
  { t: 155.8, kind: 'dark', text: 'a talent show for an audience that never buys a ticket', dur: 6.5 },
  { t: 159.6, kind: 'dark', text: 'real progress traded for cheap internet applause', anchor: 'mrr', dur: 6 },

  // ---------- PART 2 : THE TOKEN CASINO ----------
  { t: 167.0, kind: 'chip', text: 'FOLLOW THE INCENTIVES', sub: 'it works for everyone but you' },
  { t: 180.0, kind: 'light', text: 'the algorithm loves me. hustle posts = growth.', dur: 5.5 },
  { t: 185.6, kind: 'dark', text: 'the platform is paid whether or not you sell anything', dur: 6.5 },
  { t: 191.0, kind: 'chip', text: 'MILLION-DOLLAR SaaS', sub: 'before Monday morning' },
  { t: 194.5, kind: 'light', text: 'anyone can build this before Monday', dur: 4.5 },
  { t: 198.6, kind: 'chip', text: 'WEEK 1', sub: 'build app 1 · you are hyped' },
  { t: 205.4, kind: 'light', text: '40 clicks, 0 signups? the landing page needs a redesign.', anchor: 'chart', dur: 6 },
  { t: 208.8, kind: 'dark', text: 'you still have not spoken to one human buyer', anchor: 'title', dur: 6 },
  { t: 212.4, kind: 'chip', text: 'WEEK 2', sub: 'the UI must be the problem' },
  { t: 219.0, kind: 'light', text: 'an AI chat widget will fix this. everyone wants one.', dur: 5.5 },
  { t: 222.4, kind: 'dark', text: 'nobody asked for the chat widget', dur: 5 },
  { t: 226.2, kind: 'chip', text: 'WEEK 3', sub: 'the idea was not viral enough' },
  { t: 233.2, kind: 'light', text: 'app 1 is dead. app 2 will go viral.', anchor: 'title', dur: 6 },
  { t: 236.6, kind: 'dark', text: 'another dead GitHub repo incoming...', dur: 5.5 },
  { t: 260.6, kind: 'chip', text: 'WEEK 4', sub: 'a collection of dead repos' },
  { t: 263.0, kind: 'dark', text: 'dead GitHub repos, collected like Pokémon cards', dur: 6.5 },
  { t: 269.0, kind: 'chip', text: 'API BILLS  $200+', sub: 'Stripe account: $0.00' },
  { t: 271.2, kind: 'light', text: '$200 in API bills is just "investing in the startup"', anchor: 'mrr', dur: 6 },
  { t: 287.6, kind: 'chip', text: '6 MONTHS LATER', sub: '5 products · 0 paying users' },
  { t: 292.0, kind: 'light', text: 'I am basically a full-time founder now', dur: 5.5 },
  { t: 296.0, kind: 'dark', text: 'you became a full-time prompter with a hobby budget', dur: 6.5 },
  { t: 306.0, kind: 'dark', text: 'you are the customer. the tool is getting rich, not you.', anchor: 'mrr', dur: 7 },
  { t: 315.0, kind: 'light', text: 'my case is different though. my idea is real.', dur: 5.5 },
  { t: 325.6, kind: 'dark', text: 'high score = retweets from strangers', dur: 6 },
  { t: 330.0, kind: 'chip', text: 'HIGH SCORE', sub: 'measured in retweets' },
  { t: 342.0, kind: 'light', text: 'it is my bank account. I am fine. totally fine.', dur: 6 },
  { t: 346.0, kind: 'dark', text: 'your bank account would like a word', anchor: 'stripe', dur: 6 },
  { t: 358.4, kind: 'chip', text: 'NEW NARRATOR', sub: 'part 03 → 04' },
  { t: 366.0, kind: 'light', text: 'switching narrators will definitely fix retention', dur: 5 },

  // ---------- PART 3 : HIDING BEHIND THE CODE ----------
  { t: 381.0, kind: 'chip', text: 'PART 03', sub: 'the real reason we hide behind the code' },
  { t: 388.0, kind: 'light', text: 'I am just being thorough. one more refactor.', dur: 5.5 },
  { t: 397.0, kind: 'dark', text: 'code never rejects you', dur: 5.5 },
  { t: 402.4, kind: 'light', text: 'the AI says my code looks great. that means something.', dur: 6 },
  { t: 408.4, kind: 'dark', text: '"this is useless — I already do that in Excel for free"', dur: 6.5 },
  { t: 414.0, kind: 'dark', text: 'it never leaves your cold email on read', dur: 5.5 },
  { t: 419.0, kind: 'light', text: 'my agent never judges me. that is a feature.', dur: 5.5 },
  { t: 439.4, kind: 'light', text: 'I am not a marketer. I am a builder.', anchor: 'title', dur: 6 },
  { t: 442.8, kind: 'dark', text: 'you are terrified someone will say "I do not need this"', dur: 6.5 },
  { t: 447.0, kind: 'dark', text: 'asking a stranger for $29/month bruises the ego', anchor: 'stripe', dur: 6 },
  { t: 461.6, kind: 'chip', text: '30+ REJECTIONS', sub: 'and still built anyway' },
  { t: 502.4, kind: 'chip', text: '12 PUBLISHERS SAID NO', sub: 'then it sold' },
  { t: 513.2, kind: 'light', text: 'onboarding is not smooth enough yet. give me two more days.', anchor: 'title', dur: 6.5 },
  { t: 517.0, kind: 'dark', text: 'you will say that for two more years', dur: 5.5 },
  { t: 524.6, kind: 'light', text: 'just one more feature, THEN I will do outreach', dur: 6 },
  { t: 528.0, kind: 'dark', text: 'nobody wants the 5-feature version either', dur: 5.5 },
  { t: 536.0, kind: 'dark', text: 'adding features at zero users is not product development. it is hiding.', anchor: 'mrr', dur: 7.5 },
  { t: 544.0, kind: 'light', text: 'but feature 6 is the one that changes everything', dur: 5.5 },

  // ---------- PART 4 : THE ESCAPE PLAN ----------
  { t: 559.4, kind: 'chip', text: 'PART 04', sub: 'the 4-step escape plan' },
  { t: 564.0, kind: 'light', text: 'day 42 update will definitely go viral', dur: 5 },
  { t: 566.0, kind: 'dark', text: 'stop posting day 42 updates. run the playbook.', dur: 6 },
  { t: 571.0, kind: 'chip', text: 'FREE PLAYBOOKS', sub: 'atti.ink' },
  { t: 604.6, kind: 'chip', text: 'STEP 01', sub: 'pass the plain English test' },
  { t: 610.0, kind: 'light', text: 'let me add "AI-powered" so it sounds serious', dur: 5.5 },
  { t: 613.0, kind: 'dark', text: 'one plain sentence. zero tech words. go.', dur: 5.5 },
  { t: 623.4, kind: 'light', text: '"an AI-powered operational hub for short-term rental hosts"', dur: 7 },
  { t: 628.6, kind: 'dark', text: 'nobody knows what that means', dur: 5.5 },
  { t: 634.6, kind: 'light', text: 'the coding agent understood it perfectly', dur: 5 },
  { t: 685.2, kind: 'dark', text: 'if you cannot explain it to a tired owner in one sentence, you cannot sell it', dur: 7.5 },
  { t: 691.2, kind: 'chip', text: 'STEP 02', sub: 'mine complaints where buyers live' },
  { t: 697.6, kind: 'light', text: 'tech Twitter is where my buyers are, surely', dur: 5.5 },
  { t: 699.0, kind: 'dark', text: 'get off tech Twitter', dur: 5 },
  { t: 708.6, kind: 'chip', text: '1-2 STAR REVIEWS', sub: 'your competitor\'s angry customers' },
  { t: 714.0, kind: 'light', text: '"I wasted my whole Sunday chasing invoices"', dur: 6 },
  { t: 721.0, kind: 'dark', text: 'copy their words word-for-word. do not invent copy.', dur: 6.5 },
  { t: 732.0, kind: 'light', text: 'I will write my own clever copy instead', dur: 5 },
  { t: 734.0, kind: 'dark', text: 'borrow it from your buyer\'s mouth', dur: 5.5 },
  { t: 748.4, kind: 'chip', text: 'STEP 03', sub: 'send 10 ugly 60-second Looms' },
  { t: 754.0, kind: 'light', text: '500 generic cold emails will work this time', dur: 5.5 },
  { t: 759.0, kind: 'dark', text: 'they go straight to spam', dur: 5 },
  { t: 765.4, kind: 'chip', text: 'THE 4-LINE LOOM', sub: 'the exact script' },
  { t: 770.2, kind: 'light', text: 'my voice sounds weird on camera', dur: 5 },
  { t: 786.6, kind: 'light', text: 'I will record it once my setup is perfect', dur: 5 },
  { t: 791.8, kind: 'dark', text: 'your voice will crack. send it anyway.', dur: 6 },
  { t: 808.0, kind: 'light', text: '100 Looms?! that is way too slow and awkward', dur: 6 },
  { t: 814.0, kind: 'dark', text: 'enjoy staying at $0 MRR then', anchor: 'mrr', dur: 6.5 },
  { t: 820.6, kind: 'chip', text: 'STEP 04', sub: 'the five conversations rule' },
  { t: 832.2, kind: 'light', text: '"I already use a spreadsheet, why bother"', dur: 6 },
  { t: 838.0, kind: 'dark', text: 'ask what part of the spreadsheet annoys them most', dur: 6 },
  { t: 843.2, kind: 'dark', text: 'that one answer beats 10 hours with your AI agents', dur: 6.5 },

  // ---------- PART 5 : RUNNING THE BUSINESS ----------
  { t: 854.6, kind: 'chip', text: 'PART 05', sub: 'running the business without guessing' },
  { t: 866.6, kind: 'light', text: 'I will just figure the growth part out alone', dur: 5.5 },
  { t: 879.0, kind: 'dark', text: 'panic → open the code editor → feel productive again', dur: 6.5 },
  { t: 885.4, kind: 'chip', text: 'atti.ink', sub: 'connect the app you already built' },
  { t: 896.6, kind: 'light', text: 'I would have to rewrite everything for this', dur: 5.5 },
  { t: 899.0, kind: 'dark', text: 'zero lines of code to rebuild', dur: 5 },
  { t: 909.4, kind: 'chip', text: 'SCAN A COMPETITOR URL', sub: 'crawl · extract · rebuild' },
  { t: 924.0, kind: 'chip', text: 'READ YOUR LIVE PRODUCT', sub: 'an honest assessment' },
  { t: 929.6, kind: 'light', text: 'my dashboard already tells me everything', dur: 5 },
  { t: 931.0, kind: 'dark', text: 'it strips out the generic developer jargon', dur: 5.5 },
  { t: 936.6, kind: 'chip', text: 'ATTI ANALYTICS', sub: 'real visitors · customers · payments' },
  { t: 943.0, kind: 'light', text: 'I do not need a marketing team', dur: 5 },
  { t: 955.6, kind: 'dark', text: 'real paying customers live outside the tech bubble', dur: 6.5 },
  { t: 961.0, kind: 'light', text: 'shouting into an empty room is my whole strategy', dur: 5.5 },
  { t: 968.0, kind: 'chip', text: '10 YEARS AGO', sub: 'a team + investor cash' },
  { t: 974.6, kind: 'chip', text: 'TODAY', sub: 'a bedroom + one weekend' },
  { t: 993.6, kind: 'dark', text: 'do not waste the superpower on likes from strangers', dur: 7 },
  { t: 999.6, kind: 'chip', text: 'atti.ink', sub: 'stop guessing how to grow it' },
  { t: 1016.0, kind: 'light', text: 'I spent 400 hours building and 0 hours talking to buyers', dur: 7 },
  { t: 1021.0, kind: 'dark', text: 'drop the real numbers in the comments', dur: 6 },
  { t: 1030.0, kind: 'chip', text: 'HOURS BUILDING vs HOURS TALKING', sub: 'be brutally honest' },
  { t: 1038.4, kind: 'chip', text: 'SUBSCRIBE', sub: 'the unfiltered playbook' },

  /* ------------------------------------------------ extra chatter --
   * Timed against the transcript. These are the jokes, the dark thoughts
   * and the small realities that keep the frame busy between set pieces.
   */
  { t: 20.5, kind: 'dark', text: 'the Stripe dashboard has been flat since October', anchor: 'stripe', dur: 6 },
  { t: 33.0, kind: 'light', text: 'building in public = marketing, right?', anchor: 'title', dur: 5.5 },
  { t: 46.5, kind: 'dark', text: 'an expensive hobby with a logo', dur: 6 },
  { t: 68.5, kind: 'light', text: 'Friday idea. Sunday app. Ship it.', anchor: 'title', dur: 6 },
  { t: 74.0, kind: 'dark', text: 'you polished buttons for six hours today', dur: 6 },
  { t: 80.5, kind: 'light', text: 'dark mode is not a growth strategy', anchor: 'title', dur: 6 },
  { t: 86.0, kind: 'dark', text: 'nobody has ever paid for a gradient', dur: 6 },
  { t: 110.0, kind: 'dark', text: "your brain: 'I am in Silicon Valley'", dur: 6 },
  { t: 130.0, kind: 'dark', text: 'a dentist in Ohio is not on X at midnight', dur: 7 },
  { t: 144.0, kind: 'light', text: 'but the animations are so smooth though', anchor: 'title', dur: 5.5 },
  { t: 150.0, kind: 'dark', text: 'smooth animations do not stop no-shows', dur: 6 },
  { t: 168.0, kind: 'light', text: 'the algorithm loves your hustle post', anchor: 'title', dur: 5.5 },
  { t: 190.0, kind: 'dark', text: 'you are the product being farmed', dur: 6 },
  { t: 198.5, kind: 'light', text: 'WEEK 1 · hyped', anchor: 'title', dur: 5.5 },
  { t: 206.0, kind: 'dark', text: '40 clicks. 0 signups.', anchor: 'chart', dur: 6 },
  { t: 212.0, kind: 'light', text: 'the UI must be the problem, right?', anchor: 'title', dur: 5.5 },
  { t: 219.0, kind: 'dark', text: 'burned 2M tokens on a landing page', dur: 6 },
  { t: 228.5, kind: 'light', text: 'WEEK 3 · new idea! fresh repo!', anchor: 'title', dur: 6 },
  { t: 237.0, kind: 'dark', text: 'app 2 also has 0 users', dur: 6 },
  { t: 247.0, kind: 'light', text: 'this one is different though', anchor: 'title', dur: 5.5 },
  { t: 266.0, kind: 'dark', text: 'five dead repos. zero customers.', anchor: 'chart', dur: 7 },
  { t: 288.0, kind: 'dark', text: 'six months. five launches. zero revenue.', dur: 7 },
  { t: 297.0, kind: 'light', text: 'but the GitHub streak is unbroken', anchor: 'title', dur: 6 },
  { t: 320.0, kind: 'light', text: 'retweets are not revenue', anchor: 'title', dur: 6 },
  { t: 332.0, kind: 'dark', text: 'the high score is measured in likes', dur: 6 },
  { t: 386.0, kind: 'light', text: "code never says 'this is useless'", anchor: 'title', dur: 6 },
  { t: 393.0, kind: 'dark', text: 'people do, though', dur: 6 },
  { t: 418.0, kind: 'light', text: 'at least the compiler is nice to me', anchor: 'title', dur: 6 },
  { t: 431.0, kind: 'dark', text: 'rejection feels personal', dur: 6 },
  { t: 442.0, kind: 'dark', text: 'so you add one more feature instead', dur: 6 },
  { t: 468.0, kind: 'light', text: 'Jack Ma got rejected 30+ times', anchor: 'title', dur: 6 },
  { t: 480.0, kind: 'dark', text: 'and you are not Jack Ma yet', dur: 6 },
  { t: 499.0, kind: 'light', text: 'Rowling: 12 publishers said no', anchor: 'title', dur: 6 },
  { t: 509.0, kind: 'dark', text: 'she did not ship v0.42 instead', dur: 6 },
  { t: 529.0, kind: 'dark', text: 'nobody wants 5 features, so nobody wants 6', dur: 7 },
  { t: 543.0, kind: 'dark', text: 'adding features with 0 users is hiding', dur: 6 },
  { t: 570.0, kind: 'light', text: 'stop posting Day 42', anchor: 'title', dur: 6 },
  { t: 617.0, kind: 'dark', text: "\"'AI-powered operational hub' means nothing", dur: 7 },
  { t: 631.0, kind: 'light', text: 'say it like a human', anchor: 'title', dur: 6 },
  { t: 702.0, kind: 'dark', text: "\"'I already use a spreadsheet' is a lead", dur: 7 },
  { t: 762.0, kind: 'dark', text: 'your voice will crack on the first one', dur: 6 },
  { t: 791.0, kind: 'light', text: '100 looms beats 1000 tweets', anchor: 'title', dur: 6 },
  { t: 826.0, kind: 'dark', text: '5 conversations before your next line of code', dur: 7 },
  { t: 851.0, kind: 'light', text: 'you are not alone in doing it alone', anchor: 'title', dur: 6 },
  { t: 906.0, kind: 'dark', text: 'connect what you already built', dur: 6 },
  { t: 946.0, kind: 'dark', text: 'real visitors. real drop-off. no guessing.', dur: 6 },
  { t: 1002.0, kind: 'light', text: 'AI gave you the unfair advantage', anchor: 'title', dur: 6 },
  { t: 1022.0, kind: 'dark', text: 'do not spend it chasing likes', dur: 6 },
];

/** Cues visible at time t, with their local age in seconds. */
export function activeCues(t) {
  const out = [];
  for (const c of CUES) {
    const dur = c.dur ?? 5;
    if (t >= c.t && t <= c.t + dur) out.push({ ...c, age: t - c.t, life: dur });
  }
  return out;
}

export function chapterAt(t) {
  for (const ch of CHAPTERS) if (t >= ch.start && t < ch.end) return ch;
  return CHAPTERS[CHAPTERS.length - 1];
}
