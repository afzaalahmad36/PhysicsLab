# ADR-010: Precache ceiling and locale budgets

Status: accepted (product owner decision, 2 December 2026). Completes ADR-009, which left the
precache ceiling open.

## Decision

Gzip level 9, 1 KB = 1000 bytes. The precache size is the sum of the gzip size of each file the
service worker lists (`e2e/offline.spec.ts` computes it).

| What | Limit |
|---|---|
| Total precache | **450 KB** (measured at the end of Phase 4A: 394.5 KB) |
| Normal visits | 190 KB soft, 200 KB hard (unchanged) |
| All chunks of a lab | under 230 KB (unchanged) |
| Catalogs of non-English locales | lazy chunks, never part of a normal visit |

The offline test fails above the precache ceiling. If a limit would be exceeded, report it and ask
the owner; do not change limits.

## Consequences

- **Next-locale decision (open, not decided here):** one real locale under a path prefix will use nearly all of
  the 55 KB headroom (measured parts: HTML of the 6 pages 45.1 KB gzip, catalogs about 7 KB or more). When it
  arrives the owner chooses between raising the ceiling, precaching only the active locale, or dropping the
  theory pages from the precache. Measure first.
- Headroom is about 55 KB. Estimates for one more locale are in the Phase 4B plan; under a path prefix
  they use most of it, so the precache must be measured again when a locale is added.
- Options if the ceiling is reached: precache only labs and theory pages and fetch the Measure and
  prediction chunks on first use; per-file reuse across versions. Neither is built.
