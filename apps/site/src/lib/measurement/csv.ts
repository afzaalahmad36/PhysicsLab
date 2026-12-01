// The trial table as CSV: comment lines with the settings, a header with units, dot decimals.
// Contains only readings and settings, never the hidden true values.
import { measureT } from "../i18n/measure";
import { INSTRUMENTS, type Instruments } from "./instruments";
import type { MeasureSetup, Trial } from "./readings";

export function toCsv(
  setup: MeasureSetup,
  trials: readonly Trial[],
  { stopwatch, tape }: Instruments = INSTRUMENTS,
): string {
  const comments = [
    measureT("csv.title"),
    measureT(`csv.task.${setup.task}`),
    measureT("csv.seed", { seed: setup.seed }),
    measureT(setup.noise ? "csv.noise.on" : "csv.noise.off", {
      sigma: stopwatch.sigmaS,
      resolution: stopwatch.resolutionS,
    }),
    measureT("csv.tape", { resolution: tape.resolutionM }),
    measureT(setup.mysteryG ? "csv.mystery.on" : "csv.mystery.off"),
  ].map((line) => `# ${line}`);

  const header = (["trial", "height", "time", "timeSquared", "range"] as const)
    .map((column) => measureT(`csv.column.${column}`))
    .join(",");

  // toFixed always uses a dot, whatever the reader's locale.
  const rows = trials.map((trial) =>
    [
      String(trial.number),
      trial.heightM.toFixed(2),
      trial.timeS.toFixed(2),
      (trial.timeS * trial.timeS).toFixed(4),
      trial.rangeM.toFixed(2),
    ].join(","),
  );

  return [...comments, header, ...rows].join("\n") + "\n";
}
