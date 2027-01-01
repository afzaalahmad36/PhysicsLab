// Strings of the waves prediction flow, loaded with its chunk.
import { createT } from "./create";

export const wavesPrediction = {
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

  "tension.question":
    "A wave travels along a string under a tension of {before} N. The tension is doubled, to {after} N, and nothing else changes. What happens to the speed of the wave?",
  "tension.same": "It stays the same",
  "tension.root": "It rises by a factor of about 1.4",
  "tension.double": "It doubles",
  "tension.four": "It becomes 4 times as great",
  "tension.evidence": "Speed at {before} N: {speedBefore} m/s. At {after} N: {speedAfter} m/s.",
  "tension.explanation":
    "The wave speed is √(T/μ). It grows with the square root of the tension, so doubling the tension multiplies the speed by √2, about 1.4. It takes four times the tension to double the speed.",

  "density.question":
    "A wave travels along a string of mass {before} kg per metre. It is replaced by a string of mass {after} kg per metre, 4 times as heavy, under the same tension. What happens to the speed?",
  "density.half": "It halves",
  "density.quarter": "It falls to a quarter",
  "density.same": "It stays the same",
  "density.double": "It doubles",
  "density.evidence": "Speed with {before} kg/m: {speedBefore} m/s. With {after} kg/m: {speedAfter} m/s.",
  "density.explanation":
    "The wave speed is √(T/μ), with the mass per metre underneath. Four times the mass per metre divides the speed by √4, which is 2.",

  "frequency.question":
    "The end of a string is shaken {before} time per second. It is then shaken {after} times per second, with the same string and tension. What happens to the speed of the wave?",
  "frequency.same": "It stays the same",
  "frequency.double": "It doubles",
  "frequency.half": "It halves",
  "frequency.evidence":
    "At {before} Hz: speed {speedBefore} m/s, wavelength {wavelengthBefore} m. At {after} Hz: speed {speedAfter} m/s, wavelength {wavelengthAfter} m.",
  "frequency.explanation":
    "The speed depends on the string only: √(T/μ). Shaking faster does not make the wave travel faster. It packs more waves into the same length, so the wavelength v/f becomes half as long.",

  "length.question":
    "A string {before} m long is fixed at both ends and rings at its lowest frequency. It is replaced by one {after} m long, with the same tension and mass per metre. What happens to the lowest frequency?",
  "length.half": "It halves",
  "length.same": "It stays the same",
  "length.double": "It doubles",
  "length.evidence":
    "Lowest frequency with {before} m: {frequencyBefore} Hz. With {after} m: {frequencyAfter} Hz.",
  "length.explanation":
    "In the lowest mode one half wavelength fits on the string, so the wavelength is 2L and the frequency is v/2L. Twice the length gives half the frequency.",
} as const;

export type WavesPredictionKey = keyof typeof wavesPrediction;
export const predictionT = createT("waves-prediction", wavesPrediction);
