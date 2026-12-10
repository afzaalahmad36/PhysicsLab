# Spring-mass model: validation note

Status: not yet reviewed by a physics teacher.

Code: [spring-mass.ts](../../packages/physics-engine/src/models/spring-mass.ts).

## Assumptions

A point mass m on a light spring that obeys Hooke's law (force −kx, any extension), moving in one
horizontal line without friction, apart from optional damping proportional to velocity (force −cv,
c ≥ 0 in kg/s). x is the displacement from equilibrium. Released at x = A (A ≥ 0), from rest unless an
initial velocity v₀ is given. SI units.

## Equation of motion

m x″ = −k x − c x′

State: x (`xM`), v = x′ (`vMps`). Write γ = c/(2m) and ω₀ = √(k/m), so x″ + 2γx′ + ω₀²x = 0.

Mass does **not** cancel here (unlike the pendulum): the spring force does not depend on m.

## Energy

E = ½ m v² + ½ k x²

dE/dt = m v x″ + k x v = v (−k x − c v) + k x v = −c v²

So E is constant without damping and never increases with it.

## Damping regimes

Put x = e^(−γt) y. Then y″ + (ω₀² − γ²) y = 0. The sign of ω₀² − γ² gives the regime. It is zero at the
**critical damping** c_c = 2√(mk).

| Regime | Condition | Motion |
|---|---|---|
| Underdamped | c < c_c | oscillates inside a shrinking envelope |
| Critical | c = c_c | returns without oscillating |
| Overdamped | c > c_c | returns without oscillating, more slowly |

The code calls it critical when |c/c_c − 1| ≤ 1e-12, so that c = 2√(mk) computed in floating point
counts as critical.

## Analytical solution

For all three, x(0) = A, v(0) = v₀:

x(t) = A P(t) + (v₀ + γA) Q(t)

v(t) = v₀ P(t) − (ω₀² A + γ v₀) Q(t)

where P(t) = e^(−γt) C(t), Q(t) = e^(−γt) S(t), and C, S solve y″ + (ω₀² − γ²) y = 0 with
C(0) = 1, C′(0) = 0, S(0) = 0, S′(0) = 1.

Check of v: x′ = e^(−γt) [−γ(A C + B S) + A C′ + B S′] with B = v₀ + γA, C′ = −(ω₀² − γ²) S and S′ = C.
Collecting C gives B − γA = v₀; collecting S gives −γB − (ω₀² − γ²)A = −(ω₀² A + γv₀).

- **Underdamped**, ω_d = √(ω₀² − γ²): C = cos ω_d t, S = sin ω_d t / ω_d.
- **Critical:** C = 1, S = t.
- **Overdamped**, β = √(γ² − ω₀²): C = cosh βt, S = sinh βt / β.

As ω_d → 0 and β → 0 both pairs tend to C = 1, S = t, so the three are continuous across c_c.

**Overdamped, as computed.** cosh βt overflows while e^(−γt) underflows for long runs (their product is
then NaN), so with r₁ = γ − β = ω₀²/(γ + β) (the second form avoids subtracting nearly equal numbers)
and r₂ = γ + β:

- P = (e^(−r₁t) + e^(−r₂t)) / 2
- Q = e^(−r₁t) (1 − e^(−2βt)) / (2β), with 1 − e^(−2βt) from `expm1`

Released from rest in the critical and overdamped regimes, x stays positive and never crosses zero. With
an initial velocity towards equilibrium it can cross **once**.

## Periods

Undamped: **T₀ = 2π √(m/k)**. It does not depend on the amplitude.

Underdamped: **T_d = 2π / ω_d**, with ω_d = √(ω₀² − γ²). It is longer than T₀ and also independent of the
amplitude. x(t) = R e^(−γt) cos(ω_d t − φ), so zeros in the same direction are exactly T_d apart even
though the swing shrinks.

Critical and overdamped motion has no period.

Just below c_c, T_d is very large (at c = c_c(1 − 1e-9) it is about 22 000 T₀), and by the first crossing
e^(−γt) is zero in floating point. A run shows no oscillation there, although the regime is underdamped.

## Events

As for the [pendulum](pendulum.md), both recorded without ending the run:

- **Turning point** (`turningPoint`): v changes sign.
- **Upward zero crossing** (`zeroCrossing`): x goes from negative to positive.

The **measured period** is the time between successive upward zero crossings. Undamped, released from
rest, they are at 3T/4 and then every T.

## Numerical behaviour (undamped)

Let h be the step, y = h ω₀, and u = v/ω₀. Each solver is then a fixed linear map of (x, u), so the
error can be derived exactly.

| Solver | Phase advanced per step | Period of the numerical run | Size per step |
|---|---|---|---|
| Explicit Euler | atan y = y − y³/3 + … | T₀ (1 + y²/3 + …) | grows by √(1 + y²) |
| Semi-implicit Euler | 2 asin(y/2) = y + y³/24 + … | T₀ (1 − y²/24 − …) | bounded |
| RK4 | y − y⁵/120 + … | T₀ (1 + y⁴/120 + …) | shrinks by √(1 − y⁶/72 + y⁸/576) |

