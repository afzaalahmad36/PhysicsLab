import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS } from "../src/experiments/projectile/definition";
import { niceStep, SCENE_PADDING, sceneLayout, ticks } from "../src/experiments/projectile/geometry";
import { EMPTY_HISTORY, ghostParams, markShown } from "../src/experiments/projectile/ghost";
import { buildGraphs, TABLE_ROWS, tableFor } from "../src/experiments/projectile/graphs";
import { runProjectile } from "../src/experiments/projectile/run";
import { formatNumber } from "../src/lib/format";

describe("axis steps", () => {
  it.each([
    [0.013, 0.02],
    [0.9, 1],
    [1, 1],
    [3, 5],
    [7, 10],
    [180, 200],
  ])("rounds %s up to %s", (minStep, step) => {
    expect(niceStep(minStep)).toBeCloseTo(step, 12);
  });

  it("lists ticks up to the maximum without rounding drift", () => {
    expect(ticks(0.6, 0.2)).toEqual([0, 0.2, 0.4, 0.6]);
    expect(ticks(23, 10)).toEqual([0, 10, 20]);
  });
});

describe("scene layout", () => {
  it.each([
    { x: 63.7, y: 15.9 },
    { x: 1, y: 100 },
    { x: 10_000, y: 5_000 },
    { x: 0, y: 0 },
  ])("fits $x by $y metres with one scale for both axes", ({ x, y }) => {
    const [width, height] = [360, 220];
    const layout = sceneLayout(width, height, x, y);
    expect(layout.toX(x)).toBeLessThanOrEqual(width - SCENE_PADDING.end + 1e-9);
    expect(layout.toY(y)).toBeGreaterThanOrEqual(SCENE_PADDING.top - 1e-9);
    expect(layout.toX(1) - layout.toX(0)).toBeCloseTo(layout.toY(0) - layout.toY(1), 9);
    expect(ticks(layout.xMaxM, layout.xStepM).length).toBeLessThan(12);
    expect(ticks(layout.yMaxM, layout.yStepM).length).toBeGreaterThan(2);
  });

  it("stays finite before the width is known", () => {
    expect(Number.isFinite(sceneLayout(0, 220, 10, 10).xStepM)).toBe(true);
  });
});

describe("ghost trace", () => {
  const a = DEFAULT_PARAMS;
  const b = { ...a, speedMps: 30 };
  const c = { ...a, speedMps: 40 };

  it("shows nothing before a second setup", () => {
    expect(ghostParams(EMPTY_HISTORY, a)).toBeNull();
    expect(ghostParams(markShown(EMPTY_HISTORY, a), a)).toBeNull();
  });

  it("shows the last watched setup, before and while watching the new one", () => {
    const watchedA = markShown(EMPTY_HISTORY, a);
    expect(ghostParams(watchedA, b)).toEqual(a);
    expect(ghostParams(markShown(watchedA, b), b)).toEqual(a);
  });

  it("ignores setups that were only passed through", () => {
    // b is on screen (e.g. while dragging) but never watched.
    const watchedA = markShown(EMPTY_HISTORY, a);
    expect(ghostParams(watchedA, c)).toEqual(a);
  });

  it("is unchanged by watching the same setup twice", () => {
    const history = markShown(markShown(EMPTY_HISTORY, a), b);
    expect(markShown(history, { ...b })).toBe(history);
  });
});

describe("graphs and tables", () => {
  const run = runProjectile(DEFAULT_PARAMS);
  const graphs = buildGraphs(run);

  it("has series as long as the x values", () => {
    for (const graph of Object.values(graphs)) {
      for (const series of graph.series) expect(series.values).toHaveLength(graph.x.length);
    }
  });

  it("maps a time to the x axis and back", () => {
    for (const graph of Object.values(graphs)) {
      expect(graph.timeAtX(graph.xAtTime(1.234))).toBeCloseTo(1.234, 8);
      expect(graph.timeAtX(-5)).toBe(0);
      expect(graph.timeAtX(1e9)).toBeCloseTo(run.durationS, 8);
    }
  });

  it("gives velocity series that never differ by colour alone", () => {
    expect(new Set(graphs.vt.series.map((s) => s.dash.join())).size).toBe(3);
  });

  it("tables start at launch and end at landing", () => {
    const table = tableFor(graphs.yx, run);
    expect(table.headerKeys).toEqual(["graph.axis.time", "graph.axis.x", "graph.series.y"]);
    expect(table.rows).toHaveLength(TABLE_ROWS);
    expect(table.rows[0]).toEqual([0, 0, 0]);
    expect(table.rows.at(-1)?.[0]).toBe(run.durationS);
    expect(table.rows.at(-1)?.[1]).toBeCloseTo(run.results.rangeM, 6);
    expect(table.rows.at(-1)?.[2]).toBe(0);
  });

  it("tables a flight of zero length as one row", () => {
    const still = runProjectile({ ...DEFAULT_PARAMS, angleDeg: 0 });
    expect(tableFor(buildGraphs(still).vt, still).rows).toHaveLength(1);
  });
});

describe("formatNumber", () => {
  it("drops the sign from a value that rounds to zero", () => {
    expect(formatNumber(-1e-15, 2)).toBe("0.00");
    expect(formatNumber(-0.5, 1)).toBe("-0.5");
  });
});
