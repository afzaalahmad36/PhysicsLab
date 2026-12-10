// Strings of the spring-mass Measure mode, kept out of the normal visit.
import { createT } from "./create";

export const springMassMeasure = {
  "csv.title": "PhysicsLab measurement data",
  "csv.task": "Spring and mass: find k from T squared against m",
  "csv.seed": "Random seed: {seed}",
  "csv.noise.on": "Stopwatch: timing error sigma {sigma} s; rounded to {resolution} s",
  "csv.noise.off": "Stopwatch: timing error off; rounded to {resolution} s",
  "csv.balance": "Balance: rounded to {resolution} kg",
  "csv.spring.on": "Spring has mass: yes",
  "csv.spring.off": "Spring has mass: no",
  "csv.column.trial": "trial",
  "csv.column.mass": "mass (kg)",
  "csv.column.amplitude": "amplitude (m)",
  "csv.column.oscillations": "oscillations",
  "csv.column.total": "total time (s)",
  "csv.column.period": "period (s)",
  "csv.column.periodSquared": "period squared (s^2)",
} as const;

export const springMassMeasureT = createT(springMassMeasure);
