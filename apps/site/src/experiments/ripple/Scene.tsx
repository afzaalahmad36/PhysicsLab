"use client";

// The tank from above: the field as colour, the two sources, the probe and, in the pattern, the nodal
// lines. Reads the run; the probe is moved by tapping the water or dragging its handle.
import { useEffect, useMemo, useRef, type MouseEvent } from "react";
import { rippleLineXM } from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";
import { rippleT as t } from "../../lib/i18n/ripple";
import { prepareCanvas } from "../../lib/lab/canvas";
import styles from "../../lib/lab/lab.module.css";
import { useElementSize } from "../../lib/useElementSize";
import { AMPLITUDE_M, TANK, VIEW, type Mode, type Params } from "./definition";
import { COLUMNS, computeField, paintPattern, paintRipples, ROWS } from "./field";
import type { RippleRun } from "./run";

const NODAL = "#f59e0b";
const INK = "#0b1530";
const PAPER = "#ffffff";
/** The height that gets the strongest colour: twice one source's height 5 cm away. */
const SCALE_M = 2 * AMPLITUDE_M * Math.sqrt(0.005 / 0.05);

interface Props {
  run: RippleRun;
  params: Params;
  mode: Mode;
  timeS: number;
  onProbe(xCm: number, yCm: number): void;
  /** A question is unanswered: still water, the sources only. */
  locked?: boolean;
  /** A committed answer is being watched: the probe stays where it is, like the controls. */
  fixed?: boolean;
  /** Gets the time taken to compute the field and to draw a frame, for ?debug=1. */
  onTiming?: ((kind: "field" | "frame", ms: number) => void) | undefined;
}

export function Scene({ run, params, mode, timeS, onProbe, onTiming, locked = false, fixed = false }: Props) {
  const [containerRef, width, height] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bufferRef = useRef<{ canvas: HTMLCanvasElement; image: ImageData } | null>(null);
  const { separationCm, wavelengthCm, frequencyHz, phaseDeg, probeXCm, probeYCm } = params;

  // Only the wave changes the field; the probe does not.
  const field = useMemo(() => {
    const start = performance.now();
    const value = computeField(run.wave);
    onTiming?.("field", performance.now() - start);
    return value;
  }, [separationCm, wavelengthCm, frequencyHz, phaseDeg]);

  // One scale for both directions, so that a circle stays a circle.
  const widthCm = TANK.xMaxCm - TANK.xMinCm;
  const heightCm = TANK.yMaxCm - TANK.yMinCm;
  const pxPerCm = Math.min(width / VIEW.widthCm, height / VIEW.heightCm);
  // Centred on the sources; negative when the scene is narrower than the tank, and the canvas clips.
  const left = (width - widthCm * pxPerCm) / 2;
  const top = (height - heightCm * pxPerCm) / 2;
  const px = (xCm: number) => left + (xCm - TANK.xMinCm) * pxPerCm;
  const py = (yCm: number) => top + (TANK.yMaxCm - yCm) * pxPerCm;
  const movingS = mode === "ripples" ? timeS : 0;

  useEffect(() => {
    const context = prepareCanvas(canvasRef.current, width, height);
    if (!context) return;
    const start = performance.now();
    if (!bufferRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = COLUMNS;
      canvas.height = ROWS;
      const image = canvas.getContext("2d")?.createImageData(COLUMNS, ROWS);
      if (image) bufferRef.current = { canvas, image };
    }
    const buffer = bufferRef.current;
    if (!buffer) return;
    if (locked) {
      // An infinite scale paints every height as the rest level.
      paintRipples(buffer.image.data, field, 0, Infinity);
    } else if (mode === "ripples") {
      const phaseRad = 2 * Math.PI * run.wave.frequencyHz * movingS;
      paintRipples(buffer.image.data, field, phaseRad, SCALE_M);
    } else {
      paintPattern(buffer.image.data, field, SCALE_M);
    }
    buffer.canvas.getContext("2d")?.putImageData(buffer.image, 0, 0);
    context.drawImage(buffer.canvas, left, top, widthCm * pxPerCm, heightCm * pxPerCm);

    if (mode === "pattern" && !locked) {
      context.strokeStyle = NODAL;
      context.lineWidth = 2;
      context.setLineDash([6, 4]);
      // The lines stop where the water does (a tall scene has a margin above and below).
      context.save();
      context.beginPath();
      context.rect(left, top, widthCm * pxPerCm, heightCm * pxPerCm);
      context.clip();
      for (const delta of run.nodalPathDifferencesM) {
        context.beginPath();
        for (let yCm = TANK.yMinCm; yCm <= TANK.yMaxCm; yCm += 0.5) {
          const xCm = rippleLineXM(run.wave.separationM, delta, yCm / 100) * 100;
          if (yCm === TANK.yMinCm) context.moveTo(px(xCm), py(yCm));
          else context.lineTo(px(xCm), py(yCm));
        }
        context.stroke();
      }
      context.restore();
    }

    const circle = (x: number, y: number, radius: number) => {
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
    };
    context.font = "bold 13px system-ui, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    for (const [label, xCm] of [
      ["1", -separationCm / 2],
      ["2", separationCm / 2],
    ] as const) {
      circle(px(xCm), py(0), 9);
      context.fillStyle = INK;
      context.fill();
      context.fillStyle = PAPER;
      context.fillText(label, px(xCm), py(0));
    }
    // The probe: two rings, so that it shows on any colour.
    for (const [color, lineWidth] of [
      [PAPER, 5],
      [INK, 2],
    ] as const) {
      if (locked) break;
      context.strokeStyle = color;
      context.lineWidth = lineWidth;
      circle(px(probeXCm), py(probeYCm), 8);
      context.stroke();
    }
    onTiming?.("frame", performance.now() - start);
  }, [width, height, run, field, mode, movingS, separationCm, probeXCm, probeYCm, locked]);

  const place = (event: MouseEvent) => {
    const box = canvasRef.current?.getBoundingClientRect();
    if (!box || pxPerCm <= 0) return;
    const round = (value: number) => Math.round(value * 10) / 10;
    onProbe(
      round(TANK.xMinCm + (event.clientX - box.left - left) / pxPerCm),
      round(TANK.yMaxCm - (event.clientY - box.top - top) / pxPerCm),
    );
  };

  return (
    <div ref={containerRef} className={`${styles.scene} ${styles.tankScene}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t(locked ? "scene.labelLocked" : mode === "ripples" ? "scene.labelRipples" : "scene.labelPattern", {
          separationCm: formatNumber(separationCm, 1),
          wavelengthCm: formatNumber(wavelengthCm, 2),
          lines: run.nodalPathDifferencesM.length,
        })}
        style={{ inlineSize: width, blockSize: height }}
        onClick={locked || fixed ? undefined : place}
      />
      {/* A finger-sized handle over the probe: only it stops the page from scrolling. The number
          inputs do the same for a keyboard. Physical left and top, as the canvas does not mirror. */}
      {!locked && !fixed && <div
        aria-hidden="true"
        data-testid="probe"
        className={styles.probeHandle}
        style={{ left: px(probeXCm), top: py(probeYCm) }}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) place(event);
        }}
      />}
    </div>
  );
}
