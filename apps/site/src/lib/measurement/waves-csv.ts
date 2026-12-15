// The waves trial table as CSV. Contains only readings and settings, never the hidden value.
import { wavesMeasureT as t } from "../i18n/waves-measure";
import { csvText } from "./csv-table";
import { GENERATOR, TENSION_SCALE, type Generator, type MeasureSetup, type Trial } from "./waves-readings";

export function toCsv(
  setup: Pick<MeasureSetup, "seed" | "noise">,
  trials: readonly Trial[],
  generator: Generator = GENERATOR,
): string {
  const comments = [
    t("csv.title"),
    t("csv.task"),
    t("csv.seed", { seed: setup.seed }),
    t(setup.noise ? "csv.noise.on" : "csv.noise.off", {
      sigma: generator.sigmaHz,
      resolution: generator.resolutionHz,
    }),
    t("csv.sensor", { resolution: TENSION_SCALE.resolution }),
  ];
  const header = (["trial", "tension", "length", "harmonic", "frequency", "frequencySquared"] as const).map(
    (column) => t(`csv.column.${column}`),
  );
  // toFixed always uses a dot, whatever the reader's locale.
  const rows = trials.map((trial) => [
    String(trial.number),
    trial.tensionN.toFixed(1),
    trial.lengthM.toFixed(2),
    String(trial.harmonic),
    trial.frequencyHz.toFixed(2),
    (trial.frequencyHz ** 2).toFixed(2),
  ]);
  return csvText(comments, header, rows);
}
