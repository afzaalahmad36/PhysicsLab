# ADR-010: Precache ceiling and locale budgets

Status: accepted (product owner decision, 2 December 2026). Completes ADR-009, which left the
precache ceiling open.

## Decision

Gzip level 9, 1 KB = 1000 bytes. The precache size is the sum of the gzip size of each file the
service worker lists (`e2e/offline.spec.ts` computes it).

| What | Limit |
|---|---|
| Total precache | **500 KB** (450, then 460 after Phase 5B, 500 for the spring lab; see below) |
| Normal visits | 190 KB soft, 200 KB hard (unchanged) |
| All chunks of a lab | under 230 KB (unchanged) |
| Catalogs of non-English locales | lazy chunks, never part of a normal visit |

The offline test fails above the precache ceiling. If a limit would be exceeded, report it and ask
the owner; do not change limits.

## Amendment: 460 KB (product owner decision, 4 December 2026)

After the Phase 5B redesign the precache is 451.6 KB (445.1 KB before it). The ceiling is **460 KB**, replacing
both the original 450 KB and the 470 KB that ADR-012 lent for the pass. **This is the final ceiling for now.
A real locale will need a separate decision**: it does not fit in what is left.

The headroom figures under Consequences are those of the original decision.

## Amendment: 500 KB, final for the spring lab (product owner decision, Phase 6B)

The ceiling is **500 KB**, to hold the spring lab's measurement, prediction and theory page (ADR-014).
**This is final for the spring lab: there are no further raises.** If the real precache passes **490 KB** at
any stage, stop and report before building more. A later lab (waves, 6C) needs a precache strategy, such as
caching per lab or on first visit, not another raise: see [ADR-015](ADR-015-deferred-labs.md).

## Consequences

- **Next-locale decision (open, not decided here):** one real locale under a path prefix will use nearly all of
  the 55 KB headroom (measured parts: HTML of the 6 pages 45.1 KB gzip, catalogs about 7 KB or more). When it
  arrives the owner chooses between raising the ceiling, precaching only the active locale, or dropping the
  theory pages from the precache. Measure first.
- Headroom is about 55 KB. Estimates for one more locale are in the Phase 4B plan; under a path prefix
  they use most of it, so the precache must be measured again when a locale is added.
- Options if the ceiling is reached: precache only labs and theory pages and fetch the Measure and
  prediction chunks on first use; per-file reuse across versions. Neither is built.
