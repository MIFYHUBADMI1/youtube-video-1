# Visual Redesign — Storyboard and Prototype Plan

Status: Stage 1 (audit) complete, Stage 2 (storyboard) complete, Stage 3 (prototype) not started.
Audio, timeline and sync are frozen. Nothing below changes them.

---

## 1. Audit

### 1.1 What exists

| Piece | File | Lines |
|---|---|---|
| Scene compositor, camera, floor, skyline, captions, HUD | `src/scene.js` | 1550 |
| Beat layouts (11 types) + bait | `src/beats.js` | 582 |
| Six cutaway worlds | `src/world.js` | 551 |
| Beat sheet generator | `tools/make-beats.mjs` | 131 |
| Generated beat sheet (244 beats) | `src/data/beats.js` | 248 |
| Authored quips | `src/cues.js` | 233 |
| Ambient drift / fly-bys / widgets | `src/ambient.js` | 180 |
| MP4 export (Playwright → JPEG → ffmpeg) | `tools/render.mjs` | 191 |

Render path: headless Chromium at 1920x1080 → `ctx.draw` → JPEG → POST to a local sink → ffmpeg stdin → H.264 + AAC. Every frame is a pure function of `t`. Live preview and export share the same code, so they agree by construction. **This architecture is sound and must be kept.**

### 1.2 Measured problems

**One environment, almost the whole video.**

- 84% of runtime (877s of 1049s) is a centred rectangular panel.
- 91% of runtime is the same dark city, floor and sky.
- Six cutaways total 98s — 9%.
- Distinct environments: **1**.

**The audio has two voices, and they are 8 dB apart.** Measured per-second RMS from the master:

| Section | Time | Level |
|---|---|---|
| Jane (intro, part 1, part 2) | 0 – 356s | −21.2 dB |
| Emma (part 3, part 4) | 359 – 855s | −29.2 dB |
| Jane (part 5) | 856 – 1049s | −21.3 dB |

The handoff lands at **358.5s** and returns at **855.5s**, not at the chapter boundaries I used earlier (379.4 / 852.6). Every frame between 359 and 855 is also ~8 dB quieter than the rest of the video, which is an audible production defect.

**The narrator switch is the biggest joke in the script, and the current build ignores it.** Actual words at 364.0s:

> "The reason why I will be taking you through these parts is because Jane is dead. Just joking, we just want to try if different agents can be used in a filter audio."

And at 852.0s: "So back to Jane." The current visuals keep rendering the same city through this. No acknowledgement, no comedy, no payoff.

**Motion is doing the work that meaning should do.** Constant zoom, shake and bait exist because the composition cannot hold attention on its own. Per the brief: a visual change must communicate something, not merely create movement.

### 1.3 Root cause

The system has one backdrop and eleven *panels*, so every beat is the same photograph with a different document on top. Adding layouts cannot fix this. The number of **places** has to go up, not the number of **components**.

---

## 2. New visual system

### 2.1 Environment library (1 → 17 places)

Each environment is a full set with its own lighting, palette and depth. The edit moves between them; it does not decorate one of them.

| ID | Environment | Lighting | Used for |
|---|---|---|---|
| `DESK_NIGHT` | Developer at a desk, dark room, monitor glow, rain | single source, cold | isolation, 2am work |
| `DESK_DAY` | Same desk, daylight, coffee, plants | warm, flat | building, momentum |
| `SCREEN_FEED` | Real social feed, full frame | screen-lit | posts, likes, comments |
| `SCREEN_STRIPE` | Payment dashboard, full frame | screen-lit | revenue, zero |
| `SCREEN_EDITOR` | Real code editor, full frame | screen-lit | building, escaping |
| `SCREEN_EMAIL` | Outreach composer, drafts, sent folder | screen-lit | rejection, avoidance |
| `SCREEN_REVIEWS` | Review sites and complaint threads | screen-lit | mining complaints |
| `SCREEN_LOOM` | Screen recorder UI, script overlay | screen-lit | the ten Looms |
| `SCREEN_ATAI` | Atai product, connectors, audit report | clean product | part 5 |
| `CLINIC` | Dental back office, waiting room | fluorescent, flat | the buyer who never sees you |
| `CASINO` | 3D, restrained neon, token chips | low key, coloured | token spend |
| `GRAVEYARD` | 3D, fog, headstones that are repos | overcast | abandoned apps |
| `MAZE` | 3D, corridors of app windows | dim, endless | being stuck |
| `THEATER` | 3D, stage, empty seats | spotlit | performing for non-buyers |
| `ROOM` | 3D, empty room → full room | cold → warm | echo chamber |
| `WHITEBOARD` | Motion graphics plane | graphic | numbers, timelines, funnels |
| `TITLE` | Chapter slate | graphic | section breaks |

