# Ripple tank, two-source interference: validation note

Status: not yet reviewed by a physics teacher.

Code: [ripple-tank.ts](../../packages/physics-engine/src/models/ripple-tank.ts).

Scope (owner choice, Phase 6E): two coherent point sources, in closed form. No barriers, slits, reflection,
refraction, damping or dispersion. There is no grid solver.

## Assumptions

Two point sources on the water surface vibrate with the same frequency f (Hz) at **(−d/2, 0)** (source 1) and
**(+d/2, 0)** (source 2). The surface is large (nothing comes back from the edges), the waves are small enough to
add (superposition), and all have the same speed. The wavelength λ (m) is chosen directly; **v = fλ**. Real water
ripples change speed with depth and with wavelength (verify); the lab does not model that. SI units, radians.

## One source

At distance r from a source:

**y = A √(r₀ / max(r, r₀)) · sin(kr − ωt + φ)**, with k = 2π/λ and ω = 2πf.

- r₀ = 0.005 m is the radius of the source's core. Inside it the height is held at A, so nothing is infinite.
- Outside it the height falls as **1/√r**: the energy of a circular wave spreads over a circle of length 2πr. (verify)

**This is the far-from-source form, not an exact solution.** The exact circular wave is a Bessel (Hankel)
function. Putting the form above into the wave equation ∂²y/∂t² = v² ∇²y leaves, for r > r₀,

∂²y/∂t² − v² ∇²y = −v² y / (4r²)

which compared with ω² y is **1/(4k²r²)**: 0.63% at r = λ and 0.16% at r = 2λ.

## Two sources

y = y₁ + y₂, with source 1 at phase 0 and source 2 at phase φ. **Path difference Δ = r₂ − r₁.** The two waves
arrive out of step by kΔ + φ, that is **Δ/λ + φ/2π cycles**.

- In step (antinodal): **Δ = (m − φ/2π) λ**.
- Opposite (nodal): **Δ = (m + ½ − φ/2π) λ**, m a whole number.

|Δ| ≤ d, so only the lines with |Δ| < d exist as curves (|Δ| = d is the part of the x axis outside the sources).

Since the two heights fall with distance by different amounts, **a nodal line is a minimum, not perfect
stillness**: the height left is the difference of the two amplitudes. The same holds for antinodal lines, where
the two add.

**Time-averaged pattern**, over one period, with a₁, a₂ the two amplitudes at the point:

⟨y²⟩ = (a₁² + a₂² + 2 a₁a₂ cos(kΔ + φ)) / 2

For drawing, y = P cos ωt − Q sin ωt with P = a₁ sin kr₁ + a₂ sin(kr₂ + φ), Q = a₁ cos kr₁ + a₂ cos(kr₂ + φ),
and ⟨y²⟩ = (P² + Q²)/2. P and Q do not depend on time.

## The shape of the lines

r₂ − r₁ = Δ is one branch of a hyperbola with the sources as foci. With a = |Δ|/2 and b² = (d/2)² − a²:

**x = −sign(Δ) · a · √(1 + y²/b²)**

(negative Δ is on source 2's side, +x).

## Far from the sources

A line with path difference Δ approaches a straight line at angle θ from the y axis (positive towards +x), with
**sin θ = −Δ/d**. For φ = 0 the antinodal lines are at **d sin θ = mλ**.

On a screen at distance L the order-m line is at x = L tan θ. The school formula **x_m = mλL/d** also takes
tan θ = sin θ, so it is **low by the factor 1/cos θ, however far the screen is**. For L = 0.5 m, m = 1, λ = 0.02 m:

| d (m) | exact x₁ (m) | mλL/d (m) | school formula low by |
|---|---|---|---|
| 0.10 | 0.10255 | 0.10000 | 2.5% |
| 0.05 | 0.21845 | 0.20000 | 8.4% |

A measurement task (Phase 6F) must allow for this.

## Hand example

d = 0.10 m, λ = 0.02 m, φ = 0, A = 0.002 m.

- d/λ = 5: nodal lines at Δ = ±0.5λ … ±4.5λ, **10 lines**; antinodal at Δ = 0, ±λ … ±4λ, **9 lines**.
- At (0.05, 0.075): r₂ = 0.075, r₁ = √(0.10² + 0.075²) = 0.125, Δ = −0.05 m = −2.5λ: a **nodal** point.
- a₁ = 0.002 √(0.005/0.125) = 0.0004 m, a₂ = 0.002 √(0.005/0.075) = 0.000516398 m,
  ⟨y²⟩ = (a₂ − a₁)²/2 = 6.774e-9 m².

With φ = π the two sources are opposite: the y axis becomes nodal, and there are 9 nodal and 10 antinodal lines.
