# Phase 2B summary: measurement mode

Completed 1 December 2026. Engineering is done; the texts and formulas are **not reviewed**.

## What was built

A third lab mode, `/lab/projectile/?mode=measure`, loaded on demand.

- **Instruments:** stopwatch (true time + N(0, 0.2 s), rounded to 0.01 s) and tape (0.01 m, no
  noise). A switch turns the timing error off.
- **Randomness:** mulberry32 and Box-Muller, outside the engine. The seed and settings are in the
  URL, so the same actions give the same readings.
- **Table:** trials with delete and clear, and mean, standard deviation, standard error and
  half-range for repeated heights.
- **Graph and fit:** readings and best line (uPlot), table view, and the result as plain text.
- **Hidden truth:** no true value is shown until the student has fitted a line and chosen to reveal.
- **Task A, find g:** fit t² against h; g = 2 / slope.
- **Task B, find the launch speed:** fit t against R; u = 1 / slope.
- **CSV:** settings as comment lines, units in the header, dot decimals.

The engine was not changed.

## Key files

Under `apps/site/` unless noted.

| File | Role |
|---|---|
| `src/lib/measurement/prng.ts`, `instruments.ts` | Seeded noise, instrument constants |
| `src/lib/measurement/readings.ts` | Hidden truth, trials, task presets |
| `src/lib/measurement/stats.ts`, `fit.ts` | Statistics, least squares, derived values |
| `src/lib/measurement/csv.ts`, `url.ts`, `points.ts` | CSV, URL, plotted columns, rounding |
| `src/experiments/projectile/measure/` | The Measure view (lazy chunk) |
| `src/lib/i18n/measure.ts` | Strings |
| `docs/validation/measurement.md` | Formulas and hand-worked examples |
| `docs/adr/ADR-006-measure-budget.md` | Budget |

## Test results

| Suite | Count |
|---|---|
| Engine | 136 |
| Site, all | 323 |
| of which: instruments, trials, CSV | 33 |
| of which: statistics and fit against hand examples | 19 |
| of which: many-seed behaviour | 12 |
| of which: Measure URL, columns, rounding | 22 |
| of which: theory formula snapshot | 2 |
| Browser (61 specs on desktop and 360 × 740) | 117 passed, 5 skipped by design |

All pass on this machine, including a fresh clone. The browser suite also passed three times in a
row. axe reports no violations on every Measure panel, empty, full, fitted and revealed, for both
tasks. **The Stage C commits have not yet run in GitHub CI.**

## Measured coverage

4,000 seeds, 8 heights from 5 to 40 m: share of runs in which the true slope lies within one
standard error, against Student's t with n − 2 degrees of freedom.

| Task | Readings per height | df | Measured | t predicts |
|---|---|---|---|---|
| Find g | 1 | 6 | 64.8% | 64.4% |
| Find g | 5 | 38 | 67.3% | 67.6% |
| Find speed | 1 | 6 | 65.4% | 64.4% |
| Find speed | 5 | 38 | 67.3% | 67.6% |

- Every difference is within the simulation's own error (about ±0.75%). Nothing was tuned.
- For task A the variance of t² grows with height, which breaks the equal-error assumption of least
  squares. At these heights and σ the effect on coverage is too small to detect.
- Noise adds σ² to t²: the mean intercept was 0.037 s² (σ² = 0.040), and the slope was 1.0004 of
  the true value.
- Coverage says the stated uncertainty is honest, **not** that it is small. With one reading per
  height, g is typically uncertain by more than 10%.

## Bundle sizes (gzip level 9, 1 KB = 1000 bytes)

| Part | KB | Limit |
|---|---|---|
| Shared framework | 134.9 | |
| Lab page code | 29.3 | |
| uPlot (lazy) | 21.9 | |
| **Normal visit** | **186.1** | 200 hard, 190 soft |
| Challenges chunk | 2.1 | |
| **Measure chunk** | **6.7** | 25 |
| **All chunks** | **195.0** | 230 |

Measurement mode added 0.1 KB to a normal visit.

## Deviations and decisions

- Task B fits **t against R**, not R against t: with the noise on the x axis the fitted speed came
  out 5 to 10% low.
- **The launch speed is hidden in both tasks.** An earlier build used a fixed 10 m/s in task A, so
  every tape reading was ten times the true flight time. Found and fixed during Stage C; the lock
  test had not caught it, since it looks for the exact values.
- The task B preset turns mystery g on; with a known g one tape reading gives the speed.
- The lock cannot be literal: the tape reading is the true range, and with timing error off the
  stopwatch shows the true time.
- Heights are limited to 5–100 m; readings are not clamped.
- No animation in Measure mode: watching the fall would show the time.
- Entering Measure closes an open challenge. Trials stay in memory across mode switches.
- The slope's uncertainty has 2 significant figures, the derived value's 1.
- A new reading set takes its seed from the browser's secure random generator.

## Known issues and limits

- **Not reviewed** by a physics teacher, including the task wording and how uncertainty is defined
  for the students' exam board.
- Students can compute hidden values by reasoning from other quantities (with g known, from the
  tape), or read them from the page's code. The lock is for learning, not for assessment.
- Δg comes from first-order propagation, which is rough when the slope's uncertainty is large.
- Trials are lost on reload; CSV download is the only way to keep them.
- CSV download is tested in Chrome only. Not tried on a phone, in Firefox, Safari or a screen reader.
- Only 4 KB remain before the normal visit reaches the 190 KB soft limit.
- Phase 2's exit criterion, "5 students complete a task without help", has not been attempted.

## What Phase 3 (pendulum) needs

Owner actions:

- Have the physics reviewer check Phase 2: theory page, questions, challenges, measurement tasks.
- Fill in syllabus codes, check references, test on a low-end phone, try the tasks with students.
- Decide the pendulum task values (PLAN §4.3: 10 oscillations, five lengths, 5° and 60°).

Engineering (about 36 hours in PLAN §11):

- Pendulum model with exact and small-angle forms, damping optional; RK4 and semi-implicit Euler.
- Non-terminal events for turning points: `simulate()` currently ends at the first event.
- PLAN §10 invariant and model-contrast tests (energy over 100 periods; 1.073 at 60°, 1.180 at 90°).
- A second experiment makes the shared parts clear (playback, graphs, tabs, measurement). Extract
  only what both use. `measurement/` assumes projectile columns in `readings.ts` and `points.ts`.
- A separate route and its own budget; decide whether the T² against L task reuses Measure mode.
