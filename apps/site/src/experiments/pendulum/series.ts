// How the two pendulums are told apart, in the scene and in the graph.
import { pendulumT as t } from "../../lib/i18n/pendulum";
import type { Solver } from "./definition";

export const SERIES = {
  full: { color: "#0b57a4", dash: [] as number[] },
  small: { color: "#a34700", dash: [8, 5] },
};

export function seriesLabels(solver: Solver) {
  return {
    full:
      solver === "analytical"
        ? t("series.formulaChosen")
        : t("series.full", { solver: t(`solver.${solver}`) }),
    small: t("series.small"),
  };
}
