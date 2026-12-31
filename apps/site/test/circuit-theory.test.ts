// The circuit theory page: every formula is checked against the engine, and every computed number comes from
// the code.
import { readFileSync } from "node:fs";
import { solveCircuit, type CircuitParams } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { SYLLABUS_TAGS } from "../src/content/syllabus";
import { circuitTheoryValues, WORKED_EXAMPLE, workedExampleNumbers } from "../src/experiments/circuit/theory-values";
import { renderMarkdown } from "../src/lib/content/render";
import { fitLine } from "../src/lib/measurement/fit";
import { pointsFor, resistanceFromFit } from "../src/lib/measurement/circuit-points";
import { METERS, MYSTERY_RESISTANCE, takeReading } from "../src/lib/measurement/circuit-readings";

const source = readFileSync("src/content/en/theory/circuit.md", "utf8").replace(/\r\n/g, "\n");
const { frontmatter, html } = await renderMarkdown(source, circuitTheoryValues());
const between = (from: string, to: string) => source.slice(source.indexOf(from), source.indexOf(to));
const derivation = between("## Derivation", "## Worked example");
const example = between("## Worked example", "## Common misconceptions");

interface Case {
  v: number;
  r1: number;
  r2: number;
}
const CASES: Case[] = [
  { v: 6, r1: 20, r2: 30 },
  { v: 9, r1: 47, r2: 68 },
  { v: 12, r1: 1000, r2: 10 },
  { v: 0.5, r1: 330, r2: 330 },
];
const series = (c: Case) => solveCircuit({ layout: "series", sourceVoltageV: c.v, resistor1Ohm: c.r1, resistor2Ohm: c.r2 });
const parallel = (c: Case) => solveCircuit({ layout: "parallel", sourceVoltageV: c.v, resistor1Ohm: c.r1, resistor2Ohm: c.r2 });
const single = (c: Case) => solveCircuit({ layout: "single", sourceVoltageV: c.v, resistor1Ohm: c.r1 } satisfies CircuitParams);
const at = <T,>(list: readonly T[], i: number): T => list[i] as T;

/** One check per `<!-- formula: id -->` in the derivation, written as the page writes it. */
const CHECKS: Record<string, (c: Case) => void> = {
  ohm: (c) => {
    const s = single(c);
    expect(s.totalCurrentA).toBeCloseTo(c.v / c.r1, 14);
    expect(at(s.resistors, 0).voltageV).toBeCloseTo(s.totalCurrentA * c.r1, 12);
  },
  power: (c) => {
    const r = at(single(c).resistors, 0);
    expect(r.powerW).toBeCloseTo(r.voltageV * r.currentA, 14);
    expect(r.powerW).toBeCloseTo(r.currentA ** 2 * c.r1, 12);
    expect(r.powerW).toBeCloseTo(r.voltageV ** 2 / c.r1, 12);
  },
  "series-current": (c) => {
    const s = series(c);
    expect(at(s.resistors, 0).currentA).toBeCloseTo(s.totalCurrentA, 14);
    expect(at(s.resistors, 1).currentA).toBeCloseTo(s.totalCurrentA, 14);
  },
  "series-voltage": (c) => {
    const s = series(c);
    expect(at(s.resistors, 0).voltageV + at(s.resistors, 1).voltageV).toBeCloseTo(c.v, 12);
  },
  "series-resistance": (c) => {
    expect(series(c).totalResistanceOhm).toBeCloseTo(c.r1 + c.r2, 12);
  },
  "series-divider": (c) => {
    expect(at(series(c).resistors, 0).voltageV).toBeCloseTo((c.v * c.r1) / (c.r1 + c.r2), 12);
  },
  "parallel-voltage": (c) => {
    const p = parallel(c);
    expect(at(p.resistors, 0).voltageV).toBeCloseTo(c.v, 14);
    expect(at(p.resistors, 1).voltageV).toBeCloseTo(c.v, 14);
  },
  "parallel-current": (c) => {
    const p = parallel(c);
    expect(at(p.resistors, 0).currentA + at(p.resistors, 1).currentA).toBeCloseTo(p.totalCurrentA, 14);
  },
  "parallel-resistance": (c) => {
    const total = parallel(c).totalResistanceOhm;
    expect(1 / total).toBeCloseTo(1 / c.r1 + 1 / c.r2, 12);
    expect(total).toBeCloseTo((c.r1 * c.r2) / (c.r1 + c.r2), 10);
    expect(total).toBeLessThan(Math.min(c.r1, c.r2));
  },
  "parallel-divider": (c) => {
    const p = parallel(c);
    expect(at(p.resistors, 0).currentA).toBeCloseTo((p.totalCurrentA * c.r2) / (c.r1 + c.r2), 14);
  },
  energy: (c) => {
    for (const s of [series(c), parallel(c)]) {
      expect(s.powerW).toBeCloseTo(at(s.resistors, 0).powerW + at(s.resistors, 1).powerW, 12);
      expect(s.powerW).toBeCloseTo(c.v * s.totalCurrentA, 14);
    }
  },
  // The lab's Measure mode: with no noise and no rounding the fit of I against V gives R exactly.
  measure: () => {
    const exact = { ...METERS, ammeter: { ...METERS.ammeter, resolutionA: 0 } };
    let seed = 1;
    while (takeReading({ seed, noise: false }, 6, 0, exact).currentA === 0) seed++;
    const readings = [2, 4, 6, 8, 10, 12].map((v) => takeReading({ seed, noise: false }, v, 0, exact));
    const { x, y } = pointsFor(readings);
    const fit = fitLine(x, y);
    if (!fit.ok) throw new Error(fit.problem);
    const estimate = resistanceFromFit(fit)?.value ?? Number.NaN;
    const truth = readings[2] ? 6 / readings[2].currentA : Number.NaN;
    expect(estimate).toBeCloseTo(truth, 8);
  },
};

