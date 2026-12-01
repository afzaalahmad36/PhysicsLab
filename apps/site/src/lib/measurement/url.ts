// Measure mode's own query string: enough to reproduce the readings, and nothing that reveals the
// hidden values. Parsed here, in the Measure chunk, to keep the normal visit small.
import { flagText, measureQuery, parseFlag, parseSeed } from "./query";
import { TASK_PRESETS, TASKS, type MeasureSetup, type Task } from "./readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  const named = query.get("task") as Task;
  const task = TASKS.includes(named) ? named : "g";
  return {
    seed: parseSeed(query),
    noise: parseFlag(query, "noise", TASK_PRESETS[task].noise),
    mysteryG: parseFlag(query, "mystery", TASK_PRESETS[task].mysteryG),
    task,
  };
}

export function serializeMeasureUrl({ seed, noise, mysteryG, task }: MeasureSetup): string {
  return measureQuery({
    seed: String(seed),
    noise: flagText(noise),
    mystery: flagText(mysteryG),
    task,
  });
}
