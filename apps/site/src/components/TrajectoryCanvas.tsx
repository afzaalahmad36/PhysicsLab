"use client";

import { useEffect, useRef } from "react";

const WIDTH_PX = 640;
const HEIGHT_PX = 320;
const MARGIN_PX = 16;
const MAX_PIXEL_RATIO = 2;

interface Props {
  xM: Float64Array;
  yM: Float64Array;
  label: string;
}

/** Draws a trajectory with equal scales on both axes. Reads simulation output only. */
export function TrajectoryCanvas({ xM, yM, label }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    canvas.width = WIDTH_PX * ratio;
    canvas.height = HEIGHT_PX * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const maxXM = xM.reduce((max, x) => Math.max(max, x), 1);
    const maxYM = yM.reduce((max, y) => Math.max(max, y), 1);
    const pxPerM = Math.min(
      (WIDTH_PX - 2 * MARGIN_PX) / maxXM,
      (HEIGHT_PX - 2 * MARGIN_PX) / maxYM,
    );
    const toX = (x: number) => MARGIN_PX + x * pxPerM;
    const toY = (y: number) => HEIGHT_PX - MARGIN_PX - y * pxPerM;

    context.beginPath();
    context.moveTo(0, toY(0));
    context.lineTo(WIDTH_PX, toY(0));
    context.stroke();

    context.beginPath();
    context.lineWidth = 2;
    xM.forEach((x, i) => context.lineTo(toX(x), toY(yM[i] ?? 0)));
    context.stroke();
  }, [xM, yM]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      style={{ inlineSize: "100%", maxInlineSize: WIDTH_PX, aspectRatio: "2 / 1" }}
    />
  );
}
