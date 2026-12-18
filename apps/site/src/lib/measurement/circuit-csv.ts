// The circuit trial table as CSV. Contains only readings and settings, never the hidden value.
import { circuitMeasureT as t } from "../i18n/circuit-measure";
import { csvText } from "./csv-table";
import { METERS, type MeasureSetup, type Meters, type Trial } from "./circuit-readings";

export function toCsv(
  setup: Pick<MeasureSetup, "seed" | "noise">,
  trials: readonly Trial[],
  meters: Meters = METERS,
): string {
  const comments = [
    t("csv.title"),
    t("csv.task"),
    t("csv.seed", { seed: setup.seed }),
    t(setup.noise ? "csv.noise.on" : "csv.noise.off", {
      sigmaV: meters.voltmeter.sigmaV,
      sigmaA: 1000 * meters.ammeter.sigmaA,
      fraction: 100 * meters.ammeter.sigmaFraction,
    }),
  ];
  const header = (["trial", "set", "voltage", "current"] as const).map((column) => t(`csv.column.${column}`));
  // toFixed always uses a dot, whatever the reader's locale.
  const rows = trials.map((trial) => [
    String(trial.number),
    trial.setVoltageV.toFixed(1),
    trial.voltageV.toFixed(2),
    (1000 * trial.currentA).toFixed(0),
  ]);
  return csvText(comments, header, rows);
}
