# Phase 5G summary: Observatory restyle

Branch `phase-5g-modern-ui`. Scope (owner decision): restyle every existing page and part; no new topics,
routes or features; system fonts only. Direction chosen by the owner from
[DESIGN_BRIEF_5G.md](design/DESIGN_BRIEF_5G.md): **B, Observatory**, with header navigation on lab pages, an
"On this page" list on theory pages and subject lines on the lab cards. Tokens: [design/TOKENS.md](design/TOKENS.md).
Screenshots: `docs/design/after-5g/` (before: `docs/design/after-5f/`).

## What changed

| Stage | Commit | What |
|---|---|---|
| 0 | `f24edde` | Brief, two proposals (`docs/design/proposals-5g/`), contrast table |
| A | `b0f6ab2` | Tokens (light-first; navy dark theme), sans headings, header with mark and links, footer, home (hero, facts, steps, lab cards with subject and modes, teacher strip), app icon and install colours, scene colours |
| B | `0818575` | Labs, CSS only: segmented mode switch, midnight scene glow, playback card, result strip, quiet graph header, question and challenge cards, tabs, Measure, projector |
| C | `0d2b7d5` | Theory (breadcrumb, draft note, "On this page", violet formula boxes and assumptions, closing lab card), teacher builder, About lead, footer kept at the bottom of short pages |
| C | (this commit) | Shared mark and CSS footer mark (fewer bytes per page), screenshots, README, this summary |

## Bytes (gzip level 9, 1 KB = 1000 B; same method as 5E and 5F; main is `9ef4f36`)

| | main | 5G | growth |
|---|---|---|---|
| Projectile lab, JS | 206.849 | 206.847 | −0.002 |
| Pendulum lab, JS | 203.691 | 203.689 | −0.002 |
| Embeds, JS | 206.779 / 203.622 | 206.777 / 203.621 | −0.002 / −0.001 |
| Teacher page, JS | 198.504 | 198.504 | 0 |
| Lab normal visit (budget spec) | | 189.4 | under the 190 KB rule |
| CSS, whole precache | 9.11 | 11.89 | +2.79 |
| HTML, all pages | | | +4.9 (home +1.6, each theory page +0.8 to 0.9, other pages +0.26) |
| **Precache** | **424.2** | **431.7** | **+7.5** (ceiling 460) |

**Lab JavaScript did not grow.** Every lab change is CSS; the scene colours are hex constants of the same length.
The icons on the theory link and the projector button are CSS masks.

**The precache grew more than the brief's estimate (+1 to 3 KB).** CSS alone is +2.8 KB, as estimated; the
rest is HTML. Next.js writes each page's markup twice (the HTML and the inlined RSC data), so markup on every
page costs double. A first build was 434.2 KB; the header's mark now points to the shared `/icon.svg` and the
footer's warning mark is drawn by CSS, which brought it to 431.7 KB. What remains: the header links (about
0.26 KB a page), the home illustrations (+1.6 KB) and the theory pages' section list and breadcrumb.

## Decisions and deviations

- **No "Theory" link in the header** (the brief listed one). There is no theory index page, and adding a route
  is out of scope. The header has Projectile lab, Pendulum lab, For teachers and About; each lab page and lab
  card links its theory page. Say if you want an index page in a later phase.
- **Header on a phone:** the links are a second row (44 px) that scrolls sideways; on a 360 px phone the last
  link (About) starts off screen. No menu button, no script.
- **The scene glow** is a CSS radial gradient behind the canvas, which already cleared to transparent.
- **The home headline** is the tagline; the site name is in the header. The headline wraps greedily, not
  balanced, so it breaks between sentences.
- **The mark** is still a placeholder (the app icon, recoloured). A real logo is the owner's decision.
- **No lab button icons for Play, Pause or Reset:** the CSS cannot tell Play from Pause without a lab change.

## Tests

- New: `test/design-tokens.test.ts` (every token pair in both themes, and the canvas constants are screen
  tokens); a theory test for the section list and its ids.
- Changed: `e2e/dark-theme.spec.ts` checks the new dark page colour.
- Unit tests, typecheck, lint, build and the full browser suite (axe in both themes, the 1280×720 frame, phone
  layout, pseudo right-to-left locale, budgets, offline) pass locally.
- **What differed on Linux CI:** three phone specs failed there (the sticky scene measured 358 to 382 px against
  310 and 370). The playback label had been made semi-bold; Linux's fallback fonts draw that as full bold, which
  is wider, and the bar's first row wrapped. The label is back to normal weight: the row is now 276 px against
  main's 282 px (every part no wider than in 5F), out of 328.

## Not checked

Not tried on a real low-end phone. The CSS adds no blur, filters or animation; the glow is painted once. The
pilot phone test in [PILOT.md](PILOT.md) is where it is confirmed.
