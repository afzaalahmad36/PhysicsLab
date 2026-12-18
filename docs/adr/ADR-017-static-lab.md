# ADR-017: A lab without time is static, drawn as SVG

Status: accepted (Phase 6G).

## Context

ADR-002 says Canvas 2D with SVG overlays, and ADR-003 says to simulate and then play back. The circuit lab
(docs/validation/circuit.md) is a steady state: nothing changes with time, so there is nothing to play back,
and the diagram is a few lines and symbols, not a field of values.

## Decision

- The lab has **no playback clock, no timeline and no time graph**. A change of a control gives the new
  steady state at once. `run.ts` solves the circuit; it does not simulate.
- The diagram is **SVG**, not canvas: a handful of elements, sharp at any size, and each number in it is real
  text that a screen reader and the language catalog reach. It has `role="img"` and an `aria-label` that says
  what the drawing shows.
- The graph is the same uPlot chart as the other labs. Its x axis is the current and its cursor is the
  present current; a tap sets the source voltage, snapped to the slider's step.
- The lab is a **deferred lab** (ADR-015): its page and its code are cached on the first online visit.

## Consequences

- Nothing here is time-dependent, so the one-frame, reduced-motion and playback tests have no counterpart.
- A later current-flow animation, a lab with time (a capacitor charging), or a prediction mode that needs a
  run to watch would need its own decision. Prediction and Measure for this lab (Phase 6H) work on the
  steady state and need no clock.
- ADR-003 still holds for every lab that has time.
