# Phase 5B summary: visual redesign

Direction chosen by the owner: **Midnight** (dark-led; the light theme follows the phone's setting). CSS and
inline SVG, with no change to physics, text of the labs, locks or test ids. Brief:
[design/DESIGN_BRIEF.md](design/DESIGN_BRIEF.md). Limits:
[ADR-012](adr/ADR-012-design-pass-budgets.md).

Screenshots, same views and sizes: [design/before/](design/before/) and [design/after-5b/](design/after-5b/) (the Phase 5C screenshots are in design/after/)
(after: light and `-dark`, 360 and 1280 px, plus `projectile-played` with the path drawn).

## Built

- Colour, spacing and radius tokens; a base stylesheet for buttons, inputs, sliders (filled track, large
  thumb) and tabs; one media query flips the theme.
- Header with the text wordmark; home hero with an inline illustration; two lab cards, each one tap target.
- Labs: dark scene panel in both themes with a glow on the projectile path; segmented mode switch; results
  callout; control, graph and Measure cards; tables with a header row and zebra rows; prediction card.
- Graphs: axes, grid and series follow the theme; line styles still differ (solid, dashed, dotted).
- Theory: reading typography, formulas in their own boxes, the draft banner, the lab link as a button.
- Teacher page, embed, offline and 404 pages styled; the browser bar and the install screen take the page
  colour.
- Transitions of 150 ms on edges only, off under reduced motion.

## Key files

- `apps/site/src/app/globals.css` (tokens, base styles, header, home)
- `apps/site/src/views/{art.tsx,SiteHeader.tsx,HomeView.tsx}`
- `apps/site/src/lib/lab/*.module.css`, `lib/tabs.module.css`, `lib/content/theory.module.css`,
  `lib/assignment/builder.module.css`, `views/embed.module.css`
- `apps/site/src/lib/charts/{UPlotChart,ScatterChart}.tsx` (theme colours), the two `Scene.tsx`
- `apps/site/scripts/screenshots.ts`

## Bytes (gzip level 9, 1 KB = 1000 B)

| | start of 5B | end | limit |
|---|---|---|---|
| Projectile normal visit, JS | 188.0 | 188.2 | growth 0.3; under 190 |
| Pendulum normal visit, JS | 188.5 | 188.6 | same |
| Embed projectile / pendulum, JS | 187.8 / 185.4 | 187.9 / 185.5 | 190 |
| Teacher page, JS | 158.9 | 158.9 | 190 |
| Theory pages, JS | 134.9 | 134.9 | 150 |
| Precache | 445.1 | 451.6 | 460 (ADR-010, amended; 470 was lent during the pass) |

**The 0.3 KB rule and a fragile split point.** Stage A and B first grew the projectile visit by up to 0.9 KB:
a few hundred bytes of new code pushed the lab chunk past the size where the bundler splits it in two, which
costs compression. Sharing two drawing helpers in the projectile scene brought it back. The split point is a
bundler artefact: a small unrelated change in that chunk can cross it again. Without the split the bundler
ships the lab code once for the lab and once for the embed, so the **precache is about 8.5 KB larger** than
in the split build.

## Contrast (WCAG ratios, light / dark)

| Pair | light | dark |
|---|---|---|
| text on page / card / callout | 16.0 / 17.8 / 14.8 | 16.4 / 14.7 / 10.8 |
| muted text on page / card / table header | 7.1 / 8.0 / 6.8 | 8.8 / 7.9 / 7.2 |
| accent on page / card / callout | 5.3 / 5.9 / 4.9 | 9.0 / 8.1 / 5.9 |
| text on a primary button | 5.9 | 8.8 |
| second series on a card | 5.7 | 10.4 |
| control edge on page / card (minimum 3) | 3.4 / 3.7 | 3.9 / 3.5 |
| slider fill against its track (minimum 3) | 3.7 | 5.0 |

Scene (same in both themes, on `#060b18`): labels 10.3, ground 7.6, path 9.2, comparison path 6.3,
velocity arrow 11.8. The scene grid (1.4) is decoration.

## Tests

207 engine, 487 site, 335 browser passed (34 skipped), locally. No existing test was changed, except the
precache ceiling in `e2e/offline.spec.ts`: 450 to 470 KB for the pass (ADR-012), then **460 KB** by the
owner's decision (ADR-010). New: `e2e/dark-theme.spec.ts` (17 tests) runs axe and a sideways-scroll check in
the **dark** theme at 360 px on the home page, every mode of both labs, an open and an explained prediction, a
fitted Measure graph, both theory pages, the teacher page and the projector view. The older axe checks run in
the light theme.

## Deviations from the brief and ADR-012

- Scene colours are fixed constants for a dark panel, not read from the tokens.
- No footer: it would need new translatable text.
- Only the parameter sliders have a filled track; the playback time slider and the Measure sliders do not.
- Transitions change border colour only: a fading text colour failed a contrast check.
- The 404 page had no `<title>` (before this pass too); it has one now.
- The teacher page's own "PhysicsLab" link became the shared header link.

## Known issues

- A chart keeps the colours it was built with if the phone changes theme while the page is open.
- In the light theme the pendulum legend swatches are a darker shade of the colours on the dark scene.
- The install icon is still the placeholder.
- Not tried on a real low-end phone, a projector, or with a screen reader.

## Owner decisions

1. Precache ceiling: 460 KB, final for now; a real locale needs a separate decision (ADR-010).
2. Logo, icon and footer: deferred.