### 2.2 Shot grammar

Seven shot types, chosen per scene, never repeated twice in a row:

`WIDE` establish · `MEDIUM` subject · `CLOSE` emotion · `MACRO` detail of a screen or object · `OVER_SHOULDER` point of view · `SCREEN_FULL` interface owns the frame · `TOP_DOWN` desk, papers, receipts.

Camera moves are **motivated only**: a slow push when attention should narrow, a pull when a reveal needs width, a rack focus between screen and face. No idle drift, no shake.

### 2.3 Five treatments

1. **Cinematic scene** — a place with a person or object, lit, composed, held long enough to read.
2. **Real interface** — full-frame HTML/CSS app, readable at 1080p, the same UI across scenes so it reads as one product.
3. **Motion graphic** — numbers, timelines, funnels, comparisons on `WHITEBOARD`.
4. **Selective 3D** — only the four metaphor environments, each with a stated narrative job.
5. **Comic interrupt** — freeze frame, stamp, deadpan card, hard cut on the punchline.

### 2.4 Editing rules

- New composition every 3–6s where the narration supports it; hold 8–20s when it earns it (the clinic, the rejection).
- No environment repeats in consecutive scenes.
- Transitions only on meaning: hard cut for a punchline, 6-frame dissolve between places, whip only inside 3D.
- Captions stay in the lower band; no scene may put essential information there.
- Every scene must answer: what does this show that the sentence does not say?

---

## 3. Full storyboard

69 scenes covering 0:00–17:29. Timestamps and lines are from the word-timed master audio. Narrator verified from waveform (J = Jane, E = Emma).

