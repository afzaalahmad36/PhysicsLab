# ADR-009: Budgets for Phase 4 (deployment and offline)

Status: accepted (product owner instruction, 2 December 2026). Precache ceiling: proposed after
measuring, not yet decided.

## Decision

Gzip level 9, 1 KB = 1000 bytes.

| What | Limit |
|---|---|
| Each lab, normal visit | 200 KB hard, 190 KB soft (unchanged from ADR-008) |
| Service-worker registration snippet | 1 KB, and it counts inside the normal visit |
| Service worker file | 8 KB |
| Each lab, all chunks | under 230 KB (unchanged) |
| Each new lazy chunk | under 25 KB (unchanged) |
| Total precache | no limit yet; the owner decides after the measured size is reported |

The browser tests fail above any limit above. If a limit would be exceeded, report it and ask the
owner; do not change limits.

## Consequences

- Only the registration snippet may be added to the normal visit; the worker is fetched by the
  browser separately and is not part of it.
- Little headroom remains (2.8 KB pendulum, 3.2 KB projectile before 190 KB), so any "update ready"
  notice must fit inside the 1 KB snippet or be left out.
