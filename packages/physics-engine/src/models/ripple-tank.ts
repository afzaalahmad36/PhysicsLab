// Two coherent point sources in a ripple tank, in closed form. See docs/validation/ripple.md. The surface
// is a field, so nothing is integrated: every value is a pure function of its arguments.

/** Radius of a source's core, metres: inside it the height does not rise any further. */
export const RIPPLE_CORE_RADIUS_M = 0.005;

export interface RippleParams {
  /** d, metres. Source 1 is at x = −d/2, source 2 at x = +d/2, both at y = 0. */
  separationM: number;
  /** λ, metres. */
  wavelengthM: number;
  /** f, hertz. */
  frequencyHz: number;
  /** A: the height of one source's wave in its core, metres. Zero or more. */
  amplitudeM: number;
  /** φ: how far source 2 leads source 1. Default 0. */
  phaseRad?: number;
}

function assertPositive(value: number, name: string): void {
  if (!(Number.isFinite(value) && value > 0)) throw new RangeError(`${name} must be positive`);
}

function assertFinite(value: number, name: string): void {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be a finite number`);
}

function assertRipple(p: RippleParams): void {
  assertPositive(p.separationM, "separationM");
  assertPositive(p.wavelengthM, "wavelengthM");
  assertPositive(p.frequencyHz, "frequencyHz");
  if (!(Number.isFinite(p.amplitudeM) && p.amplitudeM >= 0)) {
    throw new RangeError("amplitudeM must be zero or more");
  }
  assertFinite(p.phaseRad ?? 0, "phaseRad");
}

export interface RippleQuantities {
  /** v = fλ */
  speedMps: number;
  /** 1/f */
  periodS: number;
  /** Δ of each line where the two waves arrive opposite, rising. Only |Δ| < d. */
  nodalPathDifferencesM: number[];
  /** Δ of each line where the two waves arrive in step, rising. Only |Δ| < d. */
  antinodalPathDifferencesM: number[];
}

/** Every (m + offset)λ strictly between −d and d. */
function linesM(separationM: number, wavelengthM: number, offsetCycles: number): number[] {
  // The margin keeps a line that lies exactly on |Δ| = d (not a curve) out despite rounding.
  const limit = separationM / wavelengthM - 1e-9;
  const lines: number[] = [];
  for (let m = Math.ceil(-limit - offsetCycles); m + offsetCycles <= limit; m++) {
    lines.push((m + offsetCycles) * wavelengthM);
  }
  return lines;
}

export function rippleQuantities(p: RippleParams): RippleQuantities {
  assertRipple(p);
  const phaseCycles = (p.phaseRad ?? 0) / (2 * Math.PI);
  return {
    speedMps: p.frequencyHz * p.wavelengthM,
    periodS: 1 / p.frequencyHz,
    nodalPathDifferencesM: linesM(p.separationM, p.wavelengthM, 0.5 - phaseCycles),
    antinodalPathDifferencesM: linesM(p.separationM, p.wavelengthM, -phaseCycles),
  };
}

export interface RipplePoint {
  /** r₁ and r₂, metres. */
  distance1M: number;
  distance2M: number;
  /** Δ = r₂ − r₁ */
  pathDifferenceM: number;
  /** Δ/λ + φ/2π: a whole number is in step, a half number opposite. */
  phaseDifferenceCycles: number;
  /** y(t) = sinPartM cos ωt − cosPartM sin ωt. Neither part depends on time. */
  sinPartM: number;
  cosPartM: number;
  /** ⟨y²⟩ over one period, m². */
  meanSquareM2: number;
}

export function ripplePoint(p: RippleParams, xM: number, yM: number): RipplePoint {
  assertRipple(p);
  assertFinite(xM, "xM");
  assertFinite(yM, "yM");
  const phaseRad = p.phaseRad ?? 0;
  const k = (2 * Math.PI) / p.wavelengthM;
  const distance1M = Math.hypot(xM + p.separationM / 2, yM);
  const distance2M = Math.hypot(xM - p.separationM / 2, yM);
  const a1 = p.amplitudeM * Math.sqrt(RIPPLE_CORE_RADIUS_M / Math.max(distance1M, RIPPLE_CORE_RADIUS_M));
  const a2 = p.amplitudeM * Math.sqrt(RIPPLE_CORE_RADIUS_M / Math.max(distance2M, RIPPLE_CORE_RADIUS_M));
  const sinPartM = a1 * Math.sin(k * distance1M) + a2 * Math.sin(k * distance2M + phaseRad);
  const cosPartM = a1 * Math.cos(k * distance1M) + a2 * Math.cos(k * distance2M + phaseRad);
  const pathDifferenceM = distance2M - distance1M;
  return {
    distance1M,
    distance2M,
    pathDifferenceM,
    phaseDifferenceCycles: pathDifferenceM / p.wavelengthM + phaseRad / (2 * Math.PI),
    sinPartM,
    cosPartM,
    meanSquareM2: (sinPartM * sinPartM + cosPartM * cosPartM) / 2,
  };
}

/** y(x, y, t), metres. */
export function rippleDisplacementM(p: RippleParams, xM: number, yM: number, tS: number): number {
  assertFinite(tS, "tS");
  const { sinPartM, cosPartM } = ripplePoint(p, xM, yM);
  const phase = 2 * Math.PI * p.frequencyHz * tS;
  return sinPartM * Math.cos(phase) - cosPartM * Math.sin(phase);
}

/** x of the line r₂ − r₁ = Δ at the height y: one branch of a hyperbola. */
export function rippleLineXM(separationM: number, pathDifferenceM: number, yM: number): number {
  assertPositive(separationM, "separationM");
  assertFinite(yM, "yM");
  if (!(Math.abs(pathDifferenceM) < separationM)) {
    throw new RangeError("pathDifferenceM must be smaller in size than separationM");
  }
  const a = Math.abs(pathDifferenceM) / 2;
  const bSquared = (separationM / 2) ** 2 - a * a;
  return -Math.sign(pathDifferenceM) * a * Math.sqrt(1 + (yM * yM) / bSquared);
}
