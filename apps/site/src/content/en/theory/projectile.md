---
title: "Projectile motion: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not yet reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "D. Halliday, R. Resnick and J. Walker, Fundamentals of Physics, section on projectile motion (verify edition and chapter)."
  - "H. D. Young and R. A. Freedman, University Physics, section on projectile motion (verify edition and chapter)."
---

## The question

You launch a ball. Where does it land? How long is it in the air? Which angle sends it farthest?

## Assumptions

The results on this page are true only for a simple model:

- The ball is a point. It does not spin.
- Gravity has the same strength everywhere and points straight down.
- There is **no air resistance**.
- The landing ground is flat. The Earth's curve and rotation are ignored.
- The launch point is on the ground or above it.

A real ball in air lands shorter, especially if it is light, large or fast.

## Derivation

We call the launch speed $u$, the launch angle $\theta$, the launch height $h$ and gravity $g$.
Distance along the ground is $x$. Height is $y$.

### 1. Split the velocity into two parts

At the start, the velocity has a horizontal part and a vertical part.

<!-- formula: components -->

$$
u_x = u\cos\theta \qquad u_y = u\sin\theta
$$

Gravity acts only downwards. So the two directions can be treated separately.

### 2. Horizontal motion

Nothing pushes or pulls sideways. The horizontal speed stays the same.

<!-- formula: x-of-t -->

$$
x(t) = u t\cos\theta
$$

### 3. Vertical motion

Gravity gives a constant downward acceleration $g$.

<!-- formula: y-of-t -->

$$
y(t) = h + u t\sin\theta - \tfrac{1}{2} g t^2
$$

The velocity at time $t$ is:

<!-- formula: velocity -->

$$
v_x = u\cos\theta \qquad v_y = u\sin\theta - g t
$$

### 4. The shape of the path

Use $t = x / (u\cos\theta)$ in the equation for $y$. This works for any angle below $90^\circ$.

<!-- formula: trajectory -->

$$
y = h + x\tan\theta - \frac{g x^2}{2 u^2\cos^2\theta}
$$

This is a parabola.

### 5. Flight time

The ball lands when $y = 0$. Solve the equation for $y(t)$ and keep the positive answer.

<!-- formula: flight-time -->

$$
T = \frac{u\sin\theta + \sqrt{u^2\sin^2\theta + 2 g h}}{g}
$$

The horizontal distance travelled in that time is the range.

<!-- formula: range -->

$$
R = u T\cos\theta
$$

### 6. Maximum height

At the highest point the vertical velocity is zero. This happens at $t = u\sin\theta / g$.

<!-- formula: max-height -->

$$
H = h + \frac{u^2\sin^2\theta}{2 g}
$$

### 7. Range from level ground

If $h = 0$, the flight time is $2u\sin\theta / g$. Then:

<!-- formula: level-range -->

$$
R = \frac{u^2\sin 2\theta}{g}
$$

The largest value of $\sin 2\theta$ is 1. It happens when $\theta = 45^\circ$.

### 8. Why the best angle is below 45° from a height

From a height, the ball already has extra time to fall. It pays to use more of the speed
sideways and less upwards.

To find the best angle, put $x = R$ and $y = 0$ into the path. Write $k = \tan\theta$ and use
$1/\cos^2\theta = 1 + k^2$.

<!-- formula: landing-condition -->

$$
0 = h + R k - \frac{g R^2 (1 + k^2)}{2 u^2}
$$

At the longest range, a small change in $k$ does not change $R$. Differentiate with respect to
$k$ and set $\mathrm{d}R/\mathrm{d}k = 0$:

<!-- formula: best-tangent -->

$$
k = \frac{u^2}{g R}
$$

Put this back into the equation above and solve for $R$:

<!-- formula: best-range -->

$$
R_{\max} = \frac{u}{g}\sqrt{u^2 + 2 g h}
$$

<!-- formula: best-angle -->

$$
\theta^* = \arctan\frac{u}{\sqrt{u^2 + 2 g h}}
$$

When $h = 0$ the fraction equals 1, so $\theta^* = 45^\circ$. When $h > 0$ the fraction is less
than 1, so $\theta^*$ is **less than** $45^\circ$.

## Worked example

A ball is launched at {{speed}} m/s, {{angle}}° above the horizontal, from {{height}} m above
the ground. Take $g = {{gravity}}\ \mathrm{m/s^2}$.

**Velocity parts**

$$
u_x = {{vx}}\ \mathrm{m/s} \qquad u_y = {{vy}}\ \mathrm{m/s}
$$

**Highest point.** It is reached after {{timeTop}} s.

$$
H = {{maxHeight}}\ \mathrm{m}
$$

**Flight time**

$$
T = \frac{ {{vy}} + {{root}} }{ {{gravity}} } = {{flightTime}}\ \mathrm{s}
$$

Here {{root}} m/s is the value of the square root. It is also the downward speed at landing.

**Range**

$$
R = u_x T = {{range}}\ \mathrm{m}
$$

If you multiply the rounded values of $u_x$ and $T$, you get a slightly different answer. Keep
extra digits until the last step.

**Landing.** The ball hits the ground at {{impactSpeed}} m/s, at {{impactAngle}}° below the
horizontal.

**Could another angle go farther?** Yes. For this speed and height the best angle is
{{bestAngle}}°, which gives {{bestRange}} m.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A heavier ball lands farther."** In this model the mass cancels out, so it makes no
difference. In real air, size, shape and density matter.

**"At the highest point the ball stops."** Only the vertical velocity is zero there. The ball is
still moving sideways, unless it was launched straight up.

**"At the highest point there is no acceleration."** Gravity still acts. The acceleration is $g$
downwards during the whole flight.

**"45° always gives the longest range."** Only from level ground and without air resistance.

**"The ball slows down sideways."** Without air resistance the horizontal speed never changes.

**"A ball thrown sideways takes longer to fall than a dropped ball."** From the same height they
take the same time, because both start with no vertical velocity.