| # | Time | N | Spoken line | Environment | Shot | Visual concept | Method |
|---|---|---|---|---|---|---|---|
| 1 | 0:00–0:15 | J | "a guy on your feed posting day 34 of building my AI SaaS" | SCREEN_FEED | MACRO | A real feed scrolls. The day-34 post drifts into centre. Slow push. | interface |
| 2 | 0:15–0:30 | J | "14 likes, three replies saying looks clean bro" | SCREEN_FEED → SCREEN_STRIPE | MACRO → SCREEN | Likes tick up. Hard cut to a payment dashboard: $0, flat since October. | interface |
| 3 | 0:30–0:45 | J | "the biggest lie in tech … you have an expensive hobby" | DESK_NIGHT | WIDE | Developer alone, monitor glow on his face, room dark. Money drains out of frame. | scene + MG |
| 4 | 0:45–1:00 | J | "the exact 30-day trap … the outreach script" | WHITEBOARD | GRAPHIC | Thesis board: four chapter cards, receipts stacked. | motion graphic |
| 5 | 1:00–1:15 | J | "Part one, the looks clean bro economy" | TITLE | GRAPHIC | Chapter slate, hard cut out. | title |
| 6 | 1:15–1:30 | J | "prompted an entire web into existence … dark mode" | DESK_DAY | MEDIUM | Building fast, many windows, cursor flying. | scene + interface |
| 7 | 1:30–1:45 | J | "record a slick 15-second video … Fire UI, love the gradients" | SCREEN_FEED | SCREEN_FULL | Post, then notification pills landing one by one. | interface |
| 8 | 1:45–2:00 | J | "a massive hit of dopamine … unless you're selling developer tools" | DESK_NIGHT | CLOSE | Face lit by screen, small smile. Push in. | scene |
| 9 | 2:00–2:15 | J | "appointment reminder app for local dental clinics … dentist in Ohio" | CLINIC | WIDE → MEDIUM | A real clinic at midday: phones, patients, a receptionist. Nobody looks at X. | scene |
| 10 | 2:15–2:30 | J | "they don't care about your tech stack, your dark mode" | CLINIC → WHITEBOARD | MEDIUM → GRAPHIC | Clinic continues; technical words blow away like dust. | scene + MG |
| 11 | 2:30–2:45 | J | "a talent show for an audience that will never buy a ticket" | THEATER | WIDE | 3D stage, spotlight, empty red seats. Developer performs. | 3D |
| 12 | 2:45–3:00 | J | "it's good business for everyone except you" | CASINO | WIDE | Hard cut into 3D casino. Chips are tokens. | 3D |
| 13 | 3:00–3:15 | J | "AI coding platforms win biggest of all" | CASINO | MEDIUM | The house stack of chips grows; player's shrinks. | 3D |
| 14 | 3:15–3:30 | J | "Week 1, you build app 1, 40 clicks and zero sign-ups" | WHITEBOARD | GRAPHIC | Week timeline, bar fills to 40 clicks, revenue stays at 0. | motion graphic |
| 15 | 3:30–3:45 | J | "week 2 … burn more tokens redesigning the landing page" | DESK_NIGHT | OVER_SHOULDER | Redesign loop, receipt total climbing in corner. | scene + MG |
| 16 | 3:45–4:00 | J | "week 3 … abandon app 1, fresh repo" | GRAVEYARD | WIDE | First headstone placed. Fog rolls. | 3D |
| 17 | 4:00–4:15 | J | "it's a hurdle for me, this will be the last one" | SCREEN_EDITOR | SCREEN_FULL | New repo, fresh empty editor, cursor blinking. | interface |
| 18 | 4:15–4:30 | J | "collecting dead GitHub repositories like Pokemon cards" | GRAVEYARD | MEDIUM | Five headstones with repo names, cards fanned in hand. | 3D |
| 19 | 4:30–4:45 | J | "spending more than I make from these videos" | WHITEBOARD | GRAPHIC | Two counters: burn climbs, revenue flat at 0. | motion graphic |
| 20 | 4:45–5:00 | J | "zero products, zero paying users, forgot why you started" | DESK_NIGHT | TOP_DOWN | Desk from above: receipts, energy drink, phone face-down. | scene |
| 21 | 5:00–5:15 | J | "the only revolutionary thing you're doing is spending" | TITLE | GRAPHIC | Freeze frame on the receipt, red stamp. Comedy beat. | comic |
| 22 | 5:15–5:30 | J | "replace your job … but somehow yours is different" | DESK_NIGHT | WIDE | Clock reads 3:04. Wide, lonely. | scene |
| 23 | 5:30–5:45 | J | "expensive hobbies … it's your bank account" | WHITEBOARD | GRAPHIC | Ledger page, total circled. | motion graphic |
| 24 | 5:45–6:00 | J/E | "don't just follow my advice, just copy me" | DESK_NIGHT → TITLE | CLOSE → CUT | Mid-sentence record scratch. Frame freezes. | comic |
| 25 | 6:00–6:15 | E | "because Jane is dead. Just joking" | TITLE | GRAPHIC | JANE card, red cross through it, then it un-crosses. NEW VOICE: EMMA. | comic |
| 26 | 6:15–6:30 | E | "Part three, the real reason we hide behind the code" | TITLE → SCREEN_EDITOR | GRAPHIC → SCREEN | Slate, then straight into an editor. | title |
| 27 | 6:30–6:45 | E | "code never rejects you" | SCREEN_EDITOR | SCREEN_FULL | Code accepts every keystroke. Green checkmarks. | interface |
| 28 | 6:45–7:00 | E | "useless, I already handle that in Excel for free" | SCREEN_EMAIL | SCREEN_FULL | A reply arrives and is closed. Draft window opens. | interface |
| 29 | 7:00–7:15 | E | "it's okay as long as it's not illegal" | SCREEN_EMAIL | MACRO | Cursor hovers over SEND. Does not click. | interface |
| 30 | 7:15–7:30 | E | "pay 29 dollars a month … that's terrifying" | DESK_NIGHT | CLOSE | Hand leaves the mouse. Push in on hesitation. | scene |
| 31 | 7:30–7:45 | E | "we do things to prevent rejection" | SCREEN_EDITOR | SCREEN_FULL | Cut back: a new feature is added instead. Typing accelerates. | interface |
| 32 | 7:45–8:00 | E | "rejected at KFC … rejected by the police" | WHITEBOARD | GRAPHIC | Rejection tally stamps, one per beat. | motion graphic |
| 33 | 8:00–8:15 | E | "sorry, I should not have used him as an example" | TITLE | GRAPHIC | Deadpan apology card. Comedy interrupt. | comic |
| 34 | 8:15–8:30 | E | "Harry Potter manuscript rejected by 12 publishers" | WHITEBOARD | GRAPHIC | Twelve envelopes slide across, each stamped NO. | motion graphic |
| 35 | 8:30–8:45 | E | "let's just add one more feature before reaching out" | SCREEN_EDITOR | OVER_SHOULDER | Feature 7 of 7 appears in a list. | interface |
| 36 | 8:45–9:00 | E | "adding features with zero users isn't development, it's hiding" | MAZE | WIDE | 3D: the developer is inside a corridor of feature windows. | 3D |
| 37 | 9:00–9:15 | E | "you let your brain control you and you're back to the same step" | MAZE | MEDIUM | Same corner, again. Loop closes. | 3D |
| 38 | 9:15–9:30 | E | "stop posting day 42 updates, run this four step playbook" | TITLE | GRAPHIC | 4-STEP slate, colour temperature warm. | title |
| 39 | 9:30–9:45 | E | "link in description, like follow subscribe" | SCREEN_FEED | SCREEN_FULL | Deliberate CTA interrupt, self-aware. | comic |
| 40 | 9:45–10:00 | E | "you don't get it, and it's okay" | WHITEBOARD | GRAPHIC | Shrug, then back to work. | motion graphic |
| 41 | 10:00–10:15 | E | "Step 1, pass the plain English test, one sentence" | WHITEBOARD | GRAPHIC | A long sentence is struck through and replaced by a short one. | motion graphic |
| 42 | 10:15–10:30 | E | "an AI powered operational hub for short term rental hosts" | WHITEBOARD → DESK_DAY | GRAPHIC → MEDIUM | Jargon collapses into "stops double bookings". | motion graphic |
| 43 | 10:30–10:45 | E | "read your own plan out loud" | DESK_DAY | CLOSE | Notebook, pen, reading. | scene |
| 44 | 10:45–11:00 | E | "in five minutes a week … they will click if it relates" | WHITEBOARD | GRAPHIC | Funnel: 100 views, 9 clicks, 1 call. | motion graphic |
| 45 | 11:00–11:15 | E | "relatable, not too much AI junk" | SCREEN_FEED | SCREEN_FULL | Buyer-side feed, not developer feed. Different posts. | interface |
| 46 | 11:15–11:30 | E | "explain the value to a tired business owner in one sentence" | CLINIC | MEDIUM | Owner at 6pm, tired, phone in hand. | scene |
| 47 | 11:30–11:45 | E | "go to salon Facebook groups, read the one-star reviews" | SCREEN_REVIEWS | SCREEN_FULL | Real review threads scroll. Stars are low. | interface |
| 48 | 11:45–12:00 | E | "I wasted my whole Sunday chasing invoices" | SCREEN_REVIEWS | MACRO | The sentence is highlighted and lifted out of the page. | interface + MG |
| 49 | 12:00–12:15 | E | "don't invent copy, borrow it from your buyer's mouth" | WHITEBOARD | GRAPHIC | The lifted sentence becomes the landing-page headline. | motion graphic |
| 50 | 12:15–12:30 | E | "everybody does it, even me" | TITLE | GRAPHIC | Small honest aside card. | comic |
| 51 | 12:30–12:45 | E | "Step 3, send 10 ugly 60 second Looms, not cold emails" | SCREEN_LOOM | SCREEN_FULL | Recorder UI, ugly and real. Timer at 0:47. | interface |
| 52 | 12:45–13:00 | E | "this exact four line script" | SCREEN_LOOM | MACRO | Four lines typed over the recording, one per beat. | interface |
| 53 | 13:00–13:15 | E | "just reply yes and I'll set it up for you" | SCREEN_EMAIL | SCREEN_FULL | Send, then a reply arrives: YES. | interface |
| 54 | 13:15–13:30 | E | "your voice might crack on the first one" | SCREEN_LOOM | CLOSE | Mic level moving, red record dot. Nervous silence. | interface |
| 55 | 13:30–13:45 | E | "don't touch any code or add any feature before that" | DESK_NIGHT | MEDIUM | Hand withdraws from the keyboard. | scene |
| 56 | 13:45–14:00 | E | "five conversations … the one part of the spreadsheet that annoys you" | CLINIC | MEDIUM | Two people talking at a desk. Real conversation. | scene |
| 57 | 14:00–14:15 | J | "back to Jane. Part five, running the business without guessing" | TITLE → DESK_NIGHT | GRAPHIC | Handoff back. Jane card restored, Emma card crossed. | comic |
| 58 | 14:15–14:30 | J | "a solo builder staring at a blank screen" | DESK_NIGHT | WIDE | Blank editor, wide, quiet. | scene |
| 59 | 14:30–14:45 | J | "this is why I built Atai" | SCREEN_ATAI | SCREEN_FULL | Product introduction. Real UI only. | interface |
| 60 | 14:45–15:00 | J | "connect the app you already built, cursor, lovable, bolt, replit" | SCREEN_ATAI | SCREEN_FULL | Connector row, each lights up as named. | interface |
| 61 | 15:00–15:15 | J | "scan any competitor URL, crawl it, build from its context" | SCREEN_ATAI | MACRO | URL typed, scan progress, structure extracted. | interface |
| 62 | 15:15–15:30 | J | "reads your live product, honest assessment, strips jargon" | SCREEN_ATAI | SCREEN_FULL | Audit report with findings. | interface |
| 63 | 15:30–15:45 | J | "tracks customers and payments, pairs you with AI teams" | SCREEN_ATAI | SCREEN_FULL | Dashboard with real numbers moving. | interface |
| 64 | 15:45–16:00 | J | "stop shouting into an empty room" | ROOM | WIDE | 3D empty room, one chair. Then it fills. | 3D |
| 65 | 16:00–16:15 | J | "ten years ago … today from your bedroom in a weekend" | WHITEBOARD | GRAPHIC | Timeline: then vs now, cost collapsing. | motion graphic |
| 66 | 16:15–16:30 | J | "you lazy gen Z people get it easy" | TITLE | GRAPHIC | Comedy aside, hard cut out. | comic |
| 67 | 16:30–16:45 | J | "check out atai.ink, link in the description" | SCREEN_ATAI | SCREEN_FULL | Clean CTA on the product. | interface |
| 68 | 16:45–17:00 | J | "how many hours building vs talking to customers" | WHITEBOARD | GRAPHIC | Two bars. The gap is the point. | motion graphic |
| 69 | 17:00–17:29 | J | "tired of sugar-coated AI hype" | DESK_NIGHT → TITLE | WIDE | Pull back from the desk, fade on the wordmark. | scene |

