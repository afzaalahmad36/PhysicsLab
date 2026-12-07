"use client";

// Readings as circles with fitted lines, one or more sets. Reuses the on-demand uPlot library.
import { useEffect, useRef } from "react";
import type uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import styles from "./chart.module.css";

// Colours are the page's tokens (globals.css), read when the chart is built; a series names one as
// "var(--token)", which also draws its SVG legend swatch.
const token = (name: string) => getComputedStyle(document.body).getPropertyValue(name);
const resolveColor = (value: string) => (value.startsWith("var(") ? token(value.slice(4, -1)) : value);
const axisTheme = () => ({
  stroke: token("--muted"),
  grid: { stroke: token("--divider") },
  ticks: { stroke: token("--border") },
});

const HEIGHT_PX = 240;

export interface ScatterSet {
  x: number[];
  y: number[];
  /** The fitted line, if there is one. */
  line: { slope: number; intercept: number } | null;
  pointColor: string;
  /** Filled points; hollow otherwise. */
  filled?: boolean;
  lineColor: string;
  /** Dash pattern of the line, so that sets never differ by colour alone. */
  dash: number[];
}

interface Props {
  label: string;
  xLabel: string;
  yLabel: string;
  /** Must keep its identity while nothing changes, or the chart is rebuilt every render. */
  sets: ScatterSet[];
}

/** uPlot wants one ascending x column; each set has its own points and line columns. */
function chartData(sets: ScatterSet[]): uPlot.AlignedData {
  const points = sets.flatMap((set, index) =>
    set.x.map((x, i) => ({ x, y: set.y[i] as number, index })),
  );
  points.sort((a, b) => a.x - b.x);
  return [
    points.map((point) => point.x),
    ...sets.flatMap((set, index) => [
      points.map((point) => (point.index === index ? point.y : null)),
      points.map((point) => (set.line ? set.line.slope * point.x + set.line.intercept : null)),
    ]),
  ];
}

export function ScatterChart({ label, xLabel, yLabel, sets }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let plot: uPlot | undefined;
    let cancelled = false;
    void import("uplot").then(({ default: UPlot }) => {
      if (cancelled) return;
      plot = new UPlot(
        {
          width: Math.max(element.clientWidth, 1),
          height: HEIGHT_PX,
          pxAlign: 0,
          legend: { show: false },
          cursor: { show: false },
          scales: { x: { time: false } },
          series: [
            {},
            ...sets.flatMap(({ pointColor, lineColor, dash, filled }) => [
              {
                stroke: resolveColor(pointColor),
                paths: () => null,
                points: {
                  show: true,
                  size: 9,
                  fill: resolveColor(filled ? pointColor : "var(--surface)"),
                },
              },
              {
                stroke: resolveColor(lineColor),
                width: 2.5,
                dash,
                spanGaps: true,
                points: { show: false },
              },
            ]),
          ],
          axes: [
            { ...axisTheme(), label: xLabel, labelSize: 20, size: 32 },
            { ...axisTheme(), label: yLabel, labelSize: 20, size: 52 },
          ],
        },
        chartData(sets),
        element,
      );
    });
    return () => {
      cancelled = true;
      plot?.destroy();
    };
    // Readings change only on a button press, so rebuilding the chart is cheap enough.
  }, [sets, xLabel, yLabel]);

  return <div ref={host} className={styles.scatter} role="img" aria-label={label} dir="ltr" />;
}
