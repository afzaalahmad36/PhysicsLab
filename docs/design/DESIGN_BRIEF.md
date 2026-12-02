# Design brief (Phase 5B): three directions

Written for the owner, to choose from. Nothing here is built. Pictures: `mocks/directions.png` (all six
variants side by side; the live version is `mocks/directions.html`, made by `mocks/make-mock.py`). The
screenshots of today's UI are in `before/`.

## What is wrong today

From the `before/` screenshots: a white page with browser-default grey buttons; the only colour is the blue
slider and one blue accent; no visual grouping (the scene, the controls and the results sit on the same
plain page); the mode picker is a boxed fieldset with a legend; the result sentence is bold body text, easy
to miss; graphs and scene are fine technically but have no shared look; there is no dark theme.

## Shared ground (all three directions)

| | |
|---|---|
| **Font** | System stack only, no download: `system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", "Helvetica Neue", Arial, sans-serif` (Android gets Roboto or Noto Sans). Numerals stay the same width in tables (`font-variant-numeric: tabular-nums`). |
| **Type scale** (1 rem = 16 px) | 0.8125 (13 px, legends) · 0.875 (14, notes) · 1 (16, body) · 1.125 (18, results) · 1.25 (20, section titles) · 1.5 (24) · 2 (32, page title, desktop). Line height 1.5 for text, 1.25 for headings. Body never below 16 px on a phone. |
| **Spacing** (4 px base) | 0.25 · 0.5 · 0.75 · 1 · 1.5 · 2 · 3 rem, as `--space-1` to `--space-7`. |
| **Touch target** | 44 px minimum, as now. Focus ring: 3 px, accent colour, 2 px offset (unchanged shape, new colour). |
| **Theme** | Light and dark through `prefers-color-scheme`: no toggle, no JavaScript. One set of CSS variables, flipped by one media query. Canvas drawing reads the variables once. |
| **Motion** | None added. `prefers-reduced-motion` already switches animation off. |
| **Series colours** | The two lines in a graph (exact and small-angle) stay distinguishable by line style (solid and dashed), never by colour alone. |
| **Logo** | None. The existing placeholder glyph stays: a real logo is yours to decide. |

## Contrast (computed with the WCAG formula; needs: text 4.5, large text 3, controls and borders 3)

| Direction, theme | text / page | muted / page | accent / page | text on accent button | control border / page | series 2 / page |
|---|---|---|---|---|---|---|
| 1 Academic, light | 16.5 | 7.6 | 7.2 | 7.2 | 3.6 | 6.6 |
| 1 Academic, dark | 15.3 | 8.2 | 8.8 | 8.8 | 4.1 | 9.1 |
| 2 Friendly, light | 16.1 | 7.8 | 6.5 | 6.8 | 3.7 | 5.4 |
| 2 Friendly, dark | 15.7 | 8.8 | 7.6 | 7.6 | 4.2 | 9.6 |
| 3 Hybrid, light | 16.4 | 8.1 | 6.3 | 6.3 | 3.5 | 5.7 |
| 3 Hybrid, dark | 15.9 | 8.6 | 8.3 | 8.3 | 4.5 | 9.2 |

On the raised "surface" colour each figure is within 1.0 of the above and still passes. Accent against the
second series colour is about 1.1 in all three: they differ in hue, not brightness, which is why line style
carries the difference.

Palettes (hex, light / dark):

| Token | 1 Academic | 2 Friendly | 3 Hybrid |
|---|---|---|---|
| page | `#ffffff` / `#0f1419` | `#fff8ec` / `#17122a` | `#ffffff` / `#0e141b` |
| surface (panels) | `#f4f6f9` / `#19202a` | `#ffffff` / `#221b3c` | `#f1f5fa` / `#18212c` |
| tint (callouts) | surface | `#efeaff` / `#2c2350` | `#e6effb` / `#1b2a3d` |
| text | `#1b1f27` / `#e6eaf0` | `#20182f` / `#f1ecff` | `#17202e` / `#e9eef5` |
| muted text | `#4b5563` / `#a3adbb` | `#524a68` / `#b8aee0` | `#445064` / `#a6b2c3` |
| border (controls) | `#7d8798` / `#6b7789` | `#8678b0` / `#7d70b0` | `#7a8aa3` / `#6f7f95` |
| accent | `#0b57a4` / `#7ab8f5` | `#5a3fd1` / `#a99bff` | `#0a5cc2` / `#6cb2ff` |
| text on accent | `#ffffff` / `#0f1419` | `#ffffff` / `#17122a` | `#ffffff` / `#0e141b` |
| second series | `#9a4400` / `#f2a65a` | `#b93c0a` / `#ffa86b` | `#b3420a` / `#ffa05c` |

## The three directions

### 1. Clean and academic

Flat and quiet, like a good textbook figure. Radius 4 px, 1 px hairline borders, no shadows, no tints.

- **Layout:** the scene and the results on the left, controls on the right, as now, but each in a plain
  bordered panel on a light-grey surface; section titles in small muted text.
