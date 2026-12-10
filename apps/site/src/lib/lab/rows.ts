// Rows behind a graph of a periodic motion. Evenly spaced rows would alias a swing, so they follow the
// period.
import { sampleAt } from "../playback/sample";

export function periodRows(
  run: { t: Float64Array; durationS: number },
  periodS: number,
  periods: number,
  perPeriod: number,
  columns: Float64Array[],
): number[][] {
  const count = periods * perPeriod + 1;
  return Array.from({ length: count }, (_, i) => {
    const timeS = i === count - 1 ? run.durationS : (i * periodS) / perPeriod;
    return [timeS, ...columns.map((values) => sampleAt(run.t, values, timeS))];
  });
}
