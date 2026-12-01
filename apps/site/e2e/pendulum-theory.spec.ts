// The pendulum theory page, on a desktop and a 360 × 740 phone.
import AxeBuilder from "@axe-core/playwright";
import { gzipSync } from "node:zlib";
import { expect, test } from "./helpers";

const THEORY_JS = 150_000;

test("shows the draft banner, the template sections and the computed table", async ({ page }) => {
  await page.goto("/theory/pendulum/");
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
  await expect(page.locator("footer")).toContainText("draft, not independently reviewed");
  const rows = page.getByTestId("small-angle-table").locator("tbody tr");
  await expect(rows).toHaveCount(7);
  await expect(rows.nth(5)).toContainText("60°1.04720.866020.92%7.32%");
});

test("renders the maths without errors, and only with fonts that are shipped", async ({ page }) => {
  await page.goto("/theory/pendulum/");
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

test("is linked from the home page and the lab, and links back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Pendulum theory" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Simple pendulum: the theory");
  await page.getByRole("link", { name: "Try it in the pendulum lab" }).first().click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  await page.getByRole("link", { name: "Read the theory" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the theory");
});

test("does not scroll sideways, and wide content scrolls from the keyboard", async ({ page }) => {
  await page.goto("/theory/pendulum/");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  const wide = page.locator(".katex-display").first();
  await wide.focus();
  await expect(wide).toBeFocused();
});

test("axe: no violations", async ({ page }) => {
  await page.goto("/theory/pendulum/");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
});

test("ships no KaTeX or lab JavaScript", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
  const pending: Promise<Buffer>[] = [];
  page.on("response", (response) => {
    if (!new URL(response.url()).pathname.endsWith(".js")) return;
    const body = response.body();
    body.catch(() => {});
    pending.push(body);
  });
  await page.goto("/theory/pendulum/");
  await page.waitForLoadState("networkidle");
  const scripts = await Promise.all(pending);
  const size = scripts.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);
  console.log(`Pendulum theory, JavaScript: ${(size / 1000).toFixed(1)} KB of 150.0 KB`);
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(THEORY_JS);
  for (const marker of ["KaTeX", "raised from {chosen} ms", "Mystery gravity"]) {
    expect(scripts.filter((body) => body.includes(marker)), marker).toEqual([]);
  }
});
