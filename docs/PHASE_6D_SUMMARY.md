# Phase 6D summary: waves Measure, prediction and theory

Branch `phase-6d-waves-measure`, from `main` after PR #17. The formulas and texts are **not reviewed** (the theory
page keeps its draft banner, `TODO-verify` references and placeholder syllabus tags). Not built: projector, embed or
assignment locks for waves; sound, light, damping, dispersion, Urdu, backend.

## What was built

**Stage A: measurement** ([validation/measurement.md](validation/measurement.md), written first)

- Task: find the string's mass per metre. The hidden mu comes from the seed (0.0100 to 0.0500 kg/m, steps of 0.0005).
  Tape sets L, force sensor sets T, harmonic n 1 to 4, generator sigma 0.1 Hz, resolution 0.01 Hz.
- Fit f^2 against T; mu = n^2 / (4 L^2 slope). Noise adds sigma^2 to the intercept and leaves the slope unbiased.
- `lib/measurement/waves-{readings,points,csv,url}.ts`, strings `lib/i18n/waves-measure.ts`, no UI.

**Stage B: Measure mode** (`?mode=measure`, lazy chunk)

- Readings table, fit panel, reveal (true mu, percent difference, whether the intercept is consistent with zero).
- Length and harmonic are settings: changing either clears the readings. The view shows no wave, results or graph;
  the true mu is not in the DOM or URL until a fit and an explicit reveal. Memory only.

**Stage C: prediction and theory**

- Four questions (tension x2, mass per metre x4, frequency, length in standing mode), answers computed from the engine.
  While one is unanswered the lab draws a still string and hides results, graph and controls; Play is disabled.
- Theory page `/theory/waves/`: 16 checked formulas, a worked example and misconceptions; numbers come from the engine.
- Review packet: waves catalog, prompts and theory added.

**Stage D: checks.** Waves added to the one-frame, Measure scroll and axe light/dark specs; final full runs.

## Numbers

| Measure | Result | Limit |
|---|---|---|
| Waves normal visit (gzip JS) | 183.7 KB | 188 |
| Measure / prediction chunks | 7.2 / 2.7 KB | 25 |
| Projectile / pendulum / spring normal visit | 188.8 / 189.4 / 186.0 KB | 190 (unchanged) |
| Waves theory JS / HTML | 134.9 / 22.3 KB | 150 |
| Core precache (55 files) | 486.2 KB | 500, report above 490 |
| Waves deferred group (6 files) | 46.3 KB | 150 |
| `sw.js` | 3.3 KB | 8 |
| First visit to the waves lab | 504.0 KB | install 500 + group 150 |

Measured: worst mu error from 0.01 Hz rounding 0.055%; slope 68% interval coverage 63.5% (1 reading per tension) and
68.2% (5); median relative uncertainty of mu 0.70% and 0.35%.

## Tests

Engine 298. Site 653 unit tests (53 new in 6D). Browser 533 passed, 66 skipped (other-browser projects), none failing.

## Decisions and differences to know about

- **First visit is 504.0 KB** (install 486.2 + group). You chose "install under 500, each group under 150", so the check
  stays at 500 + 150.
- **Existing tests edited:** `review-packet.test.ts` (16 questions, waves theory entry); pseudo-RTL and offline specs
  gained waves; `single-frame.spec.ts` gained waves.
- **A lock leak was found and fixed:** the scene's aria-label gave the wavelength (at 1 Hz it equals the speed) while a
  question was open. The locked scene is now a still string with a neutral label; an e2e check covers it.
- Theory values are off the Measure grid (T 40, mu 0.0073), so the page does not give away a task answer.
- Still open: the physics review of formulas and texts.

## Key files

| File | Role |
|---|---|
| `docs/validation/measurement.md`, `waves.md` | Formulas, hand examples, prediction answers |
| `apps/site/src/lib/measurement/waves-*.ts` | Measurement code |
| `apps/site/src/experiments/waves/measure/` | Measure mode |
| `apps/site/src/experiments/waves/prediction/` | Prediction questions |
| `apps/site/src/content/en/theory/waves.md` | Theory page |
| `apps/site/e2e/waves-*.spec.ts` | Browser specs |
