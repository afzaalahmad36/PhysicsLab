// Where the wall, spring and block sit in the scene.

export const WALL_PX = 12;
/** The shortest the spring is ever drawn. */
export const MIN_SPRING_PX = 24;
const RIGHT_MARGIN_PX = 8;
/** The scene spans at least this far each way, so a larger amplitude looks larger. */
const MIN_RANGE_M = 0.5;

export function sceneLayout(widthPx: number, heightPx: number, maxAbsM: number) {
  const blockPx = Math.min(48, Math.max(28, heightPx * 0.22));
  const halfPx = Math.max(0, (widthPx - WALL_PX - MIN_SPRING_PX - blockPx - RIGHT_MARGIN_PX) / 2);
  const pxPerM = halfPx / Math.max(MIN_RANGE_M, maxAbsM);
  const equilibriumX = WALL_PX + MIN_SPRING_PX + blockPx / 2 + halfPx;
  return {
    blockPx,
    pxPerM,
    equilibriumX,
    floorY: heightPx * 0.62,
    /** Screen position of the block's centre at displacement x. */
    blockX: (xM: number) => equilibriumX + xM * pxPerM,
  };
}

/** Corners of a zigzag spring from `x0` to `x1`: a short straight lead at each end, then the coils. */
export function springPoints(
  x0: number,
  x1: number,
  y: number,
  halfHeight: number,
  coils: number,
): [number, number][] {
  const lead = 6;
  const step = (x1 - x0 - 2 * lead) / (2 * coils);
  const zigzag = Array.from({ length: 2 * coils }, (_, i): [number, number] => [
    x0 + lead + (i + 0.5) * step,
    y + (i % 2 === 0 ? -halfHeight : halfHeight),
  ]);
  return [[x0, y], [x0 + lead, y], ...zigzag, [x1 - lead, y], [x1, y]];
}
