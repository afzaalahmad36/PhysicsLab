# Measurement mode: validation note

Status: not yet reviewed by a physics teacher.

Code: `apps/site/src/lib/measurement/`. The physics engine is not changed; true values come from it
and all randomness is added outside it.

## Instruments

- **Stopwatch:** reading = true flight time + e, with e ~ N(0, σ²), then rounded to the resolution.
  Defaults σ = 0.2 s, resolution 0.01 s. With noise off, e = 0.
- **Tape:** range rounded to 0.01 m, no noise.
- **Mystery g:** drawn from the seed, uniform on 8.00 to 12.00 m/s² in steps of 0.01.
- **Launch speed:** drawn from the seed, 5.0 to 20.0 m/s in steps of 0.1, fixed for a reading set
  and hidden in **both** tasks. The tape has no noise, so a known speed would give the true flight
  time as t = R / u and make timing pointless.
- Heights are limited to 5 to 100 m. At 5 m and g = 12 m/s² the flight lasts 0.91 s, 4.6σ, so a
  negative reading is practically impossible (about 2 in a million). Readings are not clamped,
  because clamping would bias them.

## Random numbers

mulberry32 generates uniform numbers in [0, 1). The Box-Muller transform gives a standard normal:

z = √(−2 ln u₁) · cos(2π u₂), with u₁ in (0, 1] and u₂ in [0, 1)

Each reading is seeded from (seed, height, attempt number at that height), so the same seed gives
the same readings whatever order the heights are taken in.

## Repeated readings

For n readings x_i:

- mean: x̄ = Σx_i / n
- sample standard deviation (n ≥ 2): s = √( Σ(x_i − x̄)² / (n − 1) )
- standard error of the mean: s / √n
- half-range: (max − min) / 2

Hand example: 1.9, 2.1, 2.0, 2.2, 1.8 gives x̄ = 2.0, s = √(0.10/4) = 0.158114,
standard error 0.070711, half-range 0.2.

## Straight-line fit (ordinary least squares), y = m x + c

S_xx = Σ(x − x̄)², S_xy = Σ(x − x̄)(y − ȳ), S_yy = Σ(y − ȳ)²

- m = S_xy / S_xx
- c = ȳ − m x̄
- residuals r = y − (m x + c), SSE = Σr²
- s² = SSE / (n − 2)
- standard error of m: √(s² / S_xx)
- standard error of c: √( s² (1/n + x̄² / S_xx) )
- R² = 1 − SSE / S_yy

These standard errors assume independent errors in y only, all of the same size.

A fit is refused, with a reason, when: x and y differ in length; a value is not finite; there are
fewer than 3 distinct x values; or all y values are equal (R² would be 0/0).

Hand example: x = 1, 2, 3, 4, 5 and y = 2, 4, 5, 4, 5. x̄ = 3, ȳ = 4, S_xx = 10, S_xy = 6,
S_yy = 6, so m = 0.6, c = 2.2, residuals −0.8, 0.6, 1.0, −0.6, −0.2, SSE = 2.4, s² = 0.8,
standard error of m = √0.08 = 0.282843, of c = √0.88 = 0.938083, R² = 0.6.

## Task A: find g

Horizontal launch from height h at a fixed speed (the flight time does not depend on it). From the
vertical motion, h = g t² / 2, so

t² = (2/g) h

Plot t² against h: slope m = 2/g, so **g = 2/m**. First-order error propagation gives
**Δg = g · Δm / m** (the relative uncertainties are equal). It needs m > 0.

Hand example: m = 0.2041, Δm = 0.0063 gives g = 9.799, Δg = 0.302.

### What the noise does

With t_read = t + e, E[t_read²] = t² + σ². So:

- every t² is too large on average by σ² = 0.04 s², which appears as the **intercept**;
- the shift is the same at every height, so the **slope is unbiased**.

The variance of t_read² is 4t²σ² + 2σ⁴, which **grows with height**. This breaks the equal-error
assumption above, so the slope's standard error is only approximate. The tests measure how often
the true slope lies within one standard error, and compare with Student's t distribution with
n − 2 degrees of freedom.

g = 2/m is not exactly unbiased, because the mean of 1/m is not 1/(mean of m). The effect is small
when Δm/m is small.

## Task B: find the launch speed

Horizontal launch: R = u t, so t = R / u. When g is known, u could also be calculated from one
tape reading, as R / √(2h/g), without timing. That is why the task B preset turns mystery g on. The fit is **t against R**, with slope m = 1/u:

**u = 1/m**, **Δu = u · Δm / m**

The choice of axes matters. All the noise is in t (the tape has none). Least squares assumes the
noise is in y, so t must be on the y axis. Fitting R against t instead puts the noise in x and
pulls the slope towards zero; in simulation a true 10 m/s came out as 9.0 to 9.5 m/s. Here the
noise in t has the same size at every height, so the equal-error assumption holds.

