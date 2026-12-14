// The spring-mass trial table as CSV. Contains only readings and settings, never the hidden values.
import { springMassMeasureT as t } from "../i18n/spring-mass-measure";
import { csvText } from "./csv-table";
import { INSTRUMENTS, type Instruments } from "./instruments";
import { MASS_SCALE, periodOf, type MeasureSetup, type Trial } from "./spring-mass-readings";

export function toCsv(
  setup: Pick<MeasureSetup, "seed" | "noise" | "springMass">,
  trials: readonly Trial[],
  { stopwatch }: Instruments = INSTRUMENTS,
): string {
  const comments = [
    t("csv.title"),
    t("csv.task"),
    t("csv.seed", { seed: setup.seed }),
    t(setup.noise ? "csv.noise.on" : "csv.noise.off", {
      sigma: stopwatch.sigmaS,
      resolution: stopwatch.resolutionS,
    }),
    t("csv.balance", { resolution: MASS_SCALE.resolution }),
    t(setup.springMass ? "csv.spring.on" : "csv.spring.off"),
  ];
  const header = (
    ["trial", "mass", "amplitude", "oscillations", "total", "period", "periodSquared"] as const
  ).map((column) => t(`csv.column.${column}`));

  // toFixed always uses a dot, whatever the reader's locale.
  const rows = trials.map((trial) => [
    String(trial.number),
    trial.massKg.toFixed(3),
    trial.amplitudeM.toFixed(2),
    String(trial.oscillations),
    trial.totalTimeS.toFixed(2),
    periodOf(trial).toFixed(4),
    (periodOf(trial) ** 2).toFixed(4),
  ]);
  return csvText(comments, header, rows);
}
