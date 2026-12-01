const MAX_PIXEL_RATIO = 2;

/**
 * Sizes a canvas for the screen (device pixel ratio capped at 2), clears it and returns a context
 * that draws in CSS pixels. Null if there is nothing to draw on yet.
 */
export function prepareCanvas(
  canvas: HTMLCanvasElement | null,
  width: number,
  height: number,
): CanvasRenderingContext2D | null {
  const context = canvas?.getContext("2d");
  if (!canvas || !context || width === 0) return null;

  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  // Setting the size clears the canvas, so only do it when the size changes.
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return context;
}
