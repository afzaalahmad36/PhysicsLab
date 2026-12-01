import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/theory/projectile/");
});

test("shows the draft banner, template sections and review fields", async ({ page }) => {
  await expect(page.getByText("Draft: not independently reviewed")).toBeVisible();
  await expect(page.locator("h2")).toHaveText([
    "The question",
    "Assumptions",
    "Derivation",
    "Worked example",
    "Common misconceptions",
    "Syllabus tags",
    "References",
  ]);
  await expect(page.locator("footer")).toContainText("draft, not yet reviewed");
  await expect(page.locator("footer")).toContainText("never");
});

test("renders the maths without errors, and only with fonts that are shipped", async ({ page }) => {
  await expect(page.locator(".katex-display").first()).toBeVisible();
  await expect(page.locator(".katex-error")).toHaveCount(0);

  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const weight = (value: string) =>
      value === "normal" ? "400" : value === "bold" ? "700" : value;
    const face = (family: string, w: string, style: string) =>
      `${family.replace(/["']/g, "")} ${weight(w)} ${style}`;
    const shipped = [...document.fonts]
      .filter((f) => f.family.includes("KaTeX"))
      .map((f) => ({ name: face(f.family, f.weight, f.style), status: f.status }));
    const used = new Set<string>();
    for (const element of document.querySelectorAll(".katex-html *")) {
      const hasText = [...element.childNodes].some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
      );
      const style = getComputedStyle(element);
      const family = style.fontFamily.split(",")[0] ?? "";
      if (hasText && family.includes("KaTeX")) {
        used.add(face(family, style.fontWeight, style.fontStyle));
      }
    }
    return {
      missing: [...used].filter((name) => !shipped.some((f) => f.name === name)),
      failed: shipped.filter((f) => f.status === "error").map((f) => f.name),
    };
  });
  // If this fails, add the font to FONTS in scripts/katex-assets.ts.
  expect(result).toEqual({ missing: [], failed: [] });
});

test("links to the lab and back", async ({ page }) => {
  await page.getByRole("link", { name: "Try it in the projectile lab" }).first().click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  await page.getByRole("link", { name: "Read the theory" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the theory");
});

test("does not scroll sideways, and wide formulas scroll by keyboard", async ({ page }) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  const wide = page.locator(".katex-display").first();
  await wide.focus();
  await expect(wide).toBeFocused();
});

test("axe: no violations", async ({ page }) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
});
