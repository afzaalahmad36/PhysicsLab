// Every computed number on the ripple tank theory page comes from here, and from the engine.
import {
  rippleLineXM,
  ripplePoint,
  rippleQuantities,
  type RippleParams,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";

/**
 * Chosen so that it gives away neither a prediction (the questions use other wavelengths) nor a hidden
 * value of Measure mode (this wavelength is outside its range).
 */
export const WORKED_EXAMPLE = {
  separationM: 0.12,
  wavelengthM: 0.035,
  frequencyHz: 2,
  xM: 0.08,
  yM: 0.15,
  screenM: 0.5,
};

/** Unrounded values, in the units shown on the page (centimetres unless named). */
export function workedExampleNumbers() {
  const { separationM, wavelengthM, frequencyHz, xM, yM, screenM } = WORKED_EXAMPLE;
  const wave: RippleParams = { separationM, wavelengthM, frequencyHz, amplitudeM: 0.002 };
  const q = rippleQuantities(wave);
  const point = ripplePoint(wave, xM, yM);
  // The first antinodal line on source 2's side has r2 - r1 = -wavelength.
  const exactM = rippleLineXM(separationM, -wavelengthM, screenM);
  const schoolM = (wavelengthM * screenM) / separationM;
  return {
    speed: 100 * q.speedMps,
    antinodal: q.antinodalPathDifferencesM.length,
    nodal: q.nodalPathDifferencesM.length,
    distanceOne: 100 * point.distance1M,
    distanceTwo: 100 * point.distance2M,
    difference: 100 * point.pathDifferenceM,
    cycles: point.phaseDifferenceCycles,
    angle: (Math.asin(wavelengthM / separationM) * 180) / Math.PI,
    exact: 100 * exactM,
    school: 100 * schoolM,
    low: 100 * (1 - schoolM / exactM),
  };
}

const DECIMALS: Record<keyof ReturnType<typeof workedExampleNumbers>, number> = {
  speed: 1,
  antinodal: 0,
  nodal: 0,
  distanceOne: 2,
  distanceTwo: 2,
  difference: 2,
  cycles: 2,
  angle: 1,
  exact: 2,
  school: 2,
  low: 1,
};

/** The `{{name}}` placeholders of the page. */
export function rippleTheoryValues(): Record<string, string> {
  const { separationM, wavelengthM, frequencyHz, xM, yM, screenM } = WORKED_EXAMPLE;
  const inCm = (valueM: number) => String(Number((100 * valueM).toFixed(2)));
  return {
    separation: inCm(separationM),
    wavelength: inCm(wavelengthM),
    frequency: String(frequencyHz),
    pointX: inCm(xM),
    pointY: inCm(yM),
    screen: inCm(screenM),
    ...Object.fromEntries(
      Object.entries(workedExampleNumbers()).map(([name, value]) => [
        name,
        formatNumber(value, DECIMALS[name as keyof typeof DECIMALS]),
      ]),
    ),
  };
}
