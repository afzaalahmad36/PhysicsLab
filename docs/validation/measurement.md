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

### What the intercept says about the spring

Turning the intercept round, with the **fitted** k:

**m_s = 3 k c / (4π²)** (equivalently 3 c / s)

Its uncertainty is propagated to first order. Slope and intercept of a least-squares line are correlated,
cov(s, c) = −x̄ Δs², with x̄ the mean of the masses. With r = c/s and m_s = 3r:

**Δm_s = (3 / s) · √(Δc² + r (r + 2 x̄) Δs²)**

**When Δm_s is larger than m_s the reveal prints no figure** and says that m_s cannot be determined from this
data. A negative result always falls in this case. The term is only 0.016 to 0.066 s², comparable with the
intercept's standard error for 8 noisy timings, so this happens often.

Hand example: k = 20 N/m, c = 0.0329 s² gives m_s = 0.050 kg. With s = 1.974, Δs = 0.011, Δc = 0.029 and
x̄ = 2.04 kg, Δm_s = 0.044 kg.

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

## Spring and mass: find k

Not yet reviewed. Periods are derived in [spring-mass.md](spring-mass.md). Undamped, released from rest,
horizontal, so g plays no part.

### What is hidden

- **Stiffness k:** from the seed, 10.0 to 40.0 N/m in steps of 0.1.
- **Spring mass m_s:** 0.05 kg, on by default and switchable off. Neither value is shown before the reveal.

A real spring moves too: its fixed end is still and its other end moves with the block. For a uniform spring
with m_s small compared with m, the motion is that of a light spring carrying

m_eff = m + m_s/3

so the true period is **T = 2π √((m + m_s/3) / k)**.

**This is an approximation**, not the exact motion of a heavy spring. Treating the spring as a continuous
elastic body gives x tan x = m_s/m with x = ω √(m_s/k), and m + m_s/3 is the first term of its expansion.
With m_s = 0.05 kg the two periods differ by 0.21% at m = 0.1 kg, 0.06% at 0.2 kg and 0.01% at 0.5 kg.
The lab takes m + m_s/3 as the truth. (verify)

### Instruments

- **Balance:** masses 0.1 to 5 kg, read to 1 g, no noise. The student chooses a mass on this scale, so the
  reading is the true mass.
- **Stopwatch, N oscillations** (default N = 10, 1 to 20): total = N T + e, with e ~ N(0, σ²), σ = 0.2 s,
  rounded to 0.01 s. The reaction error is applied **once** to the total.
- **Amplitude:** set by the student, 0.02 to 0.5 m (default 0.1 m). It does not enter the period.
- Each reading is seeded from (seed, mass, amplitude, N, attempt), on streams of its own. A repeat at another
  amplitude therefore has its own timing errors, though its true period is the same.

The period shown is T = total / N.

### The fit

Squaring the period:

T² = (4π²/k) m + 4π² m_s / (3k)

Plot T² against m. With slope s and intercept c:

- **k = 4π² / s**, and by first-order propagation **Δk = k · Δs / s**. It needs s > 0.
- c = 4π² m_s / (3k), reported with its standard error. It is zero without a spring mass.

The spring's mass moves the line up and **leaves the slope, and so k, unchanged**.

Hand example: s = 1.9739, Δs = 0.0197 gives k = 20.000, Δk = 0.200. With m_s = 0.05 kg and k = 20 N/m the
intercept is 4π² × 0.05 / 60 = 0.0329 s².

### What the noise does

With total_read = N T + e, E[(total_read / N)²] = T² + σ²/N². So **timing noise adds a small amount to the
intercept**, σ²/N² = 0.0004 s² for N = 10, and leaves the slope unbiased. That is 0.6% of the spring-mass term
at k = 10 N/m (0.066 s²) and 2.4% at k = 40 N/m (0.016 s²). Without a spring mass it is the whole expected
intercept.

Var((total_read/N)²) = 4 T² σ²/N² + 2 σ⁴/N⁴ grows with T², so with mass. As in the other tasks this breaks the
equal-error assumption of least squares, and the tests measure the effect on coverage, both of the noise-free
slope and of the true k.

### Measured

