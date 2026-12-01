# Pendulum model: validation note

Status: not yet reviewed by a physics teacher.

Code: [pendulum.ts](../../packages/physics-engine/src/models/pendulum.ts),
[simulate.ts](../../packages/physics-engine/src/simulate.ts).

## Assumptions

A point bob on a rigid, massless rod of length L, swinging in one plane under uniform gravity g.
The rod, not a string, so the bob stays at distance L even past 90°. Released from rest at angle θ₀
(0 ≤ θ₀ < π), measured from the downward vertical. Optional damping proportional to the angular
velocity, with coefficient c ≥ 0 in 1/s. SI units and radians.

## Equation of motion

Along the arc, the bob's acceleration is L θ″ and gravity's component is −m g sin θ:

m L θ″ = −m g sin θ  ⇒  θ″ = −(g/L) sin θ

**Mass is not a parameter:** m is on both sides (weight and inertia are both proportional to it), so
it cancels. The damping term is added as a rate:

θ″ = −(g/L) sin θ − c θ′

Because c is given directly in 1/s, mass does not appear here either. For a real bob in air, a drag
force −b L θ′ would give c = b/m, so a heavier bob would be damped less. The lab does not model
that.

State: θ (`thetaRad`), ω = θ′ (`omegaRadPs`).

## Energy

Per unit mass, in J/kg, with zero height at the lowest point:

E = ½ L² ω² + g L (1 − cos θ)

Differentiating and using the equation of motion:

dE/dt = L² ω θ″ + g L ω sin θ = −c L² ω²

So E is constant without damping and never increases with it.

## Small-angle model (the analytical solver)

Replacing sin θ with θ gives θ″ + c θ′ + ω₀² θ = 0 with ω₀ = √(g/L).

With θ(0) = θ₀, ω(0) = 0 and c < 2ω₀ (underdamped), let ω_d = √(ω₀² − c²/4):

- θ(t) = θ₀ e^(−ct/2) [cos ω_d t + (c / 2ω_d) sin ω_d t]
- ω(t) = −θ₀ e^(−ct/2) (ω₀² / ω_d) sin ω_d t

Check: θ(0) = θ₀. Differentiating θ gives e^(−ct/2) θ₀ times
[−(c/2) cos − (c²/4ω_d) sin − ω_d sin + (c/2) cos] = −((c²/4 + ω_d²)/ω_d) sin = −(ω₀²/ω_d) sin,
which is ω(t), and ω(0) = 0.

With c = 0 this is θ₀ cos ω₀t. For c ≥ 2ω₀ the analytical solver refuses; the numerical solvers
still work. The lab's ranges (g/L ≥ 1/3, so ω₀ ≥ 0.577; c ≤ 1) are always underdamped.

The energy formula above uses the full 1 − cos θ, so the small-angle solution does **not** conserve
it. That is a property of the approximation, not a numerical error.

## Periods

Small angle: T₀ = 2π √(L/g).

**Exact, undamped.** Energy conservation from rest at θ₀ gives
(dθ/dt)² = 2(g/L)(cos θ − cos θ₀). Let k = sin(θ₀/2) and sin(θ/2) = k sin φ. Then

- cos θ − cos θ₀ = 2(k² − sin²(θ/2)) = 2k² cos² φ, so dθ/dt = 2√(g/L) k cos φ
- dθ = 2k cos φ dφ / √(1 − k² sin² φ)

so dt = dφ / (√(g/L) √(1 − k² sin² φ)). A quarter period runs from φ = 0 to π/2:

T = 4 √(L/g) K(k),  K(k) = ∫₀^{π/2} dφ / √(1 − k² sin² φ)

