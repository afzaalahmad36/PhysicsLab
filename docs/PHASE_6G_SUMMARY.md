# Phase 6G summary: Ohm's law and simple circuits

Branch `phase-6g-circuit`, from `main` after PR #24. The formulas and texts are **not reviewed**. Not built
(6H, if wanted): Measure mode, prediction questions, a theory page, so the home card has no theory link. Also not
built: projector, embed or assignment locks for this lab; internal resistance, non-ohmic parts, meter loading,
capacitors, AC, a circuit editor, an animation of the current.

## What was built

**Stage A: physics** ([validation/circuit.md](validation/circuit.md), written first)

- A steady DC circuit with an ideal source and one or two ohmic resistors: single, series, parallel.
  Ohm's law, power, Kirchhoff's two rules and the energy sum, with hand examples (6 V, 20 Ω and 30 Ω).
- `packages/physics-engine/src/models/circuit.ts` (`solveCircuit`, `circuitTotalResistanceOhm`,
  `circuitSweepCurrentA`) and 14 tests.

**Stage B: the lab** (`/lab/circuit/`, header link, home card)

- The three layouts are the three modes. Controls: source voltage 0 to 12 V, R₁ and R₂ 10 to 1000 Ω.
- An SVG diagram with each resistor's name, value, voltage, current and power, and an arrow for the conventional
  current. Result tiles and a sentence per layout. A V against I graph (straight line, slope = total resistance)
  with a table; tapping the graph sets the source voltage to the nearest half volt. State in the URL.
- Static, no playback ([ADR-017](adr/ADR-017-static-lab.md)). A deferred lab (ADR-015).

**Stage C: browser specs**

- `e2e/circuit.spec.ts` (behaviour on desktop and phone, size), the circuit added to the one-frame, axe in light
  and dark, pseudo-RTL (layout, catalog text, diagram does not mirror), Firefox/WebKit and offline specs.
- The diagram sits in a `dir="ltr"` box: SVG text that starts at a point would otherwise run leftwards in a
  right-to-left page and cover its own resistor. The RTL test fails without it (checked).

## Numbers

| Measure | Result | Limit |
|---|---|---|
| Circuit lab normal visit (gzip JS) | 180.7 KB | 190 |
| Circuit deferred group (2 files) | 11.2 KB | 150 |
| Core precache (55 files) | 488.2 KB | 500, report above 490 |
| First visit to the circuit lab | 503.1 KB | install 500 + group 150 |
| First visit to the waves / ripple / spring lab | 506.2 / 506.9 / 492.0 KB | same |
| sw.js | 3.5 KB | 8 |

The core precache grew by 0.8 KB (the header link and the home card), and has **1.8 KB left** before the 490 KB
report line.

## Tests

Engine 325 (14 new). Site 714 unit tests (10 new). Browser: 626 passed, 81 skipped (other-browser and
single-viewport projects), 0 failed; CI also runs Firefox and WebKit.

## Not done

- No physics review of this lab, nor of the five before it. `docs/REVIEW_COVER_NOTE.md` covers five labs and says
  so; the circuit lab is not in the packet's prediction or theory sections because it has none.
- Speed on a real low-end phone was not measured (the lab has no animation, so little to measure).
