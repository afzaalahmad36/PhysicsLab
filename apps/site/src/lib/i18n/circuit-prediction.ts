// Strings of the circuit prediction flow, loaded with its chunk.
import { createT } from "./create";

export const circuitPrediction = {
  "prediction.title": "Predict first",
  "prediction.why": "Explanation",
  "prediction.commit": "Lock in my answer",
  "prediction.close": "Close the question",
  "prediction.next": "Next question",
  "prediction.yours": "Your prediction: {answer}",
  "prediction.actual": "Result: {answer}",
  "prediction.correct": "You were right.",
  "prediction.wrong": "Not this time.",

  "voltage.question":
    "A {before} V source drives a current through one resistor of {r} Ω. The source is changed to {after} V. What happens to the current?",
  "voltage.double": "It doubles",
  "voltage.four": "It becomes four times as big",
  "voltage.same": "It stays the same",
  "voltage.evidence": "At {before} V the current is {currentBefore}. At {after} V it is {currentAfter}.",
  "voltage.explanation":
    "For a resistor that obeys Ohm’s law, I = V/R. The resistance stays the same, so the current is proportional to the voltage: twice the voltage, twice the current. Four times as big would be the power, which goes as V².",

  "series.question":
    "One resistor of {r1} Ω is joined to a {v} V source. A second resistor of {r2} Ω is added in series with it. What happens to the current from the source?",
  "series.larger": "It gets larger",
  "series.smaller": "It gets smaller",
  "series.same": "It stays the same",
  "series.evidence": "One resistor: {currentBefore}. Both in series, {total} in all: {currentAfter}.",
  "series.explanation":
    "Resistors in series add: the total resistance is R₁ + R₂, larger than before. The source’s voltage is the same, so by I = V/R the current is smaller. The extra resistor makes it harder for charge to get round the loop.",

  "parallel.question":
    "One resistor of {r1} Ω is joined to a {v} V source. A second resistor of {r2} Ω is added beside it, in parallel. How does the total resistance of the two compare with the resistors?",
  "parallel.less": "It is less than either resistor",
  "parallel.between": "It is between the two resistors",
  "parallel.sum": "It is the two added together",
  "parallel.evidence": "{r1} Ω and {r2} Ω in parallel have a total resistance of {total}. Added together they would be {sum}.",
  "parallel.explanation":
    "A second path gives the charge more ways to get round, so the source can push more current: the total resistance goes down. In parallel 1/R = 1/R₁ + 1/R₂, and that is always less than the smaller resistor.",

  "power.question":
    "Two resistors, {r1} Ω and {r2} Ω, are in series across a {v} V source. Which one turns more electrical energy into heat each second?",
  "power.first": "The {r1} Ω resistor",
  "power.second": "The {r2} Ω resistor",
  "power.equal": "Both the same",
  "power.evidence": "The current is {current} through both. The {r1} Ω resistor uses {power1}; the {r2} Ω resistor uses {power2}.",
  "power.explanation":
    "In series the same current passes through both, and the power in a resistor is P = I²R. With the same I, the larger resistance has the larger power. In parallel it would be the other way round, because the voltage is the same and P = V²/R.",
} as const;

export type CircuitPredictionKey = keyof typeof circuitPrediction;
export const predictionT = createT("circuit-prediction", circuitPrediction);
