---
title: "Simple pendulum: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "D. Halliday, R. Resnick and J. Walker, Fundamentals of Physics, section on pendulums (verify edition and chapter)."
  - "H. D. Young and R. A. Freedman, University Physics, section on the simple pendulum (verify edition and chapter)."
  - "M. Abramowitz and I. A. Stegun, Handbook of Mathematical Functions, chapter on elliptic integrals (verify edition and chapter)."
---

## The question

A weight swings on the end of a rod. How long does one swing take? What can change that time, and
what cannot?

## Assumptions

The results on this page are true only for a simple model:

- The bob is a point. All the mass is in it.
- The rod is rigid and has no mass.
- The pendulum swings in one flat plane.
- Gravity has the same strength everywhere and points straight down.
- It is released from rest.
- There is no friction and **no air resistance**, until the section on damping.

## Derivation

We call the length of the rod $L$, the mass of the bob $m$ and gravity $g$. The angle from the
downward vertical is $\theta$, in radians. The pendulum is released at the angle $\theta_0$, called
the **amplitude**.

### 1. The restoring force

Gravity pulls the bob down with a force $mg$. Only the part of it along the arc changes how fast the
bob moves. It always points back towards the lowest point, so it carries a minus sign.

<!-- formula: restoring-force -->

$$
F = -mg\sin\theta
$$

### 2. The equation of motion

The bob moves along an arc, so its acceleration along the arc is $L\ddot\theta$. Here
$\ddot\theta$ is the angular acceleration. Newton's second law gives:

<!-- formula: newton -->

$$
mL\ddot\theta = -mg\sin\theta
$$

<!-- formula: equation -->

$$
\ddot\theta = -\frac{g}{L}\sin\theta
$$

### 3. Why the mass does not matter

The mass $m$ appears on both sides, so it cancels. A heavier bob is pulled harder, but it is also
harder to move, in exactly the same proportion. The motion depends only on $g$, $L$ and the starting
angle.

### 4. The small-angle approximation

The equation above has no simple solution, because of the sine. For a small angle in radians,
$\sin\theta$ is nearly equal to $\theta$:

<!-- formula: linear -->

$$
\ddot\theta = -\frac{g}{L}\theta
$$

For a release from rest, its solution is:

<!-- formula: solution -->

$$
\theta(t) = \theta_0\cos(\sqrt{g/L}\,t)
$$

How good is the approximation? The table shows how much larger $\theta$ is than $\sin\theta$, and so
how much it overstates the restoring force, and how much longer the true period is than the formula
in the next section.

[[small-angle-table]]

### 5. The period

One full swing, there and back, ends when the cosine has turned through a full circle. So the
period of a small swing is:

<!-- formula: small-period -->

$$
T_0 = 2\pi\sqrt{\frac{L}{g}}
$$

A longer pendulum is slower. Four times the length gives twice the period.

### 6. Larger swings take longer

At a large angle $\sin\theta$ is smaller than $\theta$. The real pull back is weaker than the
approximation says, so the swing takes longer. The exact period uses $K$, the complete elliptic
integral of the first kind. It is a standard function, and we state the result without deriving it:

<!-- formula: exact-period -->

$$
T = \frac{2T_0}{\pi}K(k) \qquad k = \sin\frac{\theta_0}{2}
$$

For amplitudes that are not too large, this series is very close:

<!-- formula: series -->

$$
\frac{T}{T_0} = 1 + \frac{\theta_0^2}{16} + \frac{11\theta_0^4}{3072} + \cdots
$$

At 60° the exact period is {{longerAtSixty}}% longer than $T_0$.

This matters when you measure $g$. If you time a large swing and then use the small-angle formula,
the value you find is:

<!-- formula: g-found -->

$$
g_{\mathrm{found}} = g\,\frac{T_0^2}{T^2}
$$

At 60° that is {{lowAtSixty}}% too low, however carefully you time it.

### 7. Damping

Friction and air take energy away, so the swings grow smaller. A simple model adds a term in
proportion to the angular velocity $\dot\theta$, with a coefficient $c$:

<!-- formula: damped -->

$$
\ddot\theta = -\frac{g}{L}\sin\theta - c\dot\theta
$$

For small angles and light damping, the swing has a slightly lower angular frequency:

<!-- formula: damped-frequency -->

$$
\omega_d = \sqrt{\frac{g}{L} - \frac{c^2}{4}}
$$

Released from rest, the angle is then:

<!-- formula: damped-solution -->

$$
\theta(t) = \theta_0 e^{-ct/2} f(t)
$$

where

<!-- formula: damped-shape -->

$$
f(t) = \cos\omega_d t + \frac{c}{2\omega_d}\sin\omega_d t
$$

The mass is not in these equations because $c$ is given directly. For a real bob in air, the same
drag slows a heavy bob less than a light one, so then the mass does matter.

## Worked example

A pendulum {{length}} m long is released at {{amplitude}}°. Take $g = {{gravity}}\ \mathrm{m/s^2}$.

**Small-angle period**

$$
T_0 = 2\pi\sqrt{\frac{ {{length}} }{ {{gravity}} }} = {{smallPeriod}}\ \mathrm{s}
$$

**Exact period.** The amplitude is {{radians}} radians, and $k = {{k}}$.

$$
T = {{exactPeriod}}\ \mathrm{s}
$$

The exact period is {{longer}}% longer than $T_0$. The first terms of the series give a ratio of
{{series}}, and the exact ratio is {{ratio}}.

**Ten swings.** The small-angle formula expects {{tenSmall}} s. A real pendulum takes
{{tenExact}} s.

**Finding g.** If you put the real period into the small-angle formula, you get
${{gFound}}\ \mathrm{m/s^2}$, which is {{gLow}}% too low.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A heavier bob swings faster."** In this model the mass cancels out, so it makes no difference.

**"The period does not depend on the amplitude at all."** It is nearly true for small swings only.
A swing released at 60° takes {{longerAtSixty}}% longer.

**"Twice the length gives twice the period."** The period grows with the square root of the length.
It takes four times the length to double it.

**"At the lowest point there is no force on the bob."** The bob is moving in a circle there, so
there is a force towards the pivot. Only the force along the arc is zero.

**"At the end of a swing the bob has no acceleration."** It is momentarily at rest there, but the
restoring force is at its largest.

**"Damping changes nothing but the size of the swing."** It also makes each swing take slightly
longer, though with light damping the change is very small.
