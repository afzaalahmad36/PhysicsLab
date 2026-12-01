"use client";

// Readings as circles with the fitted line. Reuses the on-demand uPlot library.
import { useEffect, useRef } from "react";
import type uPlot from "uplot";
import "uplot/dist/uPlot.min.css";
import styles from "./measure.module.css";

const HEIGHT_PX = 240;

interface Props {
  label: string;
  xLabel: string;
  yLabel: string;
  x: number[];
  y: number[];
  /** The fitted line, if there is one. */
  line: { slope: number; intercept: number } | null;
}

/** uPlot wants ascending x; the line is evaluated at the same x values. */
function chartData({ x, y, line }: Pick<Props, "x" | "y" | "line">): uPlot.AlignedData {
  const order = [...x.keys()].sort((a, b) => (x[a] as number) - (x[b] as number));
  const sorted = order.map((i) => x[i] as number);
  return [
    sorted,
    order.map((i) => y[i] as number),
    sorted.map((value) => (line ? line.slope * value + line.intercept : null)),
  ];
}

export function MeasureChart(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const { x, y, line, xLabel, yLabel } = props;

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
            {
              stroke: "#1b1f27",
              paths: () => null,
              points: { show: true, size: 9, fill: "#fff" },
            },
            { stroke: "#0b57a4", width: 2, points: { show: false } },
          ],
          axes: [
            { label: xLabel, labelSize: 20, size: 32 },
            { label: yLabel, labelSize: 20, size: 52 },
          ],
        },
        chartData({ x, y, line }),
        element,
      );
    });
    return () => {
      cancelled = true;
      plot?.destroy();
    };
    // Readings change only on a button press, so rebuilding the chart is cheap enough.
  }, [x, y, line, xLabel, yLabel]);

  return <div ref={host} className={styles.chart} role="img" aria-label={props.label} dir="ltr" />;
}
