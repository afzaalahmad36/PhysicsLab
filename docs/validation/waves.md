# Waves on a string: validation note

Status: not yet reviewed by a physics teacher.

Code: [string-waves.ts](../../packages/physics-engine/src/models/string-waves.ts).

Scope (owner choice, Phase 6C): transverse waves on a string. A travelling sine wave, two opposite waves adding
to a standing wave, and the harmonics of a string fixed at both ends. Measurement, prediction and a theory page
are Phase 6D.

## Assumptions

A uniform, perfectly flexible string with mass μ per metre (kg/m) under a constant tension T (N). It is displaced
sideways by y(x, t), in metres, at position x along it. Every displacement is **small**: the slope ∂y/∂x is much
smaller than 1, so the tension stays T and each point moves only up and down. No damping, no stiffness, no
gravity sag. SI units, angles in radians.

Not modelled: loss of energy, waves of different speeds for different frequencies (dispersion), a free or
partly reflecting end, energy and power carried by the wave.

## The wave equation and the speed

Take a short piece of string of length dx. The tension pulls on its two ends at slightly different angles, and
for small slopes the sideways components add up to T ∂²y/∂x² dx. The piece has mass μ dx and sideways
acceleration ∂²y/∂t², so Newton's second law gives

μ ∂²y/∂t² = T ∂²y/∂x²

that is **∂²y/∂t² = v² ∂²y/∂x²** with **v = √(T/μ)**.

v is the speed at which a disturbance travels along the string. It depends on the string only: not on the
amplitude, the frequency or the way the wave was started. (verify)

## Travelling wave

**y(x, t) = A sin(kx − ωt + φ)** travels towards +x; **y = A sin(kx + ωt + φ)** towards −x.

- A is the amplitude (m), φ the phase at x = 0, t = 0.
- Frequency f (Hz) and period **T_p = 1/f**; angular frequency **ω = 2πf**.
- Wavelength λ (m) and wave number **k = 2π/λ**.
- Speed of the pattern **v = fλ = ω/k**.

**It solves the wave equation exactly when ω = v k.** ∂²y/∂t² = −ω² y and ∂²y/∂x² = −k² y, so the equation holds
for all x and t only if ω² = v² k².

**The wave speed is not the speed of a point of the string.** A point moves up and down with

∂y/∂t = ∓ A ω cos(kx ∓ ωt + φ),

so its greatest sideways speed is **A ω**, which depends on the amplitude and frequency. The crest moves along
the string at v.

The wavelength follows from the frequency and the string: **λ = v/f**. Doubling the frequency halves the
wavelength; quadrupling the tension doubles the speed.

## Standing wave

Add two waves of equal amplitude, frequency and wavelength travelling in opposite directions:

A sin(kx − ωt) + A sin(kx + ωt) = **2A sin(kx) cos(ωt)**

(sin a + sin b = 2 sin((a+b)/2) cos((a−b)/2)). It is a solution of the wave equation too, because the equation
is linear. Every point oscillates in time as cos ωt with its own amplitude 2A |sin kx|, and the pattern does not
travel:

- **Nodes**, where the string never moves: kx = jπ, so x = j λ/2, spaced λ/2 apart.
- **Antinodes**, where it moves most, with amplitude 2A: kx = (j + ½)π, so x = (2j + 1) λ/4, also λ/2 apart and
  halfway between the nodes.

## String fixed at both ends

Fix the string at x = 0 and x = L, so y(0, t) = y(L, t) = 0 always. The shape of a standing wave is sin kx. It is
zero at x = 0, and zero at x = L only if

sin kL = 0, so **k_n = nπ/L**, n = 1, 2, 3, …

Hence for **harmonic n**:

- wavelength **λ_n = 2L/n**,
- frequency **f_n = v/λ_n = n v / (2L) = (n / 2L) √(T/μ)**, which is n times the fundamental f₁,
- shape and motion **y_n(x, t) = B sin(nπx/L) cos(2π f_n t)**, where B is the amplitude of the antinodes (the
  string released from rest in the shape B sin(nπx/L)),
