// An energy change as text. `tiny` is the lab's wording for a change too small to show.

// i18n:TRANSLATOR: the sign (+ or −) and the % sign are written here, not in the catalog; numbers keep
// Latin digits and a decimal dot in every locale (docs/I18N.md).
/** A fraction as a percentage with three figures, so that large and tiny drifts both read well. */
export const driftSize = (size: number, tiny: string): string =>
  size < 1e-6 ? tiny : `${Number((size * 100).toPrecision(3))}%`;

export function driftChange(change: number, tiny: string): string {
  const sign = Math.abs(change) < 1e-6 ? "" : change > 0 ? "+" : "−";
  return `${sign}${driftSize(Math.abs(change), tiny)}`;
}
