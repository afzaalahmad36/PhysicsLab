// Builds docs/REVIEW_PACKET.md: every sentence a student sees, the prediction questions with their
// answers and explanations, the challenges, and both theory pages, in one readable file, so that a
// physics reader can review without running the app. Nothing is typed in here: the texts are read
// from the source catalogs (their syntax tree, so no source file is changed), the answers are
// computed by the same code the labs run, and the theory pages are the Markdown files with their
// numbers filled in. Regenerate with `pnpm review-packet`; `test/review-packet.test.ts` fails if the
// committed file is out of date.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";
import { PROMPTS as CIRCUIT_PROMPTS } from "../src/experiments/circuit/prediction/prompts";
import { circuitTheoryValues } from "../src/experiments/circuit/theory-values";
import { PROMPTS as PENDULUM_PROMPTS } from "../src/experiments/pendulum/prediction/prompts";
import { smallAngleTable, theoryValues } from "../src/experiments/pendulum/theory-values";
import { CHALLENGES } from "../src/experiments/projectile/challenges/definitions";
import { PROMPTS as PROJECTILE_PROMPTS } from "../src/experiments/projectile/prediction/prompts";
import { workedExampleValues } from "../src/experiments/projectile/worked-example";
import { PROMPTS as SPRING_PROMPTS } from "../src/experiments/spring-mass/prediction/prompts";
import { springTheoryValues } from "../src/experiments/spring-mass/theory-values";
import { PROMPTS as RIPPLE_PROMPTS } from "../src/experiments/ripple/prediction/prompts";
import { rippleTheoryValues } from "../src/experiments/ripple/theory-values";
import { PROMPTS as WAVES_PROMPTS } from "../src/experiments/waves/prediction/prompts";
import { wavesTheoryValues } from "../src/experiments/waves/theory-values";
import { fillPlaceholders } from "../src/lib/content/render";
import { formatNumber } from "../src/lib/format";
import { challengeT } from "../src/lib/i18n/challenges";
import { predictionT as circuitPredictionT } from "../src/lib/i18n/circuit-prediction";
import { predictionT as pendulumPredictionT } from "../src/lib/i18n/pendulum-prediction";
import { predictionT as projectilePredictionT } from "../src/lib/i18n/prediction";
import { predictionT as springPredictionT } from "../src/lib/i18n/spring-mass-prediction";
import { predictionT as ripplePredictionT } from "../src/lib/i18n/ripple-prediction";
import { predictionT as wavesPredictionT } from "../src/lib/i18n/waves-prediction";

