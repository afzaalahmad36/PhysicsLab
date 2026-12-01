# Projectile model: validation note

Status: not yet reviewed by a physics teacher.

Code: [projectile.ts](../../packages/physics-engine/src/models/projectile.ts),
[simulate.ts](../../packages/physics-engine/src/simulate.ts).

## Assumptions

Point mass, uniform gravity g, no air resistance, flat landing level y = 0, launch from height
h ≥ 0 at speed u and angle θ above the horizontal. SI units and radians.

## Equations

Equations of motion: dx/dt = vx, dy/dt = vy, dvx/dt = 0, dvy/dt = −g.

Integrating twice with x(0) = 0, y(0) = h, vx(0) = u cos θ, vy(0) = u sin θ:

- x(t) = u cos θ · t
- y(t) = h + u sin θ · t − g t²/2
- vx(t) = u cos θ
- vy(t) = u sin θ − g t

Flight time is the non-negative root of y(T) = 0 (matches PLAN §6.5):

T = (u sin θ + √(u² sin² θ + 2gh)) / g

Range: vx is constant, so R = x(T) = u cos θ · T.

## Maximum height and impact

These are not in PLAN.md; they follow from the equations above.

**Maximum height.** For an upward launch the highest point is where vy(t) = 0, at t = u sin θ / g.
Substituting into y(t):

H = h + (u sin θ)² / 2g  (θ ≥ 0)

For a downward launch the highest point is the start, H = h.

**Impact speed.** Squaring the velocity at landing, vx² + vy(T)², and using y(T) = 0:

vy(T)² = (u sin θ)² + 2gh, so v = √(u² + 2gh)

It does not depend on θ (energy conservation).

**Impact angle**, measured below the horizontal:

φ = atan2(√(u² sin² θ + 2gh), u cos θ)

With h = 0 this gives φ = θ for 0 ≤ θ ≤ 90°. In floating point cos 90° is about 6e-17, not 0, so
tests compare with a tolerance.

**Energy per unit mass**, e = (vx² + vy²)/2 + g·y, is constant during the flight. It is checked
along the RK4 trace.

## Landing event

The run ends where y falls to zero (or starts at zero and does not rise). The crossing time is
found by bisection, re-integrating a sub-step from the last sample each time (PLAN §6.3).
A horizontal or downward launch from the ground therefore ends at t = 0. The located state's y is
then set to exactly 0, removing rounding residue; nothing else changes.

## Expected numerical errors

- **RK4** is fourth order. The exact solution is a quadratic in t, so RK4 reproduces it to
  rounding error. Its convergence order cannot be measured on this model; the tests measure it on
  x'' = −x (exact solution cos t) instead.
- **Explicit Euler:** after n steps (t = n·dt), vy is exact and y exceeds the true value by
  g·t·dt/2. x is exact. First order: halving dt halves the error.
- **Semi-implicit Euler:** the same size of error with the opposite sign.
- For the default case at dt = 1e-3 s, Euler's landing time is off by roughly 3e-4 relative. The
  PLAN §10 tolerance of 1e-4 on range and flight time is therefore applied to RK4 and analytical
  only.

## Tests

| PLAN §10 row | Test file |
|---|---|
| Analytical agreement | `test/analytical.test.ts` |
| Limiting cases | `test/limits.test.ts` |
| Convergence | `test/convergence.test.ts` |
| Max height, impact, energy | `test/quantities.test.ts` |
| Determinism | `test/determinism.test.ts` |
| Event detection (§6.3) | `test/events.test.ts` |

All paths are under `packages/physics-engine/`.
