# ADR-008: Budgets for Phase 3B

Status: accepted (product owner decision, 1 December 2026). Replaces the projectile cap of ADR-007.

## Decision

Gzip level 9, 1 KB = 1000 bytes.

| What | Limit |
|---|---|
| Pendulum lab, normal visit | 200 KB ceiling, 190 KB soft |
| Projectile lab, normal visit | 200 KB ceiling, 190 KB soft |
| Each lab, all chunks | under 230 KB |
| Each new lazy chunk (Measure, prediction) | under 25 KB |

The 187.1 KB projectile cap existed to watch the move of code to shared places, which is done.

The browser tests **fail** for a normal visit above 190 KB, so passing the soft limit cannot go
unnoticed. If a limit would be exceeded, report it and ask the owner; do not change limits.

## Consequences

- Pendulum Measure and prediction code are lazy chunks.
- The pendulum lab starts a question on a bare URL, as the projectile lab does, so its prediction
  chunk counts in a normal visit.
- Before 3B: pendulum 183.3 KB, projectile 186.8 KB.