const REPO = resolve(import.meta.dirname, "../../..");
/** Every message catalog, with what part of the product it is. Order is the order of the packet. */
const CATALOGS: readonly { file: string; title: string; note: string }[] = [
  { file: "src/lib/i18n/common.ts", title: "All labs: shared text", note: "Mode names, playback, tabs, projector, locks." },
  { file: "src/lib/i18n/en.ts", title: "Projectile lab", note: "Controls, results, graphs, data tables." },
  { file: "src/lib/i18n/pendulum.ts", title: "Pendulum lab", note: "Controls, results, graphs, data tables." },
  { file: "src/lib/i18n/spring-mass.ts", title: "Spring-mass lab", note: "Controls, results, damping regimes, graphs, data tables." },
  { file: "src/lib/i18n/waves.ts", title: "Waves lab", note: "Travelling and standing waves on a string: controls, results, graph, data table." },
  { file: "src/lib/i18n/ripple.ts", title: "Ripple tank", note: "Two sources: controls, results, graph, data table." },
  { file: "src/lib/i18n/circuit.ts", title: "Circuit lab", note: "Ohm's law, series and parallel: controls, results, diagram, graph, data tables." },
  { file: "src/lib/i18n/ripple-measure.ts", title: "Ripple tank: Measure mode", note: "Wavelength task, fit, reveal, CSV." },
  { file: "src/lib/i18n/circuit-measure.ts", title: "Circuit lab: Measure mode", note: "Resistance task, fit, reveal, CSV." },
  { file: "src/lib/i18n/circuit-prediction.ts", title: "Circuit lab: prediction text", note: "Questions, options, explanations, feedback." },
  { file: "src/lib/i18n/ripple-prediction.ts", title: "Ripple tank: prediction text", note: "Questions, options, explanations, feedback." },
  { file: "src/lib/i18n/waves-measure.ts", title: "Waves lab: Measure mode", note: "Resonance task, fit, reveal, CSV." },
  { file: "src/lib/i18n/measure.ts", title: "Projectile lab: Measure mode", note: "Instruments, tasks, fit, reveal." },
  { file: "src/lib/i18n/pendulum-measure.ts", title: "Pendulum lab: Measure mode", note: "Stopwatch task, fit, reveal." },
  { file: "src/lib/i18n/spring-mass-measure.ts", title: "Spring-mass lab: Measure mode", note: "Stopwatch and balance task, fit, reveal, CSV." },
  { file: "src/lib/i18n/waves-prediction.ts", title: "Waves lab: prediction text", note: "Questions, options, explanations, feedback." },
  { file: "src/lib/i18n/prediction.ts", title: "Projectile lab: prediction text", note: "Questions, options, explanations, feedback." },
  { file: "src/lib/i18n/pendulum-prediction.ts", title: "Pendulum lab: prediction text", note: "Questions, options, explanations, feedback." },
  { file: "src/lib/i18n/spring-mass-prediction.ts", title: "Spring-mass lab: prediction text", note: "Questions, options, explanations, feedback." },
  { file: "src/lib/i18n/challenges.ts", title: "Projectile lab: challenges", note: "Goals, results, panel text." },
  { file: "src/lib/i18n/projector.ts", title: "Projector view", note: "Shortcut legend." },
  { file: "src/lib/i18n/theory.ts", title: "Theory pages: page text around the content", note: "Banner, table headings, labels." },
  { file: "src/lib/i18n/site.ts", title: "Site pages", note: "Description, offline and 404 pages." },
  { file: "src/lib/i18n/home.ts", title: "Home page", note: "Tagline, lab descriptions, tags and the four steps." },
  { file: "src/lib/i18n/about.ts", title: "Footer and About page", note: "Licence line, draft status, mission, review status, attribution and the privacy note." },
  { file: "src/lib/i18n/teacher.ts", title: "Teacher page (assignment links)", note: "Form labels and notes for teachers." },
];

const THEORY: readonly { file: string; title: string; values: () => Record<string, string> }[] = [
  { file: "src/content/en/theory/projectile.md", title: "Projectile motion", values: workedExampleValues },
  { file: "src/content/en/theory/pendulum.md", title: "Simple pendulum", values: theoryValues },
  { file: "src/content/en/theory/spring-mass.md", title: "Mass on a spring", values: springTheoryValues },
  { file: "src/content/en/theory/waves.md", title: "Waves on a string", values: wavesTheoryValues },
  { file: "src/content/en/theory/ripple.md", title: "Ripple tank interference", values: rippleTheoryValues },
  { file: "src/content/en/theory/circuit.md", title: "Ohm's law and simple circuits", values: circuitTheoryValues },
];

/** The text of a string literal, or of literals joined with `+`; undefined for anything else. */
function stringOf(node: ts.Node): string | undefined {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = stringOf(node.left);
    const right = stringOf(node.right);
    return left !== undefined && right !== undefined ? left + right : undefined;
  }
  return undefined;
}

