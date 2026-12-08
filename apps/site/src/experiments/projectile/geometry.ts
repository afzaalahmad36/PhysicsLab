// Maps metres to scene pixels. Both axes share one scale, so angles on screen are true angles.

/** Longest velocity arrow. The padding below and beside the plot leaves room for it. */
export const MAX_ARROW_PX = 48;
export const SCENE_PADDING = { start: 44, end: MAX_ARROW_PX + 4, top: 24, bottom: MAX_ARROW_PX + 4 };
/** Smallest extent shown, so a flight of zero length still has axes. */
const MIN_EXTENT_M = 1;
const X_TICK_SPACING_PX = 45;
const Y_TICK_SPACING_PX = 36;

/** The largest of 1, 2 or 5 times a power of ten that gives steps of at least `minStep`. */
export function niceStep(minStep: number): number {
  const power = 10 ** Math.floor(Math.log10(minStep));
  const multiple = [1, 2, 5, 10].find((m) => m * power >= minStep) ?? 10;
  return multiple * power;
}

export function ticks(max: number, step: number): number[] {
  // Multiply rather than accumulate, and allow for rounding at the top end.
  const count = Math.floor(max / step + 1e-9);
  return Array.from({ length: count + 1 }, (_, i) => Number((i * step).toPrecision(12)));
}

/** The height at which this flight fills the width, so that the plot has no room to spare above it. */
export const sceneHeightPx = (widthPx: number, xExtentM: number, yExtentM: number) =>
  SCENE_PADDING.top +
  SCENE_PADDING.bottom +
  (Math.max(yExtentM, MIN_EXTENT_M) * Math.max(widthPx - SCENE_PADDING.start - SCENE_PADDING.end, 1)) /
    Math.max(xExtentM, MIN_EXTENT_M);

export function sceneLayout(widthPx: number, heightPx: number, xExtentM: number, yExtentM: number) {
  const plotWidth = Math.max(widthPx - SCENE_PADDING.start - SCENE_PADDING.end, 1);
  const plotHeight = Math.max(heightPx - SCENE_PADDING.top - SCENE_PADDING.bottom, 1);
  const pxPerM = Math.min(
    plotWidth / Math.max(xExtentM, MIN_EXTENT_M),
    plotHeight / Math.max(yExtentM, MIN_EXTENT_M),
  );
  const xMaxM = plotWidth / pxPerM;
  const yMaxM = plotHeight / pxPerM;
  return {
    pxPerM,
    xMaxM,
    yMaxM,
    xStepM: niceStep(X_TICK_SPACING_PX / pxPerM),
    yStepM: niceStep(Y_TICK_SPACING_PX / pxPerM),
    toX: (xM: number) => SCENE_PADDING.start + xM * pxPerM,
    toY: (yM: number) => heightPx - SCENE_PADDING.bottom - yM * pxPerM,
  };
}
