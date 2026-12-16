# Phase 6E summary: ripple tank, two-source interference

Branch `phase-6e-ripple`, from `main` after PR #18. The formulas and texts are **not reviewed**. Not built
(6F, if wanted): Measure mode, prediction questions, a theory page. Also not built: projector, embed or
assignment locks for this lab; barriers, slits, reflection, refraction, a grid solver.

## What was built

**Stage A: physics** ([validation/ripple.md](validation/ripple.md), written first)

- Two coherent point sources in closed form: `y = A sqrt(r0 / max(r, r0)) sin(kr - wt + phase)` from each,
  r0 = 5 mm. Path difference, time-averaged pattern, nodal and antinodal lines and their hyperbolas.
- `packages/physics-engine/src/models/ripple-tank.ts` and 13 tests.

**Stage B: the lab** (`/lab/ripple/`, header link, home card)

- Moving water, or the still pattern with nodal lines dashed. Controls: source distance, wavelength,
  frequency, phase of source 2, and the probe's position (also by tapping the water or dragging the ring).
- Results at the probe, one graph with its table, playback, state in the URL, `?debug=1` timings.
- A deferred lab (ADR-015). Drawing: a 320 x 120 image scaled up ([ADR-016](adr/ADR-016-field-rendering.md)).

**Stage C: browser specs** for behaviour, budgets, offline, accessibility, one-frame layout, pseudo-RTL and
Firefox/WebKit.

## Numbers

| Measure | Result | Limit |
|---|---|---|
| Ripple normal visit (gzip JS) | 183.2 KB | 190 |
| Ripple all chunks | 183.0 KB | 230 |
| Ripple deferred group (3 files) | 13.6 KB | 150 |
| Core precache (55 files) | 487.4 KB | 500, report above 490 |
| First visit to the ripple tank | 504.6 KB | install 500 + group 150 |
| First visit to the waves lab | 505.2 KB | install 500 + group 150 |
| Field / frame time, desktop computer | about 10 ms / 0.4 ms | none set |

## Tests

Engine 311 (13 new). Site 658 unit tests (5 new). Browser: 569 passed with other-browser projects skipped
locally; CI runs Firefox and WebKit.

## Decisions and differences to know about

- **Amplitude law changed from the plan** (`A / sqrt(r + r0)`), which would have been about 3% off the wave
  equation one wavelength from a source. The form used is still the far-from-source one: 0.63% at one
  wavelength.
- **A nodal line is a minimum, not perfect stillness.** The lab says so.
- **The tank is 80 x 30 cm**, not 40 cm wide. A narrow screen shows the middle part, so a probe placed far
  to the side is off screen there; its values are still correct.
- **Frequencies are slow** (0.5 to 5 Hz) so that Play is watchable.
- **Existing specs edited, additions only:** single-frame, pseudo-RTL, offline (the first-visit test now
  runs for waves and ripple) and cross-browser.
- **Speed is untested on a phone.** Only measured on a desktop computer.
- **Core precache is 2.6 KB under the report line**; another lab would probably cross it.
- **For 6F:** the school formula `x = m lambda L / d` is 2.5% low at d = 10 cm and 8.4% low at d = 5 cm, so a
  measurement task must use the exact angle.

## Key files

| File | Role |
|---|---|
| `docs/validation/ripple.md` | Formulas, hand example |
| `packages/physics-engine/src/models/ripple-tank.ts` | The physics |
| `apps/site/src/experiments/ripple/` | Definition, URL state, run, field grid, results, scene, graph, lab |
| `apps/site/src/lib/i18n/ripple.ts` | Strings |
| `apps/site/e2e/ripple*.spec.ts` | Browser specs |
