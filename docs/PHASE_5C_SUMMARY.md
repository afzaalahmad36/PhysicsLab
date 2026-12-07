# Phase 5C summary: Lab Notebook redesign

Direction decided by the owner: warm paper interface with a dark instrument screen for the experiment
viewport; one brand colour (deep teal), one signal colour (vermilion); serif display type, system fonts only.
CSS and inline SVG. No change to physics, lab behaviour, locks or test ids. Tokens:
[design/TOKENS.md](design/TOKENS.md). Limits: [ADR-012](adr/ADR-012-design-pass-budgets.md).

Screenshots, same views and sizes (light and `-dark`, 360 and 1280 px): [design/after-5b/](design/after-5b/)
(Midnight, the "before" of this phase) and [design/after/](design/after/) (Lab Notebook).

## Built

- Tokens in `globals.css` replace Midnight's; type scale, radii (12 / 8 / 999 px) and spacing as tokens.
- Header: serif wordmark, hairline, current-page underline. Home: hero with value statement, two buttons and an
  instrument-screen SVG (under 2 KB); how-it-works strip (Predict, Run, Measure, Explain); two lab cards with a
  description, tags and a visible action, each still one tap target. New strings: `lib/i18n/home.ts`
  (in `REVIEW_PACKET.md`).
- Buttons (primary, secondary, quiet), pill mode switch, drawn radios, sliders, tables, banners, prediction and
  challenge cards, Measure cards, projector view, teacher page, embed, offline and 404 pages.
- Labs: dark framed instrument screen; results in mono with tabular numerals at the largest size on the page.
- Scenes use the screen palette; the glow is gone; one 2 px trajectory; ghost runs dotted, small-angle
  dashed. Graphs read the new series tokens (solid, dashed, dotted as before).
- Theory: 65-character column, serif headings, formulas in boxes, and callouts for **Assumptions** and
  **Common misconceptions**. The renderer wraps each `##` section in a `<section>`; by convention the second
  section is the assumptions and the last the misconceptions (`data-kind`). Keep that order in new theory pages.
- Install colours: `theme-color`, manifest background and theme, and the placeholder icon's fill follow the new
  palette (`#F6F4EE`, `#0E1412`, `#0B5D52`).

## Bytes (gzip level 9, 1 KB = 1000 B)

| | start of 5C | end | limit |
|---|---|---|---|
| Projectile normal visit, JS | 188.2 | 188.1 | growth 0.3; under 190 |
| Pendulum normal visit, JS | 188.6 | 188.6 | same |
| Embed projectile / pendulum, JS | 187.9 / 185.5 | 187.9 / 185.5 | 190 |
| Teacher page, JS | 158.9 | 158.9 | 190 |
| Theory pages, JS | 134.9 | 134.9 | 150 |
| Precache | 451.6 | 454.3 | 460 (ADR-010) |
| `sw.js` | 2.9 | 2.8 | 8 |

JS did not grow (the scene change swapped constants and removed the glow strokes). The lab chunk stayed unsplit
(ADR-012). The precache grew by 2.7 KB: CSS, the home page and the section wrappers in the theory HTML.

## Contrast (WCAG ratios)

Required: 4.5 for text, 3 for UI parts. "yes" means both themes pass.

