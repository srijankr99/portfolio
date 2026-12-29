# CONTEXT: Portfolio

Living project memory. Every session (main/planning, Sonnet/build, Haiku/research) reads this first and appends to the **Log** at the bottom after finishing work.

## Goal
A simple, responsive UX-designer portfolio, hand-coded, to replace the current Framer site
(https://srijan.framer.website/). This first version is a test run that also sets the folder
structure the real portfolio will use long-term.

- **Style reference:** https://madebyadi.cc/: minimal, lots of whitespace, calm typography.
- **Content source:** https://srijan.framer.website/ (the owner's own site).
- **About section reference:** `docs/references/id-card-reference.png`: a ticket/ID card hanging
  from a lanyard strap. Our version: an ID card with the owner's photo.

## Roles
| Session | Model | Job |
|---|---|---|
| Main chat | Opus | Planning, decisions, review. Owns this file's Decisions section. |
| Build | Sonnet | Writes all code, keeps folder structure, commits (once Git is installed). |
| Research | Haiku | Reads reference/current sites, writes findings to `docs/research/`. No code. |

## Decisions (main chat)
1. **Stack: plain HTML + CSS + vanilla JS, no build step.** Node, npm, Python and Git are not
   installed on this machine; plain files are also the easiest way to learn the structure. We can
   move to Vite/Astro later without changing the folder layout much.
2. **Local hosting:** `tools/serve.ps1`: a tiny PowerShell static server (no installs needed).
   Run: `powershell -ExecutionPolicy Bypass -File tools/serve.ps1` → http://localhost:5173
3. **One-page home** (Hero → Selected work → About → Contact) plus a `pages/work/` folder for
   case studies (one template page for now).
4. **Design tokens** live in CSS custom properties in `assets/css/tokens.css`; no hard-coded colours elsewhere.
5. **Mobile-first**, breakpoints at 640px and 1024px. Respect `prefers-reduced-motion`.
6. **Profile photo:** placeholder at `assets/images/profile/profile.jpg` until the owner adds theirs
   (we do not download files from the web without the owner's OK).
7. **Git/GitHub:** Git isn't installed yet. Once installed, init the repo, commit, and push to the
   owner's GitHub repo (owner to create/name it).

## Folder structure
```
portfolio/
├── CONTEXT.md              ← this file (project memory)
├── README.md               ← how to run, how the project is organised
├── .gitignore
├── index.html              ← home page (all main sections)
├── pages/
│   └── work/
│       └── case-study-template.html
├── assets/
│   ├── css/
│   │   ├── tokens.css      ← colours, type scale, spacing, radii, motion
│   │   ├── base.css        ← reset + element defaults
│   │   ├── layout.css      ← containers, grid, section spacing, breakpoints
│   │   ├── components/     ← one file per component (nav, project-card, id-card, footer…)
│   │   └── main.css        ← imports everything above, in order
│   ├── js/
│   │   ├── main.js         ← entry point, wires modules
│   │   └── modules/        ← one file per behaviour (id-card.js, nav.js, reveal.js)
│   ├── images/
│   │   ├── profile/
│   │   ├── projects/
│   │   └── icons/
│   └── fonts/
├── content/                ← plain text/JSON copy pulled from the old site (source of truth for words)
├── docs/
│   ├── research/           ← Haiku findings
│   ├── references/         ← inspiration screenshots
│   └── decisions/          ← short notes on why things were chosen (ADR style)
└── tools/
    └── serve.ps1           ← local dev server
```

## ID card (About section) spec
- Card hangs from a lanyard strap coming from the top of the section, with a ring/eyelet like the reference.
- Look: cream card, notched ticket corners, dashed perforation dividers, small monospace labels,
  photo block, name, role ("Product / UX Designer"), location, an ID number, a decorative barcode.
- **Enter animation:** when the About section scrolls into view (IntersectionObserver), the card
  drops from above and settles with a springy overshoot (~1.2s).
- **Idle animation:** afterwards it sways gently forever, like wind: rotation around the top pivot
  (strap anchor), roughly ±2.5°, mixed with a small rotateY/translate so it doesn't feel mechanical
  (two out-of-phase keyframe loops of different lengths, e.g. 6s and 9s).
- Optional nice-to-have: slight extra swing on pointer hover.
- `prefers-reduced-motion`: no drop, no sway, card just appears.
- Next to the card (stacked on mobile): the About copy from the current site.

## Status
- [x] Folder created, reference image saved
- [x] Research: reference site + current site content (Haiku)
- [x] Build: scaffold, components, ID card, responsive pass (Sonnet): first pass done; photo is placeholder.svg fallback
- [x] Content filled in from research (6 projects, hero, about, experience, socials; TODOs flagged in HTML comments)
- [~] Hosted locally (server running on :5173): awaiting owner review
- [ ] Git installed, repo initialised, pushed to GitHub

## Log
- 2026-12-17: Main: created project, decided stack + structure, started research and build sessions.
- 2026-12-17: Research (Haiku): wrote `docs/research/current-site-content.md` (home, experience, six case studies, links, image URLs), `docs/research/reference-madebyadi.md` (structure, Geist/Geist Mono type, #fcfbfc/#1d1d1d light and #0a0a0a/#ededed dark palette, motion, 10 patterns) and `content/site.json`. No profile photo confirmed (candidate URL only). Email not published on the site. Experience dates for two entries are ambiguous; flagged for owner.
- 2026-12-17 - Build (Sonnet): created full folder structure, README, .gitignore, ADR 0001, tools/serve.ps1, index.html (hero/work/about+ID card/contact), CSS split (tokens/base/layout/components/main), JS modules (nav, reveal, id-card), case-study template, placeholder.svg. ID card: drop-in via IntersectionObserver, 6s sway + 9s drift layers, hover nudge, reduced-motion respected. No content/site.json or docs/research existed yet, so all copy is marked PLACEHOLDER. Server verified 200 on http://localhost:5173 (PID 2608). Not done: real copy, real profile.jpg, project images, socials links, md MIME type in serve.ps1.

- 2026-12-17 - Build (Sonnet): replaced placeholders using content/site.json. Added hero stats + resume link, 6 work cards (hot-linked Framer thumbnails, chain local .jpg -> Framer URL -> placeholder.svg via new modules/image-fallback.js), About copy + skills, Experience section, real socials, ID card photo (local -> Framer portrait -> placeholder), location Bengaluru IN, ID SK-2026-001. Added .md MIME. Responsive checked at 375/768/1280 (no horizontal overflow), hover swing and reduced-motion rules verified, case-study page OK. Server restarted, PID 22980. Open TODOs: owner email; thumbnail pairing unconfirmed (looked correct at 768px); AIEdge and Aquarelle role titles; freelance dates; NearBuzz 2022-24 entry inferred; confirm location; per-project case-study pages (cards link to template); USDT Marketplace and Smara (external) and Thoughts/Tools sections not included; hot-linked images depend on Framer staying up.

## Design pass v2 (main chat, 2026-12-17)
Owner asked for: real content only, 2 case studies (UPDEED, UPSC.PRO), colour with character, light/dark switch with a circle-expand reveal, a richer hero with an image on the right, real images from the current site, a finished look, and NO em dashes anywhere.

**Colour** (taken from the current Framer site's identity):
- Signature accent: coral red `#E84343` (the old site's hero background). Dark-mode accent: `#FF6B5E`.
- Secondary: mint/sage `#A8C8BE` (the old site's brush-stroke swash). Dark: `#7FB3A5`.
- Light theme: background warm off-white `#FAF7F2`, surface `#FFFFFF`, text `#151312`, muted `#6B6460`.
- Dark theme: background `#151312` (also from the old site), surface `#1E1B19`, text `#F3EEE8`, muted `#A39A93`.
- Per-project tints on the work cards only: UPDEED green `#0ABF53`, UPSC.PRO blue `#3A5BCD`.
- Use the accent with restraint: links, highlights, the hero panel, the ID card details, and the theme toggle.

**Theme switch:** a sun/moon icon button in the nav. Clicking it grows a circle out from the button until it covers the page in the new theme (View Transitions API with a `clip-path: circle()` reveal from the click point, about 600ms, ease-out). If the browser doesn't support that, the theme swaps instantly. The choice is saved in localStorage, and the first visit follows `prefers-color-scheme`. A small inline script in `<head>` stops a flash of the wrong theme. With reduced motion, the swap is instant.

**Hero:** split layout. On the left: an eyebrow line, "Hey! I'm Srijan,", the bio, the CTAs and the stats (written "4+", "15+", "5+"). On the right: the B&W portrait sits on a coral rounded panel, with a mint brush-stroke SVG swash across it and 2 or 3 small floating chips (for example "Product Designer", "Bengaluru, IN", "AI · SaaS · EdTech"). On mobile it stacks, with the image first and kept small.

**Sections:** Nav, Hero, Selected work (2 large cards), About (ID card), Experience, Writing (the 3 Medium articles), Contact/footer.

**Case studies:** `pages/work/updeed.html` and `pages/work/upsc-pro.html`, using the real copy and images from the old site, edited down to read well. The template moves to `docs/templates/`.

**Images:** the owner has asked to use their own images from srijan.framer.website. These are downloaded into `assets/images/` (profile and per-project folders) so the site doesn't depend on Framer.

**Copy rules:** no em dashes (the long dash) anywhere in site files. Use commas, colons, full stops, or "to" for date ranges. Fix typos (positive, Behance).

- 2026-12-17: Build (Sonnet), design pass v2. Trimmed to 2 case studies (pages/work/updeed.html, upsc-pro.html; template moved to docs/templates/). Downloaded 17 images from framerusercontent.com with the owner's OK (see list in the report): profile cut-out portrait, 10 UPDEED, 6 UPSC.PRO, all local now, no hot-links. New tokens for light and dark themes, theme toggle (modules/theme.js, View Transitions circle reveal, localStorage, inline head script), split hero with coral panel, mint swash and floating chips, tinted large work cards, Writing section, ID card words changed to Design/Research/Prototype/Ship with coral accents, drop trigger at 20 percent. Em dashes removed from site files (count 0 outside docs/research). Verified at 375/768/1280, light and dark, no horizontal overflow. Open TODOs: owner email; AIEdge and Aquarelle role titles; freelance dates; NearBuzz 2022 to 2024 entry inferred; location Bengaluru IN to confirm; UPSC.PRO 2023 to 2025 vs AIEdge 2025 overlap; Writing read time for the 2023 article; ID card photo is the cut-out PNG (swap if a JPG is wanted).
- 2026-12-17: Build (Sonnet): hero swap. Portrait panel is now on the right from 1024px up, text on the left. DOM is text-first (good for screen readers); on mobile and tablet below 1024px the image is moved on top with CSS order. Chips unchanged and still sit well. Checked at 375/768/1280.
- 2026-12-17: Build (Sonnet), design pass v3 (owner feedback). Home: ID card now hangs from the nav bar in the hero (drops in on load, sways); the coral portrait card moved to the new pages/about.html; new pages/contact.html (big Contact title, image, detail rows). Nav is Work, About, Contact (Writing removed from nav; the 3 articles now sit in the Side projects tab). Home shows the two highlight projects (UPSC.PRO, UPDEED) then a pill switcher with Experience (expandable rows), Side projects and Hobbies (placeholder, TODO). Serif now only on h1 to h3. More whitespace (bigger section gaps). Added DESIGN-SYSTEM.md plus text-style tokens/classes, .rows and .tabs components, modules/tabs.js. Checked 375/768/1280 light and dark, no overflow. TODOs: hobbies content, owner email, side-project links that still point to the old Framer site (Zyrro, Spatial, Interactions).

- 2026-12-17: ID card scaled to always fit inside the first screen (id-card.js fit), slower 3s drop with soft bounces, red photo background, looping diagonal shine, new 3-column footer (brand, Links, Contact plus icons), synthesized hover/click/ID card sounds with a nav mute button (modules/sound.js).

## Publishing (main chat, 2026-12-17)
- Repo: https://github.com/srijankr99/portfolio (public, branch `main`)
- Live (GitHub Pages, deploys from `main` root on every push): https://srijankr99.github.io/portfolio/
- `.nojekyll` at the root makes Pages serve files as-is. Keep all asset paths relative so the `/portfolio/` subpath works.
- Commits use the GitHub no-reply email so the owner's personal email stays private.
- To ship a change: `git add -A`, `git commit -m "..."`, `git push`. Pages updates in about a minute.
- Later: move hosting to Vercel or Cloudflare Pages (both can import this repo directly; no build step needed).

- 2026-12-17: Research (Haiku), peer request from the homepage setup session: wrote `docs/research/reference-yuvraj-case-study.md` from yuvrajsingh.work. Read-only, nothing downloaded. Read the two longest case studies, /work/fitmint-challenges (5.3k chars) and /work/rifa-portal (5.1k chars). Covers storyline, media, small-device patterns and a 10-item steal list for UPDEED. Pull-quote and callout styling not confirmed from the HTML.

- 2026-12-17: UPDEED case study v2 (plan: docs/plans/updeed-case-study-v2.md). pages/work/updeed.html rebuilt as a process-led story: header with opening statement, meta, cover and 3 stats; 01 Context to 11 Reflection; onboarding, profiles and campaigns each follow challenge, IA diagram (HTML), low-fi, final screens, impact, trade-off. New components: stage, timeline, flow, case-story layout, side index, reading progress (documented in DESIGN-SYSTEM.md). 10 Figma renders cropped and saved as JPG in assets/images/projects/updeed/figma/ (originals kept in docs/assets-src/updeed-figma/). Empty slots: cover.png (uses cover-phone-banner.png meanwhile), figma/lofi-onboarding.png, lofi-profiles.png, lofi-campaigns.png, hifi-profile-impact.png, hifi-campaign-creation.png, brand-logo.png. OWNER to confirm: 45% vs 50% onboarding drop-off, platform wording, three trade-off lines, reflection lessons.

- 2026-12-17: Main: reviewed UPDEED case study v2 (plan in docs/plans/updeed-case-study-v2.md). Empty Figma slots now collapse until their file exists (data-optional). Pushed to GitHub Pages. Waiting on owner: 7 Figma exports, drop-off figure (45% or 50%), OWNER: confirm comments.

- 2026-12-18: TEST BRANCH `design-system-tabfolio` (main untouched). Applied the Tabfolio design system (from the DESIGN.md of plum-rectangle-244758.framer.app) across the whole site: Manrope only, #FAFAFA canvas, ink #04111F, glass nav pill (not sticky), dashed list dividers, 44px r20 buttons, tool cards, skill chips, stacked experience rows, 4-column footer with copy-email toast (needs owner email), hero wave glow, new breakpoints 810 and 1280. Dark theme is a derived variant. Red ID-card photo kept on purpose via `--color-card-photo`. DESIGN-SYSTEM.md still documents the OLD system; rewrite it only if this branch is adopted.

- 2026-12-18: About page rebuilt on the test branch from the reference /about: hero, portrait + story, skills (from resume), education, photo carousel (5 photos in assets/images/about/, scroll-snap, prev/next, `modules/gallery.js`). Home experience corrected from the resume: Freelance Oct 2025 to Present, AIEdge Product Designer Oct 2024 to Oct 2025 (Hyderabad), NearBuzz Aug 2022 to Oct 2024, Aquarelle Designer Nov 2020 to Apr 2021. Creative Dignity removed (not on resume). Owner email (srijankr99@gmail.com, from the resume) added to the footer with copy-to-clipboard and to Contact. Resume phone number deliberately not published. OWNER: the About story paragraphs are drafted from the resume, add your own voice; resume handles for Behance/Medium/Dribbble/LinkedIn differ from the URLs currently linked, confirm.

- 2026-12-18: DECISION: the owner adopted the Tabfolio design system for the whole site (test branch design-system-tabfolio merged into main). DESIGN-SYSTEM.md rewritten to match. Layout stays wide (1280px container); right-hand scroll ticks on every page, left On this page index on case studies only. Home More section replaced by Experiments: tinted tiles that open a details dialog, with See all experiments linking to the new pages/experiments.html (feature tile plus Writing). Nav now Work, Experiments, About, Contact. Experiment tiles have no media yet (OWNER: add images or videos); RootX.AI tile drafted from the resume. Contact page rebuild in the yuvrajsingh.work Get in touch pattern (email and LinkedIn cards, dark call-to-action, short-note form via mailto) is DONE: the cards are copied from the About page block, and the form (modules/contact-form.js) reads the address from the email card. Home shows 3 experiment tiles, the Experiments page all 6; work cards carry a kind label chip.

- 2026-12-18: Layout narrowed to a 56rem (896px) content column (--container-max), case-study stages capped at 60rem. Paper background borrowed from the yuvrajsingh.work technique: a fixed generated SVG grain layer (html::before, --grain-image) plus two hairline frame lines at the column edges (body::before, --frame-line, 1100px and up). Both are tokens with a dark variant. About ID card cap raised to 875 to match the narrower text column.

- 2026-12-18: Nav is now a left rail from 1280px (name text instead of the avatar picture, stacked links, violet dot on the current page, toggles bottom left), like yuvrajsingh.work. Below 1280px it stays the centred pill with the name at the left. Case studies show only Work in the rail plus the On this page index.

- 2026-12-18: One tagline everywhere: "I design products that feel simple to use and worth coming back to." (Home hero line, About heading, footer on every page, meta descriptions, content/site.json). Home heading now ends with a full stop.

- 2026-12-18: Tagline changed again, chosen by the owner: "a product designer blending creativity with purpose, so every product feels simple to use and worth coming back to." Used in the Home hero (after "Hey! I'm Srijan,"), the About heading (after "Hi, I am Srijan,"), every footer, meta descriptions and content/site.json. About paragraphs re-blended so they do not repeat creativity or purpose.

- 2026-12-18: Owner did not like the left rail. Links are back in the top centre pill; the name stays top left and sound/theme buttons bottom left from 1280px. Home hero: avatar picture removed (small eyebrow 'Product Designer, Bengaluru' instead), 'About me' button removed, primary button reads 'View my work', heading and sub text larger.

- 2026-12-18: Nav is plain text (no pill, no label), fixed to the top, current page marked by darker text and a small dot. Hero text sizes back to the original. Hero button is 'Let's connect' with an always-visible arrow icon, linking to Contact. Hero eyebrow 'Product Designer, Bengaluru' kept.

- 2026-12-18: Nav page-to-page animation fixed: the nav is held still (own view-transition group) and only the dot glides; before, the whole link text morphed. Contact page redesigned (no longer like the reference): two columns, big 'Let's talk.' heading, email as large click-to-copy type, hairline link rows (LinkedIn, Behance, Medium, Dribbble), sticky note form on the right. Email and links are read from the About page markup by the generator.

- 2026-12-18: ID card reworked: name shown once (bottom), pen-tool curve mark replaces the abstract logo, top role line replaced by skills (UX research, UI design, Design systems), ID number replaced by Focus (AI, SaaS), side punch-hole cut-outs removed, barcode replaced by a real QR code (inline SVG, version 3, level M) that encodes https://srijankr99.github.io/portfolio/. If the site moves to a custom domain the QR must be regenerated.

- 2026-12-18: ID card again: pen-tool mark and QR section removed (owner will supply a logo), so the data row (Role, Location, Projects 15+) is the last section. Punch holes are back as true cut-outs: each section paints its own card colour and masks half circles out of its top and bottom corners, so the page shows through. Photo made taller (1:1.3) to keep the card level with the About text.

- 2026-12-18: ID card: barcode section with ID number and Say hello restored (QR removed); photo ratio back to 1:1.02 (the taller 1:1.3 crop looked stretched). Logo in the card header is the S mark cropped from the owner's reference image (assets/images/profile/card-logo.png, white on transparent, shown on an ink tile). The reference image also carries a SENTE wordmark which was NOT used. OWNER to confirm the mark is theirs to use.

- 2026-12-18: Card logo inverted per owner: now a dark S mark on the white card (no tile), the same shape as the reference with colours swapped.

- 2026-12-18: Card logo replaced by an SK initials badge (red tile, white letters, pure CSS) because the S mark from the reference image was not the owner's. card-logo.png deleted from the project. Owner may still supply their own logo.

- 2026-12-18 (branch intro-pull-card, not merged): Home opening. The ID card hangs alone on an empty screen with 'Pull it down'; drag it (or tap, or Enter) and the hero comes in while the card flies to its place. Skip button and Esc skip it. Shows once per browser session (sessionStorage 'introSeen'); add ?intro to the Home URL to replay; skipped for reduced motion. Files: assets/js/modules/intro.js, assets/css/components/intro.css, a small inline script in <head> (generated by Head in gen2), and a hand-over event in id-card.js. To go back to the old design: git checkout main.

- 2026-12-18 (branch intro-pull-card): Intro now plays on every real Home visit (typed address, external link, refresh, or the replay icon in the nav which links to Home with ?intro); it is skipped only when clicking around inside the site (same-origin referrer). No sessionStorage any more. Landing made bouncier: five damped rebounds plus a swing of the card on its strap (2s).

- 2026-12-18 (branch intro-pull-card): On release the hero text now rises from 170px below, line by line (.intro-rise), and the card travels to the right on a separate sideways animation (the CSS translate property) so it is over the hero before its bounces finish.

- 2026-12-18 (branch intro-pull-card): Fixed the odd Work-from-another-page transition: Home used to load at the top, play its entrance animations and then smooth-scroll down to #work. Now a head snippet adds html.jump when Home is opened with a hash: the page lands on the section at once, no entrance animations, smooth scroll back on after load.

- 2026-12-18 (branch intro-pull-card): Footer now has a hairline above it (same as sections). Home nav: the name 'Srijan' is the selected item while the hero is on screen and 'Work' once the work section is reached (scroll-spy in nav.js). Work from another page: Home stays hidden, jumps to #work as soon as the page is parsed, then shows, so the hero is never seen first.

- 2026-12-18 (branch intro-pull-card): The intro no longer plays on a refresh. It plays when Home is opened fresh (typed address or a link from elsewhere) or via the replay icon (?intro); a refresh and clicking around inside the site skip it.

- 2026-12-18: ID card: Projects replaced by Experience 4+ years, and '4+ years' in the header replaced by 'Brand identity'. Zyrro removed from Experiments and Home (NDA, owner has no permission to show it). Footer: 'Let's chat' replaced by a 'Socials' label, nicer LinkedIn / Dribbble / Behance / Medium icons (grey, dark on hover), Resume link removed from the footer links (still on About).

- 2026-12-18: Shorter tagline for About (heading and meta description) and every footer: 'a product designer making products simple to use and worth coming back to.' The Home hero keeps the longer one ('...blending creativity with purpose, so every product feels simple to use and worth coming back to.').

- 2026-12-18: One accent colour everywhere: --color-accent changed from violet-blue #4513eb (dark #9a82ff) to the ID card red #e84343 (dark #ff6b6b); --color-nav-current now aliases it. Project tints on the case studies (UPSC blue, UPDEED green), the pastel tags and the hero glow were left alone.

- 2026-12-18: All buttons (.btn: Let's connect, Get in touch, My Resume, Send note, case-study buttons) now behave the same: hover or keyboard focus turns them red (--color-accent, white text), pressing turns them a deeper red. The unused .btn--inverse variant was removed.

- 2026-12-18: Buttons: removed the browser's default border on <button> (the stray border on Send note), and the hover is now an animation: red rises from the bottom edge and fills the button, label turns white, arrow nudges; pressing squeezes it and darkens the red. Same .btn rule for every button.

- 2026-12-18: Button hover simplified to a quiet fade: the background fades to red and the label to white over 0.28s, pressed is a slightly deeper red; no fill sweep, no movement (the fill-up version was too much).

- 2026-12-18: Intro backdrop now carries the page's paper grain and the top-right glow (same tokens as .hero-glow), so in dark mode the opening no longer shows a flat black screen with the gradient missing when switching to or from it.

- 2026-12-18: Case-study motion, inspired by a reference portfolio case study (structure and feel only, nothing copied). New assets/js/modules/case-motion.js + assets/css/components/case-motion.css: story blocks rise and fade in once, groups (tiles, insights, steps, timeline, flow, swatches, columns) arrive one by one, pictures settle from a slight zoom, and numbers such as +40% count up. Skipped for reduced motion. UPDEED: three draft '.why' callouts (Onboarding, Profiles, Campaigns) built only from numbers already on the page; marked OWNER in the HTML, to confirm or rewrite. Left nav and all existing content untouched.

- 2026-12-18: Case studies: cards (tiles, insights, columns, swatches, timeline) now sit in the same reading column as the text instead of the wider stage; screenshots (figure.stage) stay wide. Four-up impact tiles became two by two. Browsers may hold the old CSS: hard refresh if cards still look wide.

- 2026-12-18: UPDEED: the header (title, lede, cover, meta, snapshot stats) now sits in the same reading column as the text (.case-col). The cramped seven-column Approach timeline is replaced by .phases: a month ruler (Aug to May) with one bar per phase, short one-line subtext, bars grow in on scroll. Phase subtext was shortened by me; edit it in pages/work/updeed.html.

- 2026-12-18: Case-study spacing tightened (case-story.css): section gap 152px to 80px, block gap 40px to 32px, the first block after a section heading 8px closer, and small labels such as 'My role' sit 16px closer to their content.

- 2026-12-18: UPDEED: section dividers now have equal space above and below (40px each, was uneven). The UPDEED page highlights in its own brand green: <body> sets --color-accent to --color-green (and its ink), so row hovers, focus rings, selection, insight numbers, trade-off rules, progress bar and the left nav dot are green here. The top nav's current dot stays the site red on purpose. UPSC.pro has not been given its blue yet.

- 2026-12-18: UPSC.pro now highlights in its own blue the way UPDEED does in green: <body> sets --color-accent to --color-blue-accent (new token: #3a5bcd light, #8ba3ff dark so text stays readable). The top nav dot stays the site red.

- 2026-12-18: New case study pages/work/usdt-marketplace.html (12 sections, built on the UPDEED layout; credits Yuvraj Singh as co-designer). Accent is Trust Mint in dark and Money Green in light (--color-usdt, --swatch-usdt-* in tokens.css); page CSS in components/case-usdt.css; count-up now handles commas, decimals and K or + suffixes. The five GIFs (hero, motion-overview, motion-1..4) are git-ignored and loaded lazily except the cover; a <picture> swaps in a JPG still (*-poster.jpg) under prefers-reduced-motion, so the later MP4 swap is one element per figure. Heavy PNGs became JPG q85. Home Work now has a third wide card; the USDT craft-tile dialogs (home and Experiments) open the case study first and keep Medium as a secondary link. OWNER items are marked in the HTML: year, who did what, three trade-offs, the job named for each motion rule, and the launch window (write-up says 2 weeks, analytics says 30 days). The before and after site image is shown as a stage, not a slider (it is not a clean 50/50 split). Old-site image is only 640x485, so no scroll-capped stage.

- 2026-12-18: USDT page now uses the six MP4s (muted looping video, poster JPG, width and height set) instead of GIFs; the page no longer references any .gif. New modules/case-video.js plays each video only while on screen and, under prefers-reduced-motion, leaves the poster with a Play animation button. The GIFs stay git-ignored and local.

- 2026-12-18: USDT Marketplace moved out of Work: the home Work grid is back to two cards, and USDT is now the first Experiments tile (home and Experiments page), showing hero.mp4 (logo, wordmark, then the page slides up) via video[data-loop]; the dialog opens the case study and keeps Medium as secondary. USDT case-study stages use a light ground (--swatch-usdt-ground) because the images are light brand boards. case-video.js now covers tiles too and restarts each video from the first frame when it scrolls back into view; reduced motion leaves the poster. Banner loop 1 MP4 matched its GIF frame for frame and in length (4s), so the fix was the restart behaviour.

- 2026-12-18: UPSC.PRO case study rebuilt (pages/work/upsc-pro.html) to the UPDEED/USDT depth: 12 sections in three acts (UPSC.PRO, Deep dive: Prelims, back to UPSC.PRO), a two group side index, blue chapter opener and closing bands, ecosystem cards, week timeline, before/after table, lo-fi strip and a flow viewer (ARIA tabs from tabs.js plus snap strips of phones, arrow buttons and keys; assets/js/modules/flow-viewer.js, assets/css/components/case-upsc.css). Screen captions, the Live status, the sequencing trade-off, the Coach 'revisit' line and the reflection notes are marked OWNER: confirm in the HTML. Optional web screens slot is a comment in section 10 (no web screens exist). Cropped the dock app icon to app-icon.png and removed mockup-app-icon.png, badge-upsc-pro.png, mock-iphone.png and mock-tablet-dark.png (unused); mock-laptop-dark.png stays for the home Work card. Includes the main chat's .gitignore (docs/assets-src/) and tools/serve.ps1 (mp4, pdf) edits.

- 2026-12-18: UPDEED stages are now white (.case--light on the page, tokens --color-stage-white*, rule in case-usdt.css). The ten Figma phone exports in assets/images/projects/updeed/figma had a baked-in #111 background; it is now white (edge flood fill, saved as 90% JPG, same file names). research-campaign-strong.png is a dark infographic and was left as is. Originals are not kept in the repo.

- 2026-12-21: Smara is now richer inside Experiments (no case study page): tile cover and dialog use the primary-logo slide, the dialog lists the facts and holds a 13-page gallery of the Behance brand book (assets/images/projects/smara/, JPG 84%, from Behance's public CDN). craft.js moves an optional .craft-gallery out of the text column; styles in craft.css. Credit line: Yuvi and Rishi (Zango Studio left out as asked), year 2026. OWNER: confirm the 53-page, Bengaluru store and in-market claims. The Vimeo animation was NOT downloaded (Vimeo returned 401 and the retry was blocked): need the MP4 from the owner.

- 2026-12-21: Smara is now a full page, pages/work/smara.html, in the USDT layout but called 'Branding' not 'case study'. 9 sections, hero is the owner's video (assets/images/projects/smara/hero.mp4, 1280x960 H.264 from the 1440p source, 3.1 MB, poster frame at 7.2 s), 15 brand-book JPGs, white image stages (case--light), Smara tokens (maroon highlight in light theme, gold in dark). The Experiments tile now plays the video and its dialog links 'See the branding' (page) plus 'Also on Behance'. The earlier in-dialog gallery code in craft.js/craft.css stays but is unused. OWNER: confirm role, the outcome claims and that Zango Studio is left out of credits.

- 2026-12-21: Smara page: added brand-book pages 15 (dark background) and 44 (social posts), and erased the printed page numbers and section labels from all brand-book images (flat colour or edge-row fill; the gold pattern slide uses a patch). Re-exported at JPG 86%.

- 2026-12-21: Experiments page is now a masonry like the reference: CSS columns (3 on desktop, 2 on tablet and phone), each card in its own proportion (--r set per tile in gen2.ps1's $tileRatio) with its name as a caption underneath; videos (USDT, Smara) play inside the cards as before. The home page keeps the square grid. To add a card: add a Tile and a ratio entry; the columns balance themselves.

- 2026-12-21: Experiments wall reworked to the second reference: tight 12px masonry, USDT spans two columns (data-span in gen2.ps1 $tileSpan), no captions or kind chips on the wall, a pause/play button on video cards. assets/js/modules/craft-masonry.js packs cards by row span (grid-auto-rows 1px under .js) and adds the buttons; craft.css holds the rules. Home page grid is unchanged.

- 2026-12-21: RootX2 case study built (pages/work/rootx.html, assembled by scratchpad build-rootx.ps1 from the USDT template): 11 sections from the old Framer page (research stats, HMW, 4-week process, brand, lo-fi, chat, tenants, admin, iteration, reflection), violet accent tokens (--color-rootx), light stages. Images exported from the old site's public assets to assets/images/projects/rootx/ (hifi-*, lofi-*). New 9.5 s loop video hero.mp4 (+poster) made with ffmpeg from the hi-fi screens (zoompan and crossfades, loops back to the login frame), used on the Experiments tile (ratio 4/3) and the page cover. Tile now links 'Read the case study'. OWNER: confirm research sample, status/outcome and reflection lines.

- 2026-12-21: RootX2 reworked after feedback. The video-screens card is replaced by a logo animation: an 8 s CSS/SVG loop of the real wordmark (letters rise, X glitches in, 2 pops, the two o's glance and blink), built from the owner's logo SVG (assets/images/projects/rootx/logo-wordmark.svg, logo-mark.svg). CSS in components/case-rootx.css, restart/off-screen/pause in modules/anim-loop.js; used on the Experiments tile (pause button via craft-masonry.js) and the case cover. Brand section now has logo cards, primary violet + 3 tints (75/50/25), 5 neutrals (#FFFFFF #F2F2F2 #718096 #333333 #111111, hex read from the old Framer file) and an Inter specimen (self-hosted assets/fonts/inter-latin-wght.woff2). Added the owner's 36 s prototype recording as section 10 (prototype.mp4, 1.2 MB-ish). Colour names Violet 75/50/25, Cloud, Slate, Graphite, Ink are mine. Old hero.mp4 removed.

- 2026-12-21: Experiments dialog restyled to the reference: media in a framed tray on the left, kind label, title, description, dashed rule, tags and full-width CTAs on the right (stacked on phones). Only cards with two CTAs (USDT, Smara) open it; single-link cards (RootX, Spatial, Interactions) are now plain links, external ones open in a new tab. gen2.ps1 Tile decides this from href2.
- 2026-12-21: Spatial Design and Interactions in Figma rebuilt as native case pages (pages/work/spatial-design.html, interactions-figma.html) with looping card videos; Experiments wall order USDT, Smara, RootX, Spatial, Interactions; home shows USDT, Smara, RootX. OWNER: confirm years, roles, clip captions, Spatial 'Product designer' role.
- 2026-12-21: Spatial: scroll-driven Vision Pro that comes apart layer by layer (7 transparent layers from the Framer page, scroll-scenes.js), merged component/login/Photos stages. Interactions: stripes cover animation (7 webp panels, CSS), bigger clips with use notes, Thank you panel with letter animation over the mountain reel. Experiments cards for both are now CSS loops (loop-anim), old card videos removed. stage-tone.js tones every .stage to its images (white pics on white frames, black on black). OWNER: confirm clip captions and 'use' lines, the 'built in layers' note.
- 2026-12-21: Spatial scroll scene now matches Framer: layers separate first, then the headset (keyed video frames, assets/images/projects/spatial-design/vf, drawn to canvas by scroll) turns to show its lenses; no black box, it sits on the page background. Fixed the colour fringe at rounded corners behind videos (case-cover and craft tiles).
- 2026-12-21: Experiments page: the masonry grid used 1px rows from first paint, so tiles collapsed and the Writing section showed right under the heading until the script measured the cards, then jumped down. The 1px packing now applies only after craft-masonry.js adds .is-packed.
- 2026-12-21: Spatial Design scroll scene smoothed after studying how apple.com/apple-vision-pro does it (one pre-rendered clip, eased, not stepped stills). Scroll is now a target; one rAF loop eases toward it and sets the layer offsets and the headset frame from the same value; neighbouring frames are cross-blended; frames only count once decoded.
- 2026-12-21: Spatial Design: frames around renders now take a soft accent tint of the theme surface (light and dark) instead of black, images rounded; removed the "A computer you wear, built in layers" note from the scroll scene.
- 2026-12-21: Spatial Design: black backgrounds keyed out of the five component images (dialog, share sheet, app icons, keyboard, colour pickers; dashed Figma frame lines removed too); they now sit directly on the tinted stage with a soft shadow. Colour system and type/materials stay as dark rounded panels (white text would vanish without them).
- 2026-12-21: Spatial Design: component renders made smaller (max height, keyboard and pickers side by side); colour system and type/materials rebuilt as real HTML (theme aware, compact) replacing the two black PNG boards. OWNER: confirm material swatch look.
- 2026-12-21: Nav: case studies keep the Experiments tab selected when opened from Experiments (nav.js remembers the section in sessionStorage; default stays Work). Spatial Design: component stages and colour/type boards made smaller still.
- 2026-12-21: Nav: the Experiments tab swap on case studies now happens in a small inline script right after the header (first paint is correct, no Work-then-Experiments flash). Spatial scroll scene about 1.6x faster (scroll length 240vh to 150vh, easing 70ms to 40ms).
- 2026-12-21: UPSC and UPDEED: stage tone now decided from images loaded so far (lazy sideways scrollers kept the black default; wireframes now white in light mode); remaining dark stages take a soft tint of the page (same as Spatial); UPDEED "What makes a campaign strong" rebuilt as page elements instead of a black image.
- 2026-12-21: UPSC.PRO polish: all frames tinted (white wireframes now stand out, both themes); six-flow chips readable with borders; Deep dive band redone as a soft panel with a blue rail; flow viewer tabs and arrows restyled to follow the theme; cover phones split into two layers with a rise-in and gentle drift, reused on the products card and the Home card.
- 2026-12-21: Fixed invalid var(--color-text) (no such token) in the new Spatial and UPSC rules; now var(--color-ink). Flow chips have visible borders in both themes.
- 2026-12-21: UPSC.PRO phones animation made livelier: drifting glow, moving grid, light sweep, three floating cards (decorative, OWNER: confirm wording "Correct answer", "Score 78%", "Streak 12 days"), bigger phone motion. Same on cover, products card and Home card.
- 2026-12-21: UPSC.PRO phones animation: floating cards removed (kept glow, grid, sweep and phone motion).
- 2026-12-21: UPDEED cover and Home card: banner text and download buttons removed; two phones on green, back one splash, front one fades through four screens, soft glow and halftone drift. Built from the existing screen mockups, no new image needed.
- 2026-12-21: UPDEED cover and Home card redone: the two phones are cut out of the original banner (same screens, text and buttons dropped), centred on the green, with a soft 3D sway, light sweep, glow, halftone and rising specks. Replaces the first attempt that used other screens.
- 2026-12-21: Socials as logos: Contact page text LinkedIn row replaced by a "Find me on" row of logo buttons (LinkedIn, Dribbble, Behance, Medium) in the same list as the email; footer "Socials" label removed on all pages so the icons sit straight under the email.
- 2026-12-22: NavioFi brand identity added under Experiments (pages/work/naviofi.html plus first card). Cover and card use the animation from meetuv.com/work/naviofi-direction-b, cropped to 4:3 and muted. Images supplied by owner. OWNER: confirm role split with UV, year and process steps; palette board shows wrong hex for Aged Jade and Flow Gradient; tote mockup still has STOIKA placeholder text.
- 2026-12-22: NavioFi: Experiments card is now portrait 9:16 with its own full-height copy of the animation; cover-screen, construction grid and light lines images sit bare on the page (no panel); cover-screen caption removed; white border cropped off the construction image.
- 2026-12-22: NavioFi credits now name Yuvraj and the "Also on" link is removed. Experiments order: USDT, Smara, RootX, NavioFi, Spatial Design, Interactions.
- 2026-12-22: NavioFi: the pattern image also sits bare, with its caption on the page.
- 2026-12-22: UPSC.PRO gained the Mains web app chapter (sections 11 to 15), Admin (16) with no screens (owner has no permission to show them; admin and mains laptop mockups deleted), Prelims web screens in 10, side index now 18 sections in 4 groups. Plan: docs/plans/upsc-mains-chapter.md. OWNER: confirm the two Mains trade-offs and the new reflection line.
- 2026-12-22: UPSC.PRO product cards redesigned (Mains uses the old laptop render cut out as mains-laptop.webp; abstract admin placeholder), status labels and chips outlined, copy now says all three products launched (owner confirmed; current running status unknown).
- 2026-12-23: UPDEED page updated from the owner's PDF (docs/plans/updeed-pdf-update.md): tinted stage in both themes (case--light removed, stage-tone off via data-tone-off), composites replaced by screen viewers, campaign table and reasons, closing screen wall. Placeholder text on the campaign cards and typos in the screens replaced with sample content (same file names). Owner confirmed: 50% drop-off stays; Impact Profile was never built, so the PDF's '40% used Impact Insights' claim stays out. OWNER: confirm the 'Why it works this way' cards. Not pushed.
- 2026-12-23: UPDEED stages are now a neutral grey (ink mixed into the page colour) instead of green, at the owner's request; closing wall has no edge fade, phone shadows are tight, strip scrollbar hidden.
- 2026-12-23: UPDEED now says Launched (status in the header, Impact, closing line), worded like UPSC.PRO. Owner confirmed it went live; current running status unknown, so never write 'live now'.
- 2026-12-23: Pushed to the live site up to 978b3c8 (NavioFi, UPSC.PRO Mains, UPDEED) and checked. Earlier 'Not pushed' notes no longer apply.
- 2026-12-23: Smara page: the 16 brand-book slides now sit straight on the page (stage--bare), image and caption only, no panel behind. Not pushed.
- 2026-12-23: Smara: cropped the baked-in frames and margins off slides 13, 14, 17 and 32 to 35.
- 2026-12-23: Smara seals slide (17) cut out of its cream background: maroon art on the light page, gold on the dark one (.art-light/.art-dark in case-explore.css).
- 2026-12-23: Smara slides: seals back on its cream background (frame cropped), patterns are four separate cards, letterhead/coin, social/wax and pouch/seal split into two images each, social posts re-cropped.
- 2026-12-24: Smara split pairs: each picture now has its own caption underneath (seal-beside-pouch caption marked OWNER: confirm).
- 2026-12-24: Next-project block redesigned on all eight project pages: title, kind and arrow button beside a preview picture (assets/images/projects/next).
- 2026-12-26: About page: intro cut to one paragraph (OWNER: confirm), stat labels two lines each, socials section removed, skills stacked with a dashed divider, ID card height matched to the shorter story.
- 2026-12-26: About page: skills laid out as two even grids (5x2 and 3x2), second intro sentence starts on its own line.
- 2026-12-26: About page: skills are pill labels again, filling even rows (5x2 and 3x2); intro split into two paragraphs.
- 2026-12-26: Experiments tiles (home and Experiments page): pop-up removed for now; USDT Marketplace and Smara open their project pages directly. craft.js is kept for later.
- 2026-12-26: Home hero: eyebrow and greeting removed, creativity sentence is the headline, new AI line under it (OWNER: confirm), button is View my work; home ID card reads Hey, I'm Srijan.
- 2026-12-26: Home hero: greeting is a small label above a smaller headline, AI line has a small accent mark; ID card name is just Srijan again.
- 2026-12-26: Phones: the scrolled menu bar is solid, so the hanging ID card no longer shows through behind the links.
- 2026-12-26: Work and experiment cards: chips removed from the media; captions are name, one year (work cards only) and a one-line summary. docs/concepts holds untracked mockups (signature idea parked).
- 2026-12-26: Home experiments are USDT, Spatial Design, RootX.AI (Smara stays on the Experiments page). Experiment cards show the name only; work card lines are 'App and web design' and 'App design'.
- 2026-12-26: Experiment cards carry no text at all. Work card lines now say what was designed plus the main point (UPSC: practice tests to evaluation; UPDEED: sign-up completions up 40%).
- 2026-12-26: Work cards read 'Launched 2025' (UPSC.PRO) and 'Shipped 2023' (UPDEED).
- 2026-12-26: UPDEED card line: 'App design for changemakers, from onboarding to campaigns.'
- 2026-12-26: Work cards show year ranges (2023 - 2025, 2022 - 2023) with the summary on two lines.
- 2026-12-26: Experiments is now 'Playground' (page file still experiments.html). The card wall is replaced by a shelf of six project folders that open on hover or tap (components/playground.css, modules/playground.js; folder, paper and steel colours in tokens.css). craft-masonry.js removed. Phones and tablets under 810px get a flat stack.
- 2026-12-27: Home opening now plays by itself (no pull needed): the card drops in, a cursor pulls it, lets go, draws the headline and clicks View my work; phones and tablets stop after the card. Skip, tap, scroll or a key ends it. The hero card is now the same size as the opening card.
- 2026-12-27: Sound added. Home opening has made sounds (synth.js); browsers hold them until a click, so the cursor tag reads "Click for sound". Smoother cursor routes, one card size throughout. Playground folders play real book recordings (Kenney RPG Audio, CC0, assets/audio/). The nav speaker button mutes both.
- 2026-12-27: Responsive and readability pass. Phones (under 640px) have a two-row nav on a solid bar; the Playground folder now opens properly on phones; scroll fade-ins start as soon as anything is on screen and are quicker; muted text darker; captions readable on dark stages; bigger footer tap targets.
- 2026-12-27: Phones: the nav is one row with a menu button (modules/nav.js), and the Playground folders lie flat in a stack, standing up when tapped.
- 2026-12-27: Nav from 640 to 1279px: name left, links centred, tools at the right edge.
- 2026-12-27: The hanging card (Home, About) can be grabbed: pull, swing, bounce (modules/card-play.js). Replaces the hover swing; its sound now plays on release.
- 2026-12-29: Launch pass: repository renamed to portfolio; favicon, link preview image and 404 page added; fixed the closing Thank you panel and the Vision Pro overlap with reduced motion.
- 2026-12-29: Owner answers: UPSC.PRO is the AIEdge project; RootX2 shipped and handed off, current status unknown, small interview round (percentages removed, no sample size given); USDT results window is 30 days. Rewrote the three UPDEED reasons, the home line and the About intro.
- 2026-12-29: Owner accepted the remaining 27 flagged lines as written; OWNER notes removed. Open: UPSC.PRO study dates (Aug 2023 to May 2025) do not match the AIEdge role dates (Oct 2024 to Oct 2025).
- 2026-12-29: USDT page now shows only internal analytics (1.2K visitors, 2K views, 2m 20s); Similarweb figures and results image removed. Yuvi is Yuvraj. UPSC.PRO ran across NearBuzz and AIEdge (both worked on it), so the dates are correct.
