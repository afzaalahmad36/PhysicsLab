// Strings of the pendulum prediction flow, loaded with its chunk.
import { createT } from "./create";

const catalog = {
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
  "prediction.number": "Your answer in percent",
  "prediction.tolerance": "You are right if you are within {tolerance} percentage point.",
  "prediction.percent": "{value}%",

  "length.question":
    "A pendulum 0.5 m long swings through a small angle. If you make it 4 times longer (2 m), what happens to its period?",
  "length.half": "It halves",
  "length.same": "It stays the same",
  "length.double": "It doubles",
  "length.four": "It becomes 4 times as long",
  "length.evidence": "Period at 0.5 m: {before} s. Period at 2 m: {after} s.",
  "length.explanation":
    "The period of a small swing is 2π√(L/g). It grows with the square root of the length, so 4 times the length gives twice the period.",

  "mass.question":
    "There is no air resistance. You hang a heavier bob on the same rod and release it from the same angle. What happens to the period?",
  "mass.longer": "It is longer",
  "mass.same": "It is the same",
  "mass.shorter": "It is shorter",
  "mass.evidence": "The lab has no mass setting: mass is not in the equation of motion.",
  "mass.explanation":
    "The force that pulls the bob back and the inertia that resists it are both proportional to the mass, so the mass cancels. With air resistance it is different: the same drag slows a heavy bob less, so its swing dies away more slowly.",

  "swing.question":
    "A pendulum is released from 60° instead of a small angle. Does each swing take longer?",
  "swing.slightly": "Yes, slightly longer",
  "swing.same": "No, exactly the same",
  "swing.twice": "Yes, about twice as long",
  "swing.shorter": "No, it takes less time",
  "swing.evidence":
    "Small-angle formula: {small} s. Exact period at 60°: {exact} s, which is {percent}% longer.",
  "swing.explanation":
    "The force pulling the bob back is proportional to sin θ. The small-angle formula uses θ instead, which is larger, so it expects a stronger pull and a quicker swing. Watch the two pendulums drift apart.",

  "percent.question":
    "Roughly how much longer is the period when released from 60° than from 5°? Give your answer in percent.",
  "percent.evidence": "Period from 5°: {small} s. Period from 60°: {large} s.",
  "percent.explanation":
    "A few percent: small enough to miss by eye in one swing, large enough to make g come out about 13% low if you use the small-angle formula at 60°.",
};

export type PredictionKey = keyof typeof catalog;
export const predictionT = createT("pendulum-prediction", catalog);
