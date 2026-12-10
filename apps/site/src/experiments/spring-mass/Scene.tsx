"use client";

// The wall, spring and block, with the equilibrium line, the displacement and (optionally) the
// velocity. Reads the run; never changes it.
import { useEffect, useRef } from "react";
import { formatNumber } from "../../lib/format";
import { springMassT as t } from "../../lib/i18n/spring-mass";
import { prepareCanvas } from "../../lib/lab/canvas";
import styles from "../../lib/lab/lab.module.css";
import { sampleAt } from "../../lib/playback/sample";
import { useElementSize } from "../../lib/useElementSize";
import { sceneLayout, springPoints, WALL_PX } from "./geometry";
import type { SpringMassRun } from "./run";

// The scene is a dark panel in both themes (--screen-* in globals.css), so these are fixed.
const INK = "#c7d2e6";
const BLOCK = "#22d3ee";
const VELOCITY = "#fbbf24";
const COILS = 10;

function arrow(context: CanvasRenderingContext2D, from: number, to: number, y: number) {
  if (Math.abs(to - from) < 1) return;
  const head = Math.sign(to - from) * Math.min(8, Math.abs(to - from));
  context.beginPath();
  context.moveTo(from, y);
  context.lineTo(to, y);
  context.moveTo(to - head, y - 5);
  context.lineTo(to, y);
  context.lineTo(to - head, y + 5);
  context.stroke();
}

interface Props {
  run: SpringMassRun;
  timeS: number;
  showVelocity: boolean;
}

export function Scene({ run, timeS, showVelocity }: Props) {
  const [containerRef, width, height] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const xM = sampleAt(run.t, run.xM, timeS);
  const vMps = sampleAt(run.t, run.vMps, timeS);
  const { massKg, stiffnessNPerM, amplitudeM } = run.settings;

  useEffect(() => {
    const context = prepareCanvas(canvasRef.current, width, height);
    if (!context) return;
    const { blockPx, pxPerM, equilibriumX, floorY, blockX } = sceneLayout(width, height, run.maxAbsM);
    const centreX = blockX(xM);
    const top = floorY - blockPx;
    const middle = floorY - blockPx / 2;
    const path = (points: [number, number][]) => {
      context.beginPath();
      points.forEach(([x, y], i) => (i === 0 ? context.moveTo(x, y) : context.lineTo(x, y)));
      context.stroke();
    };

    // Wall and floor.
    context.strokeStyle = INK;
    context.lineWidth = 2;
    path([
      [WALL_PX, top - 16],
      [WALL_PX, floorY],
      [width - 4, floorY],
    ]);

    // The equilibrium line, from which x is measured.
    context.lineWidth = 1;
    context.setLineDash([2, 4]);
    path([
      [equilibriumX, top - 16],
      [equilibriumX, floorY + 24],
    ]);
    context.setLineDash([]);

    context.lineWidth = 2;
    path(springPoints(WALL_PX, centreX - blockPx / 2, middle, blockPx * 0.3, COILS));

    context.fillStyle = BLOCK;
    context.fillRect(centreX - blockPx / 2, top, blockPx, blockPx);

    // Displacement: from equilibrium to the middle of the block, under the floor.
    arrow(context, equilibriumX, centreX, floorY + 14);
    context.fillStyle = INK;
    context.font = "14px system-ui, sans-serif";
    context.textBaseline = "middle";
    context.textAlign = "center";
    context.fillText(t("scene.x", { xM: formatNumber(xM, 3) }), equilibriumX, floorY + 36);
    context.textAlign = "left";
    context.fillText(
      t("scene.spring", { massKg: formatNumber(massKg, 2), stiffnessNPerM }),
      WALL_PX,
      12,
    );

    if (showVelocity) {
      // v / ω₀ is a length: at full speed the arrow is as long as the amplitude.
      const lengthPx = (vMps / Math.sqrt(stiffnessNPerM / massKg)) * pxPerM;
      context.strokeStyle = VELOCITY;
      context.fillStyle = VELOCITY;
      arrow(context, centreX, centreX + lengthPx, top - 10);
      context.textAlign = "center";
      context.fillText("v", centreX, top - 24);
    }
  }, [width, height, xM, vMps, showVelocity, massKg, stiffnessNPerM, run.maxAbsM]);

  return (
    // The same short, wide shape as the pendulum's scene.
    <div ref={containerRef} className={`${styles.scene} ${styles.pendulumScene}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t("scene.label", {
          massKg: formatNumber(massKg, 2),
          stiffnessNPerM,
          amplitudeM: formatNumber(amplitudeM, 2),
        })}
        style={{ inlineSize: width, blockSize: height }}
      />
    </div>
  );
}
