// Where the pendulum sits in the scene. The rod has the same length on screen for every L, so the
// angles are easy to compare; L is written beside it.

/** Room above the pivot and below the lowest bob. */
export const SCENE_MARGIN_PX = 18;
/** Beyond this the bob rises well above the pivot (explicit Euler can), so the pivot moves down. */
const HIGH_SWING_DEG = 100;

export function sceneLayout(widthPx: number, heightPx: number, maxAbsDeg: number) {
  const usable = heightPx - 2 * SCENE_MARGIN_PX;
  // cos 100° is about −0.17: leave a fifth of the radius above the pivot, or all of it.
  const above = maxAbsDeg > HIGH_SWING_DEG ? 1 : 0.2;
  const radiusPx = Math.max(0, Math.min(usable / (1 + above), widthPx / 2 - SCENE_MARGIN_PX));
  const pivotX = widthPx / 2;
  const pivotY = SCENE_MARGIN_PX + above * radiusPx;
  return {
    pivotX,
    pivotY,
    radiusPx,
    /** Screen position at an angle from the downward vertical, positive to the right. */
    bob: (thetaDeg: number, distancePx = radiusPx) => {
      const theta = (thetaDeg * Math.PI) / 180;
      return {
        x: pivotX + distancePx * Math.sin(theta),
        y: pivotY + distancePx * Math.cos(theta),
      };
    },
  };
}