Noise off, 8 masses from 0.1 to 5 kg, amplitude 0.1 m, N = 10, all 301 values of k
(`test/spring-mass-measurement.test.ts`). With unrounded readings the fitted k is exact (relative
error below 1e-12) and the intercept is 4π²m_s/(3k). With the stopwatch's 0.01 s rounding:

| Spring mass | Error in fitted k  |
| ----------- | ------------------ |
| off         | −0.048% to +0.049% |
| on          | −0.042% to +0.047% |

Noise on, 4000 seeds, 8 masses (`test/spring-mass-statistics.test.ts`). The same figures to within
0.3 points with the spring mass off.

| Timings per mass | Slope within 1 SE | Student t predicts | k within Δk | Median Δk/k |
| ---------------- | ----------------- | ------------------ | ----------- | ----------- |
| 1 (6 d.f.)       | 62.5%             | 64.4%              | 62.7%       | 0.99%       |
| 5 (38 d.f.)      | 67.1%             | 67.6%              | 67.1%       | 0.49%       |

Bias, 4000 seeds, 3 timings per mass, spring mass on:

| σ     | Intercept minus 4π²m_s/(3k) | σ²/N²    | Slope / true      |
| ----- | --------------------------- | -------- | ----------------- |
| 0.2 s | 0.0008 ± 0.0003 s²          | 0.0004 s² | 0.99994 ± 0.00010 |
| 2 s   | 0.044 ± 0.003 s²            | 0.04 s²   | 0.9993 ± 0.0010   |

The ± values are one standard error of the simulated mean. Both σ agree with σ²/N² within 1.3 of
them, and the slope shows no bias.

**The implied spring mass** (same 4000 seeds):

| Spring mass | Timings per mass | True m_s within Δm_s (t predicts) | A figure is printed |
|---|---|---|---|
| 0.05 kg | 1 | 82.0% (64.4%) | 29.8% |
| 0.05 kg | 5 | 86.7% (67.6%) | 60.5% |
| none | 1 | 82.0% (64.4%) | 9.8% |
| none | 5 | 86.8% (67.6%) | 7.1% |

Δm_s is **too large**, not too small. The noise in T² grows with the mass, the intercept rests mostly on the
light masses, and the equal-error formulas of least squares therefore overstate its standard error. Nothing is
tuned: the page errs towards "cannot be determined".

## String and tension: find the mass per metre

Not yet reviewed. The frequencies are derived in [waves.md](waves.md): a string of length L fixed at both ends,
tension T and mass per metre μ has the resonances **f_n = (n / 2L) √(T/μ)**, n = 1, 2, 3, … The string is uniform
and flexible and the amplitude is small (waves.md lists the assumptions).

### What is hidden

- **Mass per metre μ:** from the seed, 0.0100 to 0.0500 kg/m in steps of 0.0005 (a light cord or thread). Not shown
  before the reveal.

### Instruments

- **Tape:** the student chooses the length L from 0.50 to 2.00 m, read to 0.01 m, no noise: the reading is the true
  length.
- **Force sensor:** the student sets the tension T from 2.0 to 50.0 N, read to 0.1 N, no noise: the reading is the
  true tension.
- **Harmonic:** the student chooses n from 1 to 4 (default 1). All readings of one fit should use the same L and n.
- **Frequency generator:** reading = f_n + e, with e ~ N(0, σ²), σ = 0.1 Hz (how well a student can place the peak of
  the resonance), then rounded to 0.01 Hz. With noise off, e = 0. Each reading is seeded from (seed, T, L, n,
  attempt), on streams of its own.

### The fit

Squaring the resonance:

f_n² = (n² / (4 L² μ)) T

Plot f² against T. The line passes through the origin. With slope s and intercept c:

- **μ = n² / (4 L² s)**, and by first-order propagation **Δμ = μ · Δs / s**. It needs s > 0.
- The intercept is reported with its standard error; for an ideal string it is zero.

Hand example: L = 1.00 m, n = 1, μ = 0.0200 kg/m, T = 20.0 N gives f = ½ √(20/0.02) = 15.8114 Hz. The slope is
1 / (4 × 1 × 0.02) = 12.5 Hz²/N, so μ = 1 / (4 × 12.5) = 0.0200 kg/m. With Δs = 0.125 the result is Δμ = 0.0002 kg/m.

