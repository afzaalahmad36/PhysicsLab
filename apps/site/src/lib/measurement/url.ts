// Measure mode's own query string: enough to reproduce the readings, and nothing that reveals the
// hidden values. Parsed here, in the Measure chunk, to keep the normal visit small.
import { TASKS, type MeasureSetup, type Task } from "./readings";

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
  const task = query.get("task") as Task;
  return {
    seed: seed !== undefined && seed <= MAX_SEED ? seed : undefined,
    // Noise is on and mystery g off unless the link says otherwise.
    noise: query.get("noise") !== "0",
    mysteryG: query.get("mystery") === "1",
    task: TASKS.includes(task) ? task : "g",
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
