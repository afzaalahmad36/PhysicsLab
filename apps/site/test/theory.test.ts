// Content tests: every formula on the page is evaluated as written and compared with the engine,
// and every number in the worked example comes from the engine.
import { readFileSync } from "node:fs";
import {
  projectileFlightTimeS,
  projectileMaxHeightM,
  projectileModel,
  projectileRangeM,
  simulate,
  type ProjectileParams,
} from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import { SYLLABUS_TAGS } from "../src/content/syllabus";
import { toEngineParams } from "../src/experiments/projectile/run";
import {
  WORKED_EXAMPLE,
  workedExampleNumbers,
  workedExampleValues,
} from "../src/experiments/projectile/worked-example";
import { fillPlaceholders, renderMarkdown } from "../src/lib/content/render";

const source = readFileSync("src/content/en/theory/projectile.md", "utf8").replace(/\r\n/g, "\n");
const { frontmatter, html, toc } = await renderMarkdown(source, workedExampleValues());
const derivation = source.slice(source.indexOf("## Derivation"), source.indexOf("## Worked example"));
const example = source.slice(
  source.indexOf("## Worked example"),
  source.indexOf("## Common misconceptions"),
);

const DEG = Math.PI / 180;
const CASES: ProjectileParams[] = [
  { speedMps: 25, angleRad: 45 * DEG, gravityMps2: 9.81, heightM: 0 },
  { speedMps: 20, angleRad: 30 * DEG, gravityMps2: 9.81, heightM: 15 },
  { speedMps: 60, angleRad: 80 * DEG, gravityMps2: 1.6, heightM: 100 },
  { speedMps: 5, angleRad: 10 * DEG, gravityMps2: 25, heightM: 2 },
];

/** Numerical solution: independent of the closed forms under test. */
function simulated(params: ProjectileParams) {
  const dt = projectileFlightTimeS(params) / 4000;
  const trace = simulate(projectileModel, params, { solver: "rk4", dt, tMax: dt * 5000 });
  const landing = trace.events[0];
  const { xM, yM, vxMps, vyMps } = trace.channels;
  if (!landing || !xM || !yM || !vxMps || !vyMps) throw new Error("Did not land");
  return {
    t: trace.t,
    xM,
    yM,
    vxMps,
    vyMps,
    timeS: landing.t,
    rangeM: xM[xM.length - 1] as number,
    maxHeightM: yM.reduce((a, b) => Math.max(a, b), 0),
  };
}

/** Longest simulated-formula range over all angles, found by ternary search. */
function numericalBest(params: ProjectileParams) {
  const range = (angleRad: number) => projectileRangeM({ ...params, angleRad });
  let lo = 0;
  let hi = 90 * DEG;
  for (let i = 0; i < 200; i++) {
    const a = lo + (hi - lo) / 3;
    const b = hi - (hi - lo) / 3;
    if (range(a) < range(b)) lo = a;
    else hi = b;
  }
  return { angleRad: lo, rangeM: range(lo) };
}

const relative = (actual: number, expected: number) =>
  Math.abs(actual - expected) / Math.max(Math.abs(expected), 1);

