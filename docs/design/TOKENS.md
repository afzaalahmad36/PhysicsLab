# Design tokens (Observatory, Phase 5G)

All tokens are CSS variables in `apps/site/src/app/globals.css`. Light value / dark value; the dark set applies
under `prefers-color-scheme: dark` (no toggle, no script). The names are those of Phase 5C, so every CSS module
kept working; only values changed, plus the few tokens marked *new*.

`apps/site/test/design-tokens.test.ts` reads globals.css itself and checks the pairs that matter in both themes: text 4.5:1, control edges, focus ring and graph marks 3:1. It also checks that the canvas
scenes' colour constants are screen tokens.

## Surfaces and text

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` / `--bg-2` | #F3F5FA / #E8ECF4 | #0A1020 / #070C18 | Page; sunken areas (mode track, footer, table stripes) |
| `--surface` / `--surface-raised` | #FFFFFF / #F7F9FC | #101A2E / #142038 | Cards; tiles and hover |
| `--border` / `--divider` | #DDE2EE / #E8ECF4 | #1F2B45 / #18233A | Hairlines (decorative) |
| `--control` | #7480A0 | #66779C | Edges of buttons, inputs and options: 3:1 against page and cards |
| `--track` | #D3D9E6 | #2A3756 | Slider track; the fill is 3:1 against it |
| `--text` / `--text-2` / `--muted` | #0B1530 / #36415F / #525D7A | #E6EBF5 / #BAC4D9 / #94A1BD | Ink, secondary, labels |

## Interaction, theory, status

| Token | Light | Dark | Use |
|---|---|---|---|
| `--primary` / `-hover` / `-active` | #0E7490 / #155E75 / #164E63 | #22D3EE / #67E8F9 / #06B6D4 | Everything you can touch |
| `--on-primary` / `--primary-tint` | #FFFFFF / #E1F3F8 | #052430 / #0E2F3E | Text on primary; chosen option, fitted result |
| `--secondary` | #36415F | #BAC4D9 | Neutral banner edge |
| `--accent` / `--accent-text` / `--accent-tint` *(tint new)* | #6D28D9 / #6D28D9 / #F0EAFD | #B9A3FF / #B9A3FF / #241C45 | Violet: theory (eyebrows, formula edge, assumptions), the Advanced mode, the graph cursor. Nowhere else |
| `--success` / `--success-tint` | #166534 / #E6F4EA | #4ADE80 / #0F2A1C | |
| `--warning` / `--warning-tint` | #8F5200 / #FDF3E1 | #FBBF24 / #2E2410 | Also the draft notices |
| `--error` / `--error-tint` | #B42318 / #FDE8E6 | #FF8A80 / #3A1A1D | |
| `--focus` | #4F46E5 | #A5B4FC | Focus ring |

## Graph lines on a card

`--series-1` #0E7490 / #22D3EE (exact or main, solid), `--series-2` #A15C07 / #FBBF24 (small angle or second,
dashed), `--series-3` #6D28D9 / #B9A3FF (third, dotted). Series also differ by line style.

## Instrument screen

Midnight navy in both themes, with a soft glow painted once by CSS behind the canvas (which clears to
transparent): `--screen` #0A1328 (dark theme #050A16), `--screen-glow` *(new)* #132246 (#0D1A38), `--screen-edge`
= `--border` (dark theme #56688F, 3:1 against the page). Theme-independent: `--screen-grid` #1A2747,
`--screen-ground` #8090B0, `--screen-label` #C7D2E6, `--screen-trace` *(new name)* #22D3EE (path, exact pendulum),
`--screen-alt` *(new name)* #FBBF24 (velocity, small-angle pendulum), `--screen-ghost` #7083AB (earlier runs),
`--screen-bob` #FB923C, `--screen-target` *(new)* #4ADE80 (a challenge's target). The canvas scenes use these as
constants (`experiments/*/Scene.tsx`).

## Shape, space, type

Radii `--radius-card` 16px, `--radius-control` 10px, `--radius-pill` 999px. Spacing `--s1`..`--s8` (0.25rem to
4.5rem). Type `--fs-12` to `--fs-56` (12, 14, 16, 18, 22, 28, 40, 56). Fonts: system stacks only; `--font-display`
is now the sans stack (`--font-sans`), `--font-mono` for numbers. Page width `--page` *(new)* 76rem. Slider
`--thumb` 24px, `--bar` 6px. One shadow, `--shadow`: a 1 px line and a soft 20 px drop at 10% (light), an inner top
highlight (dark).