Rounding to 0.01 s and 0.01 m is far smaller than σ and is ignored in the uncertainties.

## Pendulum: find g

Not yet reviewed. Periods are derived in [pendulum.md](pendulum.md). Undamped, released from rest.

### Instruments

- **Stopwatch, N oscillations** (default N = 10): total = N T + e, with e ~ N(0, σ²), σ = 0.2 s,
  rounded to 0.01 s. T is the exact period at the release angle θ₀ (the arithmetic-geometric mean
  formula). The reaction error is applied **once** to the total, not once per period.
- **Ruler:** length rounded to 1 mm, no noise. The student chooses a length on this scale, so the
  reading is the true length.
- **Amplitude:** set by the student, 5° to 60° in whole degrees (default 5°).
- **Mystery g:** from the seed, 8.00 to 12.00 m/s² in steps of 0.01, on by default. It uses its own
  random stream, so a seed does not give the same g as in the projectile lab.
- Each reading is seeded from (seed, length, amplitude, N, attempt), so a repeat at another
  amplitude has its own timing errors.

The period shown is T = total / N, so the timing error in T is σ / N.

### The fit and what it assumes

The student uses the small-angle formula T = 2π √(L/g). Squared:

T² = (4π²/g) L

Plot T² against L. The slope is m = 4π²/g, so **g = 4π²/m** and **Δg = g · Δm / m**.

Hand example: m = 4.0264, Δm = 0.0403 gives g = 9.8049, Δg = 0.0981.

### Systematic error from the amplitude

The true period is T = T₀ · R, where T₀ = 2π √(L/g) and R = 1 / AGM(1, cos(θ₀/2)) ≥ 1. So the
readings really follow T² = (4π² R²/g) L. The slope is **larger** by R², and the g worked out from
it is **lower** by the same factor:

g_fit = g / R²

R is the same for every length, so the points still lie on a straight line and the fit looks good.

| θ₀ | R | slope against small angle | g_fit / g − 1 |
|---|---|---|---|
| 5° | 1.000476 | +0.095% | −0.095% |
| 60° | 1.073182 | +15.17% | −13.17% |

At 60° the stated uncertainty (about 1%) is far smaller than this error: **the error bar is
precise but the model is wrong**.

### What the noise does

With total_read = N T + e, E[(total_read / N)²] = T² + σ²/N². So every T² is too large on average
by σ²/N² = 0.0004 s² (N = 10), which appears as the intercept, and the slope is unbiased.

Var((total_read/N)²) = 4 T² σ²/N² + 2 σ⁴/N⁴ grows with T², so with length. As in the projectile
task this breaks the equal-error assumption, and the tests measure the effect on coverage.

Two kinds of coverage are measured:

1. the noise-free slope 4π²R²/g lies within one standard error of m (are the statistics honest?);
2. the true g lies within Δg of g_fit (is the answer right?).

### Measured

Eight lengths from 0.1 to 3 m, every mystery g for the noise-off rows, 4,000 seeds otherwise.

| Noise off | g_fit / g − 1 |
|---|---|
| 5°, spread lengths | −0.133% to −0.063% |
| 60°, spread lengths | −13.200% to −13.146% |
| 5°, lengths 0.1, 0.15, 0.2 m | −0.44% to +0.28% |
| 5°, lengths 1, 1.05, 1.1 m | −1.05% to +0.95% |

| Noise on | Slope within 1 SE | t predicts | True g within Δg | Median Δg/g |
|---|---|---|---|---|
| 5°, 1 timing per length | 64.3% | 64.4% | 63.4% | 0.86% |
| 5°, 5 per length | 67.2% | 67.6% | 66.0% | 0.41% |
| 60°, 1 per length | 62.2% | 64.4% | 0.0% | 0.80% |
| 60°, 5 per length | 67.3% | 67.6% | 0.0% | 0.38% |

A separate run of 40,000 seeds gave 63.5% for one timing per length at both amplitudes: a real but
small shortfall of about 1 point, as expected from unequal errors. The 62.2% above is mostly chance.

The intercept bias σ²/N² = 0.0004 s² is as small as its own scatter at the real σ: over 40,000
seeds it was 0.0004 at 5° and 0.0007 at 60°, each ± 0.0002. With σ tenfold it is clear (0.041 and
0.043 ± 0.002 against 0.040), and the slope stays unbiased.

### Rounding and the choice of lengths

Rounding the total to 0.01 s moves it by up to 0.005 s, which is a fraction 0.005 / total. With
lengths spread from 0.1 m to 3 m these errors average out. With lengths that are short or close
together the slope rests on small differences, and rounding alone can change g by about 1%. The
task text asks for spread lengths.
