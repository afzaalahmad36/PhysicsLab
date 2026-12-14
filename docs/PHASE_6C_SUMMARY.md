# Phase 6C summary: waves on a string

Branch `phase-6c-waves`, from `main` after PR #15. The formulas and texts are **not reviewed**. Out of scope and
not built (6D): Measure mode, prediction questions, a theory page, projector, embed and assignment locks for the
waves lab; sound, light, reflection at free ends, damping, dispersion, Urdu, backend.

## What was built

**Stage 0: deferred labs** ([ADR-015](adr/ADR-015-deferred-labs.md))

- The core precache was 485.7 of 500 KB, so waves could not be added to it, and the ceiling is final. A deferred lab
  is kept out of the install and cached on its first online visit, each group under 150 KB gzip (owner choice).
- `scripts/precache.ts` builds a plan: a build file belongs to a lab only if its pages reach it and no core page does.
  The worker (`scripts/sw-template.js`) fills a group when the student opens one of its pages, serves it cache-first,
  and retries missing files on the next visit. Known limit: after a worker update the lab's files return only on the
  next online visit.

**Physics** ([validation/waves.md](validation/waves.md), written first)

- Closed form, no solver (a wave is a field, so ADR-003's "simulate, then play back" does not apply; the lab samples
  the engine at one point). `v = sqrt(T/mu)`, travelling `y = A sin(kx -/+ wt + phi)`, `v = f lambda`, standing wave
  `B sin(n pi x/L) cos(2 pi f_n t)` with `f_n = n v / 2L`, nodes `jL/n`, antinodes `(2j+1)L/2n`.
- `packages/physics-engine/src/models/string-waves.ts` (pure functions, `RangeError` on bad input) and 24 engine tests:
  hand examples, the wave equation by central differences, crest speed, periodicity, `A sin(kx-wt) + A sin(kx+wt) =
  2A sin(kx) cos(wt)`, fixed ends, node and antinode positions, `f_n = n f_1`, determinism.

**The lab** (`/lab/waves/`, header link, home card)

- Two modes: Travelling wave (10 m window; tension, mass per metre, amplitude, frequency, graph position) and Standing
  wave (both ends fixed; length, harmonic n instead of frequency). Standing mode marks nodes and antinodes, and can
  draw the two travelling waves that make it.
- Results: wave speed, wavelength, frequency, with a sentence. A **warning shows when the steepest slope is above 0.3**:
  the formulas assume a nearly flat string, and the sliders allow settings that break that.
- One graph (displacement at a chosen point against time) with its table; Play, Reset, speed, timeline; state is in the
  URL (`mode`, parameters, `components`, version 1). The graph position is limited to the string.

## Numbers

| Measure | Result | Limit |
|---|---|---|
| Waves normal visit (gzip JS) | 182.7 KB | 188 |
| Waves all chunks | 182.5 KB | 230 |
| Projectile / pendulum / spring normal visit | 188.8 / 189.4 / 186.0 KB | 190 (unchanged) |
| Core precache (55 files) | 486.2 KB | 500, report above 490 |
| Waves deferred group (3 files) | 13.1 KB | 150 |
| `sw.js` | 3.3 KB | 8 |
| First visit to the waves lab, page and worker | 502.8 KB | install 500 + group 150 |

Most of the waves code is shared with the other labs and lives in the core precache, so the group is small. The core
grew 0.5 KB (home card, header link, strings).

## Tests

Engine 298 (24 new). Site 600 unit tests (11 new). Browser: waves behaviour on desktop and a 360 x 740 phone,
axe in light and dark on every mode, tab, graph and table, no sideways scroll, controls at least 44 px, budget spec
(waves code is absent from the other three labs), Firefox/WebKit smoke spec, pseudo-RTL spec (both modes), offline
specs with the real worker (not installed, cached on its first visit, then works offline) and a stand-in deferred lab.

## Decisions and differences to know about

- **No solver and no Model** for waves; the engine exposes functions.
- **Existing tests edited:** `precache.test.ts` (worker source now compares with the plan's groups); the pseudo-RTL
  catalog expectation lists the two new labs.
- **First-visit measure:** the spring lab's check is under 500 KB. For waves it is 502.8 KB, because it adds the deferred
  group to the install. I set the waves check at 500 + 150 KB. If the owner wants one total under 500 KB, the install
  has to shrink (about 3 KB), or waves must be lazier.
- **Frequencies are rope-scale** (0.2 to 3 Hz, tension 1 to 100 N, 0.05 to 2 kg/m) so that Play is watchable; a guitar
  string's hundreds of hertz would be a blur. The steep-slope warning covers the corner where the model fails.
- Theory, Measure and prediction for waves are 6D.

## Key files

| File | Role |
|---|---|
| `docs/validation/waves.md` | Formulas, hand examples, measured table |
| `packages/physics-engine/src/models/string-waves.ts` | The physics |
| `apps/site/src/experiments/waves/` | Definition, URL state, run, results, scene, graph, lab |
| `apps/site/src/lib/i18n/waves.ts` | Strings |
| `apps/site/src/views/WavesLabView.tsx` | Server frame |
| `apps/site/scripts/precache.ts`, `sw-template.js` | Deferred labs |
| `apps/site/e2e/waves*.spec.ts`, `offline.spec.ts` | Browser specs |
