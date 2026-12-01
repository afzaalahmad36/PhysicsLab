// Ordinary least-squares line fit and the quantities derived from its slope
// (docs/validation/measurement.md).

export interface LineFit {
  ok: true;
  n: number;
  slope: number;
  intercept: number;
  slopeSe: number;
  interceptSe: number;
  r2: number;
  residuals: number[];
}

/** Why no line was fitted. The UI turns each into a message; nothing ever becomes NaN. */
export type FitProblem = "mismatched" | "notFinite" | "tooFewX" | "noYVariation";

export type FitResult = LineFit | { ok: false; problem: FitProblem };

const MIN_DISTINCT_X = 3;

export function fitLine(x: readonly number[], y: readonly number[]): FitResult {
  const fail = (problem: FitProblem): FitResult => ({ ok: false, problem });
  if (x.length !== y.length) return fail("mismatched");
  if (![...x, ...y].every(Number.isFinite)) return fail("notFinite");
  if (new Set(x).size < MIN_DISTINCT_X) return fail("tooFewX");
  if (new Set(y).size < 2) return fail("noYVariation");

  const n = x.length;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  x.forEach((value, i) => {
    const dx = value - meanX;
    const dy = (y[i] as number) - meanY;
    sxx += dx * dx;
    sxy += dx * dy;
    syy += dy * dy;
  });
  // Values that differ only by rounding residue have no usable spread.
  if (!(sxx > 0)) return fail("tooFewX");
  if (!(syy > 0)) return fail("noYVariation");

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const residuals = x.map((value, i) => (y[i] as number) - (slope * value + intercept));
  const sse = residuals.reduce((total, r) => total + r * r, 0);
  const variance = sse / (n - 2);
  return {
    ok: true,
    n,
    slope,
    intercept,
    slopeSe: Math.sqrt(variance / sxx),
    interceptSe: Math.sqrt(variance * (1 / n + (meanX * meanX) / sxx)),
    r2: 1 - sse / syy,
    residuals,
  };
}

export interface Estimate {
  value: number;
  uncertainty: number;
}

/**
 * value = factor / slope, with Δvalue = value · Δslope / slope. null when the slope is not
 * positive, which no physical setup gives.
 */
export function fromInverseSlope(factor: number, fit: LineFit): Estimate | null {
  if (!(fit.slope > 0)) return null;
  const value = factor / fit.slope;
  return { value, uncertainty: (value * fit.slopeSe) / fit.slope };
}

/** Task A, fit of t² against h: g = 2 / slope. */
export const gravityFromFit = (fit: LineFit) => fromInverseSlope(2, fit);

/** Task B, fit of t against R: u = 1 / slope. */
export const speedFromFit = (fit: LineFit) => fromInverseSlope(1, fit);