K is evaluated with the arithmetic-geometric mean (Gauss's identity, not derived here):

K(k) = π / (2 AGM(1, √(1 − k²)))

Since √(1 − k²) = cos(θ₀/2):

**T = T₀ / AGM(1, cos(θ₀/2))**

AGM(a, b) is the common limit of a ← (a + b)/2, b ← √(ab).

Expanding for small θ₀:

T/T₀ = 1 + θ₀²/16 + 11 θ₀⁴/3072 + (order θ₀⁶)

| θ₀ | T/T₀ |
|---|---|
| 5° | 1.0005 |
| 30° | 1.0174 |
| 60° | 1.0732 |
| 90° | 1.1803 |

With damping the swing shrinks, so there is no single exact period. These formulas are for c = 0.

## Events

Both are recorded without ending the run.

- **Turning point** (`turningPoint`): ω changes sign, in either direction.
- **Upward zero crossing** (`zeroCrossing`): θ goes from negative to positive.

A non-terminal event fires only when the previous sample is strictly on the starting side. So the
release at ω = 0 is not a turning point, and a sample landing exactly on zero counts once.

The **simulated period** is the time between successive upward zero crossings. Released from θ₀ > 0,
the first is at 3T/4, then every T.

A step longer than half a period could jump over two crossings and miss both. The lab's steps are
far shorter.

## Numerical behaviour to expect

- **Explicit Euler** gains energy. The amplitude therefore grows, and since the period depends on
  amplitude, the period error is first order in dt.
- **Semi-implicit Euler** is first order in θ and ω, but its energy error stays bounded, and its
  **period error is second order**: for this kind of system it is the second-order
  Störmer–Verlet method seen from half a step away.
- **RK4** is fourth order. At dt = 1 ms and a period of about 2 s its error is close to rounding
  error, so its order is measured with larger steps.

### Semi-implicit zero crossings are half a step early

The solver updates ω first: ω₍ₙ₊₁₎ = ωₙ + h a(θₙ), then θ₍ₙ₊₁₎ = θₙ + h ω₍ₙ₊₁₎, where
a = −(g/L) sin θ. Eliminating ω gives

θ₍ₙ₊₁₎ − 2θₙ + θ₍ₙ₋₁₎ = h² a(θₙ)

which is the Störmer–Verlet rule for the angles. Verlet's velocity at sample n is the central
difference (θ₍ₙ₊₁₎ − θ₍ₙ₋₁₎) / 2h = ωₙ + (h/2) a(θₙ). So the angles are those of a second-order
solution whose velocity at t = 0 is not 0 but (h/2) a(θ₀). Such a swing is, to first order, one
released from rest at t = −h/2. Therefore:

- **θ is ahead by half a step**, and the upward zero crossings come h/2 early.
- ωₙ equals that swing's velocity minus (h/2) a, which is the true velocity at tₙ, so **turning
  points are on time**.
- Every zero crossing moves by the same amount, so the **period**, a difference of two of them, is
  not affected at first order.

Measured at θ₀ = 5° and 60°: crossings 0.50 steps early, turning points within 0.002 steps, at
h = 1 ms.

### Why RK4's order is quoted over one period

RK4 does not keep energy exactly: it loses a little, steadily. The amplitude, and with it the
period, drifts, and the effect on a period averaged over many swings grows with the length of the
run. It is a higher-order term than the fourth-order phase error, but at the coarse steps needed to
see anything above rounding it is not negligible. Over **one** period the error ratios are 15.4 and
15.7 (steps of 20, 10, 5 ms), close to 16. Over **ten** they are 7.5 and 12.7 at 40, 20, 10 ms,
approaching 16 only as the step shrinks. The explanation by energy loss is likely but not
separately proven here.

### Measured

Relative to the exact period at 60°, L = 1 m. The tests allow a margin over these.

| Check | Measured | Test limit |
|---|---|---|
| RK4 period error, dt = 1 ms | 5.3e-13 | 5e-12 |
| Period error ratio on halving dt, explicit Euler | 2.03, 2.02 | 2 ± 0.1 |
| Same, semi-implicit Euler | 3.99, 3.99 | 4 ± 0.1 |
| Same, RK4 (steps of 20, 10, 5 ms) | 15.41, 15.70 | 16 ± 1 |
| Angle error ratio, both Euler methods | 2.00 to 2.03 | 2 ± 0.1 |
| Energy over 100 periods, explicit Euler | only rises, +264% | only rises, over +200% |
| Same, semi-implicit Euler, largest change | 1.47e-3 | 2e-3 |
| Same, RK4, largest change | 2.2e-12 | 1e-11 |
| Damped RK4, largest rise between samples (c = 0.1, 1) | none, 1.6e-16 | 1e-14 |
| Small angle vs RK4 at 5°, 5 periods, share of θ₀ | 1.42% | 2% |
| Same at 1°, with c = 0, 0.2, 1 | 5.7e-4, 1.2e-4, 2.7e-5 | 1e-3, 2e-4, 5e-5 |

The gap at 1° falls a hundredfold at 0.1°, so it is the sin θ ≈ θ error, not the formula.

## References (verify before publication)

- Hairer, Lubich and Wanner, *Geometric Numerical Integration*, on symplectic Euler and
  Störmer–Verlet. (verify)
- Abramowitz and Stegun, *Handbook of Mathematical Functions*, chapter 17, on elliptic integrals
  and the arithmetic-geometric mean. (verify)
