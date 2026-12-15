// Every computed number on the waves theory page comes from here, and from the engine.
import {
  fixedStringQuantities,
  travellingWaveQuantities,
  type FixedStringParams,
  type TravellingWaveParams,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";

/**
 * Chosen so that it gives away neither a prediction (T and mu differ from the questions') nor a hidden
 * value of Measure mode (this mass per metre is outside its range and off its grid).
 */
export const WORKED_EXAMPLE = {
  tensionN: 40,
  linearDensityKgPerM: 0.0073,
  frequencyHz: 50,
  amplitudeM: 0.005,
  lengthM: 1.2,
};

/** Unrounded values, in the units shown on the page. */
export function workedExampleNumbers() {
  const { tensionN, linearDensityKgPerM, frequencyHz, amplitudeM, lengthM } = WORKED_EXAMPLE;
  const travelling: TravellingWaveParams = { tensionN, linearDensityKgPerM, frequencyHz, amplitudeM };
  const fixed = (harmonic: number): FixedStringParams => ({
    tensionN,
    linearDensityKgPerM,
    lengthM,
    harmonic,
    amplitudeM,
  });
  const q = travellingWaveQuantities(travelling);
  const first = fixedStringQuantities(fixed(1));
  const third = fixedStringQuantities(fixed(3));
  return {
    speed: q.speedMps,
    wavelength: q.wavelengthM,
    waveNumber: q.waveNumberRadPerM,
    omega: q.angularFrequencyRadPerS,
    pointSpeed: q.maxTransverseSpeedMps,
    slope: q.maxSlope,
    fundamental: first.frequencyHz,
    fundamentalWavelength: first.wavelengthM,
    third: third.frequencyHz,
    thirdWavelength: third.wavelengthM,
  };
}

const DECIMALS: Record<keyof ReturnType<typeof workedExampleNumbers>, number> = {
  speed: 2,
  wavelength: 3,
  waveNumber: 3,
  omega: 2,
  pointSpeed: 3,
  slope: 3,
  fundamental: 2,
  fundamentalWavelength: 2,
  third: 2,
  thirdWavelength: 2,
};

/** The `{{name}}` placeholders of the page. */
export function wavesTheoryValues(): Record<string, string> {
  const { tensionN, linearDensityKgPerM, frequencyHz, amplitudeM, lengthM } = WORKED_EXAMPLE;
  return {
    tension: String(tensionN),
    density: String(linearDensityKgPerM),
    frequency: String(frequencyHz),
    amplitude: String(amplitudeM),
    length: String(lengthM),
    ...Object.fromEntries(
      Object.entries(workedExampleNumbers()).map(([name, value]) => [
        name,
        formatNumber(value, DECIMALS[name as keyof typeof DECIMALS]),
      ]),
    ),
  };
}
