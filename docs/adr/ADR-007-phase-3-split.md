# ADR-007: Phase 3 split and pendulum budgets

Status: accepted (product owner decision, 1 December 2026). Extends ADR-005 and ADR-006.

## Decision

Phase 3 is split:

- **3A:** pendulum engine and lab. No measurement mode, prediction prompts, challenges or theory
  page.
- **3B:** pendulum measurement, prediction and theory.

Budgets (gzip level 9, 1 KB = 1000 bytes), checked in browser tests:

| What | Limit |
|---|---|
| Pendulum lab, normal visit | under 200 KB hard, 190 KB soft |
| Pendulum lab, all chunks | under 230 KB |
| Projectile lab, normal visit | at most 187.1 KB: 186.1 KB after Phase 2B, plus 1 KB |

The projectile limit covers moving shared code out of the projectile experiment in 3A. The
existing projectile limits (200, 190 and 230 KB) still apply.

The pendulum budget tests arrive with the route, in 3A Stage B.

## Consequences

- Code moves to a shared place only once the pendulum uses it. Measurement code stays where it is
  until 3B.
- Shared UI strings get their own catalog, so neither lab downloads the other's text.
- The home page links to the pendulum lab only when the route exists (3A Stage B).
