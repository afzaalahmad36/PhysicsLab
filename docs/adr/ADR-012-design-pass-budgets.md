# ADR-012: Budgets for the visual redesign (Phase 5B)

Status: accepted (product owner instruction, Phase 5B; revised once, before any design code was written:
the precache loan went from 460 to 470 KB). Valid for this pass only; the one exception to
[ADR-010](ADR-010-precache-ceiling.md) is marked below.

## Decision

Gzip level 9, 1 KB = 1000 bytes. The redesign is CSS and inline SVG work with no behaviour change.

| What | Limit |
|---|---|
| JavaScript growth in any normal visit | at most 0.3 KB over the figure at the start of the pass |
| Normal visits | stay under 190 KB (soft limit, unchanged; 200 KB hard) |
| Fonts | the system font stack only; no web font is downloaded |
| Dependencies | none added; no icon library |
| Images | no raster images; minimal inline SVG only (the home illustration under 2 KB) |
| Effects | no `backdrop-filter`, no blur, no large or soft shadows, no per-frame filters on the canvas |
| **Precache** | **470 KB** for this pass only (ADR-010: 450 KB). The actual figure is reported at the end |
| Every other limit | unchanged (lazy chunks 25 KB, all chunks of a lab 230 KB, theory pages 150 KB, service worker 8 KB, teacher and embed pages 190 KB as held in Phase 4B) |

Starting figures (Phase 5A, `main` at `5c72cd4`): projectile normal visit 188.0 KB, pendulum 188.5 KB,
teacher page 158.9 KB, precache 445.1 KB.

The pass has ended: the ceiling is now 460 KB ([ADR-010](ADR-010-precache-ceiling.md), amendment).

## Why the precache ceiling moves

The offline copy includes every stylesheet, and a redesign adds CSS (tokens, a dark theme, panels, an
illustration). About 5 KB of headroom (445.1 against 450) is not enough. The extra 20 KB is a loan for this
pass, not a new ceiling: ADR-010's 450 KB applies again when the pass ends unless the owner decides
otherwise, and the final precache size is reported either way.

## Consequences

- The offline spec (`e2e/offline.spec.ts`) tests 470 KB until the pass is finished; its comment names this ADR.
- If a limit above would be passed, report it and ask; do not change limits.
- If the dark theme cannot fit, ship light only and say so.
- Before and after screenshots live in `docs/design/`, outside the site and the precache.
- Canvas colours are read once from the CSS tokens, so the drawing code gains no per-frame cost.
