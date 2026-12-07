# Phase 5D summary: single-frame lab layout

Layout only: no change to behaviour, text or test ids. Screenshots: [design/before-5d/](design/before-5d/)
(whole page, light) and [design/after-5d/](design/after-5d/) (what a student sees without scrolling; light at
1280x720, 1366x768, 1920x1080, 768x1024 and 360x740, dark at 1280x720 and 360x740).
Script: `apps/site/scripts/screenshots-frame.ts`.

## Layout

- **Wide and tall (width 52rem or more, height 45rem / 720 px or more):** `main.frame` is a grid that fills
  `100dvh` minus the header.
  - Top bar: title, "Read the theory", the mode switch (its legend is for screen readers only here) and the
    projector button.
  - Left column: the scene, the graph and the playback bar. The scene takes the height the graph leaves.
  - Right column: results, position, prediction or challenge card, controls. It scrolls inside itself.
  - Several graphs (pendulum Advanced energy, projectile Free: path, distance, height, velocity) are chosen with
    a switch over the graph's header. Every graph stays in the page and the others are hidden with
    `visibility`, so canvas counts and table toggles are unchanged. The switch's four names wrap to two lines.
  - Measure and the projector keep their own layout and scroll inside the frame; the page does not scroll.
- **Below 720 px high, or narrower than 52rem:** the page scrolls as before; the scene keeps at least 12rem.
  A phone in portrait keeps the sticky scene and the Controls / Graph / Data tabs.
- **Charts and scenes** size from their container (ResizeObserver, `useElementSize`); a chart is resized, not
  redrawn per frame. Scene height comes from CSS.
- **Embeds** have no `.frame` and keep the stacked layout.

## Bytes (gzip level 9, 1 KB = 1000 B)

| | main | end of 5D | limit |
|---|---|---|---|
| Projectile normal visit, JS | 188.138 | 189.117 | growth 0.3, under 190 |
| Pendulum normal visit, JS | 188.642 | 188.862 | growth 0.3, under 190 |
| Precache | 454.3 (as counted earlier) | 447.6 by the offline spec | 460 |

**The projectile growth (+0.98 KB) is over the 0.3 KB rule; the owner accepted it.** The new code is about
45 bytes. The bundler split the lab chunk differently (324 B + 14.8 KB became 6.0 KB + 10.1 KB), the
split-point effect of ADR-012.

## Tests

207 engine, 487 site, 311 browser passed (42 skipped) locally; pseudo-RTL project 20 passed. New
`e2e/single-frame.spec.ts` (12 tests at 1280x720): both labs in each mode have the scene, a graph, results,
timeline, Play and the first control in view with no page scroll; the projectile graph switch; Measure and the
projector scroll inside the frame; axe in light and dark.

**Existing specs edited (5 lines of intent, each forced by the switch hiding a graph):**
`pendulum-a11y.spec.ts`, `a11y.spec.ts`: `canvas.last()` became `canvas:visible`.
`a11y.spec.ts`, `budget.spec.ts`, `lab.spec.ts`: call `showGraph(page, "Velocity against time")` (new helper in
`helpers.ts`, does nothing on a phone) before clicking that graph's table toggle, because a hidden graph cannot
be clicked.

## What does not fit, and why

- Measure: its settings, readings and fit chart stay in two columns that scroll inside the frame; no tabs on
  wide screens (the phone already has them).
- Projector: the scene is capped at 45% of the height; the large readouts below it scroll inside the frame.
  A projector wants large type more than one screen.
- Embed: a small iframe; it keeps the stacked layout.

## Deviations from the brief

- The result sentence is not split into one line plus a smaller second line: that would change catalog text.
  It is set larger (18 px) in the frame.
- Tab names stay Controls / Graph / Data (specs use them).
- Phone scene is about 45% with its playback bar, not 35%; the phone layout was left as it was.
- The energy note stays visible when the energy graph is not chosen.
- The prediction card was not compacted further (verdict first, explanation below, as before).

## Known issues

- The 1280x720 right column scrolls inside itself in Free mode (the fifth control is below the fold).
- The projector readouts need a scroll at 720 px high.
- Not tried on a real phone, a projector or with a screen reader.