/** One check per `<!-- formula: id -->` in the derivation, written as the page writes it. */
const CHECKS: Record<string, (p: ProjectileParams) => void> = {
  components: (p) => {
    const start = projectileModel.initialState(p);
    expect(start.vxMps).toBeCloseTo(p.speedMps * Math.cos(p.angleRad), 12);
    expect(start.vyMps).toBeCloseTo(p.speedMps * Math.sin(p.angleRad), 12);
  },
  "x-of-t": (p) => {
    const run = simulated(p);
    run.t.forEach((t, i) => {
      expect(relative(p.speedMps * t * Math.cos(p.angleRad), run.xM[i] as number)).toBeLessThan(1e-9);
    });
  },
  "y-of-t": (p) => {
    const run = simulated(p);
    run.t.forEach((t, i) => {
      const y = p.heightM + p.speedMps * t * Math.sin(p.angleRad) - 0.5 * p.gravityMps2 * t ** 2;
      expect(relative(y, run.yM[i] as number)).toBeLessThan(1e-9);
    });
  },
  velocity: (p) => {
    const run = simulated(p);
    run.t.forEach((t, i) => {
      expect(
        relative(p.speedMps * Math.cos(p.angleRad), run.vxMps[i] as number),
      ).toBeLessThan(1e-9);
      expect(
        relative(p.speedMps * Math.sin(p.angleRad) - p.gravityMps2 * t, run.vyMps[i] as number),
      ).toBeLessThan(1e-9);
    });
  },
  trajectory: (p) => {
    const run = simulated(p);
    run.xM.forEach((x, i) => {
      const y =
        p.heightM +
        x * Math.tan(p.angleRad) -
        (p.gravityMps2 * x ** 2) / (2 * p.speedMps ** 2 * Math.cos(p.angleRad) ** 2);
      expect(relative(y, run.yM[i] as number)).toBeLessThan(1e-8);
    });
  },
  "flight-time": (p) => {
    const upward = p.speedMps * Math.sin(p.angleRad);
    const T = (upward + Math.sqrt(upward ** 2 + 2 * p.gravityMps2 * p.heightM)) / p.gravityMps2;
    expect(relative(T, simulated(p).timeS)).toBeLessThan(1e-9);
  },
  range: (p) => {
    const R = p.speedMps * projectileFlightTimeS(p) * Math.cos(p.angleRad);
    expect(relative(R, simulated(p).rangeM)).toBeLessThan(1e-9);
  },
  "max-height": (p) => {
    const H = p.heightM + (p.speedMps * Math.sin(p.angleRad)) ** 2 / (2 * p.gravityMps2);
    expect(relative(H, simulated(p).maxHeightM)).toBeLessThan(1e-6);
    expect(H).toBeCloseTo(projectileMaxHeightM(p), 9);
  },
  "level-range": (p) => {
    const level = { ...p, heightM: 0 };
    const R = (p.speedMps ** 2 * Math.sin(2 * p.angleRad)) / p.gravityMps2;
    expect(relative(R, simulated(level).rangeM)).toBeLessThan(1e-9);
  },
  "landing-condition": (p) => {
    const R = projectileRangeM(p);
    const k = Math.tan(p.angleRad);
    const rest =
      p.heightM + R * k - (p.gravityMps2 * R ** 2 * (1 + k ** 2)) / (2 * p.speedMps ** 2);
    expect(Math.abs(rest) / Math.max(R, 1)).toBeLessThan(1e-9);
  },
  "best-tangent": (p) => {
    const best = numericalBest(p);
    const k = p.speedMps ** 2 / (p.gravityMps2 * best.rangeM);
    expect(Math.atan(k)).toBeCloseTo(best.angleRad, 5);
  },
  "best-range": (p) => {
    const R =
      (p.speedMps / p.gravityMps2) *
      Math.sqrt(p.speedMps ** 2 + 2 * p.gravityMps2 * p.heightM);
    expect(relative(R, numericalBest(p).rangeM)).toBeLessThan(1e-9);
  },
  "best-angle": (p) => {
    const angle = Math.atan(
      p.speedMps / Math.sqrt(p.speedMps ** 2 + 2 * p.gravityMps2 * p.heightM),
    );
    expect(angle).toBeCloseTo(numericalBest(p).angleRad, 5);
  },
};

const formulaIds = [...derivation.matchAll(/<!-- formula: ([a-z-]+) -->/g)].map((m) => m[1] ?? "");

describe("derivation formulas", () => {
  it("every displayed formula in the derivation has a check, and every check a formula", () => {
    const displayed = derivation.match(/^\$\$$/gm)?.length ?? 0;
    expect(formulaIds.length).toBe(displayed / 2);
    expect(formulaIds.sort()).toEqual(Object.keys(CHECKS).sort());
  });

  it.each(Object.keys(CHECKS))("%s agrees with the engine", (id) => {
    for (const params of CASES) CHECKS[id]?.(params);
  });

  it("covers the claim that the best angle is 45° at h = 0 and below it above", () => {
    for (const params of CASES) {
      const { angleRad } = numericalBest(params);
      if (params.heightM === 0) expect(angleRad).toBeCloseTo(45 * DEG, 5);
      else expect(angleRad).toBeLessThan(45 * DEG);
    }
  });
});