| Pair | Min | Light | Dark | Passes |
|---|---|---|---|---|
| `text` on `bg` | 4.5 | 16.0 | 16.3 | yes |
| `text` on `surface` | 4.5 | 17.6 | 14.3 | yes |
| `text` on `tint` | 4.5 | 14.4 | 10.7 | yes |
| `text2` on `bg` | 4.5 | 7.3 | 9.9 | yes |
| `text2` on `surface` | 4.5 | 8.0 | 8.7 | yes |
| `muted` on `bg` | 4.5 | 5.5 | 6.3 | yes |
| `muted` on `surface` | 4.5 | 6.1 | 5.5 | yes |
| `muted` on `bg2` | 4.5 | 5.1 | 5.9 | yes |
| `primary` on `bg` | 4.5 | 7.1 | 9.8 | yes |
| `primary` on `surface` | 4.5 | 7.8 | 8.6 | yes |
| `hover` on `bg` | 4.5 | 9.2 | 11.8 | yes |
| `onp` on `primary` | 4.5 | 7.8 | 8.8 | yes |
| `onp` on `hover` | 4.5 | 10.2 | 10.5 | yes |
| `onp` on `active` | 4.5 | 12.6 | 6.5 | yes |
| `secondary` on `bg` | 4.5 | 8.7 | 8.4 | yes |
| `secondary` on `surface` | 4.5 | 9.6 | 7.3 | yes |
| `accentText` on `bg` | 4.5 | 5.2 | 9.0 | yes |
| `accentText` on `surface` | 4.5 | 5.7 | 7.9 | yes |
| `success` on `stint` | 4.5 | 4.6 | 6.4 | yes |
| `warning` on `wtint` | 4.5 | 4.8 | 7.8 | yes |
| `error` on `etint` | 4.5 | 5.5 | 5.6 | yes |
| `success` on `surface` | 4.5 | 5.3 | 7.4 | yes |
| `warning` on `surface` | 4.5 | 5.4 | 8.7 | yes |
| `error` on `surface` | 4.5 | 6.5 | 5.9 | yes |
| `control` on `bg` | 3 | 3.9 | 4.5 | yes |
| `control` on `surface` | 3 | 4.3 | 4.0 | yes |
| `primary` on `track` | 3 | 4.7 | 5.4 | yes |
| `focus` on `bg` | 3 | 4.4 | 8.5 | yes |
| `focus` on `surface` | 3 | 4.9 | 7.4 | yes |
| `s1` on `surface` | 3 | 5.4 | 9.2 | yes |
| `s2` on `surface` | 3 | 5.2 | 10.7 | yes |
| `s3` on `surface` | 3 | 5.7 | 6.3 | yes |
| `accent` on `surface` | 3 | 3.7 | 6.3 | yes |
| `border` on `bg` | 3 | 1.3 | 1.6 | **no** |
| `border` on `surface` | 3 | 1.4 | 1.4 | **no** |
| screen `label` on `screen` | 3 | 12.4 | same | yes |
| screen `ground` on `screen` | 3 | 7.0 | same | yes |
| screen `amber` on `screen` | 3 | 10.4 | same | yes |
| screen `mint` on `screen` | 3 | 12.2 | same | yes |
| screen `ghost` on `screen` | 3 | 5.2 | same | yes |
| screen `bob` on `screen` | 3 | 7.2 | same | yes |
| screen `grid` on `screen` | 3 | 1.3 | same | **no** (decoration) |

The two **no** rows are hairlines that only decorate (card edges and dividers; the screen grid). Every edge
that identifies a control uses `--control` (3.9 to 4.5). Colour is never the only difference: series differ by
solid, dashed and dotted lines; the chosen mode and option show a drawn radio, a filled tint and bold text.

## Tests

207 engine, 487 site, 335 browser passed (34 skipped), locally; CI green (all browsers) on the branch.

**Spec edits (one):** `e2e/dark-theme.spec.ts` expects the new dark page colour, `rgb(14, 20, 18)`, instead
of Midnight's `rgb(8, 14, 28)`. Forced by the token change; its views and axe checks are unchanged. New
tooling: `scripts/screenshots.ts` has more views (explained prediction, challenge, 404).

## Deviations from the brief

- Light `--warning` is `#9A5B00`, not `#B26A00` (4.2:1 on white; the new shade passes AA).
- Helper tokens added: `--control`, `--track`, tints, `--series-1..3` (paper-safe versions of the screen
  colours; the screen colours are too light on paper). All listed in TOKENS.md.
- The whole results sentence is large and mono, not only its numbers: the numbers sit inside translated
  strings, and wrapping them would change the labs' DOM and text.
- Scene colours are fixed constants for the dark screen (a canvas cannot read CSS variables per frame).
- No footer or logo (deferred by the owner in 5B).
- Home hero: the existing site description stays as the supporting line; the tagline "Run it. Measure it.
  Explain it." is new text for the owner to approve.

## Known issues

- In the dark theme the instrument screen and the page are close in colour; a hairline frames the screen.
- A chart keeps the colours it was built with if the phone changes theme while the page is open.
- Unchecked checkboxes use the browser's own drawing (grey in the dark theme).
- The 404 page is bare (a heading and one button): more text needs new strings.
- The install icon is still the placeholder (colour updated).
- Not tried on a real low-end phone, a projector or with a screen reader. No physics review.
