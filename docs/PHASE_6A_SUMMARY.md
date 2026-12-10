# Phase 6A summary: spring-mass engine and lab

Branch `phase-6a-spring-mass`, from `main` at `38ea08b`. The formulas and texts are **not reviewed**. No
measurement mode, prediction prompts or theory page (6B).

## What was built

**Engine** (no change to `simulate()`)

- Spring-mass model with the analytical solution for under-, critical and over-damped motion, turning-point
  and upward zero-crossing events, energy in joules, and undamped and damped periods.
- [Validation note](validation/spring-mass.md), written first, with the exact error of each solver on a linear
  oscillator.

**Lab** at `/lab/spring-mass/`

- Wall, zigzag spring, block, equilibrium line, displacement arrow and an optional velocity arrow.
- Guided (mass, starting displacement), Free (also stiffness, damping, run length) and Advanced (also solver
  and time step). Settings and mode are in the URL, clamped and versioned.
- Displacement graph; in Advanced also velocity and energy (kinetic, potential, total), each with a table.
- Tiles for period, frequency and damping; energy drift as text in Advanced; the 20,000-step cap as in the
  pendulum lab.
- Home card, header link ("Spring lab"), offline page link, sitemap, `docs/REVIEW_PACKET.md`.

**Shared** (moved to `apps/site/src/lib/lab/`, with the pendulum re-exporting them): step cap (`step.ts`),
energy drift text (`drift.ts`), table rows (`rows.ts`), graph cursor (`cursor.ts`). No existing test was edited.

## Key files

| File | Role |
|---|---|
| `packages/physics-engine/src/models/spring-mass.ts` | Model, regimes, periods |
| `apps/site/src/experiments/spring-mass/` | Definition, URL state, run, results, scene, graphs, UI |
| `apps/site/src/lib/i18n/spring-mass.ts` | Strings |
| `apps/site/src/views/SpringMassLabView.tsx` | Server-rendered frame |
| `docs/validation/spring-mass.md` | Derivations and measured values |
| `docs/adr/ADR-013-phase-6-split-and-budgets.md` | Split, budgets, baseline |

## Tests

| Suite | Before | Now |
|---|---|---|
| Engine | 207 | 274 (67 new) |
| Site | 507 | 523 (16 new) |
| Browser | 401 passed, 48 skipped | 433 passed, 54 skipped by design |

New browser specs: `e2e/spring-mass.spec.ts` (desktop and 360 × 740; axe in light and dark on every mode, tab,
graph and table; one frame at 1280 × 720) and `e2e/spring-mass-budget.spec.ts`. No existing spec changed.

## Tolerances

Limits are about 4 times the measured value (2 times for energy). Full table in the validation note.

| Check | Measured | Limit |
|---|---|---|
| RK4 period against 2π√(m/k), 1 ms | 1.3e-11 | 5e-11 |
| Period across four amplitudes | 2.2e-16 | 1e-12 |
| Four times the mass, twice the period | 2.5e-11 | 1e-10 |
| Period error ratio on halving the step: explicit, semi-implicit, RK4 | 4.00, 4.00, 15.9 to 16.0 | 4 ± 0.05, 4 ± 0.05, 16 ± 0.5 |
| Position error ratio: both Eulers, RK4 | 2.01 to 2.03, 16.0 | 2 ± 0.05, 16 ± 0.5 |
| c = c_c (1 ± 1e-9) against critical | up to 9.1e-10 | 4e-9 |
| Energy over 100 periods: explicit, semi-implicit, RK4 | rises to 53 E₀, 3.2e-3, 8.8e-11 | as derived, 3.3e-3, 2e-10 |

## Run times

| Run | Steps | Node, RK4 | Chrome, `?debug=1` |
|---|---|---|---|
| Default, 5 periods | 4,968 | 4.5 ms | 5 to 7 ms |
| Longest (5 kg, 1 N/m, 20 periods), capped at 14 ms | 20,000 | 11.7 ms | 15 to 21 ms |

One desktop. **No phone has been measured.**

## Bundle sizes (gzip level 9, 1 KB = 1000 B)

| Normal visit | Before | Now | Limit |
|---|---|---|---|
| Spring-mass lab | – | 185.0 | 190 |
| Spring-mass lab, all chunks | – | 184.8 | 230 |
| Projectile lab | 189.4 | 188.8 | 190 |
| Pendulum lab | 189.2 | 189.4 | 190 |
| Projectile embed | 189.2 | 189.2 | 190 |
| Pendulum embed | 186.0 | 186.2 | 190 |
| Teacher page | 159.0 | 159.0 | 190 |

The lab figures move by a few tenths because Next.js splits shared code differently with a third route. The four
extraction commits each changed nothing by more than 0.1 KB.

**Precache: 431.6 → 457.6 KB of 460** (54 files). The empty route cost 2.4 KB and the lab with its home card and
header link the other 23.6.

## Deviations and decisions

- Explicit Euler's **period** error is second order (ratio 4), not first as for the pendulum: a linear period does
  not depend on the growing amplitude. Its position error is first order. Owner approved.
- A run is counted in **undamped** periods, because critical and overdamped motion has none.
- The period tile says "Longer than this run" only if the period exceeds both the run and twice the undamped
  period, so that a one-period run with light damping still shows it.
- Critical means |c/c_c − 1| ≤ 1e-12.
- The lab has no assignment locks, projector view, embed or teacher-builder entry (not asked for).
- The home page's "Each lab has guided, free and measure modes…" and the site description were reworded.
- The initial velocity is in the engine but not in the lab.

## Known issues and limits

- **Not reviewed** by a physics teacher.
- **2.4 KB of precache is left**, and 0.6 KB under the pendulum lab and 0.8 KB under the projectile embed.
- Not tried on a phone, in Firefox, Safari or a screen reader. The Firefox and WebKit smoke spec and the
  right-to-left spec do not open the spring lab.
- On a 360 px phone the header's links scroll sideways, and one more of them now starts off screen.
- Table rows are every quarter of the undamped period, so with damping they drift from the peaks.
- A displacement near zero draws its arrow as a small tick.

## What 6B needs

Owner:

- **A precache decision first.** A theory page, prediction and Measure chunks will not fit in 2.4 KB: raise the
  ceiling (ADR-010) or precache less.
- The measurement task: what is timed, over which masses or stiffnesses.
- Physics review of the validation note and the lab's texts.

Engineering:

- 5.0 KB is left under the lab's 190 KB. Prediction and Measure should be lazy chunks; if a bare visit starts a
  question, its chunk counts in a normal visit (the pendulum's is 2.9 KB).
- `lib/measurement/` has the shared noise, statistics and fit; a spring adapter is needed.
- Theory page with build-time KaTeX from the validation note, formula checks and a snapshot.
