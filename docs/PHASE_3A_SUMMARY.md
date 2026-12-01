# Phase 3A summary: pendulum engine and lab

Completed 1 December 2026. Engineering is done; the formulas and texts are **not reviewed**.

## What was built

**Engine**

- Events can be non-terminal (`terminal: false`): recorded in `Trace.events` while the run goes on.
  They add no samples, so the time step stays uniform, and they do not fire on a run that starts on
  zero or twice on a sample that lands on zero. Terminal events behave as before.
- Pendulum model with damping, the small-angle closed form (also damped), turning-point and upward
  zero-crossing events, and energy per unit mass.
- Exact period by the arithmetic-geometric mean, and the small-angle period.

**Lab** at `/lab/pendulum/`, linked from the home page

- The pendulum on the full equation and the small-angle pendulum on one pivot, told apart by line
  style, bob shape and text.
- Play, pause, reset, speeds, scrubbable timeline; run length 1 to 20 periods.
- Angle graph, and in Advanced an energy graph, each with a table view; cursor tied to the timeline.
- Exact and small-angle periods, their ratio and difference, as text; energy drift in Advanced.
- Guided, Free and Advanced modes; all settings in the URL.
- `?debug=1` shows the compute time of each run.

**Shared with the projectile lab** (moved, with small prop changes): playback bar, parameter
control, graph panel, table view, canvas sizing, mode picker, URL writing, number parsing, lab
styles and common strings. The projectile lab's behaviour is unchanged, and no existing test was
edited for the moves.

## Key files

| File | Role |
|---|---|
| `packages/physics-engine/src/simulate.ts` | Non-terminal events |
| `packages/physics-engine/src/models/pendulum.ts` | Model and periods |
| `apps/site/src/experiments/pendulum/` | Definition, URL state, run, scene, graphs, UI |
| `apps/site/src/lib/lab/` | Parts both labs use |
| `apps/site/src/lib/i18n/common.ts`, `pendulum.ts` | Strings |
| `docs/validation/pendulum.md` | Derivations and measured values |
| `docs/adr/ADR-007-phase-3-split.md` | Split and budgets |

## Tests

| Suite | Before 3A | Now |
|---|---|---|
| Engine | 136 | 207 (71 new; the 136 unedited) |
| Site | 323 | 359 (36 new) |
| Browser, desktop and 360 × 740 | 117 passed, 5 skipped | 154 passed, 8 skipped by design |

The browser suite passed three times in a row. axe reports no violations, and nothing scrolls
sideways, on every pendulum mode and tab, with graphs as tables and with every notice shown.

## Measured accuracy

At 60°, L = 1 m. The full table is in the validation note.

| Check | Measured | Test limit |
|---|---|---|
| RK4 period error, dt = 1 ms | 5.3e-13 | 5e-12 |
| Period error ratio on halving dt: explicit Euler | 2.03, 2.02 | 2 ± 0.1 |
| semi-implicit Euler | 3.99, 3.99 | 4 ± 0.1 |
| RK4 (steps of 20, 10, 5 ms) | 15.41, 15.70 | 16 ± 1 |
| Energy over 100 periods: explicit Euler | only rises, +264% | over +200% |
| semi-implicit Euler | 1.47e-3 | 2e-3 |
| RK4 | 2.2e-12 | 1e-11 |
| Small angle vs RK4 at 5°, 5 periods | 1.42% of θ₀ | 2% |

## Run times and the step cap

The step is max(chosen step, run length / 20,000); the chosen step is 1 ms except in Advanced.
Advanced shows the step used when it is raised.

| Run | Steps per pendulum | Node, engine only | Chrome, `?debug=1` |
|---|---|---|---|
| Default (1 m, 30°, 5 periods) | 10,205 | about 19 ms | 14–20 ms |
| Longest (3 m, g = 1, 90°, 20 periods), no cap | 257,000 | about 300 ms | not run |
| Longest, capped (12.85 ms steps) | 20,000 | about 22 ms | 24–26 ms |

All on one desktop. **No phone has been measured.** To measure the longest run, open
`/lab/pendulum/?debug=1&mode=advanced&lengthM=3&gravityMps2=1&amplitudeDeg=90&periods=20`.
The figure covers simulation and preparing the series, not drawing.

## Bundle sizes (gzip level 9, 1 KB = 1000 bytes)

| Part | KB | Limit |
|---|---|---|
| Pendulum, normal visit | 183.3 | 200 hard, 190 soft |
| Pendulum, all chunks | 183.3 | 230 |
| Projectile, normal visit | 186.8 | **187.1** (ADR-007), 190 soft |
| Projectile, all chunks | 195.7 | 230 |
| Measure chunk | 6.7 | 25 |

Projectile normal visit by step: 186.1 after Phase 2B, 186.2 after the event change, 186.4 after
moving shared code, 186.8 after adding the pendulum route (Next then splits shared code
differently).

## Deviations and decisions

- Semi-implicit Euler's period error is second order (ratio 4, not 2). Its zero crossings are half a
  step early; turning points are on time. Both are derived in the validation note.
- RK4's order is measured over one period at coarse steps.
- The home page link came with the route, not in Stage 0.
- Guided and Free ignore damping, solver and step from the URL; the values are kept for Advanced.
- Free mode also has the run length.
- The rod is the same length on screen for every L; L is written in the scene.
- Table rows are every quarter of the exact period; evenly spaced rows would alias the swing.
- The chart takes a minimum top value, so small energies fill the axis.
- The existing budget spec gained the 187.1 KB cap, and a fix for a race that failed it now and then
  (the icon still loading as the test ended).

## Known issues and limits

- **Not reviewed** by a physics teacher.
- **The projectile lab has 0.3 KB left under its cap.**
- With explicit Euler and large steps the bob can go over the top; the angle then keeps counting
  past 180° and the graph's scale follows.
- During playback with the Data tab open, the tables are rebuilt every frame. Not measured on a
  phone.
- Browser tests run in Chrome only. Not tried on a phone, in Firefox, Safari or a screen reader.
- There is no pendulum theory page yet, so the lab links to none.

## What 3B needs

Owner:

- Physics review of the validation note and the lab's texts.
- Phone timings with the link above.
- The T² against L task values (PLAN §4.3: 10 oscillations, five lengths, 5° and 60°).
- A decision on the projectile cap: moving measurement code into shared places will probably change
  its chunks, and 0.3 KB is left.

Engineering:

- `lib/measurement/` is projectile-specific in `readings.ts`, `points.ts`, `csv.ts` and `url.ts`;
  the seeded noise, statistics and fit are ready to share.
- Prediction prompts and measurement should be lazy chunks: 6.7 KB is left under the pendulum's
  soft limit.
- Theory page with build-time KaTeX from the validation note, formula checks and snapshot.
