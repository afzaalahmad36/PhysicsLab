// axe and sideways scrolling on every pendulum mode and tab.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openTab, test } from "./helpers";

async function check(page: Page, state: string): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    state,
  ).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    state,
  ).toBeLessThanOrEqual(0);
}

for (const mode of ["guided", "free", "advanced"]) {
  test(`axe and width: every tab in ${mode} mode`, async ({ page }) => {
    await page.goto(`/lab/pendulum/?mode=${mode}`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    for (const tab of ["Controls", "Graph", "Data"] as const) {
      await openTab(page, tab);
      await expect(page.locator("canvas:visible").last()).toBeVisible();
      await check(page, `${mode}, ${tab}`);
    }
    await openTab(page, "Graph");
    // Each button turns into "View as graph" once pressed, so the next one is always the first left.
    const toggles = page.getByRole("button", { name: /View as table/ });
    while (await toggles.count()) await toggles.first().click();
    await check(page, `${mode}, graphs as tables`);
  });
}

test("axe and width: every notice and the longest labels", async ({ page }) => {
  // Version warning, raised step, damping text, drift, debug readout and the widest legend.
  await page.goto(
    "/lab/pendulum/?v=9&mode=advanced&solver=semiImplicitEuler&dampingPerS=0.1&lengthM=3&gravityMps2=1&periods=20&debug=1",
  );
  await expect(page.getByTestId("timeline")).toBeVisible();
  await openTab(page, "Controls");
  await expect(page.getByTestId("step-used")).toBeVisible();
  await check(page, "all notices");
  await page.getByRole("combobox", { name: "Solver" }).selectOption("analytical");
  await openTab(page, "Graph");
  await expect(page.getByText("so there is no energy graph")).toBeVisible();
  await check(page, "formula chosen");
});
