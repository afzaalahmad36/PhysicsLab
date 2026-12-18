---
title: "Ohm's law and simple circuits: the theory"
author: "Afzaal Ahmad"
reviewer: "Afzaal Ahmad"
lastReviewed: "never"
reviewStatus: "draft, not independently reviewed"
syllabus:
  - TODO-verify-punjab
  - TODO-verify-federal
  - TODO-verify-cambridge
references:
  - "TODO-verify: a textbook section on current electricity and Ohm's law."
  - "TODO-verify: a textbook section on resistors in series and in parallel."
  - "TODO-verify: a source for Kirchhoff's two rules."
---

## The question

A battery is joined to a resistor, and a current flows. How big is it? What changes when a second resistor is
added, one after the other or side by side? And how can the readings of a voltmeter and an ammeter be used to
find a resistance?

## Assumptions

The results on this page are true only for a simple model:

- The source is **ideal**: its voltage $V$ stays the same whatever current it supplies. A real battery has some
  resistance of its own, so its terminal voltage falls a little as the current rises.
- Every resistor is **ohmic**: its resistance $R$ is fixed. A real resistor warms up and its resistance changes a
  little. A lamp or a diode is not ohmic at all.
- The wires and the ammeter have no resistance, and the voltmeter takes no current.
- The circuit has settled: nothing changes with time. Current is the conventional current, from the positive
  terminal round to the negative one.

## Derivation

### 1. One resistor

The voltage across an ohmic resistor and the current through it are proportional:

<!-- formula: ohm -->

$$
V = IR \qquad\text{so}\qquad I = \frac{V}{R}
$$

A graph of $I$ against $V$ is a straight line through the origin, and its slope is $1/R$. This is a statement
about the resistor, not a law of nature: it fails whenever the resistance changes with the current.

The resistor turns electrical energy into heat at the rate:

<!-- formula: power -->

$$
P = VI = I^2 R = \frac{V^2}{R}
$$

### 2. Two resistors in series

In series the resistors follow one another with no branch between them. Charge cannot pile up in a wire, so the
same current passes through both:

<!-- formula: series-current -->

$$
I = I_1 = I_2
$$

The voltages add up to the source's, which is Kirchhoff's loop rule:

<!-- formula: series-voltage -->

$$
V = V_1 + V_2
$$

Dividing by the current, with $V_1 = IR_1$ and $V_2 = IR_2$, gives the total resistance:

<!-- formula: series-resistance -->

$$
R = R_1 + R_2
$$

The source's voltage is shared in proportion to the resistances:

<!-- formula: series-divider -->

$$
V_1 = V\,\frac{R_1}{R_1 + R_2}
$$

### 3. Two resistors in parallel

In parallel each resistor is joined straight across the source, so both have the whole voltage:

<!-- formula: parallel-voltage -->

$$
V = V_1 = V_2
$$

The currents add up to the source's, which is Kirchhoff's junction rule:

<!-- formula: parallel-current -->

$$
I = I_1 + I_2
$$

Dividing by the voltage, with $I_1 = V/R_1$ and $I_2 = V/R_2$, gives the total resistance:

<!-- formula: parallel-resistance -->

$$
\frac{1}{R} = \frac{1}{R_1} + \frac{1}{R_2} \qquad\text{so}\qquad R = \frac{R_1 R_2}{R_1 + R_2}
$$

This is always less than the smaller of the two. The current divides in the inverse proportion to the
resistances:

<!-- formula: parallel-divider -->

$$
I_1 = I\,\frac{R_2}{R_1 + R_2}
$$

### 4. Where the energy goes

The source delivers $VI$. In both layouts this equals the sum of the powers in the resistors:

<!-- formula: energy -->

$$
VI = P_1 + P_2
$$

This is conservation of energy. In series, with the same current, the larger resistance has the larger power
($P = I^2R$). In parallel, with the same voltage, the smaller resistance has the larger power ($P = V^2/R$).

### 5. Measuring a resistance

Set the source to several voltages and read the voltmeter and the ammeter each time. Plot the current against
the voltage. Ohm's law makes it a straight line through the origin, so:

<!-- formula: measure -->

$$
R = \frac{1}{\text{slope}}
$$

This is what the lab's Measure mode does. The ammeter is the less exact meter, so the current goes on the
vertical axis, where an error in a reading does not pull the slope off.

## Worked example

A {{voltage}} V source is joined to resistors of {{resistanceOne}} Ω and {{resistanceTwo}} Ω.

**Only the first.** $I = V/R_1 = {{singleCurrent}}\ \mathrm{A}$, and $P = VI = {{singlePower}}\ \mathrm{W}$.

**In series.** The total resistance is {{seriesTotal}} Ω, so $I = {{seriesCurrent}}\ \mathrm{A}$ through both. The
voltages are {{voltageOne}} V and {{voltageTwo}} V, which add up to {{voltage}} V. The powers are
{{powerOne}} W and {{powerTwo}} W, and the source delivers {{seriesPower}} W.

**In parallel.** The total resistance is {{parallelTotal}} Ω. The currents are {{currentOne}} A and
{{currentTwo}} A, which add up to {{parallelCurrent}} A, and the source delivers {{parallelPower}} W.

The numbers shown are rounded. The calculations use the unrounded values.

## Common misconceptions

**"A resistor uses up the current."** The same current leaves a resistor as enters it. What is used up is
energy: each charge gives some of its energy to the resistor as heat.

**"Adding a resistor always raises the total resistance."** Only in series. A second resistor in parallel gives
the current another path, and the total goes down, below either resistor.

**"The source supplies a fixed current."** An ideal source fixes the voltage. The current is whatever the
circuit lets through, $V/R$.

**"In series the bigger resistor gets less of the voltage."** It gets more, in proportion to its resistance.

**"Ohm's law holds for every component."** It holds for an ohmic resistor. A lamp's resistance rises as it heats, so
its graph is not a straight line.