### What the noise does

With f_read = f + e, E[f_read²] = f² + σ². So **frequency noise adds σ² = 0.01 Hz² to the intercept** and leaves the
slope unbiased. Var(f_read²) = 4 f² σ² + 2 σ⁴ grows with f², so with tension. As in the other tasks this breaks the
equal-error assumption of least squares; the tests measure the effect on coverage.

### Measured

Noise off, 8 tensions from 2 to 50 N, L = 1 m, n = 1 (`test/waves-measurement.test.ts`). With unrounded readings the
fitted μ is exact (relative error below 1e-12) for n = 1 to 4 and L = 0.5 to 2 m, and the intercept is zero. With the
generator's 0.01 Hz rounding the worst error over 400 densities is **0.055%**.

Noise on, 4000 seeds, 8 tensions (`test/waves-statistics.test.ts`):

| Readings per tension | Slope within 1 SE | Student t predicts | μ within Δμ | Median Δμ/μ |
| --- | --- | --- | --- | --- |
| 1 (6 d.f.) | 63.5% | 64.4% | 63.4% | 0.70% |
| 5 (38 d.f.) | 68.2% | 67.6% | 68.3% | 0.35% |

Bias, 4000 seeds, 3 readings per tension:

| σ | Intercept | σ² | Slope / true |
| --- | --- | --- | --- |
| 0.1 Hz | −0.0006 ± 0.0137 Hz² | 0.01 Hz² | 1.00006 ± 0.00007 |
| 1 Hz | 0.879 ± 0.138 Hz² | 1 Hz² | 1.0006 ± 0.0007 |

The ± values are one standard error of the simulated mean. At σ = 0.1 Hz the intercept shift is smaller than its
uncertainty; at σ = 1 Hz it agrees with σ² within 1 of them, and the slope shows no bias.

## Ripple tank: find the wavelength

Not yet reviewed. The wave field is derived in [ripple.md](ripple.md): two sources d apart at (∓d/2, 0), in step.

### The reading

On an antinodal line the two waves arrive in step: **r₁ − r₂ = mλ**, m a whole number, with r₁ and r₂ the distances
from source 1 and source 2. m is positive on source 2's side (+x). A measuring line runs at y = L. The line of order
m crosses it at

**x = a √(1 + L² / b²)**, with a = mλ/2 and b² = (d/2)² − a².

It exists only for |m|λ < d, and the measuring line reaches 0.40 m each way. The student reads x, and Δ is worked out
exactly from it:

**Δ = √((x + d/2)² + L²) − √((x − d/2)² + L²)**

No small-angle step is taken (the school formula x = mλL/d would be several percent low here, see ripple.md).

**The reading is the line, not the brightest point.** The wave height also falls with distance from each source, so
the largest ⟨y²⟩ along y = L is a little to one side of the line. For d = 6 to 20 cm, L = 10 to 25 cm and λ = 1, 2
and 3 cm the path difference there is up to **6.0% of λ** from mλ, and fitting brightest points instead would give λ
up to **1.49% off** (`test/ripple-measurement.test.ts`). The task defines the reading as the line.

### What is hidden

- **Wavelength λ:** from the seed, 1.00 to 3.00 cm in steps of 0.05. Not shown before the reveal.

### Instruments

- **d and L:** chosen by the student (d 6.0 to 20.0 cm in steps of 0.5; L 10 to 25 cm in steps of 1), no noise. All
  readings of one fit use the same d and L. Defaults 10 cm and 20 cm.
- **Tape along the measuring line:** reading = x + e, with e ~ N(0, σ²), σ = 2 mm (how well the middle of a line can
  be placed), then rounded to 1 mm. With noise off, e = 0. Each reading is seeded from (seed, m, d, L, attempt), on
  streams of its own.

### The fit

Plot Δ against m. The line passes through the origin and **its slope is λ**, with Δλ the standard error of the slope.
The intercept is reported with its standard error; for sources in step it is zero.

Hand example: d = 10 cm, L = 20 cm, λ = 2 cm. The lines m = 0, 1, 2 cross at x = 0, 4.2032 and 8.9549 cm. At m = 1,
r₁ = 22.016 cm and r₂ = 20.016 cm, so Δ = 2.000 cm.

