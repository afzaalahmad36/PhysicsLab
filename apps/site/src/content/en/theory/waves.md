---
title: "Waves on a string: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on transverse waves and the wave equation on a string."
  - "TODO-verify: a textbook section on superposition and standing waves."
  - "TODO-verify: a source for the resonances of a string fixed at both ends."
---

## The question

Pluck a stretched string. A bump runs along it, reaches the end and comes back. How fast does it go? What
does that speed depend on, and what does it not depend on? And why can a string fixed at both ends ring
only at certain frequencies?

## Assumptions

The results on this page are true only for a simple model:

- The string is uniform and perfectly flexible. A length of 1 m has the same mass, $\mu$ kilograms per
  metre, everywhere.
- The tension $T$, in newtons, is the same everywhere and does not change as the string moves.
- Every displacement is small. The string is nearly flat, with a slope much smaller than 1, and each point
  moves only up and down.
- Gravity does not bend the string, and nothing damps the waves.
- A fixed end does not move at all.

## Derivation

Write $x$ for the position along the string, $y(x, t)$ for how far the string is displaced sideways at
that place and time, and $\mu$ and $T$ as above.

### 1. The equation of motion of the string

Take a short piece of string of length $\mathrm{d}x$. The tension pulls on its two ends at slightly
different angles. For a nearly flat string, the sideways parts of the two pulls add up to $T$ times
how fast the slope changes, times $\mathrm{d}x$. The piece has mass $\mu\,\mathrm{d}x$, so Newton's second
law gives:

<!-- formula: string-equation -->

$$
\mu\,\frac{\partial^2 y}{\partial t^2} = T\,\frac{\partial^2 y}{\partial x^2}
$$

### 2. The wave equation and the wave speed

Dividing by $\mu$ and writing $v$ for the combination $\sqrt{T/\mu}$ gives the **wave equation**:

<!-- formula: wave-equation -->

$$
\frac{\partial^2 y}{\partial t^2} = v^2\,\frac{\partial^2 y}{\partial x^2}
$$

<!-- formula: speed -->

$$
v = \sqrt{\frac{T}{\mu}}
$$

The speed depends on the string only. A larger tension pulls the string back faster, so the wave goes
faster. A heavier string is harder to move, so the wave goes slower. The amplitude and the frequency do
not appear.

### 3. A travelling wave

A wave that keeps its shape and moves towards $+x$ is:

<!-- formula: travelling -->

$$
y(x, t) = A\sin(kx - \omega t)
$$

Here $A$ is the amplitude. The wave number $k$ and the angular frequency $\omega$ are tied to the
wavelength $\lambda$ and the frequency $f$:

<!-- formula: wavenumber -->

$$
k = \frac{2\pi}{\lambda} \qquad \omega = 2\pi f
$$

Differentiating twice, $\partial^2 y/\partial t^2 = -\omega^2 y$ and $\partial^2 y/\partial x^2 = -k^2 y$. The
wave equation is satisfied at every place and time exactly when $\omega = vk$, that is:

<!-- formula: omega-k -->

$$
v = \frac{\omega}{k} = f\lambda
$$

So at a fixed tension, doubling the frequency halves the wavelength and leaves the speed unchanged:

<!-- formula: wavelength -->

$$
\lambda = \frac{v}{f}
$$

### 4. The wave moves, the string does not

Each point of the string moves only up and down. Its sideways velocity is:

<!-- formula: transverse-velocity -->

$$
\frac{\partial y}{\partial t} = -A\omega\cos(kx - \omega t)
$$

so the greatest speed of a point of the string is:

<!-- formula: transverse-speed -->

$$
v_{\text{point}} = A\omega
$$

This depends on the amplitude and the frequency. It is not the wave speed $v$. With the small
displacements assumed here, $A\omega$ is much smaller than $v$.

### 5. Two waves make a standing wave

Add two waves of the same amplitude and frequency, one going each way:

<!-- formula: superposition -->

$$
A\sin(kx - \omega t) + A\sin(kx + \omega t) = 2A\sin(kx)\cos(\omega t)
$$

