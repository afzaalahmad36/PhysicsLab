// Rows behind the graphs, following the exact period.
import { periodRows } from "../../lib/lab/rows";
import type { PendulumRun } from "./run";

const rows = (run: PendulumRun, perPeriod: number, columns: Float64Array[]) =>
  periodRows(run, run.exactPeriodS, run.settings.periods, perPeriod, columns);

/** Time and both angles, every quarter of the exact period. */
export const angleRows = (run: PendulumRun) => rows(run, 4, [run.thetaDeg, run.smallDeg]);

/** Time and energy, once per exact period. */
export const energyRows = (run: PendulumRun) => rows(run, 1, [run.energyJPerKg]);