- **Buttons:** primary (Play) filled with the accent; the rest outlined, 2 px border. **Tabs:** underline
  (3 px accent bar under the open tab). **Mode picker:** a row of square-cornered segments, the chosen one filled.
- **Sliders:** thin 6 px track, accent-filled to the thumb, 24 px round thumb with a page-coloured ring; number
  box beside it with a 2 px border.
- **Scene and graphs:** scene on the surface colour; accent for the bob and rod, second series dashed; light
  grid lines in the border colour.
- **Results:** body text with the key figures in bold.
- **Mood:** serious, trustworthy, a little dull. Best on a projector. Risk: students may feel it is "homework".

### 2. Friendly and colourful

Rounded and warm, closer to a game or a learning app. Radius 14 px, tinted panels, pill shapes.

- **Layout:** a warm cream page; the scene in a white rounded card; the controls in a lavender-tinted card.
- **Buttons:** large, filled, a thick lower edge (5 px, no blur) so they look pressable. **Tabs and modes:** pills.
- **Sliders:** a fatter 10 px track, big 28 px thumb. **Results:** tinted card with the figures large.
- **Scene and graphs:** indigo for the bob and line, orange dashed second series; tinted card background.
- **Mood:** inviting for 14-year-olds. Risks: the warm and purple page is the most distinctive and the hardest
  to keep consistent across 20 screens; "cute" can undercut trust with teachers; more colour on a projector in
  daylight needs care. Dark theme is purple-navy.

### 3. Hybrid (recommended)

Direction 1's order and restraint, with direction 2's one lively accent and friendlier shapes. Radius 8 px.

- **Layout:** same as today (scene and results left, controls right; tabs on a phone), but every group is a
  card: surface fill, 1 px border and a 4 px accent bar on top.
- **Buttons:** Play filled accent, others outlined. **Tabs:** thick underline. **Mode picker and the
  projector/view switch:** pills, the chosen one filled and bold (two cues, not colour alone).
- **Sliders:** 8 px track, accent fill, 26 px thumb. **Number boxes:** 2 px border, 8 px radius.
- **Results:** a callout: tinted background, a 5 px accent bar on the start edge. The figure a student needs
  stays in the first line.
- **Scene and graphs:** accent for the bob and rod, a warm orange second series (dashed), grid in the border
  colour; the orange also marks the "reveal" and "prediction" cards, so those two look different from controls.
- **Projector view:** the same tokens at 1.6 times the scale, white or near-black page, thicker lines.
- **Mood:** clear and slightly warm; still looks right on a school projector and in a teacher's embed.

### Mock of the lab layout (phone, direction 3)

```
+--------------------------------+
| Simple pendulum                |   page title 24 px
| ( Guided ) [ Free ] ( Advanced )|   pills, chosen one filled
| +----------------------------+ |
| | scene on surface colour    | |   card, 4 px accent bar on top
| |       \  theta             | |
| |        o                   | |
| +----------------------------+ |
| [ Play ] ( Reset )  1x         |
| |  Exact period 2.041 s ...   |   callout: tint + accent bar at the start edge
| Controls | Graph | Data        |   tabs, thick underline on the open one
| +----------------------------+ |
| | Length (m)            [ 1 ]| |
| | ======o------------------- | |   slider + number box
| +----------------------------+ |
+--------------------------------+
```

Desktop: two columns (scene + results | controls), graph full width below, as now.

## Low-end phone honesty

- **Cheap:** flat colours, 1 px borders, border radius, a 2-colour palette flipped by one media query,
  `accent-color`. Painting these costs almost nothing, and CSS variables add no JavaScript.
- **Avoid:** blurred or large box shadows (they repaint on every scroll frame on weak GPUs), `backdrop-filter`
  and `filter: blur`, gradients on large areas, semi-transparent layers stacked on the canvas, web fonts,
  background images, animated anything, `position: fixed` overlays. None is in these directions; the "thick
  lower edge" in direction 2 is a solid border, not a shadow.
- **Size:** I expect the base stylesheet, tokens and both themes to add roughly 3 to 6 KB gzip of CSS in all
  (direction 2 the most, direction 1 the least). This is why the precache ceiling is lent 10 KB (ADR-012).
  If the dark theme will not fit, light only ships.

## Recommendation

**Direction 3, the hybrid.** It keeps the structure students and teachers already tested, adds the
visual grouping the screens lack, keeps a blue accent (`#0a5cc2`, a little brighter than today's `#0b57a4`) so the identity barely changes, is the safest
on a projector, and its cards give the prediction, challenge and result areas distinct looks without a
multi-colour palette. Direction 2 is the riskiest in consistency and review effort; direction 1 solves the
"plain" problem least.

## What I need from you

1. Direction 1, 2 or 3 (or a mix: say which parts).
2. Is the blue to stay as the brand colour? (Assumed yes in 1 and 3; direction 1 keeps today's `#0b57a4`.)
3. Dark theme in this pass: yes (default) or light only?
4. Anything you want to keep exactly as it is.
