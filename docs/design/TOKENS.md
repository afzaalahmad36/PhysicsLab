# Design tokens (Lab Notebook, Phase 5C)

All tokens are CSS variables in `apps/site/src/app/globals.css`. Light value / dark value. The dark set
applies under `prefers-color-scheme: dark`.

## From the brief

| Token | Light | Dark |
|---|---|---|
| `--bg` / `--bg-2` | #F6F4EE / #EEEBE2 | #0E1412 / #131B18 |
| `--surface` / `--surface-raised` | #FFFFFF / #FBFAF6 | #18221E / #1E2A25 |
| `--border` / `--divider` | #DDD8CB / #E8E4D9 | #2C3A34 / #222E29 |
| `--text` / `--text-2` / `--muted` | #16191C / #4A5159 / #5C636A | #EDF1EE / #B4C0B9 / #8C9993 |
| `--primary` / `-hover` / `-active` / `--on-primary` | #0B5D52 / #084A41 / #063A33 / #FFFFFF | #4FD1B0 / #7BE0C6 / #3AB596 / #06231D |
| `--secondary` | #2F4858 | #8FB3C7 |
| `--accent` / `--accent-text` | #E4572E / #B93A16 | #FF7A4D / #FF9A75 |
| `--success` / `--warning` / `--error` | #1E7B4A / **#9A5B00** / #B3261E | #4CC38A / #F2B24A / #FF6B63 |
| `--focus` | #2B6CDE | #7FB0FF |

Changed from the brief: light `--warning` was #B26A00 (4.2:1 on white); #9A5B00 passes AA.

## Helper tokens added in Phase 5C

| Token | Light | Dark | Why |
|---|---|---|---|
| `--control` | #7E796B | #6F8179 | Edges of inputs, buttons and unchosen options: 3:1 against the page and cards. `--border` is decorative only. |
| `--track` | #CFC9B8 | #34453F | Slider track; the teal fill is 3:1 against it. |
| `--primary-tint` | #DCEBE7 | #1B3B34 | Results callout, chosen option and mode. |
| `--success-tint`, `--warning-tint`, `--error-tint` | #E3F2EA, #FBF0DC, #FBE6E4 | #16301F, #33270F, #3A1A18 | Banner backgrounds. |
| `--series-1`, `--series-2`, `--series-3` | #9A5B00, #0F7A68, #B93A16 | #FFB347, #7FE3CB, #FF7A4D | Graph series on paper cards (the screen colours are too light on paper). Series also differ by line style. |
| `--shadow` | 0 1px 2px, 7% | 0 1px 2px, 40% | The one shadow. |

## Instrument screen (same in both themes)

`--screen` #0C1512, `--screen-grid` #1F2E28, `--screen-ground` #8FA39A, `--screen-label` #C9D6CF,
`--screen-amber` #FFB347 (trajectory, exact pendulum), `--screen-mint` #7FE3CB (small-angle, dashed),
`--screen-ghost` #6F8F84 (dotted), `--screen-bob` #FF7A4D. The canvas scenes use these as constants.

## Shape, space, type

Radii `--radius-card` 12px, `--radius-control` 8px, `--radius-pill` 999px. Spacing `--s1`..`--s8`
(0.25rem to 4.5rem). Type `--fs-12` to `--fs-56` (12, 14, 16, 18, 22, 28, 40, 56). Fonts `--font-display`
(serif), `--font-sans`, `--font-mono`. Slider `--thumb` 28px.