**Distribution:** 22 real-interface scenes, 17 cinematic scenes, 15 motion graphics, 8 comic interrupts, 6 3D (four metaphor worlds), 1 title. No environment repeats consecutively.

---

## 4. The six prototypes

Rendered as short clips at 960x540 for approval before the full build. Each proves a different treatment, so approving them approves the system.

### P1 — Opening hook (0:00–0:30) · interface + push
Proves real UI replaces drawn cards. A genuine HTML feed with believable post typography, then a hard cut to a payment dashboard at $0. Camera pushes 6% over 4s on the first shot, holds still on the second. Test: does the contrast between 14 likes and $0 land in one second without a caption saying it?

### P2 — AI token casino (2:45–3:15) · 3D
Proves 3D is used for a metaphor, not a backdrop. A table, chips that are API tokens, the house stack growing while the player's shrinks. Camera is locked; the motion is in the objects. Exits on a hard cut to a timeline. Test: does it read as spending without the words "token casino" on screen?

### P3 — The handoff (5:45–6:15) · comedy
Proves jokes get bespoke treatment. Mid-sentence freeze, record scratch, a JANE card crossed out, then un-crossed, an EMMA card sliding in. Runs across the verified 358.5s handoff and uses Emma's actual "Jane is dead" line. Test: is it funny, and does it also explain why the voice changed?

