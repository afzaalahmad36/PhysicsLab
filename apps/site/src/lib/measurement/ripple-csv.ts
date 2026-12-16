// The ripple tank trial table as CSV. Contains only readings and settings, never the hidden value.
import { rippleMeasureT as t } from "../i18n/ripple-measure";
import { csvText } from "./csv-table";
import { pathsFor } from "./ripple-points";
import { TAPE_X, type MeasureSetup, type TapeX, type Trial } from "./ripple-readings";

const cm = (valueM: number, decimals: number) => (100 * valueM).toFixed(decimals);

export function toCsv(
  setup: Pick<MeasureSetup, "seed" | "noise">,
  trials: readonly Trial[],
  tape: TapeX = TAPE_X,
): string {
  const comments = [
    t("csv.title"),
    t("csv.task"),
    t("csv.seed", { seed: setup.seed }),
    t(setup.noise ? "csv.noise.on" : "csv.noise.off", {
      sigma: 1000 * tape.sigmaM,
      resolution: 1000 * tape.resolutionM,
    }),
  ];
  const header = (
    ["trial", "order", "separation", "distance", "x", "r1", "r2", "pathDifference"] as const
  ).map((column) => t(`csv.column.${column}`));
  // toFixed always uses a dot, whatever the reader's locale.
  const rows = trials.map((trial) => {
    const paths = pathsFor(trial);
    return [
      String(trial.number),
      String(trial.order),
      cm(trial.separationM, 1),
      cm(trial.distanceM, 0),
      cm(trial.xM, 1),
      cm(paths.distance1M, 3),
      cm(paths.distance2M, 3),
      cm(paths.pathDifferenceM, 3),
    ];
  });
  return csvText(comments, header, rows);
}
