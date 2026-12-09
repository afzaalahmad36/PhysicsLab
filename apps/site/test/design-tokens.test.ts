// The design tokens (Phase 5G): every text pair, control edge and graph colour meets its WCAG contrast minimum
// in both themes, and the canvas scenes draw with the instrument screen's own colours. The tokens are read
// from globals.css itself, so a changed value is checked where it is written.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const src = resolve(import.meta.dirname, "../src");
const css = readFileSync(resolve(src, "app/globals.css"), "utf8");

/** The custom properties of the first `:root { ... }` block found from `start`. */
function rootBlock(from: number): Map<string, string> {
  const start = css.indexOf(":root {", from);
  const end = css.indexOf("}", start);
  const tokens = new Map<string, string>();
  for (const [, name, value] of css.slice(start, end).matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    tokens.set(name ?? "", (value ?? "").trim());
  }
  return tokens;
}

const light = rootBlock(0);
const dark = new Map([...light, ...rootBlock(css.indexOf("@media (prefers-color-scheme: dark)"))]);
const THEMES = { light, dark };

function hex(tokens: Map<string, string>, name: string): string {
  let value = tokens.get(name);
  for (let depth = 0; value?.startsWith("var(") && depth < 5; depth++) {
    value = tokens.get(value.slice(4, -1));
  }
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`${name} is not a #rrggbb colour: ${value}`);
  return value;
}

function luminance(colour: string): number {
  const channel = (i: number) => {
    const c = parseInt(colour.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const TEXT = 4.5;
const GRAPHIC = 3;
const surfaces = ["--bg", "--bg-2", "--surface", "--surface-raised"];

/** [foreground, background, minimum]. */
const PAIRS: [string, string, number][] = [
  ...["--text", "--text-2", "--muted"].flatMap((fg) => surfaces.map((bg): [string, string, number] => [fg, bg, TEXT])),
  ...surfaces.map((bg): [string, string, number] => ["--primary", bg, TEXT]),
  ["--primary", "--primary-tint", TEXT],
  ["--text", "--primary-tint", TEXT],
  ["--on-primary", "--primary", TEXT],
  ["--on-primary", "--primary-hover", TEXT],
  ["--on-primary", "--primary-active", TEXT],
  ["--accent-text", "--bg", TEXT],
  ["--accent-text", "--surface", TEXT],
  ["--accent-text", "--accent-tint", TEXT],
  ["--text", "--accent-tint", TEXT],
  ["--success", "--success-tint", TEXT],
  ["--warning", "--warning-tint", TEXT],
  ["--error", "--error-tint", TEXT],
  ["--warning", "--bg-2", TEXT],
  ["--text", "--warning-tint", TEXT],
  ["--screen-label", "--screen", TEXT],
  ["--screen-label", "--screen-glow", TEXT],
  ...["--bg", "--bg-2", "--surface"].map((bg): [string, string, number] => ["--control", bg, GRAPHIC]),
  ["--focus", "--bg", GRAPHIC],
  ["--focus", "--surface", GRAPHIC],
  ["--primary", "--track", GRAPHIC],
  ["--accent", "--surface", GRAPHIC],
  ...["--series-1", "--series-2", "--series-3"].flatMap((fg) =>
    ["--surface", "--surface-raised"].map((bg): [string, string, number] => [fg, bg, GRAPHIC]),
  ),
  ...["--screen-trace", "--screen-alt", "--screen-bob", "--screen-ghost", "--screen-ground", "--screen-target"].map(
    (fg): [string, string, number] => [fg, "--screen", GRAPHIC],
  ),
];

describe("design tokens", () => {
  for (const [theme, tokens] of Object.entries(THEMES)) {
    it(`meet their contrast minimums in the ${theme} theme`, () => {
      const failures = PAIRS.flatMap(([fg, bg, min]) => {
        const ratio = contrast(hex(tokens, fg), hex(tokens, bg));
        return ratio < min ? [`${fg} on ${bg}: ${ratio.toFixed(2)} < ${min}`] : [];
      });
      expect(failures).toEqual([]);
    });
  }

  // The screen stands out from the page: by itself on a light page, by its edge on a dark one.
  it("set the screen apart from the page in both themes", () => {
    expect(contrast(hex(light, "--screen"), hex(light, "--bg"))).toBeGreaterThanOrEqual(GRAPHIC);
    expect(contrast(hex(dark, "--screen-edge"), hex(dark, "--bg"))).toBeGreaterThanOrEqual(GRAPHIC);
  });

  it("are the colours the canvas scenes draw with", () => {
    const screen = new Set(
      [...light.keys()].filter((name) => name.startsWith("--screen-")).map((name) => hex(light, name).toLowerCase()),
    );
    for (const file of ["experiments/projectile/Scene.tsx", "experiments/pendulum/Scene.tsx"]) {
      const constants = [...readFileSync(resolve(src, file), "utf8").matchAll(/^const \w+ = "(#[0-9a-f]{6})";/gim)];
      expect(constants.length, file).toBeGreaterThan(0);
      for (const [, colour] of constants) expect(screen, `${file}: ${colour}`).toContain(colour?.toLowerCase());
    }
  });
});
