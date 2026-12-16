# Phase 6F summary: ripple tank Measure, prediction and theory

Branch `phase-6f-ripple-measure`, from `main` after PR #21. The formulas and texts are **not reviewed** (the theory
page keeps its draft banner, `TODO-verify` references and placeholder syllabus tags). Not built: projector, embed or
assignment locks for this lab; barriers, slits, reflection, refraction, a grid solver.

## What was built

**Stage A: measurement** ([validation/measurement.md](validation/measurement.md), written first)

- Task: find the wavelength. The hidden value comes from the seed (1.00 to 3.00 cm, steps of 0.05). The student
  chooses d and L and reads where the antinodal line of order m crosses the measuring line (tape, sigma 2 mm,
  resolution 1 mm). Fit the path difference against m; the slope is the wavelength.
- The path difference is worked out exactly from each reading. The school formula x = mλL/d is not used.

**Stage B: Measure mode** (`?mode=measure`, lazy chunk)

- Readings table, fit, reveal. Changing d or L clears the readings. No water, pattern or nodal lines are drawn, and
  the true value is not in the DOM or URL until a fit and an explicit reveal. Memory only.

**Stage C: prediction and theory**

- Four questions: wavelength doubled, sources moved apart, sources opposite, one chosen point. Answers come from the
  engine. While one is unanswered the tank is still water, with no probe, results, graph or controls.
- Theory page `/theory/ripple/`: 13 checked formulas, a worked example and misconceptions.
- Review packet: the two new catalogs, the questions and the theory page.

**Stage D: checks.** The one-frame spec gained the Measure view and an open question; final full runs.

## Numbers

| Measure | Result | Limit |
|---|---|---|
| Ripple normal visit (gzip JS) | 184.4 KB | 190 |
| Measure / prediction chunks | 7.3 / 2.6 KB | 25 |
| Projectile / pendulum / spring / waves normal visit | 189.4 / 189.3 / 186.0 / 183.8 KB | 190 (waves 188) |
| Ripple theory JS / HTML | 134.9 / 18.4 KB | 150 |
| Core precache (55 files) | 487.4 KB | 500, report above 490 |
| Ripple deferred group (6 files) | 43.2 KB | 150 |
| `sw.js` | 3.5 KB | 8 |
| First visit to the ripple tank | 506.0 KB | install 500 + group 150 |

Measured: wavelength error from 1 mm rounding at most 0.106% at the default setting; with noise, median relative
uncertainty 1.26% (1 reading per line) and 0.60% (5).

## Tests

Engine 311. Site 704 unit tests. Browser 601 passed, 77 skipped (other-browser and single-viewport skips), none
failing; CI runs Firefox and WebKit.

## Decisions and differences to know about

- **The reading is the antinodal line, not the brightest point** (owner choice). The brightest point can be 6% of a
  wavelength off the line, and fitting it would give a wavelength up to 1.49% off.
- **Error bars are a little cautious:** the true value falls inside them 66% of the time where 61% is expected,
  because a position error moves the path difference less on the outer lines.
- **The probe is fixed while an answer is being watched**, like the controls. A browser test found that moving it
  ended the question.
- **Existing specs and tests edited:** `review-packet.test.ts` (20 questions, ripple theory); single-frame,
  pseudo-RTL, offline and ripple budget specs gained entries.
- **Not checked:** speed on a real low-end phone.
- Still open: the physics review of formulas and texts.

## Key files

| File | Role |
|---|---|
| `docs/validation/ripple.md`, `measurement.md` | Formulas, hand examples |
| `apps/site/src/lib/measurement/ripple-*.ts` | Measurement code |
| `apps/site/src/experiments/ripple/measure/` | Measure mode |
| `apps/site/src/experiments/ripple/prediction/` | Prediction questions |
| `apps/site/src/content/en/theory/ripple.md` | Theory page |
| `apps/site/e2e/ripple-*.spec.ts` | Browser specs |
