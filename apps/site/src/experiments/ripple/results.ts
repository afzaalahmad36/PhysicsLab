// Results as text, with units.
import { formatNumber } from "../../lib/format";
import { rippleT as t } from "../../lib/i18n/ripple";
import type { RippleRun } from "./run";

/** How close to a whole or half number of cycles the probe counts as on a line. */
export const LINE_TOLERANCE_CYCLES = 0.05;

export type ProbeKind = "maximum" | "minimum" | "between";

export function probeKind(cycles: number): ProbeKind {
  const fromWhole = Math.abs(cycles - Math.round(cycles));
  if (fromWhole <= LINE_TOLERANCE_CYCLES) return "maximum";
  if (fromWhole >= 0.5 - LINE_TOLERANCE_CYCLES) return "minimum";
  return "between";
}

const difference = (run: RippleRun) =>
  t("unit.centimetres", { value: formatNumber(run.probe.pathDifferenceM * 100, 2) });
const wavelengths = (run: RippleRun) =>
  formatNumber(run.probe.pathDifferenceM / run.wave.wavelengthM, 2);

/** The numbers of the sentence below, for the large tiles. */
export function resultTiles(run: RippleRun): [string, string][] {
  return [
    [t("results.pathDifference"), difference(run)],
    [t("results.inWavelengths"), wavelengths(run)],
    [t("results.nodalLines"), String(run.nodalPathDifferencesM.length)],
  ];
}

export function resultText(run: RippleRun): string {
  return t(`results.${probeKind(run.probe.phaseDifferenceCycles)}`, {
    speed: t("unit.centimetresPerSecond", { value: formatNumber(run.speedMps * 100, 2) }),
    difference: difference(run),
    wavelengths: wavelengths(run),
    lines: run.nodalPathDifferencesM.length,
  });
}
