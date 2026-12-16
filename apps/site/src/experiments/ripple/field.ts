// The field on the grid that is drawn. The two parts do not depend on time, so a frame is one
// multiply-add per cell (ADR-016).
import { ripplePoint, type RippleParams } from "@physicslab/physics-engine";
import { TANK } from "./definition";

/** Square cells, 2.5 mm: the tank is 80 cm × 30 cm. */
export const COLUMNS = 320;
export const ROWS = 120;

export interface Field {
  sinPartM: Float32Array;
  cosPartM: Float32Array;
  meanSquareM2: Float32Array;
}

/** Row 0 is the far side of the tank (greatest y), so the grid is in screen order. */
export function computeField(wave: RippleParams): Field {
  const size = COLUMNS * ROWS;
  const field: Field = {
    sinPartM: new Float32Array(size),
    cosPartM: new Float32Array(size),
    meanSquareM2: new Float32Array(size),
  };
  const cellCm = (TANK.xMaxCm - TANK.xMinCm) / COLUMNS;
  for (let row = 0; row < ROWS; row++) {
    const yM = (TANK.yMaxCm - (row + 0.5) * cellCm) / 100;
    for (let column = 0; column < COLUMNS; column++) {
      const xM = (TANK.xMinCm + (column + 0.5) * cellCm) / 100;
      const point = ripplePoint(wave, xM, yM);
      const i = row * COLUMNS + column;
      field.sinPartM[i] = point.sinPartM;
      field.cosPartM[i] = point.cosPartM;
      field.meanSquareM2[i] = point.meanSquareM2;
    }
  }
  return field;
}

type Rgb = readonly [number, number, number];
const TROUGH: Rgb = [29, 78, 216];
const FLAT: Rgb = [244, 247, 252];
const CREST: Rgb = [234, 88, 12];
const QUIET: Rgb = [11, 21, 48];
const LOUD: Rgb = [165, 243, 252];

function put(pixels: Uint8ClampedArray, i: number, from: Rgb, to: Rgb, share: number): void {
  const k = Math.min(1, share);
  pixels[4 * i] = from[0] + (to[0] - from[0]) * k;
  pixels[4 * i + 1] = from[1] + (to[1] - from[1]) * k;
  pixels[4 * i + 2] = from[2] + (to[2] - from[2]) * k;
  pixels[4 * i + 3] = 255;
}

/** The water at one instant: blue below the rest level, white at it, orange above. */
export function paintRipples(
  pixels: Uint8ClampedArray,
  field: Field,
  phaseRad: number,
  scaleM: number,
): void {
  const cos = Math.cos(phaseRad);
  const sin = Math.sin(phaseRad);
  for (let i = 0; i < field.sinPartM.length; i++) {
    const height = ((field.sinPartM[i] ?? 0) * cos - (field.cosPartM[i] ?? 0) * sin) / scaleM;
    put(pixels, i, FLAT, height > 0 ? CREST : TROUGH, Math.abs(height));
  }
}

/** The size of the movement averaged over a period: dark where the water is nearly still. */
export function paintPattern(pixels: Uint8ClampedArray, field: Field, scaleM: number): void {
  for (let i = 0; i < field.meanSquareM2.length; i++) {
    put(pixels, i, QUIET, LOUD, Math.sqrt(2 * (field.meanSquareM2[i] ?? 0)) / scaleM);
  }
}
