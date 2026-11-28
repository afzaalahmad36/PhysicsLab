# ADR-003: Simulate, then play back

Status: accepted.

## Context

The MVP experiments are deterministic and the user does not interact mid-run (PLAN §6.1).

## Decision

`simulate()` computes the whole run up front into a `Trace` (typed arrays). The UI animates by
sampling the trace in time. Runs end exactly at terminal events.

## Consequences

- Scrubbing, graph-cursor sync, instant replay and exact reproducibility come for free.
- Memory grows with `tMax / dt`; both are bounded by the caller.
- Interactive experiments later need the live fixed-step model as well. It is not built now.

## Interface refinements to PLAN §6.2

The sketched interfaces were incomplete, so Phase 0 refines them:

- State `S` is a flat record of numbers, so solvers can do arithmetic on it.
- `Model` has `velocityKeys`, which semi-implicit Euler needs to update velocities first.
- `EventFn` is defined as a named scalar function with a crossing direction.
