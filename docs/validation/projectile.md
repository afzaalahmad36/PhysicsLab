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

## Path, range on level ground, best angle, minimum speed

**Path.** For θ < 90°, t = x / (u cos θ). Substituting into y(t):

y(x) = h + x tan θ − g x² / (2 u² cos² θ)

**Range at h = 0.** T = 2u sin θ / g, so R = u cos θ · T = u² sin 2θ / g.

**Best angle.** Write T = tan θ and use 1/cos² θ = 1 + T². The landing point x = R satisfies

0 = h + R T − g R² (1 + T²) / (2u²)

Differentiate with respect to T. At the longest range dR/dT = 0, leaving R − g R² T / u² = 0, so
T = u² / (g R). Substituting back gives g R² / (2u²) = h + u² / (2g), therefore

R_max = (u / g) √(u² + 2gh) and θ* = atan(u / √(u² + 2gh))

With h = 0, θ* = 45°. With h > 0 the argument is below 1, so θ* < 45°. Requires u > 0.

**Minimum speed to reach a height H.** From H = h + (u sin θ)² / 2g, the speed needed is smallest
when sin θ = 1:

u_min = √(2g(H − h))

**Case H ≤ h:** the launch point is already at or above the target, so the engine returns 0, meaning
"any speed works". The site must say that, not offer 0 m/s, which the speed slider does not allow.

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
| Best angle, minimum speed, path, level range | `test/optimum.test.ts` |
| Determinism | `test/determinism.test.ts` |
| Event detection (§6.3) | `test/events.test.ts` |

All paths are under `packages/physics-engine/`.

## Mass

The only force in this model is the weight, mg. By Newton's second law the acceleration is
mg / m = g, which does not contain the mass, so mass is not a parameter. This is why the
"heavier ball" prediction prompt is answered from the assumptions and not computed. With air
resistance, which this model does not have, size, shape and density would matter.
