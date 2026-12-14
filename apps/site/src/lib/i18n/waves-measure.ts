// Strings of the waves Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const wavesMeasure = {
  "csv.title": "PhysicsLab measurement data",
  "csv.task": "String and tension: find the mass per metre from f squared against T",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on": "Frequency generator: reading error sigma {sigma} Hz; rounded to {resolution} Hz",
  "csv.noise.off": "Frequency generator: reading error off; rounded to {resolution} Hz",
  "csv.sensor": "Force sensor: rounded to {resolution} N",
  "csv.column.trial": "trial",
  "csv.column.tension": "tension (N)",
  "csv.column.length": "length (m)",
  "csv.column.harmonic": "harmonic",
  "csv.column.frequency": "frequency (Hz)",
  "csv.column.frequencySquared": "frequency squared (Hz^2)",
} as const;

export const wavesMeasureT = createT(wavesMeasure);
