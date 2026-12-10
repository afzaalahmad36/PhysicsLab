// Results as text, with units.
import { formatNumber } from "../../lib/format";
import { pendulumT as t } from "../../lib/i18n/pendulum";
import { driftChange, driftSize } from "../../lib/lab/drift";
import type { PendulumRun } from "./run";

/** The three numbers of the sentence below, for the large tiles. */
export const periodTiles = (run: PendulumRun): [string, string][] => [
  [t("results.exact"), t("unit.seconds", { value: formatNumber(run.exactPeriodS, 3) })],
  [t("results.small"), t("unit.seconds", { value: formatNumber(run.smallPeriodS, 3) })],
  [
    t("results.difference"),
    t("unit.percent", { value: formatNumber((run.exactPeriodS / run.smallPeriodS - 1) * 100, 2) }),
  ],
];

export function periodText(run: PendulumRun): string {
  const ratio = run.exactPeriodS / run.smallPeriodS;
  const key = run.settings.dampingPerS > 0 ? "results.periodsUndamped" : "results.periods";
  return t(key, {
    exact: formatNumber(run.exactPeriodS, 3),
    small: formatNumber(run.smallPeriodS, 3),
    percent: formatNumber((ratio - 1) * 100, 2),
    ratio: formatNumber(ratio, 4),
  });
}

export const formatChange = (change: number): string => driftChange(change, t("results.tiny"));

export function energyText(run: PendulumRun): string | null {
  const { energyChange, settings } = run;
  if (!energyChange) return null;
  const text = t("results.energy", {
    solver: t(`solver.${settings.solver}`),
    end: formatChange(energyChange.end),
    largest: driftSize(energyChange.largest, t("results.tiny")),
  });
  return settings.dampingPerS > 0 ? `${text} ${t("results.energyDamped")}` : text;
}

/**
 * Released from rest below 90° the bob cannot reach the top, so passing it means the solver added
 * energy.
 */
export const spinText = (run: PendulumRun): string | null =>
  run.maxAbsDeg > 180 ? t("results.spun") : null;

export { formatStepMs } from "../../lib/lab/step";
