# Plan: UPDEED page update from the owner's PDF (pages/work/updeed.html)

Owner request (2026-12-23): compare the UPDEED PDF with the page and add what is missing, more on campaigns, the tilted wall of screens from the end of the PDF; fix images on white panels in dark mode, jagged phone and card borders, and labels that cannot be read, in BOTH themes. Keep it clean, keep saying why.

## 1. Theme fix (the main complaint)
Cause: `.case--light` forces `--color-stage` to white in both themes, while flow nodes, the campaign quad and labels use theme colours. The old composite images also have white baked in, with jagged edges.
- For UPDEED, stop using the white stage. Give it the same tinted stage as UPSC.PRO (case-explore.css around line 85: tint 7% over surface, theme ink, muted captions, theme lines), in both themes. Remove `case--light` from this page if nothing else on it is needed; the .case--light rules can stay if other pages use them, otherwise remove them.
- stage-tone.js must not repaint these stages from the images (the new images are transparent; lo-fi and logo images are white or grey). Add an opt-out such as `data-tone-off`, or skip by page. Do not change other pages.
- Phones are near black (#1e1e1e). In dark mode add a thin light rim that follows the shape, e.g. `filter: drop-shadow(0 0 0.6px rgb(255 255 255 / .45))` (tune by eye). In light mode a very soft shadow only. No rectangular border, background or radius on phone images.
- Check every label, flow node, flow title, connector line, quad title, chip, tab and caption in both themes. Target 4.5:1 for text.

## 2. Images: assets/images/projects/updeed/screens/ (79 WebP, clean and transparent)
Phones are 560x1092, except launch-1/2/3 and launch-landing 560x1066. create-6-preview is 560x1478 with no phone frame (radius-lg and 1px border). Cards: donation 560x1130, volunteer 560x1172, awareness 560x856, product-sales 560x1100, event 560x1100, transparent rounded corners. lofi-onboarding-* and lofi-profile-* 375x668, lofi-campaign-* 560x996 (read the exact sizes from the files). screen-wall 1800x1334, logo-on-green 740x580, logo-on-white 944x740.

Replace every composite in `updeed/figma/` with individual screens in the UPSC viewer pattern (`.stage.viewer` with `.tabs`, `.strip-wrap`, `.strip`, `.phone`, figcaption). This shortens the page and works on phones. Delete the old composites and the `data-optional` placeholder figures once nothing uses them. Use short captions, one per screen, saying what the screen does, and real alt text.

## 3. Content by section
**05 Brand.** Replace the brand-logo slot with a stage pair: logo-on-green, logo-on-white. Caption: "Refine the mark: the dots above it represent people coming together to create impact." After it: "White on green or on a gradient, green on white, and never black on green. One simple rule keeps the logo consistent." After the type paragraph add: "Text is always in sentence case, to keep the tone open and conversational."

**06 Onboarding.**
- Low-fidelity: strip--lofi with lofi-onboarding-1 to 8.
- Final screens: one viewer, tabs: "Launch" (launch-splash, launch-1, 2, 3, launch-landing), "Sign up" (signup-1 to 7), "Welcome" (welcome-onboard, welcome-connect, home-feed), "Sign in" (signin-1 to 5). Keep the four existing captions as one line each under its tab.
- Impact: add a sixth figure: label `Taps on "Done"`, value +30%.

**07 Profiles.**
- After the two "why" columns add a short paragraph: "People reach someone else's profile in four ways: search by interest, location or name, a shared link, an appreciation or nomination, and posts they interact with. So the page has to make sense to someone who has never met that person."
- Low-fidelity: strip--lofi with lofi-profile-1 to 6.
- Final screens viewer, tabs: "Your profile" (self-1 to 4), "Recognition" (engage-1 to 3), "Insights" (insight-1 to 3), "Connect" (connect-1 to 3), "Someone else's" (other-1 to 4).
- New label "Impact Profile", placed before the existing trade-off. P: "Appreciations alone did not show what someone had really done. The Impact Profile brings it together in one score." Three insight cards: "Contribution" / "Posts, initiatives and campaigns you create." ; "Engagement" / "Appreciations, nominations, shares and mentions you receive." ; "Participation" / "Volunteering, mentoring, funding and donations." Then: "Points unlock badges, levels and awards, so progress is something people can see and celebrate."

**08 Campaigns (the biggest addition).**
- The why callout, challenges, quad and pillars stay. Quad must look right in both themes.
- Under "Campaign types" add P: "Each type has a different goal, so each form asks for different things. That is why one shared form was never going to work."
- Then a table in the .diff style with three columns, head: Campaign / Goal / What the form asks:
  - Donation / Raise money or goods for a cause / What is needed, who benefits, where to give, and a time limit
  - Volunteer / Find people for a task, event or longer project / Skills, role, location, duration, and an appreciation letter if offered
  - Awareness / Spread the word about a cause / The message, a story, and images or video
  - Product sales / Sell a product to raise funds / Product details, online or offline sale, and duration
  - Event / Bring people to an event / Online or offline, venue, date and key messages
  On phones it must stack or stay readable without sideways page scroll.
- Low-fidelity: strip--lofi with lofi-campaign-1 to 6.
- Final screens viewer, tabs:
  - "Create" (create-1 to 8). Line: "One decision per screen: purpose, type, details, needs, story, preview. People can save and finish later."
  - "Campaign cards" (card-donation, volunteer, awareness, product-sales, event). Line: "Every type keeps the same card, and only the details and the button change: Donate, Volunteer Now, Get Involved, Shop Now or Register Now."
  - "Track" (campaign-feed, stats-1 to 5). Line: "After publishing, people see supports, donors, link clicks and shares, and who is behind each number."
- Add a second insights row, label "Why it works this way", 3 cards: "Goal before form" / "Choosing the purpose first keeps every later question relevant." ; "Preview before publish" / "People see the campaign as others will, and fix it while it is private." ; "Verify before trust" / "ID and documents are checked, because campaigns ask people for money and time."

**Closing wall.** After section 11 Reflection and before the Next link: a full stage width figure with screen-wall.webp, no inner padding, radius-xl, overflow hidden, background a soft green tint per theme (color-mix of --color-green about 14% with the surface), gentle fade at the edges allowed. No caption. Alt: "A tilted wall of UPDEED screens from onboarding, profiles and campaigns". On phones crop it with object-fit cover so the phones stay large (about 4:5).

## 4. Do not
- Do not add "40% of users used Impact Insights" from the PDF: the PDF also says that feature was never built. OWNER to clarify.
- Keep the 50% onboarding drop-off with its OWNER comment (the PDF says both 50% and 45%).
- No other new numbers or claims. No em or en dashes. Relative paths. width/height, lazy, alt on every image.
- Mark the "Why it works this way" cards with an `OWNER: confirm` comment (inferred from the screens).

## 5. Checks
1440, 768 and 375, light AND dark: no white panels in dark, no jagged edges, all labels readable, tabs work by click and keyboard, no page overflow, no broken images, no console errors. Confirm UPSC.PRO, USDT and the home page still look the same.