describe("derivation formulas", () => {
  const ids = [...derivation.matchAll(/<!-- formula: ([a-z-]+) -->/g)].map((m) => m[1] ?? "");

  it("every displayed formula in the derivation has a check, and every check a formula", () => {
    const displayed = derivation.match(/^\$\$$/gm)?.length ?? 0;
    expect(ids).toHaveLength(displayed / 2);
    expect([...ids].sort()).toEqual(Object.keys(CHECKS).sort());
  });

  it.each(Object.keys(CHECKS))("%s agrees with the engine", (id) => {
    for (const c of CASES) CHECKS[id]?.(c);
  });
});

describe("computed numbers", () => {
  it("the worked example agrees with an independent calculation", () => {
    const n = workedExampleNumbers();
    const { sourceVoltageV: v, resistor1Ohm: r1, resistor2Ohm: r2 } = WORKED_EXAMPLE;
    expect(n.singleCurrent).toBeCloseTo(v / r1, 14);
    expect(n.singlePower).toBeCloseTo((v * v) / r1, 12);
    expect(n.seriesTotal).toBe(r1 + r2);
    expect(n.seriesCurrent).toBeCloseTo(v / (r1 + r2), 14);
    expect(n.voltageOne + n.voltageTwo).toBeCloseTo(v, 12);
    expect(n.seriesPower).toBeCloseTo(n.powerOne + n.powerTwo, 12);
    expect(n.parallelTotal).toBeCloseTo((r1 * r2) / (r1 + r2), 12);
    expect(n.currentOne + n.currentTwo).toBeCloseTo(n.parallelCurrent, 14);
    expect(n.parallelPower).toBeCloseTo(v * n.parallelCurrent, 12);
  });

  it("types no numbers by hand in the worked example", () => {
    const typed = example.replace(/\{\{[A-Za-z]+\}\}/g, "").replace(/[\^_]\{?\d\}?/g, "");
    expect(typed.match(/\d{2,}|\d\.\d/g)).toBeNull();
  });

  it("does not give away a hidden value of Measure mode or a prediction's numbers", () => {
    for (const r of [WORKED_EXAMPLE.resistor1Ohm, WORKED_EXAMPLE.resistor2Ohm]) {
      const onGrid = r >= MYSTERY_RESISTANCE.min && r <= MYSTERY_RESISTANCE.max && r % MYSTERY_RESISTANCE.step === 0;
      expect(onGrid, `${r} Ω could be the hidden resistance`).toBe(false);
    }
    expect([20, 30]).not.toContain(WORKED_EXAMPLE.resistor1Ohm);
    expect([20, 30]).not.toContain(WORKED_EXAMPLE.resistor2Ohm);
  });

  it("uses every value and leaves no placeholder in the page", () => {
    for (const name of Object.keys(circuitTheoryValues())) expect(source).toContain(`{{${name}}}`);
    expect(html).not.toContain("{{");
  });
});

describe("page template", () => {
  it("has the planned sections in order", () => {
    expect([...html.matchAll(/<h2>(.*?)<\/h2>/g)].map((m) => m[1])).toEqual([
      "The question",
      "Assumptions",
      "Derivation",
      "Worked example",
      "Common misconceptions",
    ]);
  });

  it("says it is not independently reviewed", () => {
    expect(frontmatter).toMatchObject({
      lastReviewed: "never",
      reviewStatus: "draft, not independently reviewed",
    });
  });

  it("has only placeholder references and syllabus tags", () => {
    expect(frontmatter.references.length).toBeGreaterThan(0);
    for (const reference of frontmatter.references) expect(reference).toMatch(/^TODO-verify:/);
    for (const id of frontmatter.syllabus) {
      expect(Object.keys(SYLLABUS_TAGS)).toContain(id);
      expect(id).toContain("TODO-verify");
    }
  });

  it("renders the maths without errors", () => {
    expect(html).toContain('class="katex"');
    expect(html).not.toContain("katex-error");
  });
});
