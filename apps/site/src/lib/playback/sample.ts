// Reads a trace at any time by linear interpolation between samples.

/**
 * Value of `values` at `timeS`. `times` must be increasing and as long as `values`. Times outside
 * the trace give the first or last value.
 */
export function sampleAt(times: Float64Array, values: Float64Array, timeS: number): number {
  const lastIndex = times.length - 1;
  if (lastIndex < 0 || values.length !== times.length) {
    throw new RangeError("times and values must be non-empty and the same length");
  }
  // Binary search for the first sample at or after timeS.
  let lo = 0;
  let hi = lastIndex;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if ((times[mid] as number) < timeS) lo = mid + 1;
    else hi = mid;
  }
  const t1 = times[lo] as number;
  const v1 = values[lo] as number;
  if (lo === 0 || timeS >= t1) return v1;
  const t0 = times[lo - 1] as number;
  const v0 = values[lo - 1] as number;
  return v0 + ((v1 - v0) * (timeS - t0)) / (t1 - t0);
}
