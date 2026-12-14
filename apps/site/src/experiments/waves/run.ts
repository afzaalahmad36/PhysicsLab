// One run of the string. A wave is a field with a closed form, so nothing is integrated (ADR-003 does
// not apply; see docs/validation/waves.md). The run samples the engine at one point of the string.
import {
  fixedStringDisplacementM,
  fixedStringQuantities,
  fixedStringTransverseVelocityMps,
  travellingWaveDisplacementM,
  travellingWaveQuantities,
  travellingWaveTransverseVelocityMps,
  type FixedStringParams,
  type TravellingWaveParams,
} from "@physicslab/physics-engine";
import { PERIODS, WINDOW_M, type Mode, type Params } from "./definition";

const SAMPLES_PER_PERIOD = 50;

export interface WavesRun {
  mode: Mode;
  params: Params;
  /** The wave that is drawn (travelling) or the standing wave's fixed-string parameters. */
  travelling: TravellingWaveParams;
  fixed: FixedStringParams;
  speedMps: number;
  wavelengthM: number;
  frequencyHz: number;
  periodS: number;
  /** Standing wave: f₁. Equal to frequencyHz for a travelling wave. */
  fundamentalHz: number;
  maxTransverseSpeedMps: number;
  /** Greatest slope of the string; the model needs it well below 1. */
  maxSlope: number;
  /** The length of string that is drawn and valid, metres. */
  spanM: number;
  /** Where the graph watches the string, metres (inside the string). */
  probeM: number;
  durationS: number;
  t: Float64Array;
  yM: Float64Array;
  vMps: Float64Array;
}

export function runWaves(mode: Mode, params: Params): WavesRun {
  const shared = { tensionN: params.tensionN, linearDensityKgPerM: params.linearDensityKgPerM };
  const travelling: TravellingWaveParams = {
    ...shared,
    amplitudeM: params.amplitudeM,
    frequencyHz: params.frequencyHz,
  };
  const fixed: FixedStringParams = {
    ...shared,
    lengthM: params.lengthM,
    harmonic: params.harmonic,
    amplitudeM: params.amplitudeM,
  };
  const standing = mode === "standing";
  const spanM = standing ? params.lengthM : WINDOW_M;
  const probeM = Math.min(params.probeM, spanM);
  const fixedQ = fixedStringQuantities(fixed);
  const q = standing ? fixedQ : travellingWaveQuantities(travelling);
  const frequencyHz = standing ? fixedQ.frequencyHz : params.frequencyHz;
  const periodS = 1 / frequencyHz;
  const durationS = PERIODS * periodS;
  const count = PERIODS * SAMPLES_PER_PERIOD + 1;
  const t = new Float64Array(count);
  const yM = new Float64Array(count);
  const vMps = new Float64Array(count);
  for (let i = 0; i < count; i++) {
    const timeS = (i / (count - 1)) * durationS;
    t[i] = timeS;
    yM[i] = standing
      ? fixedStringDisplacementM(fixed, probeM, timeS)
      : travellingWaveDisplacementM(travelling, probeM, timeS);
    vMps[i] = standing
      ? fixedStringTransverseVelocityMps(fixed, probeM, timeS)
      : travellingWaveTransverseVelocityMps(travelling, probeM, timeS);
  }
  const travellingQ = travellingWaveQuantities({ ...travelling, frequencyHz });
  return {
    mode,
    params,
    travelling: standing ? { ...travelling, frequencyHz } : travelling,
    fixed,
    speedMps: q.speedMps,
    wavelengthM: q.wavelengthM,
    frequencyHz,
    periodS,
    fundamentalHz: standing ? fixedQ.fundamentalHz : frequencyHz,
    maxTransverseSpeedMps: travellingQ.maxTransverseSpeedMps,
    maxSlope: travellingQ.maxSlope,
    spanM,
    probeM,
    durationS,
    t,
    yM,
    vMps,
  };
}
