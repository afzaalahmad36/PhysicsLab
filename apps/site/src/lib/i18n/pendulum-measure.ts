// Strings of the pendulum Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const pendulumMeasure = {
  "csv.title": "PhysicsLab measurement data",
  "csv.task": "Pendulum: find g from T squared against L",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on":
    "Stopwatch: normal reaction error with sigma {sigma} s, applied once to the whole timing; rounded to {resolution} s",
  "csv.noise.off": "Stopwatch: timing error off; rounded to {resolution} s",
  "csv.ruler": "Ruler: rounded to {resolution} m",
  "csv.mystery.on": "Mystery gravity: on",
  "csv.mystery.off": "Mystery gravity: off",
  "csv.column.trial": "trial",
  "csv.column.length": "length (m)",
  "csv.column.amplitude": "amplitude (degrees)",
  "csv.column.oscillations": "oscillations",
  "csv.column.total": "total time (s)",
  "csv.column.period": "period (s)",
  "csv.column.periodSquared": "period squared (s^2)",
} as const;

export const measureT = createT(pendulumMeasure);
