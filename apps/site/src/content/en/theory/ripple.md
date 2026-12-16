---
title: "Ripple tank interference: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on water waves in a ripple tank."
  - "TODO-verify: a textbook section on superposition and two-source interference."
  - "TODO-verify: a source for how the height of a circular wave falls with distance."
---

## The question

Two small dippers touch the water side by side and vibrate together. Their circular waves cross. Along some
lines the water moves strongly, and along others it hardly moves at all. Where are those lines, and how can
they be used to measure the wavelength?

## Assumptions

The results on this page are true only for a simple model:

- There are two point sources a distance $d$ apart. They have the same frequency and vibrate in step.
- The water is wide: nothing comes back from the edges of the tank.
- The waves are small, so where they cross their heights simply add.
- All waves travel at the same speed. Real ripples change speed with depth and wavelength, and are damped.
- The height of one source's wave is taken to fall as one over the square root of the distance. This is a
  good form away from the source, not an exact solution close to it.

## Derivation

Put source 1 at $x = -d/2$ and source 2 at $x = +d/2$, both at $y = 0$.

### 1. The wave from one source

At a distance $r$ from a source, outside its small core of radius $r_0$, the height of the water is:

<!-- formula: source -->

$$
y = A\sqrt{\frac{r_0}{r}}\,\sin(kr - \omega t)
$$

The wave number $k$ and angular frequency $\omega$ are tied to the wavelength $\lambda$ and frequency $f$:

<!-- formula: wavenumber -->

$$
k = \frac{2\pi}{\lambda} \qquad \omega = 2\pi f
$$

and the crests move outwards at:

<!-- formula: speed -->

$$
v = f\lambda
$$

### 2. Two waves add

The water's height is the sum of the two, each with its own distance:

<!-- formula: superposition -->

$$
y = y_1 + y_2
$$

What happens at a point depends on the **path difference** between the two distances:

<!-- formula: path-difference -->

$$
\Delta = r_2 - r_1
$$

The waves arrive in step, and the point is **antinodal**, when:

<!-- formula: antinodal -->

$$
\Delta = m\lambda \qquad m = 0, \pm 1, \pm 2, \dots
$$

They arrive opposite, and the point is **nodal**, when:

<!-- formula: nodal -->

$$
\Delta = \left(m + \tfrac{1}{2}\right)\lambda
$$

### 3. How much the water moves

Averaged over one period, with $a_1$ and $a_2$ the two heights at the point:

<!-- formula: mean-square -->

$$
\langle y^2 \rangle = \frac{a_1^2 + a_2^2 + 2a_1 a_2 \cos k\Delta}{2}
$$

On a nodal line $\cos k\Delta = -1$, which leaves the difference of the two heights. It is small but not zero,
because the nearer source's wave is the higher one.

### 4. The shape of the lines

No point can be further from one source than from the other by more than $d$, so only these lines exist:

<!-- formula: line-limit -->

$$
|\Delta| < d
$$

Each is one branch of a hyperbola with the sources at its foci:

<!-- formula: hyperbola -->

$$
|x| = a\sqrt{1 + \frac{y^2}{b^2}} \qquad a = \frac{|\Delta|}{2} \qquad b^2 = \left(\frac{d}{2}\right)^{2} - a^2
$$

Far from the sources a line becomes nearly straight, at an angle $\theta$ from the middle line:

<!-- formula: angle -->

$$
d\sin\theta = m\lambda
$$

### 5. Measuring the wavelength

Let a measuring line run a distance $L$ in front of the sources, and let the antinodal line of order $m$
cross it at $x$, counting $m$ as positive on source 2's side. There source 1 is the further one, and:

<!-- formula: measured -->

$$
m\lambda = \sqrt{(x + d/2)^2 + L^2} - \sqrt{(x - d/2)^2 + L^2}
$$

Each reading of $x$ gives a path difference. Plotting it against $m$ gives a line through the origin whose
slope is $\lambda$. This is what the lab's Measure mode does. The lab's probe shows $r_2 - r_1$, which differs
only in sign.

A shorter formula is often quoted:

<!-- formula: school -->

$$
x \approx \frac{m\lambda L}{d}
$$

It treats $\tan\theta$ as equal to $\sin\theta$. It is good only when $\theta$ is small, and it stays wrong by
the same proportion however far away the measuring line is.

## Worked example

Two sources {{separation}} cm apart vibrate at {{frequency}} Hz, making waves of wavelength {{wavelength}} cm.

**Wave speed.** $v = f\lambda = {{speed}}\ \mathrm{cm/s}$.

**How many lines.** There are {{antinodal}} antinodal and {{nodal}} nodal lines.

**One point**, {{pointX}} cm sideways and {{pointY}} cm in front of the middle: it is {{distanceOne}} cm from
source 1 and {{distanceTwo}} cm from source 2. The path difference $r_2 - r_1$ is {{difference}} cm, which is
{{cycles}} wavelengths.

**The first line beside the middle.** Far away it makes an angle of {{angle}} degrees. On a line {{screen}} cm
away it is {{exact}} cm from the middle. The short formula gives {{school}} cm, which is {{low}}% too low.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A nodal line is completely still."** It moves very little. The two waves have slightly different heights
there, so they do not cancel exactly.

**"The two waves destroy each other."** They pass through one another. Past a nodal point each carries on as
before.

**"A higher frequency moves the lines even if the wavelength is kept."** The lines depend on $d$ and $\lambda$.
In real water a higher frequency does change the wavelength, and that moves them.

**"Moving the sources apart moves the lines apart."** It brings them closer together and makes more of them.

**"The brightest point is exactly on the antinodal line."** The height also falls with distance, so the
brightest point is a little to one side.

**"$x = m\lambda L/d$ is always right."** It holds only for small angles.
