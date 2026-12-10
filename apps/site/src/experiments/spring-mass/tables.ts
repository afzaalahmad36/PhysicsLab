// Rows behind the graphs: every quarter of the undamped period.
import { periodRows } from "../../lib/lab/rows";
import type { SpringMassRun } from "./run";

const rows = (run: SpringMassRun, columns: Float64Array[]) =>
  periodRows(run, run.undampedPeriodS, run.settings.periods, 4, columns);

export const positionRows = (run: SpringMassRun) => rows(run, [run.xM]);
export const velocityRows = (run: SpringMassRun) => rows(run, [run.vMps]);
export const energyRows = (run: SpringMassRun) =>
  rows(run, [run.kineticJ, run.potentialJ, run.energyJ]);