describe("worked example", () => {
  const numbers = workedExampleNumbers();
  const params = toEngineParams(WORKED_EXAMPLE);
  const run = simulated(params);

  it("agrees with an independent numerical solution", () => {
    const last = run.t.length - 1;
    const vx = run.vxMps[last] as number;
    const vy = run.vyMps[last] as number;
    expect(numbers.flightTime).toBeCloseTo(run.timeS, 8);
    expect(numbers.range).toBeCloseTo(run.rangeM, 7);
    expect(numbers.maxHeight).toBeCloseTo(run.maxHeightM, 5);
    expect(numbers.vx).toBeCloseTo(run.vxMps[0] as number, 12);
    expect(numbers.vy).toBeCloseTo(run.vyMps[0] as number, 12);
    expect(numbers.root).toBeCloseTo(-vy, 8);
    expect(numbers.impactSpeed).toBeCloseTo(Math.hypot(vx, vy), 8);
    expect(numbers.impactAngle).toBeCloseTo(Math.atan2(-vy, vx) / DEG, 8);
    expect(numbers.vy - 9.81 * numbers.timeTop).toBeCloseTo(0, 12);
    expect(numbers.bestAngle).toBeCloseTo(numericalBest(params).angleRad / DEG, 3);
    expect(numbers.bestRange).toBeCloseTo(numericalBest(params).rangeM, 8);
  });

  it("types no numbers by hand", () => {
    // Remove placeholders and powers, then no decimal or multi-digit number may remain.
    const typed = example.replace(/\{\{[A-Za-z]+\}\}/g, "").replace(/\^\{?\d\}?/g, "");
    expect(typed.match(/\d{2,}|\d\.\d/g)).toBeNull();
  });

  it("uses every value and leaves no placeholder in the page", () => {
    for (const name of Object.keys(workedExampleValues())) expect(example).toContain(`{{${name}}}`);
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
    expect(frontmatter.syllabus.length).toBeGreaterThan(0);
    expect(frontmatter.references.length).toBeGreaterThan(0);
  });

  it("lists its sections for the page's contents, each a link target that does not depend on the language", () => {
    expect(toc).toEqual([
      { id: "s1", title: "The question" },
      { id: "s2", title: "Assumptions" },
      { id: "s3", title: "Derivation" },
      { id: "s4", title: "Worked example" },
      { id: "s5", title: "Common misconceptions" },
    ]);
    for (const { id } of toc) expect(html).toMatch(new RegExp(`<section[^>]* id="${id}"`));
  });

  it("records authorship and says it is a draft", () => {
    expect(frontmatter).toMatchObject({
      author: "Afzaal Ahmad",
      reviewer: "Afzaal Ahmad",
      lastReviewed: "never",
      reviewStatus: "draft, not yet reviewed",
    });
  });

  it("marks every reference for verification", () => {
    for (const reference of frontmatter.references) expect(reference).toContain("verify");
  });

  it("uses only known syllabus tags, all still unverified placeholders", () => {
    for (const id of frontmatter.syllabus) expect(Object.keys(SYLLABUS_TAGS)).toContain(id);
    for (const [id, tag] of Object.entries(SYLLABUS_TAGS)) {
      expect(id).toContain("TODO-verify");
      expect([tag.class, tag.chapter, tag.outcome]).toEqual(Array(3).fill("TODO-verify"));
    }
  });
});

describe("rendering", () => {
  it("renders maths at build time, with MathML and no errors", () => {
    expect(html).toContain('class="katex"');
    expect(html).toContain("<math");
    expect(html).not.toContain("katex-error");
    expect(html).toMatch(/class="katex-display" dir="ltr" tabindex="0"/);
  });

  it("fails on a missing value or a broken formula", async () => {
    expect(() => fillPlaceholders("{{nothing}}", {})).toThrow(/nothing/);
    const head =
      "---\ntitle: a\nauthor: a\nreviewer: a\nlastReviewed: a\nreviewStatus: a\nsyllabus: []\nreferences: []\n---\n";
    await expect(renderMarkdown(`${head}$$\n\\frac{1}{\n$$\n`)).rejects.toThrow(/Content errors/);
    await expect(renderMarkdown("no frontmatter")).rejects.toThrow(/frontmatter/);
  });
});
