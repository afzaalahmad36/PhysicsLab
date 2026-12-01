// Strings of Measure mode. Imported only by the Measure chunk, which is loaded on demand.
import { createT } from "./index";

const catalog = {
  "csv.title": "PhysicsLab measurement data",
  "csv.task.g": "task: find g",
  "csv.task.speed": "task: find the launch speed",
  "csv.seed": "seed: {seed}",
  "csv.noise.on": "stopwatch noise: on (sigma {sigma} s, resolution {resolution} s)",
  "csv.noise.off": "stopwatch noise: off (resolution {resolution} s)",
  "csv.tape": "tape resolution: {resolution} m",
  "csv.mystery.on": "mystery g: on",
  "csv.mystery.off": "mystery g: off",
  "csv.column.trial": "trial",
  "csv.column.height": "launch height h (m)",
  "csv.column.time": "time t (s)",
  "csv.column.timeSquared": "time squared t^2 (s^2)",
  "csv.column.range": "range R (m)",
};

export type MeasureKey = keyof typeof catalog;
export const measureT = createT(catalog);
