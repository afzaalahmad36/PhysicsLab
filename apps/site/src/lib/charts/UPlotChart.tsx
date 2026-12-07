"use client";

// A uPlot line chart with an externally controlled cursor. uPlot is loaded only when first shown.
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

export interface ChartSeries {
  values: Float64Array;
  color: string;
  dash: number[];
}

interface Props {
  label: string;
  xLabel: string;
  yLabel: string;
  /** Increasing x values. */
  x: Float64Array;
  xMax: number;
  /** The number of series must not change while mounted. */
  series: ChartSeries[];
  cursorX: number;
  /** The y axis reaches at least this far up. */
  minYTop?: number | undefined;
  /** Called with the x value under the pointer when pressed or dragged. */
  onPickX(x: number): void;
}

function yRange(series: ChartSeries[], minTop: number): [number, number] {
  let min = 0;
  let max = minTop;
  for (const { values } of series) {
    for (const value of values) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
  }
  const headroom = (max - min) * 0.05;
  return [min < 0 ? min - headroom : 0, max + headroom];
}

export function UPlotChart(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<{ plot: uPlot; marker: HTMLDivElement } | null>(null);
  // uPlot callbacks outlive a render, so they read the latest props from here.
  const latest = useRef(props);

  const placeCursor = () => {
    const current = plotRef.current;
    if (!current) return;
    current.marker.style.insetInlineStart = `${current.plot.valToPos(latest.current.cursorX, "x")}px`;
  };

  const data = (): uPlot.AlignedData => [
    latest.current.x,
    ...latest.current.series.map((series) => series.values),
  ];

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    let observer: ResizeObserver | undefined;

    void import("uplot").then(({ default: UPlot }) => {
      if (cancelled) return;
      const { xLabel, yLabel, series } = latest.current;
      const plot = new UPlot(
        {
          width: Math.max(host.clientWidth, 1),
          height: Math.max(host.clientHeight, 1),
          // No snapping to whole pixels, which makes smooth curves look stepped.
          pxAlign: 0,
          legend: { show: false },
          // Scales are only ready when uPlot draws, which is after construction returns.
          hooks: { draw: [placeCursor] },
          cursor: { show: false },
          scales: {
            x: { time: false, range: () => [0, latest.current.xMax || 1] },
            y: { range: () => yRange(latest.current.series, latest.current.minYTop ?? 1) },
          },
          series: [
            {},
            ...series.map(({ color, dash }) => ({
              stroke: resolveColor(color),
              dash,
              width: 2.5,
              points: { show: false },
            })),
          ],
          axes: [
            { ...axisTheme(), label: xLabel, labelSize: 20, size: 32 },
            { ...axisTheme(), label: yLabel, labelSize: 20, size: 52 },
          ],
        },
        data(),
        host,
      );

      const marker = document.createElement("div");
      marker.className = styles.marker ?? "";
      marker.dataset.testid = "graph-cursor";
      plot.over.appendChild(marker);
      plot.over.classList.add(styles.over ?? "");

      const pick = (event: PointerEvent) => {
        const offset = event.clientX - plot.over.getBoundingClientRect().left;
        latest.current.onPickX(plot.posToVal(offset, "x"));
      };
      plot.over.addEventListener("pointerdown", (event) => {
        plot.over.setPointerCapture(event.pointerId);
        pick(event);
      });
      plot.over.addEventListener("pointermove", (event) => {
        if (plot.over.hasPointerCapture(event.pointerId)) pick(event);
      });

      plotRef.current = { plot, marker };

      observer = new ResizeObserver(() => {
        // The host's height is set by the page's CSS; a size of zero means it is not shown.
        const { clientWidth: width, clientHeight: height } = host;
        if (width > 0 && height > 0 && (width !== plot.width || height !== plot.height)) {
          plot.setSize({ width, height });
        }
      });
      observer.observe(host);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      plotRef.current?.plot.destroy();
      plotRef.current = null;
    };
    // Created once; later changes are applied by the effects below.
  }, []);

  useEffect(() => {
    plotRef.current?.plot.setData(data());
  }, [props.x, props.xMax]);

  useEffect(placeCursor, [props.cursorX]);

  return <div ref={hostRef} className={styles.host} role="img" aria-label={props.label} dir="ltr" />;
}