**Explicit Euler.** With z = x + iu, one step is z ← (1 − iy) z.

**Semi-implicit Euler.** u ← u − yx, then x ← x + yu. The matrix has determinant 1 and trace 2 − y², so
the phase θ satisfies cos θ = 1 − y²/2.

**RK4.** One step multiplies z by 1 − y²/2 + y⁴/24 − i (y − y³/6).

### Period error order: contrast with the pendulum

Halving h divides the **period** error by 4 (explicit Euler), 4 (semi-implicit) and 16 (RK4).

For the [pendulum](pendulum.md) explicit Euler gives **2**, not 4. Its gain in energy makes the amplitude
grow by an amount of first order in h, and a pendulum's period depends on its amplitude. A linear
spring's period does not, so the growing amplitude leaves the timing alone and only the second-order
phase error y²/3 is left.

The **position** error of explicit Euler is still first order (ratio 2): its amplitude after time t is
too large by the factor (1 + y²)^(t/2h) ≈ 1 + ω₀² h t / 2. Semi-implicit Euler's position error is first
order too, because u ← u − yx before the drift amounts to a start half a step out of phase.

A crossing is located by re-stepping part of a step. For explicit Euler that is linear interpolation,
whose error against the phase is of order h³, below the h² period error.

### Energy

- Explicit Euler: E_n = E₀ (1 + y²)ⁿ exactly. It only rises.
- Semi-implicit Euler: x² + u² − yxu is conserved exactly, so E stays between E₀/(1 + y/2) and
  E₀/(1 − y/2).
- RK4: E_n = E₀ (1 − y⁶/72 + y⁸/576)ⁿ. It falls very slowly.

## Measured

m = 0.5 kg, k = 20 N/m, A = 0.2 m (T₀ = 0.9935 s). The tests allow a margin over these.

| Check | Measured | Test limit |
|---|---|---|
| RK4 period against 2π √(m/k), dt = 1 ms | 1.33e-11 | 5e-11 |
| Period at A = 0.02, 0.1, 0.2, 0.5 m, relative spread | 2.2e-16 | 1e-12 |
| Period ratio for 4 × the mass, distance from 2 | 2.5e-11 | 1e-10 |
| Damped period against T_d (c = 0.5, 3) | 1.2e-11 | 5e-11 |
| Period error ratio on halving dt, explicit Euler (from 2 ms) | 4.002, 3.999 | 4 ± 0.05 |
| Same, semi-implicit Euler | 3.998, 4.001 | 4 ± 0.05 |
| Same, RK4 (steps of 20, 10, 5 ms) | 15.92, 16.04 | 16 ± 0.5 |
| Period error / leading term (Euler, semi-implicit, RK4) | 1.000, 1.003, 0.995 | 1 ± 0.02 |
| Position error ratio, explicit Euler | 2.031, 2.015 | 2 ± 0.05 |
| Same, semi-implicit Euler | 2.009, 2.005 | 2 ± 0.05 |
| Same, RK4 | 16.05, 16.02 | 16 ± 0.5 |
| Energy over 100 periods, explicit Euler | only rises, 53 × E₀ | follows (1 + y²)ⁿ to 1e-9 |
| Same, semi-implicit Euler, largest change | 3.17e-3 | 3.3e-3, and y/2 / (1 − y/2) |
| Same, RK4, largest change | 8.8e-11 | 2e-10 |
| Damped RK4, largest rise between samples | none | 1e-15 |

Analytical solution against RK4 (dt = 1 ms, 5 s), largest gap as a share of A (x) and ω₀A (v):

| Case | x | v |
|---|---|---|
| Undamped | 4.0e-10 | 4.2e-10 |
| Underdamped, c = 0.5 | 6.2e-11 | 6.2e-11 |
| Same, v₀ = −1.5 m/s | 9.3e-11 | 9.2e-11 |
| Critical | 1.6e-11 | 2.0e-11 |
| Same, v₀ = −3 m/s | 3.3e-11 | 3.9e-11 |
| Overdamped, c = 3 c_c | 1.8e-10 | 1.0e-9 |
| Same, v₀ = −3 m/s | 2.3e-9 | 1.3e-8 |

The overdamped runs have a fast transient (rate about 37 /s), so RK4 is less accurate there.

Across the boundary, comparing c = c_c(1 ∓ 1e-9) with c = c_c over 5 s: 4.5e-10 from rest and 9.1e-10
with v₀ = −3 m/s, the same on both sides (test limit 4e-9). This is the effect of changing c by 1e-9, so
the three formulas join up.

## References (verify before publication)

- Any first-year mechanics text for the damped harmonic oscillator and its three regimes. (verify)
- Hairer, Lubich and Wanner, *Geometric Numerical Integration*, on symplectic Euler. (verify)
