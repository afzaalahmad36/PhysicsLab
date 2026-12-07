// Where the pendulum sits in the scene. The rod has the same length on screen for every L, so the
// angles are easy to compare; L is written beside it.

/** Room above the pivot and below the lowest bob. */
export const SCENE_MARGIN_PX = 18;

export function sceneLayout(widthPx: number, heightPx: number, maxAbsDeg: number) {
  const usable = heightPx - 2 * SCENE_MARGIN_PX;
  // Below 90° the bob stays under the pivot, so the rod can fill the height. Past it (explicit Euler
  // can) the bob rises by −cos θ of the radius, and the pivot moves down by that much.
  const above = Math.min(1, Math.max(0, -Math.cos((maxAbsDeg * Math.PI) / 180)));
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
