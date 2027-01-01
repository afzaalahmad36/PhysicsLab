// Strings of the ripple tank prediction flow, loaded with its chunk.
import { createT } from "./create";

export const ripplePrediction = {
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

  "wavelength.question":
    "Two sources {d} cm apart make waves of wavelength {before} cm. The wavelength is doubled, to {after} cm. What happens to the number of nodal lines?",
  "wavelength.more": "There are more",
  "wavelength.fewer": "There are fewer",
  "wavelength.same": "It stays the same",
  "wavelength.evidence": "Wavelength {before} cm: {linesBefore} nodal lines. Wavelength {after} cm: {linesAfter}.",
  "wavelength.explanation":
    "A nodal line is where the path difference is half a wavelength, one and a half, and so on. The path difference can never exceed the distance between the sources, so with longer waves fewer of those values fit.",

  "separation.question":
    "Waves of wavelength {wavelength} cm come from two sources {before} cm apart. The sources are moved to {after} cm apart. What happens to the number of nodal lines?",
  "separation.more": "There are more",
  "separation.fewer": "There are fewer",
  "separation.same": "It stays the same",
  "separation.evidence": "Sources {before} cm apart: {linesBefore} nodal lines. {after} cm apart: {linesAfter}.",
  "separation.explanation":
    "The largest possible path difference is the distance between the sources. Moving them apart lets more half wavelengths fit below it, so there are more lines, closer together.",

  "phase.question":
    "The two sources are now made to vibrate opposite to each other: one is up when the other is down. What does the water do on the middle line, the same distance from both?",
  "phase.maximum": "It moves as much as it can there",
  "phase.minimum": "It hardly moves",
  "phase.between": "Something in between",
  "phase.evidence": "On the middle line the two waves arrive {cycles} of a cycle out of step.",
  "phase.explanation":
    "Both waves travel the same distance to the middle line, so they arrive as they left: opposite. A crest of one meets a trough of the other and they nearly cancel.",

  "point.question":
    "A point is {r1} cm from source 1 and {r2} cm from source 2. The sources vibrate in step, with wavelength {wavelength} cm. What does the water do there?",
  "point.maximum": "It moves strongly: the waves arrive in step",
  "point.minimum": "It hardly moves: the waves arrive opposite",
  "point.between": "Something in between",
  "point.evidence": "The path difference is {difference} cm, which is {wavelengths} wavelengths.",
  "point.explanation":
    "A path difference of a whole number of wavelengths puts the waves in step. A whole number and a half puts them opposite. It is not perfectly still, because the nearer source's wave is a little higher.",
} as const;

export type RipplePredictionKey = keyof typeof ripplePrediction;
export const predictionT = createT("ripple-prediction", ripplePrediction);
