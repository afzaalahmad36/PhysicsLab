# Ohm's law and simple circuits: validation note

Status: not yet reviewed by a physics teacher.

Code: [circuit.ts](../../packages/physics-engine/src/models/circuit.ts).

Scope (owner choice, Phase 6G): a steady direct-current circuit with an ideal source and one or two resistors, in
three layouts: **single**, **series** and **parallel**. Closed form, nothing is integrated, and there is no time:
the lab is static (ADR-017). Not modelled: internal resistance of the source, non-ohmic parts (a bulb, a diode),
the resistance of wires and meters, heating of the resistors, capacitors, AC.

## Assumptions

- The source is **ideal**: its terminal voltage V (volts) stays the same whatever the current.
- Each resistor is **ohmic** with a fixed resistance R (ohms): its voltage and current are proportional. A real
  resistor warms up and its resistance changes a little; the lab does not model that. (verify)
- Wires and the ammeter have no resistance, and the voltmeter takes no current.
- The circuit has settled: currents and voltages do not change with time.
- Current is the **conventional** current, from the positive terminal round to the negative one.
- SI units: V, A, Ω, W.

## Ohm's law

For one resistor:

**V = I R**, so **I = V / R**

The graph of V against I is a straight line through the origin with slope R. It is a statement about the
resistor, not a law of nature: it fails for a lamp or a diode.

## Power

The rate at which a resistor turns electrical energy into heat:

**P = V I = I² R = V² / R**

## Series

Two resistors one after the other, with no branch between them.

- The **same current** passes through both (charge cannot pile up in a wire): I = I₁ = I₂.
- The voltages **add up** to the source voltage (Kirchhoff, the loop rule): V = V₁ + V₂.
- Dividing by I gives the total resistance: **R = R₁ + R₂**.
- The voltage divides in proportion to the resistance: V₁ = V · R₁ / (R₁ + R₂).
- R is larger than the larger of the two.

## Parallel

Two resistors side by side, each joined straight across the source.

- The **same voltage** is across both: V = V₁ = V₂.
- The currents **add up** to the total current (Kirchhoff, the junction rule): I = I₁ + I₂.
- Dividing by V gives **1/R = 1/R₁ + 1/R₂**, that is **R = R₁ R₂ / (R₁ + R₂)**.
- The current divides in the inverse proportion to the resistance: I₁ = I · R₂ / (R₁ + R₂).
- R is smaller than the smaller of the two. Two equal resistors R₀ in parallel give R₀ / 2.

## Energy

The power the source delivers is **P = V I**. It equals the sum of the powers in the resistors, in every layout:

- Series: V I = I² R₁ + I² R₂ = I² (R₁ + R₂).
- Parallel: V I = V² / R₁ + V² / R₂ = V² (1/R₁ + 1/R₂).

This is conservation of energy, and the tests check it.

## Hand examples

Source V = 6 V, R₁ = 20 Ω, R₂ = 30 Ω.

- **Single** (R₁ only): I = 6 / 20 = 0.3 A, P = 6 × 0.3 = 1.8 W.
- **Series:** R = 50 Ω, I = 6 / 50 = 0.12 A, V₁ = 0.12 × 20 = 2.4 V, V₂ = 0.12 × 30 = 3.6 V (sum 6 V),
  P = 6 × 0.12 = 0.72 W (P₁ = 0.288 W, P₂ = 0.432 W).
- **Parallel:** R = 20 × 30 / 50 = 12 Ω, I = 6 / 12 = 0.5 A, I₁ = 6 / 20 = 0.3 A, I₂ = 6 / 30 = 0.2 A (sum 0.5 A),
  P = 6 × 0.5 = 3 W (P₁ = 1.8 W, P₂ = 1.2 W).
- **Equal resistors**, R₁ = R₂ = 40 Ω: series 80 Ω, parallel 20 Ω.

## Sweep

For the graph of V against I the lab raises the source voltage in equal steps from 0 and records the total current.
The points lie on a straight line through the origin; its slope is the total resistance R.

## Numerical behaviour

There is no solver and no time step. Every value is a short formula, so the results are exact to floating-point
rounding (relative error about 1e-16). The engine accepts any finite V ≥ 0 and any finite R > 0; the limits the
lab sets for students (planned: V 0 to 12 V in 0.5 V steps, R 10 to 1000 Ω) are a choice of the interface, not of
the model. A resistance of zero or less is refused, because it would be a short circuit or nonsense.

## Measured

Tested in `packages/physics-engine/test/circuit.test.ts`: the three hand examples above, Kirchhoff's two rules and
the energy sum in every layout, the bounds on the total resistance, the sweep slope, and the refusals.

## References (verify before publication)

- A school physics textbook of the syllabus in use (current electricity: Ohm's law, resistors in series and
  parallel, power). (verify)
- Kirchhoff's rules, any first-year university physics text. (verify)
