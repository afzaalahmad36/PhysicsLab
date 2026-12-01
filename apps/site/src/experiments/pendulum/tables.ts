// Rows behind the graphs. Evenly spaced rows would alias a swing, so they follow the exact period.
import { sampleAt } from "../../lib/playback/sample";
import type { PendulumRun } from "./run";

function rows(run: PendulumRun, perPeriod: number, columns: Float64Array[]): number[][] {
  const count = run.settings.periods * perPeriod + 1;
  return Array.from({ length: count }, (_, i) => {
    const timeS = i === count - 1 ? run.durationS : (i * run.exactPeriodS) / perPeriod;
    return [timeS, ...columns.map((values) => sampleAt(run.t, values, timeS))];
  });
}

/** Time and both angles, every quarter of the exact period. */
export const angleRows = (run: PendulumRun) => rows(run, 4, [run.thetaDeg, run.smallDeg]);

/** Time and energy, once per exact period. */
export const energyRows = (run: PendulumRun) => rows(run, 1, [run.energyJPerKg]);