/** key -> text of every `"key": "text"` entry in a catalog file, in file order. */
export function catalogEntries(file: string): [string, string][] {
  const source = ts.createSourceFile(file, readFileSync(join(REPO, file), "utf8"), ts.ScriptTarget.Latest, true);
  const entries: [string, string][] = [];
  const visit = (node: ts.Node) => {
    if (ts.isPropertyAssignment(node) && (ts.isStringLiteral(node.name) || ts.isIdentifier(node.name))) {
      const text = stringOf(node.initializer);
      if (text !== undefined) entries.push([node.name.text, text]);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return entries;
}

/** A table cell: no line breaks or bars. */
export const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

const SOURCES = {
  projectile: { file: "apps/site/src/experiments/projectile/prediction/prompts.ts", t: projectilePredictionT },
  pendulum: { file: "apps/site/src/experiments/pendulum/prediction/prompts.ts", t: pendulumPredictionT },
  spring: { file: "apps/site/src/experiments/spring-mass/prediction/prompts.ts", t: springPredictionT },
  waves: { file: "apps/site/src/experiments/waves/prediction/prompts.ts", t: wavesPredictionT },
  ripple: { file: "apps/site/src/experiments/ripple/prediction/prompts.ts", t: ripplePredictionT },
  circuit: { file: "apps/site/src/experiments/circuit/prediction/prompts.ts", t: circuitPredictionT },
} as const;

interface AnyPrompt {
  id: string;
  type: "choice" | "number";
  questionKey: never;
  questionValues?: Record<string, string>;
  explanationKey: never;
  setup: Record<string, number>;
  compare?: Record<string, number>[];
  evidence(): { key: never; values: Record<string, string> }[];
  options?: { id: string; labelKey: never }[];
  conceptual?: boolean;
  correctOption?(): string;
  correctValue?(): number;
  toleranceM?: number;
  tolerance?: number;
}

function predictions(lab: keyof typeof SOURCES, prompts: readonly unknown[]): string[] {
  const { file, t } = SOURCES[lab];
  const text = t as unknown as (key: string, values?: Record<string, string>) => string;
  const lines: string[] = [];
  (prompts as AnyPrompt[]).forEach((prompt, index) => {
    const setup = Object.entries(prompt.setup).map(([name, value]) => `${name} = ${value}`).join(", ");
    lines.push(`#### Question ${index + 1} (\`${prompt.id}\`)`, "");
    lines.push(`Source: \`${file}\`. Starting setup the student watches: ${setup}.`);
    if (prompt.compare && prompt.compare.length > 0) {
      lines.push(
        `Drawn for comparison (dashed): ${prompt.compare.map((c) => Object.entries(c).map(([n, v]) => `${n} = ${v}`).join(", ")).join("; ")}.`,
      );
    }
    lines.push("", `**Question:** ${text(prompt.questionKey, prompt.questionValues)}`, "");
    if (prompt.type === "choice") {
      const correct = prompt.correctOption?.();
      for (const option of prompt.options ?? []) {
        lines.push(`- ${option.id === correct ? "**Correct:** " : ""}${text(option.labelKey)} (\`${option.id}\`)`);
      }
      lines.push(
        "",
        prompt.conceptual
          ? "Answer: follows from the model's assumptions; it is **not computed** from the engine."
          : "Answer: computed from the engine.",
      );
    } else {
      const tolerance = prompt.toleranceM ?? prompt.tolerance;
      lines.push(
        `Numeric answer. Correct value (computed from the engine): **${formatNumber(prompt.correctValue?.() ?? NaN, 2)}**, accepted within ${tolerance} (${lab === "projectile" ? "metres" : "percentage points"}).`,
      );
    }
    lines.push("", "**What the run showed (evidence lines):**", "");
    for (const evidence of prompt.evidence()) lines.push(`- ${text(evidence.key, evidence.values)}`);
    lines.push("", `**Explanation:** ${text(prompt.explanationKey)}`, "");
  });
  return lines;
}

function challenges(): string[] {
  const lines: string[] = [];
  const text = challengeT as unknown as (key: string, values?: Record<string, string>) => string;
  for (const challenge of CHALLENGES) {
    const ranges = Object.entries(challenge.ranges)
      .map(([name, range]) => `${name} ${range?.min} to ${range?.max}`)
      .join("; ");
    const start = Object.entries(challenge.start).map(([n, v]) => `${n} = ${v}`).join(", ");
    lines.push(`#### ${text(challenge.titleKey)} (\`${challenge.id}\`)`, "");
    lines.push(`- Goal: ${text(challenge.goal.key, challenge.goal.values)}`);
    lines.push(`- Starts at: ${start}. The student may change: ${ranges}.`);
    lines.push("- Other messages for this challenge are in the challenge table above (keys beginning with the same word).", "");
  }
  return lines;
}

function theoryPage(entry: (typeof THEORY)[number]): string[] {
  const markdown = fillPlaceholders(readFileSync(join(REPO, "apps/site", entry.file), "utf8"), entry.values());
  const lines = [`### ${entry.title}`, "", `Source: \`apps/site/${entry.file}\` (Markdown; formulas are LaTeX between \`$\` signs; numbers are the ones the page shows, computed by the engine).`, ""];
  lines.push("````markdown", markdown.trimEnd(), "````", "");
  if (entry.file.endsWith("pendulum.md")) {
    const percent = (fraction: number) => `${formatNumber(100 * fraction, 2)}%`;
    lines.push(
      "The page also contains this computed table (from `apps/site/src/experiments/pendulum/theory-values.ts`), at the place marked `[[small-angle-table]]` above:",
      "",
      "| degrees | radians | sine | force | period |",
      "|---|---|---|---|---|",
    );
    for (const row of smallAngleTable()) {
      lines.push(`| ${row.degrees}° | ${formatNumber(row.radians, 4)} | ${formatNumber(row.sine, 4)} | ${percent(row.forceExcess)} | ${percent(row.periodExcess)} |`);
    }
    lines.push("");
  }
  return lines;
}

export function buildPacket(): string {
  const out: string[] = [
    "# Review packet",
    "",
    "**Generated file: do not edit.** Regenerate with `pnpm review-packet` (script: `apps/site/scripts/review-packet-build.ts`). A test fails if this file is out of date.",
    "",
    "Status: **not independently reviewed.** Nothing here has had a physics review.",
    "",
    "This packet lets a physics reader review everything a student reads, without running the app. Each section names its source file. Placeholders such as `{n}` in the text tables are filled in by the program; the prediction and theory sections show the filled-in numbers.",
    "",
    "## Contents",
    "",
    "1. Prediction questions, with answers and explanations (all five labs)",
    "2. Challenges (projectile lab)",
    "3. Every message of the labs and pages, by source file",
    "4. Theory pages (all five)",
    "",
    "## 1. Prediction questions",
    "",
    "### Projectile lab",
    "",
    ...predictions("projectile", PROJECTILE_PROMPTS),
    "### Pendulum lab",
    "",
    ...predictions("pendulum", PENDULUM_PROMPTS),
    "### Spring-mass lab",
    "",
    // The same shape as the others: all four are choices with one evidence line.
    ...predictions(
      "spring",
      SPRING_PROMPTS.map((p) => ({ ...p, type: "choice", evidence: () => [p.evidence()] })),
    ),
    "### Waves lab",
    "",
    ...predictions(
      "waves",
      WAVES_PROMPTS.map((p) => ({ ...p, type: "choice", evidence: () => [p.evidence()] })),
    ),
    "### Ripple tank",
    "",
    ...predictions(
      "ripple",
      RIPPLE_PROMPTS.map((p) => ({ ...p, type: "choice", evidence: () => [p.evidence()] })),
    ),
    "### Circuit lab",
    "",
    ...predictions(
      "circuit",
      CIRCUIT_PROMPTS.map((p) => ({ ...p, type: "choice", evidence: () => [p.evidence()] })),
    ),
    "## 2. Challenges (projectile lab)",
    "",
    ...challenges(),
    "## 3. Every message, by source file",
    "",
    "Keys are the names the program uses. `{name}` marks a number or word the program fills in.",
    "",
  ];
  for (const catalog of CATALOGS) {
    out.push(`### ${catalog.title}`, "", `Source: \`apps/site/${catalog.file}\`. ${catalog.note}`, "", "| Key | Text |", "|---|---|");
    for (const [key, text] of catalogEntries(join("apps/site", catalog.file))) {
      out.push(`| \`${key}\` | ${cell(text)} |`);
    }
    out.push("");
  }
  out.push("## 4. Theory pages", "", ...THEORY.flatMap((entry) => theoryPage(entry)));
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}
