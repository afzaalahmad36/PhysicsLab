# Phase 1 summary: the projectile lab

Completed 1 December 2026. One exit item is open: testing on a real low-end phone.

## What was built

`/lab/projectile/`, a static page that runs entirely in the browser:

- Typed experiment definition with a `zod/mini` schema, shared by UI defaults, URL parsing and tests.
- URL state (version, four parameters, mode) with clamping; unknown keys are ignored.
- Simulate-then-play-back with play, pause, reset, four speeds and a scrubbable timeline.
- Canvas scene with axes, grid, ground, trajectory, projectile, SVG velocity vector and a ghost of
  the previous run.
- Range, flight time, maximum height, impact speed and angle as text.
- y–x, x–t, y–t and v–t graphs (uPlot, loaded on demand) with a synced cursor and table view.
- Guided and Free modes.
- Portrait phones: sticky scene with Controls / Graph / Data tabs.
- Playwright smoke, axe and JavaScript budget tests, run in CI.

## Key files

All under `apps/site/` unless noted.

| File | Role |
|---|---|
| `src/experiments/projectile/definition.ts` | Parameters, limits, schema, version |
| `src/experiments/projectile/url-state.ts` | Query string to state and back |
| `src/experiments/projectile/run.ts` | Degrees to radians, trace and results |
| `src/experiments/projectile/ProjectileLab.tsx` | State and layout |
| `src/experiments/projectile/Scene.tsx` | Canvas and SVG overlay |
| `src/lib/playback/` | Clock, interpolation, animation hook |
| `src/lib/charts/UPlotChart.tsx` | uPlot wrapper and cursor |
| `e2e/` | Browser tests and a small static server |
| `packages/physics-engine/src/models/projectile.ts` | Model, including height and impact formulas |

## Test results

Run on a fresh clone (Windows 11, Node 24, installed Chrome). All passed.

| Suite | Count |
|---|---|
| Engine (Vitest) | 113 |
| Site: URL state and definition | 34 |
| Site: playback | 22 |
| Site: engine integration | 85 |
| Site: scene geometry, ghost, graph data | 22 |
| Browser tests (19 specs on desktop and 360 × 740) | 36 passed, 2 skipped by design |

The 2 skips are the phone-only test on desktop and the budget test on phone. The browser suite also
passed 5 times in a row. axe reports no violations (both modes, all tabs, table view, home page).

## Bundle sizes (gzip, level 9, 1 KB = 1000 bytes)

| Part | KB |
|---|---|
| Shared framework (React and Next) | 134.9 |
| Lab page code | 25.0 |
| Lazy chunks (uPlot) | 21.9 |
| **Total** | **181.8 of 200** |

CI fails at 200 KB (checked by lowering the limit: the test fails). It warns above 190 KB.

## Deviations from the plan

- Plain CSS modules, not Tailwind or shadcn (ADR-004). Budgets revised for Next.js (ADR-004).
- The solver is analytical only; the PLAN §3.1 "numerical paths" wait for the Advanced mode.
- Maximum height, impact speed and angle are not in PLAN.md; derived in
  `docs/validation/projectile.md`.
- Engine changes: `EventFn.snap`, and the event sample replaces the last sample when they coincide.
- The results sentence stays above the tabs on phones, so it is visible while changing controls.
- The home page uses a plain link, not `next/link` (no prefetching).
- A site icon was added (the missing favicon logged an error).

## Choices worth confirming

- Velocity arrow length is scaled per run: it does not compare speeds between runs.
- "Previous run" is the last setup played, not each slider step.
- With reduced motion there is no Play button, and a setup counts as seen after 1 s.
- Guided mode shows the height–time graph; gravity and height appear as text.
- Tables list 21 evenly spaced times, not every sample.

## Known issues and limits

- **Not tested on a real phone.** The plan's exit criterion "usable on a low-end phone" is open,
  and so is the 60 fps target (§9.1).
- The browser tests passed in CI on GitHub (Linux, Playwright's Chromium, commit febfd5e).
- Only Chrome was tested: no Firefox or Safari.
- axe finds only part of the accessibility problems. No screen reader or 200% zoom testing.
- Graphs can be dragged with a pointer; keyboard users use the timeline.
- On Windows builds, Next's static export misnames its link-prefetch files, so `next/link` gets
  404s. Nothing uses it now. Check before adding client-side navigation.
- The static HTML shows only "Loading the lab…" until JavaScript runs.
- Largest Contentful Paint on throttled 4G (§9.1) has not been measured.
- No physics teacher has reviewed the validation note.

## What Phase 2 needs

Owner actions:

- Test the lab on a low-end Android phone (it needs a hosted copy; choose a static host, PLAN §15).
- Recruit a named physics reviewer. PLAN §13 requires one before Phase 2.
- Find syllabus codes for the experiment (board, class, chapter, outcome).
- Arrange 5 students for the Phase 2 exit task.
- Talk to teachers about what they would assign.

Engineering (about 36 hours in PLAN §11):

- Theory page with KaTeX at build time, under 150 KB gzip JS (about 15 KB above the framework).
- Prediction flow and at least 3 challenges.
- Measurement mode: stopwatch with reaction error, ruler resolution, trials, uncertainty, linear
  fit, CSV export. Randomness must be seeded and stay outside the engine.
- Only about 8 KB of lab budget remains before the 190 KB mark, so measurement mode should be
  lazy-loaded from the start.
