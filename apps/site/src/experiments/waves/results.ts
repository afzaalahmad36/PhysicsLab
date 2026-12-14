// Results as text, with units.
import { formatNumber } from "../../lib/format";
import { wavesT as t } from "../../lib/i18n/waves";
import type { WavesRun } from "./run";

/** The slope above which "the string is nearly flat" stops being true (docs/validation/waves.md). */
export const MAX_SMALL_SLOPE = 0.3;

export const steep = (run: WavesRun) => run.maxSlope > MAX_SMALL_SLOPE;

const speed = (run: WavesRun) => t("unit.metresPerSecond", { value: formatNumber(run.speedMps, 3) });
const wavelength = (run: WavesRun) => t("unit.metres", { value: formatNumber(run.wavelengthM, 3) });
const frequency = (run: WavesRun) => t("unit.hertz", { value: formatNumber(run.frequencyHz, 3) });

/** The numbers of the sentence below, for the large tiles. */
export function resultTiles(run: WavesRun): [string, string][] {
  return [
    [t("results.speed"), speed(run)],
    [t("results.wavelength"), wavelength(run)],
    [t("results.frequency"), frequency(run)],
  ];
}

export function resultText(run: WavesRun): string {
  const values = { speed: speed(run), wavelength: wavelength(run), frequency: frequency(run) };
  if (run.mode === "travelling") return t("results.travelling", values);
  return t("results.standing", {
    ...values,
    n: run.params.harmonic,
    nodes: run.params.harmonic + 1,
    antinodes: run.params.harmonic,
    fundamental: t("unit.hertz", { value: formatNumber(run.fundamentalHz, 3) }),
  });
}

/** Empty unless the small-slope assumption fails. */
export function slopeText(run: WavesRun): string {
  return steep(run) ? t("results.steep", { slope: formatNumber(run.maxSlope, 2) }) : "";
}