### P4 — Hiding behind code (6:45–7:45) · interface + scene
Proves avoidance can be shown without narration. Editor accepts every keystroke, cut to an unsent email, cursor hovers over SEND, cut back to the editor, a seventh feature is added. Three shots, one idea, no on-screen explanation. Test: can a viewer describe what the character is avoiding?

### P5 — Escape plan steps 1 and 3 (10:00–10:30, 12:30–13:00) · motion graphic + interface
Proves the four steps do not look like four identical cards. Step 1 is a typographic rewrite on a white plane; step 3 is a real screen recorder at 0:47 with a four-line script typed over it. Test: are these visibly different activities?

### P6 — Atai introduction (14:30–15:15) · product
Proves the ad section reads as a demonstration, not an advert. Real product UI only, connectors lighting up in the order the narrator names them. **No invented features.** Test: does it feel like the same video, and does it make a credible claim?

---

## 5. Asset manifest

| Asset class | Count | Source | Status |
|---|---|---|---|
| Real UI screens (feed, Stripe, editor, email, reviews, Loom, Atai) | 7 | Built as HTML/CSS and captured | Can build now |
| Motion graphics | 15 scenes | Canvas2D | Can build now |
| 3D metaphor worlds (casino, graveyard, maze, room) | 4 | three.js | Can build now |
| Cinematic human scenes (desk, clinic, theater) | 17 scenes | **Needs footage** | **Missing** |
| Atai product capture | 1 | Real product at atai.ink | Needs access or screenshots |