### What the noise does

A position error moves Δ by (dΔ/dx) e, and dΔ/dx differs between lines: in the example it is 0.49 at m = 0 and 0.38
at m = 2. So the errors in y are **not all the same size**, as least squares assumes. They are smallest on the outer
lines, which have the most weight, and the quoted Δλ comes out a little cautious.

### Measured

Noise off, unrounded readings: λ is exact (relative error below 1e-10) at d = 6, 10 and 20 cm and L = 10, 20 and
25 cm, and the intercept is zero. With the tape's 1 mm rounding the worst error over 600 seeds at the default setting
is **0.106%**.

Noise on, 4000 seeds, the lines m = −2 to 2 at the default setting (`test/ripple-statistics.test.ts`):

| Readings per line | λ within Δλ | Student t predicts | Median Δλ/λ | Mean λ / true |
| --- | --- | --- | --- | --- |
| 1 (3 d.f.) | 66.0% | 60.9% | 1.26% | 0.99970 |
| 5 (23 d.f.) | 71.2% | 67.2% | 0.60% | 0.99975 |

## Circuit: find the resistance

Not yet reviewed. One resistor on an ideal source; I = V/R is derived in [circuit.md](circuit.md).

### What is hidden

- **Resistance R:** from the seed, 10 to 1000 Ω in steps of 5. Not shown before the reveal. The true current comes from
  the engine's `solveCircuit` (single layout).

### Instruments

- **Source voltage:** set by the student, 0.5 to 12 V in steps of 0.5 (0 V gives no information). No noise.
- **Voltmeter** across the resistor: reading = V + e, e ~ N(0, σ²), σ = 0.02 V, rounded to 0.01 V.
- **Ammeter:** reading = I + e, e ~ N(0, σ²), σ = 0.005 I + 0.5 mA, rounded to 1 mA. With noise off, e = 0 for both.
- Each reading is seeded from (seed, V, attempt), on a stream of its own, so the same seed gives the same readings in
  any order. Readings are **not clamped**: at 0.5 V and 1000 Ω the current is 0.5 mA and a reading can be 0 or
  negative. Clamping would bias the fit.

### The fit

Plot **I against V** (V is the horizontal axis). The slope is 1/R, so **R = 1/slope** with ΔR = R · Δslope / slope, and
the intercept should be zero (a check, with its standard error). Same least-squares fit as above, so three distinct
voltages are needed.

V is on the horizontal axis because the ammeter is the noisy instrument. An error in x pulls a fitted slope towards
zero and an error in y does not, so putting the voltmeter (σ = 0.02 V) on x and the ammeter on y keeps the estimate
unbiased. The graph in the lab itself plots V against I; Measure mode does not.

Hand example: R = 200 Ω. At 6 V the ammeter shows 30 mA, at 1 V 5 mA. At 0.5 V the current is 2.5 mA and is rounded.
With noise off and V = 2, 4, 6, 8, 10, 12 V the fit gives R = 200 Ω exactly and intercept 0.

### What the noise does

The ammeter's error is a fixed 0.5 mA plus 0.5% of the reading, so it matters most at a small current, that is at
large R and low V. A larger R gives a wider error bar; a higher V helps.

### Measured

Noise on, 4000 seeds, V = 1 to 12 V in 1 V steps, one reading each (`test/circuit-statistics.test.ts`):

| Hidden R | Seeds | R within ΔR | Student t predicts | Median ΔR/R | Mean R / true |
| --- | --- | --- | --- | --- | --- |
| 10 to 50 Ω | 187 | 60.4% | 65.9% | 0.44% | 0.99971 |
| 50 to 200 Ω | 645 | 66.7% | 65.9% | 0.80% | 1.00026 |
| 200 to 500 Ω | 1221 | 67.4% | 65.9% | 1.84% | 1.00067 |
| 500 to 1000 Ω | 2011 | 65.6% | 65.9% | 3.63% | 1.00144 |

Noise off, the same 12 voltages: the 1 mA rounding alone gives a worst error of **5.22%** (at R = 940 Ω), because the
currents are only 1 to 13 mA. A student who uses only low voltages with a large R gets a poor value; that is a
feature of the task, not a fault.
