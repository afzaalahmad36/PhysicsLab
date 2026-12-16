// One run of the tank. The field has a closed form, so nothing is integrated (docs/validation/ripple.md).
// The run samples the engine at the probe.
import {
  rippleDisplacementM,
  ripplePoint,
  rippleQuantities,
  type RippleParams,
  type RipplePoint,
  type RippleQuantities,
} from "@physicslab/physics-engine";
import { AMPLITUDE_M, PERIODS, type Params } from "./definition";

const SAMPLES_PER_PERIOD = 50;

export interface RippleRun extends RippleQuantities {
  wave: RippleParams;
  probe: RipplePoint;
  durationS: number;
  t: Float64Array;
  /** The water's height at the probe, millimetres. */
  yMm: Float64Array;
}

export function runRipple(params: Params): RippleRun {
  const wave: RippleParams = {
    separationM: params.separationCm / 100,
    wavelengthM: params.wavelengthCm / 100,
    frequencyHz: params.frequencyHz,
    amplitudeM: AMPLITUDE_M,
    phaseRad: (params.phaseDeg * Math.PI) / 180,
  };
  const xM = params.probeXCm / 100;
  const yM = params.probeYCm / 100;
  const quantities = rippleQuantities(wave);
  const durationS = PERIODS * quantities.periodS;
  const count = PERIODS * SAMPLES_PER_PERIOD + 1;
  const t = new Float64Array(count);
  const yMm = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const timeS = (i / (count - 1)) * durationS;
    t[i] = timeS;
    yMm[i] = rippleDisplacementM(wave, xM, yM, timeS) * 1000;
  }
  return { ...quantities, wave, probe: ripplePoint(wave, xM, yM), durationS, t, yMm };
}