- n antinodes and n + 1 nodes (the two ends included), nodes at x = jL/n for j = 0 … n, antinodes at
  (2j + 1)L/(2n) for j = 0 … n − 1.

Only these frequencies make a standing wave. A longer string, a heavier string or a lower tension gives lower
frequencies.

**A fixed end turns a wave over.** At x = 0 the incident wave A sin(kx + ωt) and the reflected wave must add to
zero for all t, so the reflected wave is **−A sin(ωt − kx) = A sin(kx − ωt)**: the incident wave upside down. Their
sum is the standing wave above.

## Hand examples

T = 40 N, μ = 0.01 kg/m: v = √4000 = 63.2456 m/s.

- f = 50 Hz: λ = 1.26491 m, k = 4.96729 rad/m, ω = 314.159 rad/s, T_p = 0.02 s.
- A = 0.01 m: greatest sideways speed 3.14159 m/s; greatest slope A k = 0.0497, which is small, as assumed.
- y(0.3 m, 0.004 s) = 0.01 sin(4.96729 × 0.3 − 314.159 × 0.004) = 0.0023143 m, towards +x;
  and 0.0038459 m towards −x.

The same string fixed at both ends, L = 1.2 m:

| n | f_n (Hz) | λ_n (m) |
|---|---|---|
| 1 | 26.3523 | 2.4 |
| 2 | 52.7046 | 1.2 |
| 3 | 79.0569 | 0.8 |

With B = 0.02 m, n = 2, y(0.2 m, 0.004 s) = 0.02 sin(2π × 0.2 / 1.2) cos(2π × 52.7046 × 0.004) = 0.0042211 m.

## No solver

The string is a field, not a few variables, and every case above has a closed form. The engine therefore
evaluates y(x, t) directly from the formulas, as a pure function of position and time. There is no numerical
integration, so nothing can drift, and the same inputs always give the same value. This differs from the other
models, which are simulated and then played back (ADR-003).

## Measured

Checked by `packages/physics-engine/test/waves.test.ts` (24 tests, no tolerance looser than the one listed):

| Check | Result |
| --- | --- |
| Hand examples (v, λ, k, ω, T, Aω, y at a point, f1 to f3, fixed-string y) | match to 4 to 7 decimals |
| v = fλ and ω/k = v | agree to 1e-9 |
| Wave equation by central differences, both directions and the fixed string | residual under 0.1% |
| Crest moves at v in the stated direction | agrees to 1e-12 m |
| Repeats after one period and one wavelength | agrees to 1e-12 m |
| Peak transverse speed | equals Aω, and is below v |
| A sin(kx − ωt) + A sin(kx + ωt) | equals 2A sin(kx) cos(ωt) to 1e-12 m |
| Fixed string with B = 2A | equals the sum of the two opposite waves to 1e-12 m |
| Ends of the fixed string, n = 1 to 6 | under 1e-15 m at every time tested |
| Nodes (n + 1) and antinodes (n) | zero at nodes, amplitude B at antinodes |
| f_n = n f_1 for n = 1 to 8 | agree to 1e-9 Hz |
| Same inputs twice | identical |

## References (verify before publication)

- Any first-year physics text on waves on a string and the wave equation. (verify)
- The same for standing waves and the harmonics of a string. (verify)

## Prediction questions (Phase 6D)

Every answer is computed from the engine functions above; none needs a formula of its own. Defaults are T = 10 N,
μ = 0.4 kg/m, f = 1 Hz, L = 5 m.

| Question | Change | Answer from the engine |
|---|---|---|
| Speed when the tension doubles | T 10 → 20 N | v rises by √2 (7.07 from 5.00 m/s) |
| Speed when the mass per metre is 4 times as great | μ 0.4 → 1.6 kg/m | v halves (2.50 from 5.00 m/s) |
| Speed when the frequency doubles | f 1 → 2 Hz | v is the same; λ halves (5.00 → 2.50 m) |
| Lowest frequency when the string is twice as long | L 2.5 → 5 m, n = 1 | f₁ halves (1.00 → 0.50 Hz) |

While a question is unanswered the string is drawn at rest: at f = 1 Hz the wavelength is numerically the speed, so a
moving or even a still wave would give the first two answers away.