### The honest constraint

There is no video-generation or image-generation service available in this environment. I cannot produce footage of a developer at a desk or a dentist's office. I will not fake it with grey rectangles, and I will not claim it was generated.

Three options, and this is a decision you have to make:

1. **You supply footage.** Stock clips or AI-generated video dropped into `assets/footage/`. I build the loader, the shot timing, the colour grade and the fallbacks.
2. **I build designed stand-ins.** Stylised vector scenes with real lighting, depth of field, grain and motivated camera moves. They will look intentional and cinematic in the graphic-novel sense, but they are not photographs. Clearly labelled in the manifest.
3. **Hybrid.** Interfaces and graphics are real; human scenes are stand-ins until footage arrives. This is what I would do, and it is the only path that finishes without external assets.

My recommendation is option 3, but you should decide before Stage 4, because it determines whether the safe margins and grade are tuned for photography or for vector art.

---

## 6. Pipeline architecture

The existing deterministic pipeline is kept. Three sources are added beneath the existing compositor.

```
timestamp t
   │
   ├── SCENE SOURCE      footage clip (seeked, pre-extracted) │ HTML set (rendered) │ three.js
   ├── UI SOURCE         live DOM app, deterministic state from t
   ├── GRAPHIC SOURCE    canvas motion graphics
   │
   ├── COMPOSITOR        shot framing, camera transform, grade, grain, letterbox
   ├── CAPTION LAYER     existing transcript sync, unchanged
   └── HUD / TITLE       minimal, only where a scene needs it
```

Rules that keep export stable:

- **No CSS or requestAnimationFrame animation in any set.** Every visual state is `setState(t)`.
- **Footage is pre-extracted to image sequences** before export, so seeking cannot drift or drop frames.
- **Asset manifest is validated at startup.** A missing asset fails loudly with its timestamp instead of rendering a hole.
- **One shot table** drives both preview and export, so they cannot disagree.
- **Caption safe area is reserved by the shot table**, so no scene puts information behind text.

Planned files: `src/sets/` (HTML UI sets), `src/shots.js` (the 69-scene table), `src/three/` (four worlds), `assets/manifest.json`, `tools/extract-footage.mjs`.

---

## 7. Decisions needed before Stage 3

1. **Asset strategy** — option 1, 2 or 3 in section 5.
2. **Audio level** — Emma's sections sit 8 dB below Jane's. Fixing it means altering the master, which you told me not to do. Recommended: a separate loudness-matched export, master untouched. Approve or decline.
3. **Atai screenshots** — can you provide real captures of the product, or should I build the UI from the described capabilities and mark it as illustrative?
4. **Prototype order** — I plan P1, P3, P2 first, because they prove the three riskiest treatments.