The result does not travel. Every point oscillates as $\cos\omega t$, with its own amplitude
$2A\,|\sin kx|$. The places where the string never moves are the **nodes**, and they are half a wavelength
apart:

<!-- formula: nodes -->

$$
x = j\,\frac{\lambda}{2} \qquad j = 0, 1, 2, \dots
$$

Halfway between them are the **antinodes**, where the motion is largest:

<!-- formula: antinodes -->

$$
x = (2j + 1)\,\frac{\lambda}{4} \qquad j = 0, 1, 2, \dots
$$

### 6. A string fixed at both ends

Fix the string at $x = 0$ and $x = L$, so that $y$ is zero there at all times. The shape $\sin kx$ is zero
at $x = 0$. It is zero at $x = L$ only if $\sin kL = 0$:

<!-- formula: fixed-wavenumber -->

$$
k_n = \frac{n\pi}{L} \qquad n = 1, 2, 3, \dots
$$

So $n$ half wavelengths fit exactly on the string. Using $f = v/\lambda$ with $\lambda_n = 2L/n$, only these
frequencies are possible, the **harmonics**:

<!-- formula: fixed-frequency -->

$$
f_n = \frac{nv}{2L} = \frac{n}{2L}\sqrt{\frac{T}{\mu}}
$$

The string then moves as:

<!-- formula: fixed-shape -->

$$
y_n(x, t) = B\sin\!\left(\frac{n\pi x}{L}\right)\cos(2\pi f_n t)
$$

where $B$ is the amplitude of the antinodes. Harmonic $n$ has $n$ antinodes and $n + 1$ nodes, the two ends
included. The frequencies are whole-number multiples of the lowest one, $f_1$.

### 7. How to measure the mass per metre

Squaring the frequency of one harmonic gives a straight line against the tension:

<!-- formula: f-squared -->

$$
f_n^2 = \frac{n^2}{4L^2\mu}\,T
$$

Measuring $f_n$ for several tensions and plotting $f_n^2$ against $T$ gives a line through the origin. Its
slope is $n^2/(4L^2\mu)$, so the mass per metre is $\mu = n^2/(4L^2\,\text{slope})$.

## Worked example

A string of mass {{density}} kg per metre is under a tension of {{tension}} N.

**Wave speed.** $v = \sqrt{ {{tension}} / {{density}} } = {{speed}}\ \mathrm{m/s}$.

**A travelling wave** of frequency {{frequency}} Hz has a wavelength of {{wavelength}} m, a wave number
of {{waveNumber}} radians per metre and an angular frequency of {{omega}} radians per second. With an
amplitude of {{amplitude}} m the greatest speed of a point of the string is {{pointSpeed}} m/s, far
less than the wave speed, and the steepest slope is {{slope}}, which is small, as assumed.

**The same string, fixed at both ends** a distance of {{length}} m apart. The lowest frequency is
{{fundamental}} Hz, and the wavelength is {{fundamentalWavelength}} m. The third harmonic is
{{third}} Hz, with a wavelength of {{thirdWavelength}} m. It has three antinodes and four nodes.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A higher frequency makes the wave faster."** At a fixed tension the speed does not change. The
wavelength gets shorter.

**"Twice the tension gives twice the speed."** The speed grows with the square root of the tension. It takes
four times the tension to double it.

**"The wave speed is how fast the string moves."** The string moves up and down, at a speed that depends on
the amplitude and the frequency. The wave moves along the string, at a speed that depends on the string.

**"The string travels along with the wave."** The pattern travels. Each piece of string only moves
sideways and returns.

**"A standing wave is not a wave."** It is two travelling waves going opposite ways. The nodes stay still
because the two waves always cancel there.

**"A string can vibrate at any frequency it is driven at."** It can be driven at any frequency, but it
resonates strongly only at the harmonics, where whole numbers of half wavelengths fit.

**"A heavier string rings at a higher note."** A heavier string gives a lower speed and so a lower
frequency.

**"Doubling the length doubles the frequency."** It halves it: $f_1 = v/2L$.
