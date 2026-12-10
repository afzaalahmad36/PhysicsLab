# ADR-013: Phase 6 split and spring-mass budgets

Status: accepted (product owner instruction, Phase 6A).

## Split

- **6A:** spring-mass engine and lab at `/lab/spring-mass/`. No measurement mode, prediction prompts or
  theory page.
- **6B:** spring-mass measurement, prediction and theory.
- **6C:** waves.

Not in any of these: vertical spring, coupled springs, driven oscillations.

## Budgets

Gzip level 9, 1 KB = 1000 bytes. No existing limit changes.

| What | Limit |
|---|---|
| Existing labs and embeds, normal visit | must not grow past 190 KB |
| Spring-mass lab, normal visit | under 190 KB |
| Spring-mass lab, all chunks | under 230 KB |
| Total precache | under 460 KB (ADR-010) |

The new lab is its own route with its own lazy chunks. Shared code is **moved** when the third lab needs
it, not rewritten, with existing tests unchanged. Stage B first builds an empty route; if an existing lab
would pass 190 KB or the precache 460 KB, stop and ask the owner.

## Baseline

`main` at `38ea08b` (after Phase 5G), local build, 10 December 2026.

| What | KB | Limit |
|---|---|---|
| Projectile lab, normal visit | 189.4 | 190 |
| Pendulum lab, normal visit | 189.2 | 190 |
| Projectile embed | 189.2 | 190 |
| Pendulum embed | 186.0 | 190 |
| Teacher page | 159.0 | 190 |
| Theory page JavaScript | 134.9 | 150 |
| Projectile lab, all chunks | 198.8 | 230 |
| Pendulum lab, all chunks with Measure | 197.0 | 230 |
| Precache (50 files) | 431.6 | 460 |

## Consequences

- Room under the limits: 0.6 KB (projectile), 0.8 KB (pendulum and projectile embed), 28.4 KB (precache).
  Adding a route can make Next.js split shared code differently, so the empty-route measurement matters.
