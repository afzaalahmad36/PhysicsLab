// The spring-mass theory page, on a desktop and a 360 × 740 phone.
import AxeBuilder from "@axe-core/playwright";
import { gzipSync } from "node:zlib";
import { expect, test } from "./helpers";

const THEORY_JS = 150_000;

test("shows the draft banner, the template sections and no maths error", async ({ page }) => {
  await page.goto("/theory/spring-mass/");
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
  await expect(page.locator(".katex-display").first()).toBeVisible();
  await expect(page.locator(".katex-error")).toHaveCount(0);
});

test("is linked from the home page and the lab, and links back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Spring theory" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mass on a spring: the theory");
  await page.getByRole("link", { name: "Try it in the spring lab" }).first().click();
  await expect(page.getByTestId("timeline")).toBeVisible();
  await page.getByRole("link", { name: "Read the theory" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("the theory");
});

test("does not scroll sideways, and wide content scrolls from the keyboard", async ({ page }) => {
  await page.goto("/theory/spring-mass/");
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
  const wide = page.locator(".katex-display").first();
  await wide.focus();
  await expect(wide).toBeFocused();
});

test("axe: no violations in light and dark", async ({ page }) => {
  await page.goto("/theory/spring-mass/");
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      colorScheme,
    ).toEqual([]);
  }
});

test("ships no KaTeX or lab JavaScript", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
  const pending: Promise<Buffer>[] = [];
  const html: Promise<Buffer>[] = [];
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (path === "/theory/spring-mass/") html.push(response.body());
    if (!path.endsWith(".js")) return;
    const body = response.body();
    body.catch(() => {});
    pending.push(body);
  });
  await page.goto("/theory/spring-mass/");
  await page.waitForLoadState("networkidle");
  const scripts = await Promise.all(pending);
  const zipped = (files: Buffer[]) =>
    files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);
  const size = zipped(scripts);
  console.log(`Spring theory, JavaScript: ${(size / 1000).toFixed(1)} KB of 150.0 KB`);
  console.log(`Spring theory, HTML: ${(zipped(await Promise.all(html)) / 1000).toFixed(1)} KB`);
  expect(size).toBeGreaterThan(100_000);
  expect(size).toBeLessThan(THEORY_JS);
  for (const marker of ["KaTeX", "raised from {chosen} ms", "Timed in the simulation"]) {
    expect(scripts.filter((body) => body.includes(marker)), marker).toEqual([]);
  }
});
