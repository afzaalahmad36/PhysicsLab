import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openLab, openTab, showGraph, test } from "./helpers";

async function expectNoViolations(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  // Report only what is needed to find the problem.
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
}

for (const mode of ["guided", "free"]) {
  test(`axe: no violations in ${mode} mode`, async ({ page }) => {
    await openLab(page, `?mode=${mode}`);
    await expectNoViolations(page);
    for (const tab of ["Graph", "Data"] as const) {
      await openTab(page, tab);
      await expect(page.locator("canvas:visible").last()).toBeVisible();
      await expectNoViolations(page);
    }
  });
}

test("axe: no violations with a table and the version warning", async ({ page }) => {
  await openLab(page, "?v=9&mode=free");
  await openTab(page, "Graph");
  await showGraph(page, "Velocity against time");
  await page.getByRole("button", { name: /View as table: Velocity/ }).click();
  await expect(page.locator("table")).toHaveCount(1);
  await expectNoViolations(page);
});

test("axe: no violations on the home page", async ({ page }) => {
  await page.goto("/");
  await expectNoViolations(page);
});
