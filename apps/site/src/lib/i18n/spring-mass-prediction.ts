// Strings of the spring-mass prediction flow, loaded with its chunk.
import { createT } from "./create";

export const springMassPrediction = {
  "prediction.title": "Predict first",
  "prediction.why": "Explanation",
  "prediction.commit": "Lock in my answer",
  "prediction.close": "Close the question",
  "prediction.next": "Next question",
  "prediction.watch": "Now press Play and watch to the end.",
  "prediction.yours": "Your prediction: {answer}",
  "prediction.actual": "Result: {answer}",
  "prediction.correct": "You were right.",
  "prediction.wrong": "Not this time.",

  "mass.question":
    "A {before} kg mass oscillates on a spring with no damping. You replace it with a {after} kg mass, 4 times as much. What happens to the period?",
  "mass.half": "It halves",
  "mass.same": "It stays the same",
  "mass.double": "It doubles",
  "mass.four": "It becomes 4 times as long",
  "mass.evidence": "Period with {before} kg: {periodBefore} s. With {after} kg: {periodAfter} s.",
  "mass.explanation":
    "The period is 2π√(m/k). It grows with the square root of the mass, so 4 times the mass gives twice the period.",

  "stretch.question":
    "You release the same mass after stretching the spring {after} m instead of {before} m. What happens to the period?",
  "stretch.longer": "It is longer",
  "stretch.same": "It is the same",
  "stretch.shorter": "It is shorter",
  "stretch.evidence":
    "Timed in the simulation: released from {before} m, {periodBefore} s. From {after} m, {periodAfter} s.",
  "stretch.explanation":
    "A bigger stretch gives a bigger pull, so the mass moves faster by just enough to cover the longer distance in the same time. This holds for a spring that obeys Hooke’s law. A pendulum is different: its period grows a little with a bigger swing.",

  "stiffness.question":
    "You replace a spring of stiffness {before} N/m with a stiffer one of {after} N/m and keep the same mass. What happens to the period?",
  "stiffness.longer": "It is longer",
  "stiffness.same": "It is the same",
  "stiffness.shorter": "It is shorter",
  "stiffness.evidence":
    "Period at {before} N/m: {periodBefore} s. At {after} N/m: {periodAfter} s.",
  "stiffness.explanation":
    "A stiffer spring pulls harder at the same stretch, so the mass is turned round sooner. The period is 2π√(m/k), with the stiffness underneath.",

  "damping.question":
    "A little damping ({damping} kg/s) is added, so that the oscillation slowly dies away. What happens to the period?",
  "damping.shorter": "It is shorter",
  "damping.same": "It is the same",
  "damping.slightly": "It is slightly longer",
  "damping.twice": "It is about twice as long",
  "damping.evidence":
    "Period without damping: {periodBefore} s. With damping: {periodAfter} s, which is {percent}% longer.",
  "damping.explanation":
    "The damping force opposes the motion, so each swing takes a little longer. For light damping the effect on the period is small, even though the swing visibly shrinks. With heavy damping the mass does not oscillate at all.",
} as const;

export type SpringPredictionKey = keyof typeof springMassPrediction;
export const predictionT = createT("spring-mass-prediction", springMassPrediction);
