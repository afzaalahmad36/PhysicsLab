// Transverse waves on a string, in closed form. See docs/validation/waves.md. The string is a field,
// not a handful of state variables, so nothing is integrated: y(x, t) is a pure function of its
// arguments, and the same inputs always give the same value.

export interface StringParams {
  /** Tension T, newtons. */
  tensionN: number;
  /** Mass per metre μ, kg/m. */
  linearDensityKgPerM: number;
}

export interface TravellingWaveParams extends StringParams {
  /** A, metres. Zero or more. */
  amplitudeM: number;
  /** f, hertz. */
  frequencyHz: number;
  /** φ: the phase at x = 0, t = 0. Default 0. */
  phaseRad?: number;
  /** +1 towards +x (default), −1 towards −x. */
  direction?: 1 | -1;
}

export interface FixedStringParams extends StringParams {
  /** L, metres. */
  lengthM: number;
  /** n = 1, 2, 3, …: 1 is the fundamental. */
  harmonic: number;
  /** B: the amplitude of the antinodes, metres. Zero or more. */
  amplitudeM: number;
}

function assertPositive(value: number, name: string): void {
  if (!(Number.isFinite(value) && value > 0)) throw new RangeError(`${name} must be positive`);
}

function assertString({ tensionN, linearDensityKgPerM }: StringParams): void {
  assertPositive(tensionN, "tensionN");
  assertPositive(linearDensityKgPerM, "linearDensityKgPerM");
}

function assertAmplitude(amplitudeM: number): void {
  if (!(Number.isFinite(amplitudeM) && amplitudeM >= 0)) {
    throw new RangeError("amplitudeM must be zero or more");
  }
}

function assertTravelling(p: TravellingWaveParams): void {
  assertString(p);
  assertPositive(p.frequencyHz, "frequencyHz");
  assertAmplitude(p.amplitudeM);
  if (!Number.isFinite(p.phaseRad ?? 0)) throw new RangeError("phaseRad must be a finite number");
}

function assertFixed(p: FixedStringParams): void {
  assertString(p);
  assertPositive(p.lengthM, "lengthM");
  assertAmplitude(p.amplitudeM);
  if (!(Number.isInteger(p.harmonic) && p.harmonic >= 1)) {
    throw new RangeError("harmonic must be a whole number, 1 or more");
  }
}

/** v = √(T/μ) */
export function stringWaveSpeedMps(tensionN: number, linearDensityKgPerM: number): number {
  assertString({ tensionN, linearDensityKgPerM });
  return Math.sqrt(tensionN / linearDensityKgPerM);
}

export interface TravellingWaveQuantities {
  speedMps: number;
  /** λ = v/f */
  wavelengthM: number;
  /** k = 2π/λ */
  waveNumberRadPerM: number;
  /** ω = 2πf */
  angularFrequencyRadPerS: number;
  /** 1/f */
  periodS: number;
  /** A ω: the greatest speed of a point of the string, which is not the wave speed. */
  maxTransverseSpeedMps: number;
  /** A k: the greatest slope of the string. The model assumes it is much smaller than 1. */
  maxSlope: number;
}

export function travellingWaveQuantities(p: TravellingWaveParams): TravellingWaveQuantities {
  assertTravelling(p);
  const speedMps = stringWaveSpeedMps(p.tensionN, p.linearDensityKgPerM);
  const wavelengthM = speedMps / p.frequencyHz;
  const waveNumberRadPerM = (2 * Math.PI) / wavelengthM;
  const angularFrequencyRadPerS = 2 * Math.PI * p.frequencyHz;
  return {
    speedMps,
    wavelengthM,
    waveNumberRadPerM,
    angularFrequencyRadPerS,
    periodS: 1 / p.frequencyHz,
    maxTransverseSpeedMps: p.amplitudeM * angularFrequencyRadPerS,
    maxSlope: p.amplitudeM * waveNumberRadPerM,
  };
}

/** y = A sin(kx − dωt + φ), with d = +1 towards +x and −1 towards −x. */
function travellingPhase(p: TravellingWaveParams, xM: number, tS: number) {
  const { waveNumberRadPerM, angularFrequencyRadPerS } = travellingWaveQuantities(p);
  const direction = p.direction ?? 1;
  return {
    phase: waveNumberRadPerM * xM - direction * angularFrequencyRadPerS * tS + (p.phaseRad ?? 0),
    angularFrequencyRadPerS,
    direction,
  };
}

/** y(x, t) of a wave travelling along an unlimited string, metres. */
export function travellingWaveDisplacementM(p: TravellingWaveParams, xM: number, tS: number): number {
  return p.amplitudeM * Math.sin(travellingPhase(p, xM, tS).phase);
}

/** ∂y/∂t, m/s. */
export function travellingWaveTransverseVelocityMps(
  p: TravellingWaveParams,
  xM: number,
  tS: number,
): number {
  const { phase, angularFrequencyRadPerS, direction } = travellingPhase(p, xM, tS);
  return -direction * p.amplitudeM * angularFrequencyRadPerS * Math.cos(phase);
}

export interface FixedStringQuantities {
  speedMps: number;
  /** λ_n = 2L/n */
  wavelengthM: number;
  /** f_n = n v / (2L) */
  frequencyHz: number;
  /** f_1 = v / (2L) */
  fundamentalHz: number;
  periodS: number;
  /** x = jL/n, j = 0 … n: the two ends included. */
  nodesM: number[];
  /** x = (2j + 1)L/(2n), j = 0 … n − 1. */
  antinodesM: number[];
}

export function fixedStringQuantities(p: FixedStringParams): FixedStringQuantities {
  assertFixed(p);
  const speedMps = stringWaveSpeedMps(p.tensionN, p.linearDensityKgPerM);
  const fundamentalHz = speedMps / (2 * p.lengthM);
  const frequencyHz = p.harmonic * fundamentalHz;
  return {
    speedMps,
    wavelengthM: (2 * p.lengthM) / p.harmonic,
    frequencyHz,
    fundamentalHz,
    periodS: 1 / frequencyHz,
    nodesM: Array.from({ length: p.harmonic + 1 }, (_, j) => (j * p.lengthM) / p.harmonic),
    antinodesM: Array.from(
      { length: p.harmonic },
      (_, j) => ((2 * j + 1) * p.lengthM) / (2 * p.harmonic),
    ),
  };
}

function assertOnString(xM: number, lengthM: number): void {
  if (!(Number.isFinite(xM) && xM >= 0 && xM <= lengthM)) {
    throw new RangeError("xM must be on the string, from 0 to lengthM");
  }
}

/** y_n(x, t) = B sin(nπx/L) cos(2π f_n t) on a string fixed at both ends, metres. */
export function fixedStringDisplacementM(p: FixedStringParams, xM: number, tS: number): number {
  assertFixed(p);
  assertOnString(xM, p.lengthM);
  const { frequencyHz } = fixedStringQuantities(p);
  return (
    p.amplitudeM *
    Math.sin((p.harmonic * Math.PI * xM) / p.lengthM) *
    Math.cos(2 * Math.PI * frequencyHz * tS)
  );
}

/** ∂y/∂t, m/s. */
export function fixedStringTransverseVelocityMps(
  p: FixedStringParams,
  xM: number,
  tS: number,
): number {
  assertFixed(p);
  assertOnString(xM, p.lengthM);
  const omega = 2 * Math.PI * fixedStringQuantities(p).frequencyHz;
  return (
    -p.amplitudeM *
    omega *
    Math.sin((p.harmonic * Math.PI * xM) / p.lengthM) *
    Math.sin(omega * tS)
  );
}
