"use client";

// Canvas 2D for axes and paths, SVG overlay for the velocity vector. Reads the run; never changes it.
import { useEffect, useRef } from "react";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { predictionT } from "../../lib/i18n/prediction";
import { sampleAt } from "../../lib/playback/sample";
import { useElementWidth } from "../../lib/useElementWidth";
import { MAX_ARROW_PX, SCENE_PADDING, sceneLayout, ticks } from "./geometry";
import styles from "../../lib/lab/lab.module.css";
import type { ProjectileRun } from "./run";

const MAX_PIXEL_RATIO = 2;
const MIN_HEIGHT_PX = 220;
const MAX_HEIGHT_PX = 420;
const HEIGHT_PER_WIDTH = 0.6;
const BALL_RADIUS_PX = 7;

const COLORS = {
  grid: "#d8dee8",
  axis: "#4a5262",
  ground: "#5b4a2f",
  path: "#0b57a4",
  ghost: "#6b7280",
  ball: "#1b1f27",
  vector: "#a34700",
  target: "#3f8f4f",
};

interface Props {
  run: ProjectileRun;
  /** Earlier or comparison runs, drawn dashed. */
  ghosts: ProjectileRun[];
  timeS: number;
  /** A prediction is pending: show the ground and ball only, with no scale or path. */
  locked: boolean;
  /** A challenge: the area always shown, and its target. */
  aim?: {
    xMaxM: number;
    yMaxM: number;
    targetXM?: number;
    targetYM?: number;
    toleranceM?: number;
  } | undefined;
  /** The path has not been launched yet: show the launch, not the flight. */
  aiming?: boolean;
}

export function Scene({ run, ghosts, timeS, locked, aim, aiming = false }: Props) {
  const [containerRef, width] = useElementWidth<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const height = Math.round(
    Math.min(MAX_HEIGHT_PX, Math.max(MIN_HEIGHT_PX, width * HEIGHT_PER_WIDTH)),
  );

  // A locked scene uses a fixed extent, so that its scale says nothing about the result.
  // While aiming, the coming flight must not change the scale.
  const shown = aiming ? ghosts : [run, ...ghosts];
  const layout = sceneLayout(
    width,
    height,
    locked ? 10 : Math.max(aim?.xMaxM ?? 0, ...shown.map((r) => r.results.rangeM)),
    locked ? 5 : Math.max(aim?.yMaxM ?? 0, ...shown.map((r) => r.results.maxHeightM)),
  );
  const { toX, toY } = layout;

  const xM = sampleAt(run.t, run.xM, timeS);
  const yM = sampleAt(run.t, run.yM, timeS);
  const vx = sampleAt(run.t, run.vxMps, timeS);
  const vy = sampleAt(run.t, run.vyMps, timeS);
  const speed = Math.hypot(vx, vy);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || width === 0) return;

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

    const line = (x1: number, y1: number, x2: number, y2: number) => {
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    };

    if (locked) {
      context.strokeStyle = COLORS.ground;
      context.lineWidth = 3;
      line(0, toY(0), width, toY(0));
      context.fillStyle = COLORS.ball;
      context.beginPath();
      context.arc(toX(0), toY(0), BALL_RADIUS_PX, 0, 2 * Math.PI);
      context.fill();
      return;
    }

    // Grid and axis labels.
    context.font = "12px system-ui, sans-serif";
    context.fillStyle = COLORS.axis;
    context.strokeStyle = COLORS.grid;
    context.lineWidth = 1;
    const right = width - SCENE_PADDING.end;
    context.textAlign = "center";
    context.textBaseline = "top";
    for (const tick of ticks(layout.xMaxM, layout.xStepM)) {
      line(toX(tick), SCENE_PADDING.top, toX(tick), toY(0));
      // Leave the last label out if it would be cut off.
      if (toX(tick) < right - 10) {
        context.fillText(t("unit.metres", { value: tick }), toX(tick), toY(0) + 6);
      }
    }
    context.textAlign = "end";
    context.textBaseline = "middle";
    for (const tick of ticks(layout.yMaxM, layout.yStepM)) {
      line(toX(0), toY(tick), right, toY(tick));
      if (tick > 0) context.fillText(String(tick), toX(0) - 6, toY(tick));
    }

    // The target of a challenge, with its tolerance.
    if (aim?.toleranceM !== undefined) {
      context.fillStyle = COLORS.target;
      const band = Math.max(2 * aim.toleranceM * layout.pxPerM, 4);
      if (aim.targetXM !== undefined) {
        context.fillRect(toX(aim.targetXM) - band / 2, toY(0) - 14, band, 14);
      }
      if (aim.targetYM !== undefined) {
        context.fillRect(toX(0), toY(aim.targetYM) - band / 2, right - toX(0), band);
      }
    }

    // Ground, and the launch platform when above it.
    context.strokeStyle = COLORS.ground;
    context.lineWidth = 3;
    line(0, toY(0), width, toY(0));
    const launchHeightM = run.yM[0] ?? 0;
    if (launchHeightM > 0) line(toX(0), toY(0), toX(0), toY(launchHeightM));

    const path = (source: ProjectileRun, untilS: number) => {
      context.beginPath();
      source.t.forEach((time, i) => {
        if (time <= untilS) context.lineTo(toX(source.xM[i] ?? 0), toY(source.yM[i] ?? 0));
      });
      context.lineTo(
        toX(sampleAt(source.t, source.xM, untilS)),
        toY(sampleAt(source.t, source.yM, untilS)),
      );
      context.stroke();
    };
    context.lineWidth = 2;
    context.strokeStyle = COLORS.ghost;
    context.setLineDash([6, 5]);
    for (const ghost of ghosts) path(ghost, ghost.durationS);
    context.setLineDash([]);
    context.strokeStyle = COLORS.path;
    context.lineWidth = 2.5;
    if (!aiming) path(run, timeS);

    context.fillStyle = COLORS.ball;
    context.beginPath();
    context.arc(toX(xM), toY(yM), BALL_RADIUS_PX, 0, 2 * Math.PI);
    context.fill();
  });

  const fastest = Math.max(run.results.impactSpeedMps, 1);
  // Length is proportional to speed; the fastest moment of this flight gets the full length.
  const arrowPxPerMps = MAX_ARROW_PX / fastest;
  const tipX = toX(xM) + vx * arrowPxPerMps;
  const tipY = toY(yM) - vy * arrowPxPerMps;

  return (
    <div ref={containerRef} className={styles.scene} dir="ltr">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          locked
            ? predictionT("prediction.sceneLabel")
            : aiming
              ? t("scene.aiming")
              : t("scene.label", {
                rangeM: formatNumber(run.results.rangeM, 1),
                flightTimeS: formatNumber(run.results.flightTimeS, 1),
              })
        }
        style={{ inlineSize: width, blockSize: height }}
      />
      {width > 0 && !locked && (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <marker
              id="velocity-head"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto"
            >
              <path d="M0 0 L10 5 L0 10 Z" fill={COLORS.vector} />
            </marker>
          </defs>
          {speed * arrowPxPerMps > 1 && (
            <line
              data-testid="velocity-vector"
              x1={toX(xM)}
              y1={toY(yM)}
              x2={tipX}
              y2={tipY}
              stroke={COLORS.vector}
              strokeWidth="2.5"
              markerEnd="url(#velocity-head)"
            />
          )}
          <text x={width - 4} y={14} textAnchor="end">
            {t("scene.velocity", { speedMps: formatNumber(speed, 1) })}
          </text>
        </svg>
      )}
    </div>
  );
}
