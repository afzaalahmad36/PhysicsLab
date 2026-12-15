"use client";

// The string at one instant: y against x, with the probe, and for a standing wave its nodes, antinodes
// and (optionally) the two travelling waves it is made of. Reads the run; never changes it.
import { useEffect, useRef } from "react";
import {
  fixedStringDisplacementM,
  fixedStringQuantities,
  travellingWaveDisplacementM,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";
import { wavesT as t } from "../../lib/i18n/waves";
import { prepareCanvas } from "../../lib/lab/canvas";
import styles from "../../lib/lab/lab.module.css";
import { useElementSize } from "../../lib/useElementSize";
import type { WavesRun } from "./run";

// The scene is a dark panel in both themes (--screen-* in globals.css), so these are fixed.
const INK = "#c7d2e6";
const STRING = "#22d3ee";
const PROBE = "#fbbf24";
const RIGHT = "#a78bfa";
const LEFT = "#f472b6";
const MARGIN_PX = 14;
const LABEL_PX = 20;

interface Props {
  run: WavesRun;
  timeS: number;
  components: boolean;
  /** A prediction is pending: the wavelength would give the speed away, so only a still string is drawn. */
  locked?: boolean;
}

export function Scene({ run, timeS, components, locked = false }: Props) {
  const [containerRef, width, height] = useElementSize<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const standing = run.mode === "standing";
  const { amplitudeM } = run.params;

  useEffect(() => {
    const context = prepareCanvas(canvasRef.current, width, height);
    if (!context) return;
    const plotWidth = width - 2 * MARGIN_PX;
    const middleY = height / 2 + 6;
    // The vertical scale fits the amplitude, so a small wave is not a flat line.
    const pxPerM = (height / 2 - LABEL_PX) / (amplitudeM * 1.15);
    const px = (xM: number) => MARGIN_PX + (xM / run.spanM) * plotWidth;
    const py = (yM: number) => middleY - yM * pxPerM;
    const curve = (y: (xM: number) => number) => {
      const steps = Math.max(2, Math.round(plotWidth / 2));
      context.beginPath();
      for (let i = 0; i <= steps; i++) {
        const xM = (i / steps) * run.spanM;
        if (i === 0) context.moveTo(px(xM), py(y(xM)));
        else context.lineTo(px(xM), py(y(xM)));
      }
      context.stroke();
    };
    const dot = (x: number, y: number, radius: number, fill: boolean) => {
      context.beginPath();
      context.arc(x, y, radius, 0, 2 * Math.PI);
      if (fill) context.fill();
      else context.stroke();
    };

    // The rest position, and the greatest displacement either way.
    context.strokeStyle = INK;
    context.lineWidth = 1;
    context.setLineDash([2, 4]);
    for (const y of [-amplitudeM, 0, amplitudeM]) {
      context.beginPath();
      context.moveTo(MARGIN_PX, py(y));
      context.lineTo(width - MARGIN_PX, py(y));
      context.stroke();
    }
    context.setLineDash([]);

    if (locked) {
      context.lineWidth = 3;
      context.strokeStyle = STRING;
      curve(() => 0);
      return;
    }

    if (standing && components) {
      const half = { ...run.travelling, amplitudeM: amplitudeM / 2 };
      context.lineWidth = 1.5;
      context.strokeStyle = RIGHT;
      curve((x) => travellingWaveDisplacementM(half, x, timeS));
      context.strokeStyle = LEFT;
      curve((x) => travellingWaveDisplacementM({ ...half, direction: -1 }, x, timeS));
    }

    context.lineWidth = 3;
    context.strokeStyle = STRING;
    curve((x) =>
      standing
        ? fixedStringDisplacementM(run.fixed, x, timeS)
        : travellingWaveDisplacementM(run.travelling, x, timeS),
    );

    if (standing) {
      // Fixed ends, then nodes (filled) and antinodes (rings).
      context.strokeStyle = INK;
      context.lineWidth = 3;
      for (const x of [px(0), px(run.spanM)]) {
        context.beginPath();
        context.moveTo(x, py(0) - 18);
        context.lineTo(x, py(0) + 18);
        context.stroke();
      }
      const { nodesM, antinodesM } = fixedStringQuantities(run.fixed);
      context.lineWidth = 2;
      context.fillStyle = INK;
      for (const x of nodesM) dot(px(x), py(0), 4, true);
      for (const x of antinodesM) dot(px(x), py(amplitudeM) - 10, 4, false);
    }

    // The probe: where the graph watches the string.
    const probeY = standing
      ? fixedStringDisplacementM(run.fixed, run.probeM, timeS)
      : travellingWaveDisplacementM(run.travelling, run.probeM, timeS);
    context.strokeStyle = PROBE;
    context.fillStyle = PROBE;
    context.lineWidth = 1;
    context.setLineDash([4, 3]);
    context.beginPath();
    context.moveTo(px(run.probeM), py(-amplitudeM) + 6);
    context.lineTo(px(run.probeM), py(amplitudeM) - 6);
    context.stroke();
    context.setLineDash([]);
    dot(px(run.probeM), py(probeY), 6, true);

    context.fillStyle = INK;
    context.font = "14px system-ui, sans-serif";
    context.textBaseline = "middle";
    context.textAlign = "left";
    context.fillText(
      t("scene.amplitude", { amplitudeM: formatNumber(amplitudeM, 2) }),
      MARGIN_PX,
      LABEL_PX / 2,
    );
    context.textAlign = "right";
    context.fillText(
      t("scene.span", { spanM: formatNumber(run.spanM, 1) }),
      width - MARGIN_PX,
      height - LABEL_PX / 2 + 4,
    );
  }, [width, height, run, timeS, components, standing, amplitudeM, locked]);

  return (
    <div ref={containerRef} className={`${styles.scene} ${styles.pendulumScene}`}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={t(locked ? "scene.labelLocked" : standing ? "scene.labelStanding" : "scene.labelTravelling", {
          n: run.params.harmonic,
          lengthM: formatNumber(run.spanM, 2),
          amplitudeM: formatNumber(amplitudeM, 2),
          wavelengthM: formatNumber(run.wavelengthM, 2),
        })}
        style={{ inlineSize: width, blockSize: height }}
      />
    </div>
  );
}
