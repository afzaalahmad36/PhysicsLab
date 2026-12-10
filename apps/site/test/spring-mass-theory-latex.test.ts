// The formula checks in spring-mass-theory.test.ts evaluate code, not the page's LaTeX. This snapshot
// makes any edit to a displayed formula deliberate: proofread the change, then update with `-u`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync("src/content/en/theory/spring-mass.md", "utf8").replace(/\r\n/g, "\n");

const formulas = Object.fromEntries(
  [...source.matchAll(/<!-- formula: ([a-z0-9-]+) -->\s*\$\$\n([\s\S]*?)\n\$\$/g)].map((match) => [
    match[1] ?? "",
    match[2] ?? "",
  ]),
);

describe("spring-mass theory page LaTeX", () => {
  it("captures every formula marker", () => {
    expect(Object.keys(formulas)).toHaveLength(source.match(/<!-- formula: /g)?.length ?? 0);
  });

  it("is unchanged since it was last proofread", () => {
    expect(formulas).toMatchSnapshot();
  });
});
