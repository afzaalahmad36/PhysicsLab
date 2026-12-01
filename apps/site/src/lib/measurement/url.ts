// Measure mode's own query string: enough to reproduce the readings, and nothing that reveals the
// hidden values. Parsed here, in the Measure chunk, to keep the normal visit small.
import { TASK_PRESETS, TASKS, type MeasureSetup, type Task } from "./readings";

export interface MeasureUrl extends Omit<MeasureSetup, "seed"> {
  /** Absent when the link has no usable seed. */
  seed?: number | undefined;
}

const SEED = /^\d{1,10}$/;
const MAX_SEED = 0xffffffff;

export function parseMeasureUrl(search: string): MeasureUrl {
  const query = new URLSearchParams(search);
  const seedText = query.get("seed") ?? "";
  const seed = SEED.test(seedText) ? Number(seedText) : undefined;
  const named = query.get("task") as Task;
  const task = TASKS.includes(named) ? named : "g";
  // A flag that is absent or unreadable takes the task's preset.
  const flag = (name: string, preset: boolean) => {
    const value = query.get(name);
    return value === "1" ? true : value === "0" ? false : preset;
  };
  return {
    seed: seed !== undefined && seed <= MAX_SEED ? seed : undefined,
    noise: flag("noise", TASK_PRESETS[task].noise),
    mysteryG: flag("mystery", TASK_PRESETS[task].mysteryG),
    task,
  };
}

export function serializeMeasureUrl({ seed, noise, mysteryG, task }: MeasureSetup): string {
  const query = new URLSearchParams({
    v: "1",
    mode: "measure",
    seed: String(seed),
    noise: noise ? "1" : "0",
    mystery: mysteryG ? "1" : "0",
    task,
  });
  return `?${query.toString()}`;
}
