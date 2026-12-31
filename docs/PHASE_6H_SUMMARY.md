# Phase 6H summary: circuit lab Measure, prediction and theory

Branch `phase-6h-circuit-measure`, from `main` after PR #26. The formulas and texts are **not reviewed** (the theory
page keeps its draft banner). Not built: a series or parallel measurement task (owner choice: one hidden resistor),
projector, embed or assignment locks for this lab.

## What was built

**Stage A: measurement** ([validation/measurement.md](validation/measurement.md))

- Task: find the resistance. The hidden R comes from the seed (10 to 1000 Ω, steps of 5). The student sets the source
  from 0.5 to 12 V and reads a voltmeter (sigma 0.02 V, resolution 0.01 V) and an ammeter (sigma 0.5% + 0.5 mA,
  resolution 1 mA).
- Fit I against V, so the noisy ammeter is on the y axis; R = 1/slope. The intercept should be zero.

**Stage B: Measure mode** (`?mode=measure`, lazy chunk)

- Readings table, fit, reveal, CSV. No diagram, results or lab graph is drawn, and the true value is not in the DOM
  until a fit and an explicit reveal. Memory only.

**Stage C: prediction and theory**

- Four questions: voltage doubled, a resistor added in series, one added in parallel, which series resistor gives out
  more heat. Answers come from the engine. The lab is static, so locking in an answer shows the explanation at once.
  Until then the diagram, results and graph show no current, voltage across a resistor or power.
- Theory page `/theory/circuit/`: 12 checked formulas, a worked example (9 V, 47 Ω, 68 Ω) and misconceptions.

**Stage D: checks.** Measure and an open question added to the one-frame spec; Measure and theory to the pseudo-RTL
spec; prediction, Measure and theory to the offline spec. The review cover note now covers all six labs.

## Numbers

| Measure | Result | Limit |
|---|---|---|
| Circuit normal visit (gzip JS) | 181.9 KB | 190 |
| Measure / prediction chunks (measured in Stages B and C) | 6.7 / 2.7 KB | 25 |
| Projectile / pendulum / spring / waves / ripple normal visit | 189.4 / 189.3 / 186.0 / 183.8 / 184.4 KB | 190 (waves 188) |
| Circuit theory JS / HTML | 134.9 / 13.8 KB | 150 (JS) |
| Core precache (55 files) | 488.3 KB | 500, report above 490 |
| Circuit deferred group (5 files) | 35.6 KB | 150 |
| `sw.js` | 3.6 KB | 8 |
| First visit to the circuit lab | 504.4 KB | install 500 + group 150 |

Measured with noise (4000 seeds, 12 voltages): the median relative uncertainty of R grows from 0.44% (10 to 50 Ω) to
3.63% (500 to 1000 Ω). Without noise, rounding to 1 mA alone gives at most 5.22%, at 940 Ω.

## Tests

Engine 325. Site 766 unit tests. Browser 661 passed, 84 skipped, none failing.

## Still open

- **1.7 KB of core precache is left** before the 490 KB report line. Another lab adds about 0.8 KB (header link, home
  card), so the space should be settled before one is planned.
- No automatic budget for the circuit Measure and prediction chunks on their own; the 150 KB group cap covers them.
- Physics review of all six labs; speed on a real low-end phone; `docs/PILOT.md` still covers two labs.
