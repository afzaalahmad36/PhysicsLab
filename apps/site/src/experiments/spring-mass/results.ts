// Results as text, with units.
import { formatNumber } from "../../lib/format";
import { springMassT as t } from "../../lib/i18n/spring-mass";
import { driftChange, driftSize } from "../../lib/lab/drift";
import type { SpringMassRun } from "./run";

/**
 * "long": the motion is underdamped but its period is longer than the run, as just below critical
 * damping. A period up to twice the undamped one is always shown, so a run of one period still says T.
 */
export function periodKind(run: SpringMassRun): "period" | "long" | "none" {
  if (run.periodS === null) return "none";
  return run.periodS > Math.max(run.durationS, 2 * run.undampedPeriodS) ? "long" : "period";
}

const regimeKey = (run: SpringMassRun) =>
  run.settings.dampingKgPerS === 0 ? "undamped" : run.regime;

function periodAndFrequency(run: SpringMassRun): [string, string] {
  const kind = periodKind(run);
  if (kind !== "period") {
    return [t(kind === "none" ? "results.noOscillation" : "results.longer"), "—"];
  }
  const periodS = run.periodS as number;
  return [
    t("unit.seconds", { value: formatNumber(periodS, 3) }),
    t("unit.hertz", { value: formatNumber(1 / periodS, 3) }),
  ];
}

/** The numbers of the sentence below, for the large tiles. */
export function resultTiles(run: SpringMassRun): [string, string][] {
  const [period, frequency] = periodAndFrequency(run);
  return [
    [t("results.period"), period],
    [t("results.frequency"), frequency],
    [t("results.damping"), t(`regime.${regimeKey(run)}`)],
  ];
}

export function resultText(run: SpringMassRun): string {
  const kind = periodKind(run);
  const [period, frequency] = periodAndFrequency(run);
  const first =
    kind === "period"
      ? t("results.sentence", { period, frequency })
      : t(kind === "none" ? "results.sentenceNone" : "results.sentenceLonger");
  return `${first} ${t(`explain.${regimeKey(run)}`)}`;
}

export function energyText(run: SpringMassRun): string {
  const { energyChange, settings } = run;
  const tiny = t("results.tiny");
  const text = t("results.energy", {
    solver: t(`solver.${settings.solver}`),
    end: driftChange(energyChange.end, tiny),
    largest: driftSize(energyChange.largest, tiny),
  });
  return settings.dampingKgPerS > 0 ? `${text} ${t("results.energyDamped")}` : text;
}
