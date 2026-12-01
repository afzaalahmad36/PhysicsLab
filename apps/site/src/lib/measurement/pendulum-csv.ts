// The pendulum trial table as CSV. Contains only readings and settings, never the hidden values.
// Amplitude and N are columns, so one file can hold runs at two amplitudes.
import { measureT } from "../i18n/pendulum-measure";
import { csvText } from "./csv-table";
import { INSTRUMENTS, type Instruments } from "./instruments";
import { LENGTH_SCALE, periodOf, type MeasureSetup, type Trial } from "./pendulum-readings";

export function toCsv(
  setup: Pick<MeasureSetup, "seed" | "noise" | "mysteryG">,
  trials: readonly Trial[],
  { stopwatch }: Instruments = INSTRUMENTS,
): string {
  const comments = [
    measureT("csv.title"),
    measureT("csv.task"),
    measureT("csv.seed", { seed: setup.seed }),
    measureT(setup.noise ? "csv.noise.on" : "csv.noise.off", {
      sigma: stopwatch.sigmaS,
      resolution: stopwatch.resolutionS,
    }),
    measureT("csv.ruler", { resolution: LENGTH_SCALE.resolution }),
    measureT(setup.mysteryG ? "csv.mystery.on" : "csv.mystery.off"),
  ];
  const header = (
    ["trial", "length", "amplitude", "oscillations", "total", "period", "periodSquared"] as const
  ).map((column) => measureT(`csv.column.${column}`));

  // toFixed always uses a dot, whatever the reader's locale.
  const rows = trials.map((trial) => [
    String(trial.number),
    trial.lengthM.toFixed(3),
    String(trial.amplitudeDeg),
    String(trial.oscillations),
    trial.totalTimeS.toFixed(2),
    periodOf(trial).toFixed(4),
    (periodOf(trial) ** 2).toFixed(4),
  ]);
  return csvText(comments, header, rows);
}
