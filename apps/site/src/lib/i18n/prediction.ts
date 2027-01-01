// Strings of the prediction flow.
import { createT } from "./index";

const catalog = {
  "prediction.title": "Predict first",
  "prediction.why": "Explanation",
  "prediction.start": "Start a prediction",
  "prediction.commit": "Lock in my answer",
  "prediction.close": "Close the question",
  "prediction.next": "Next question",
  "prediction.locked": "Make your prediction first. The results are hidden until then.",
  "prediction.sceneLabel": "The launch is hidden until you make your prediction.",
  "prediction.watch": "Now press Play and watch the whole flight.",
  "prediction.yours": "Your prediction: {answer}",
  "prediction.actual": "Result: {answer}",
  "prediction.correct": "You were right.",
  "prediction.wrong": "Not this time.",
  "prediction.number": "Your answer in metres",
  "prediction.tolerance": "You are right if you are within {tolerance} m.",
  "prediction.metres": "{value} m",

  "speed.question":
    "A ball is launched from level ground at 45°. If you double the launch speed from 15 m/s to 30 m/s, what happens to the range?",
  "speed.x1": "It stays the same",
  "speed.x2": "It becomes 2 times as long",
  "speed.x3": "It becomes 3 times as long",
  "speed.x4": "It becomes 4 times as long",
  "speed.evidence": "Range went from {before} m (dashed line) to {after} m.",
  "speed.explanation":
    "On level ground the range is u² sin 2θ / g. It grows with the square of the speed, so double the speed gives four times the range.",

  "angle.question":
    "A ball is launched from level ground at 25 m/s. Which launch angle gives the longest range?",
  "angle.30": "30°",
  "angle.45": "45°",
  "angle.60": "60°",
  "angle.90": "90°",
  "angle.evidence": "Range at {angle}°: {range} m.",
  "angle.explanation":
    "On level ground the range is u² sin 2θ / g. It is largest when sin 2θ = 1, at 45°. The dashed lines show 30° and 60°. This is true only without air resistance.",

  "mass.question":
    "In this model there is no air resistance. Two balls are launched in the same way. Does the heavier ball land farther?",
  "mass.farther": "Yes, the heavier ball lands farther",
  "mass.same": "No, both land at the same place",
  "mass.shorter": "No, the heavier ball lands shorter",
  "mass.evidence": "The lab has no mass setting: the path does not depend on mass.",
  "mass.explanation":
    "Without air resistance the only force is gravity, mg. The acceleration is mg / m = g, so the mass cancels out. With air resistance it is different: the size, shape and density of the ball then matter.",

  "guess.question":
    "A ball is launched from level ground at 30 m/s and 40°. How far away does it land?",
  "guess.evidence": "The ball landed {range} m away.",
  "guess.explanation":
    "On level ground the range is u² sin 2θ / g: here 30² × sin 80° / 9.81.",
};

export type PredictionKey = keyof typeof catalog;
export const predictionT = createT("prediction", catalog);
