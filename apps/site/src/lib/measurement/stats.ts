// Summary of repeated readings (docs/validation/measurement.md).

export interface Summary {
  n: number;
  mean: number;
  /** Sample standard deviation; null for a single reading. */
  sd: number | null;
  standardError: number | null;
  halfRange: number;
}

/** null when there is nothing to summarise or a value is not a finite number. */
export function summarise(values: readonly number[]): Summary | null {
  const n = values.length;
  if (n === 0 || !values.every(Number.isFinite)) return null;
  const mean = values.reduce((total, value) => total + value, 0) / n;
  const sd =
    n < 2 ? null : Math.sqrt(values.reduce((total, v) => total + (v - mean) ** 2, 0) / (n - 1));
  return {
    n,
    mean,
    sd,
    standardError: sd === null ? null : sd / Math.sqrt(n),
    halfRange: (Math.max(...values) - Math.min(...values)) / 2,
  };
}
