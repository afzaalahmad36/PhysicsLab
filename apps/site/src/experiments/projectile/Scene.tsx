"use client";

// Canvas 2D for axes and paths, SVG overlay for the velocity vector. Reads the run; never changes it.
import { useEffect, useRef, type CSSProperties } from "react";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { predictionT } from "../../lib/i18n/prediction";
import { sampleAt } from "../../lib/playback/sample";
import { useElementSize } from "../../lib/useElementSize";
import { MAX_ARROW_PX, SCENE_PADDING, sceneHeightPx, sceneLayout, ticks } from "./geometry";
import { prepareCanvas } from "../../lib/lab/canvas";
import styles from "../../lib/lab/lab.module.css";
import type { ProjectileRun } from "./run";

const BALL_RADIUS_PX = 7;

// The scene is the dark instrument screen in both themes (--screen-* in globals.css), so these are fixed.
const AXIS = "#c7d2e6";
const GRID = "#1a2747";
const GROUND = "#8090b0";
const BALL = "#fb923c";
const VECTOR = "#fbbf24";
const PATH = "#22d3ee";
const GHOST = "#7083ab";
const TARGET = "#4ade80";

interface Props {
  /** Enlarges the scene and its labels (the projector view). */
  scale?: number;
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

export function Scene({ run, ghosts, timeS, locked, aim, aiming = false, scale = 1 }: Props) {
  const [containerRef, width, height] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // A locked scene uses a fixed extent, so that its scale says nothing about the result.
  // While aiming, the coming flight must not change the scale.
  const shown = aiming ? ghosts : [run, ...ghosts];
  // The height axis reaches the peak and a tenth more.
  const xExtentM = locked ? 10 : Math.max(aim?.xMaxM ?? 0, ...shown.map((r) => r.results.rangeM));
  const yExtentM = locked ? 5 : 1.1 * Math.max(aim?.yMaxM ?? 0, ...shown.map((r) => r.results.maxHeightM));
  const layout = sceneLayout(width, height, xExtentM, yExtentM);
  const { toX, toY } = layout;

  const xM = sampleAt(run.t, run.xM, timeS);
  const yM = sampleAt(run.t, run.yM, timeS);
  const vx = sampleAt(run.t, run.vxMps, timeS);
  const vy = sampleAt(run.t, run.vyMps, timeS);
  const speed = Math.hypot(vx, vy);

  useEffect(() => {
    const context = prepareCanvas(canvasRef.current, width, height);
    if (!context) return;

    const line = (x1: number, y1: number, x2: number, y2: number) => {
      context.beginPath();
      context.moveTo(x1, y1);
      context.lineTo(x2, y2);
      context.stroke();
    };

    const ground = () => {
      context.strokeStyle = GROUND;
      context.lineWidth = 3;
      line(0, toY(0), width, toY(0));
    };
    const ball = (x: number, y: number) => {
      context.fillStyle = BALL;
      context.beginPath();
      context.arc(toX(x), toY(y), BALL_RADIUS_PX, 0, 2 * Math.PI);
      context.fill();
    };

    if (locked) {
      ground();
      ball(0, 0);
      return;
    }

    // Grid and axis labels.
    context.font = `${12 * scale}px system-ui, sans-serif`;
    context.fillStyle = AXIS;
    context.strokeStyle = GRID;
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
      context.fillStyle = TARGET;
      const band = Math.max(2 * aim.toleranceM * layout.pxPerM, 4);
      if (aim.targetXM !== undefined) {
        context.fillRect(toX(aim.targetXM) - band / 2, toY(0) - 14, band, 14);
      }
      if (aim.targetYM !== undefined) {
        context.fillRect(toX(0), toY(aim.targetYM) - band / 2, right - toX(0), band);
      }
    }

    // Ground, and the launch platform when above it.
    ground();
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
    context.strokeStyle = GHOST;
    context.setLineDash([2, 4]);
    for (const ghost of ghosts) path(ghost, ghost.durationS);
    context.setLineDash([]);
    context.strokeStyle = PATH;
    if (!aiming) path(run, timeS);

    ball(xM, yM);
  });

  const fastest = Math.max(run.results.impactSpeedMps, 1);
  // Length is proportional to speed; the fastest moment of this flight gets the full length.
  const arrowPxPerMps = MAX_ARROW_PX / fastest;
  const tipX = toX(xM) + vx * arrowPxPerMps;
  const tipY = toY(yM) - vy * arrowPxPerMps;

  return (
    <div
      ref={containerRef}
      className={styles.scene}
      // The height this flight needs at this width, with both axes on one scale (see lab.module.css).
      style={{ "--need": `${sceneHeightPx(width, xExtentM, yExtentM)}px` } as CSSProperties}
      dir="ltr"
    >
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
              <path d="M0 0 L10 5 L0 10 Z" fill={VECTOR} />
            </marker>
          </defs>
          {speed * arrowPxPerMps > 1 && (
            <line
              data-testid="velocity-vector"
              x1={toX(xM)}
              y1={toY(yM)}
              x2={tipX}
              y2={tipY}
              stroke={VECTOR}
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
