---
title: "Mass on a spring: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on Hooke's law and simple harmonic motion."
  - "TODO-verify: a textbook section on damped oscillations."
  - "TODO-verify: a source for the effective mass of a spring."
---

## The question

A block is pulled out on a spring and let go. How long does one swing take? What changes that time,
and what does not?

## Assumptions

The results on this page are true only for a simple model:

- The block is a point. All the mass is in it.
- The spring has no mass, until the section on a real spring.
- The spring obeys Hooke's law however far it is stretched or squeezed.
- The block moves along one horizontal line, so gravity plays no part.
- It is released from rest.
- There is no friction and no air resistance, until the section on damping.

## Derivation

We call the mass of the block $m$ and the stiffness of the spring $k$, in newtons per metre. The
displacement $x$ is measured from the place where the spring is neither stretched nor squeezed,
called **equilibrium**. The block is released at $x = A$, the **amplitude**.

### 1. Hooke's law

A stretched spring pulls back and a squeezed spring pushes back. The force grows in proportion to
the displacement, and the minus sign says that it always points towards equilibrium.

<!-- formula: hooke -->

$$
F = -kx
$$

### 2. The equation of motion

Newton's second law says that force is mass times acceleration. Here $\ddot x$ is the
acceleration.

<!-- formula: newton -->

$$
m\ddot x = -kx
$$

It is convenient to write one letter for the combination of $k$ and $m$:

<!-- formula: omega -->

$$
\ddot x = -\omega_0^2 x \qquad \omega_0 = \sqrt{\frac{k}{m}}
$$

An acceleration that is proportional to the displacement, and opposite to it, is called **simple
harmonic motion**.

### 3. The solution

For a release from rest, the displacement follows a cosine:

<!-- formula: solution -->

$$
x(t) = A\cos\omega_0 t
$$

and the velocity follows a sine:

<!-- formula: velocity -->

$$
v(t) = -\omega_0 A\sin\omega_0 t
$$

The block is fastest as it passes through equilibrium, where its speed is:

<!-- formula: max-speed -->

$$
v_{\max} = \omega_0 A
$$

### 4. The period

One full swing, there and back, ends when the cosine has turned through a full circle:

<!-- formula: period -->

$$
T_0 = 2\pi\sqrt{\frac{m}{k}}
$$

The number of swings in each second is the **frequency**, $f = 1/T_0$.

### 5. Why the mass matters and the amplitude does not

The spring's force depends only on how far it is stretched. A larger mass is no harder pulled, but
it is harder to move, so it takes longer. The period grows with the square root of the mass: four
times the mass gives twice the period. A pendulum is different, because gravity pulls a heavier bob
harder in the same proportion.

The amplitude does not appear in the period. Released from twice as far, the block has twice as far
to go, but the force is twice as large at every point, so its speed is doubled too. The two cancel
exactly. This holds only while Hooke's law holds.

### 6. Energy changes form

The moving block has kinetic energy and the stretched spring has potential energy:

<!-- formula: energy -->

$$
E = \tfrac12 mv^2 + \tfrac12 kx^2
$$

At the ends of the swing the block is at rest and all the energy is in the spring. At equilibrium
the spring is relaxed and all of it is kinetic. Without damping the total never changes, and equals
its value at release:

<!-- formula: energy-total -->

$$
E = \tfrac12 kA^2
$$

### 7. A real spring has mass

The coils move too: the fixed end is still, and the other end moves with the block. For a spring
that is light compared with the block, the effect is close to that of adding a third of the spring's
mass $m_s$ to the block:

<!-- formula: heavy-spring -->

$$
T \approx 2\pi\sqrt{\frac{m + m_s/3}{k}}
$$

This is an approximation, not the exact motion of a heavy spring. It means that a graph of $T^2$
against $m$ is still a straight line with the same slope, but it need not pass through the origin.

### 8. Damping

Friction and air take energy away. A simple model adds a force proportional to the velocity and
against it, with a coefficient $c$ in kilograms per second:

<!-- formula: damped -->

$$
m\ddot x = -kx - c\dot x
$$

The energy then only falls, at a rate that is largest where the block is fastest:

<!-- formula: energy-rate -->

$$
\frac{dE}{dt} = -cv^2
$$

What happens depends on how large $c$ is compared with the **critical damping**:

<!-- formula: critical -->

$$
c_c = 2\sqrt{mk}
$$

We write $\gamma$ for the rate at which the motion dies away:

<!-- formula: gamma -->

$$
\gamma = \frac{c}{2m}
$$

**Underdamped**, $c < c_c$. The block still oscillates, inside a shrinking envelope, with a slightly
lower angular frequency:

<!-- formula: damped-frequency -->

$$
\omega_d = \sqrt{\omega_0^2 - \gamma^2}
$$

<!-- formula: damped-solution -->

$$
x(t) = Ae^{-\gamma t}\left(\cos\omega_d t + \frac{\gamma}{\omega_d}\sin\omega_d t\right)
$$

So each swing takes a little longer than without damping, and it still does not depend on the
amplitude:

<!-- formula: damped-period -->

$$
T_d = \frac{2\pi}{\omega_d}
$$

**Critically damped**, $c = c_c$. The block returns to equilibrium without oscillating:

<!-- formula: critical-solution -->

$$
x(t) = Ae^{-\gamma t}(1 + \gamma t)
$$

**Overdamped**, $c > c_c$. It returns without oscillating, more slowly than at critical damping.
With $\beta = \sqrt{\gamma^2 - \omega_0^2}$:

<!-- formula: overdamped-solution -->

$$
x(t) = Ae^{-\gamma t}\left(\cosh\beta t + \frac{\gamma}{\beta}\sinh\beta t\right)
$$

## Worked example

A block of mass {{mass}} kg is on a spring of stiffness {{stiffness}} N/m, and is released
{{amplitude}} m from equilibrium.

**Period and frequency**

$$
T_0 = 2\pi\sqrt{\frac{ {{mass}} }{ {{stiffness}} }} = {{period}}\ \mathrm{s}
$$

The frequency is {{frequency}} Hz and $\omega_0$ is {{omega}} radians per second.

**Speed and energy.** The block passes equilibrium at {{maxSpeed}} m/s, and the energy of the
motion is {{energy}} J.

**With damping.** Take $c = {{damping}}\ \mathrm{kg/s}$. Critical damping is {{critical}} kg/s, so
the motion is underdamped. Here $\gamma$ is {{gamma}} per second and $\omega_d$ is {{dampedOmega}}
radians per second. The period becomes {{dampedPeriod}} s, which is {{dampedLonger}}% longer, and
after one period the swing has {{left}}% of its starting size.

**With a real spring.** If the spring itself has a mass of {{springMass}} kg and there is no damping,
the period is about {{heavyPeriod}} s, which is {{heavyLonger}}% longer than $T_0$.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A bigger stretch gives a longer period."** Not for a spring that obeys Hooke's law. The extra
distance is covered at a higher speed.

**"Twice the mass gives twice the period."** The period grows with the square root of the mass. It
takes four times the mass to double it.

**"The mass cancels, as it does for a pendulum."** It does not. The spring's force does not grow
with the mass.

**"A stiffer spring makes a slower swing."** A stiffer spring pulls harder, so the period is
shorter.

**"At equilibrium the block is at rest."** It is moving fastest there. The force on it is zero.

**"At the end of a swing the block has no acceleration."** It is momentarily at rest there, but the
spring's force is at its largest.

**"Damping changes nothing but the size of the swing."** It also makes each swing take longer,
though with light damping the change is small.

**"The more damping, the faster the block settles."** Beyond critical damping it returns more slowly.
