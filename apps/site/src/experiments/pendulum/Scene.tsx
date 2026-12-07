"use client";

// Both pendulums on one pivot. They differ by line style, bob shape and a text label, not only by
// colour. Reads the run; never changes it.
import { useEffect, useRef } from "react";
import { formatNumber } from "../../lib/format";
import { pendulumT as t } from "../../lib/i18n/pendulum";
import { prepareCanvas } from "../../lib/lab/canvas";
import styles from "../../lib/lab/lab.module.css";
import { sampleAt } from "../../lib/playback/sample";
import { useElementSize } from "../../lib/useElementSize";
import { sceneLayout } from "./geometry";
import type { PendulumRun } from "./run";
import { SERIES, seriesLabels } from "./series";

// The height of the scene is set by the page's CSS (lab.module.css) and only read here.
const MAX_HEIGHT_PX = 380;
const BOB_RADIUS_PX = 8;
const RING_RADIUS_PX = 13;
// The scene is a dark panel in both themes (see --scene in globals.css), so these are fixed.
const INK = "#c9d6cf";
const FULL = "#ffb347";
const SMALL = "#7fe3cb";

/** `scale` enlarges the scene and its labels (the projector view). */
export function Scene({ run, timeS, scale = 1 }: { run: PendulumRun; timeS: number; scale?: number }) {
  const [containerRef, width, height] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const thetaDeg = sampleAt(run.t, run.thetaDeg, timeS);
  const smallDeg = sampleAt(run.t, run.smallDeg, timeS);
  const { lengthM, amplitudeDeg } = run.settings;

  useEffect(() => {
    const context = prepareCanvas(canvasRef.current, width, height);
    if (!context) return;
    const { pivotX, pivotY, radiusPx, bob } = sceneLayout(width, height, run.maxAbsDeg);
    const line = (x: number, y: number) => {
      context.beginPath();
      context.moveTo(pivotX, pivotY);
      context.lineTo(x, y);
      context.stroke();
    };

    // The vertical, from which the angle is measured.
    context.strokeStyle = INK;
    context.lineWidth = 1;
    context.setLineDash([2, 4]);
    line(pivotX, pivotY + radiusPx);
    context.setLineDash([]);

    // The angle of the solid pendulum.
    const arcPx = radiusPx * 0.3;
    const down = Math.PI / 2;
    const rod = down - (thetaDeg * Math.PI) / 180;
    context.beginPath();
    context.arc(pivotX, pivotY, arcPx, Math.min(down, rod), Math.max(down, rod));
    context.stroke();
    context.fillStyle = INK;
    context.font = `${14 * scale}px system-ui, sans-serif`;
    const label = bob(thetaDeg / 2, arcPx + 14);
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("θ", label.x, label.y);
    context.textAlign = "left";
    context.fillText(t("scene.length", { lengthM: formatNumber(lengthM, 2) }), 4, 12);

    // Small angle: dashed rod and a hollow bob, drawn first so the solid one shows inside it.
    const small = bob(smallDeg);
    context.strokeStyle = SMALL;
    context.lineWidth = 2;
    context.setLineDash([...SERIES.small.dash]);
    line(small.x, small.y);
    context.setLineDash([]);
    context.beginPath();
    context.arc(small.x, small.y, RING_RADIUS_PX, 0, 2 * Math.PI);
    context.stroke();

    const full = bob(thetaDeg);
    context.strokeStyle = FULL;
    context.fillStyle = FULL;
    line(full.x, full.y);
    context.beginPath();
    context.arc(full.x, full.y, BOB_RADIUS_PX, 0, 2 * Math.PI);
    context.fill();

    context.fillStyle = INK;
    context.beginPath();
    context.arc(pivotX, pivotY, 4, 0, 2 * Math.PI);
    context.fill();
  }, [width, height, thetaDeg, smallDeg, lengthM, run.maxAbsDeg, scale]);

  const labels = seriesLabels(run.settings.solver);
  return (
    <>
      <div
        ref={containerRef}
        className={`${styles.scene} ${styles.pendulumScene}`}
        style={scale === 1 ? undefined : { maxBlockSize: MAX_HEIGHT_PX * scale }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t("scene.label", { lengthM: formatNumber(lengthM, 2), amplitudeDeg })}
          style={{ inlineSize: width, blockSize: height }}
        />
      </div>
      <ul className={`${styles.legend} ${styles.sceneLegend}`}>
        {(["full", "small"] as const).map((id) => (
          <li key={id}>
            <svg width="32" height="8" aria-hidden="true">
              <line
                x1="0"
                y1="4"
                x2="32"
                y2="4"
                stroke={SERIES[id].color}
                strokeWidth="2.5"
                strokeDasharray={SERIES[id].dash.join(" ")}
              />
            </svg>
            {labels[id]}
          </li>
        ))}
      </ul>
    </>
  );
}
