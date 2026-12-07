// The single frame (Phase 5D): on a 1280 x 720 window the whole experiment is in view and the page does
// not scroll. The scene, a graph, the controls, the result and the playback bar are each checked.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./helpers";

test.use({ viewport: { width: 1280, height: 720 } });
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the viewport is fixed, so one project is enough");
});

async function expectOneFrame(page: Page, firstControl: string) {
  // Nothing scrolls the page.
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
  ).toBeLessThanOrEqual(0);
  await expect(page.getByRole("img", { name: /./ }).first()).toBeInViewport({ ratio: 1 });
  await expect(page.locator("[data-graph]:visible canvas").first()).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId("results")).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId("timeline")).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: /^(Play|Pause)$/ })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("spinbutton", { name: firstControl })).toBeInViewport({ ratio: 1 });
}

for (const [name, query, control] of [
  ["guided", "?mode=guided", "Length (m)"],
  ["free", "?mode=free", "Length (m)"],
  ["advanced", "?mode=advanced", "Length (m)"],
] as const) {
  test(`pendulum, ${name}: everything is in one frame at 1280 x 720`, async ({ page }) => {
    await page.goto(`/lab/pendulum/${query}`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    await expect(page.locator("[data-graph]:visible canvas")).toHaveCount(1);
    await expectOneFrame(page, control);
  });
}

for (const scheme of ["light", "dark"] as const) {
  test(`pendulum frame, ${scheme} theme: axe finds nothing and nothing is wider than the window`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      colorScheme: scheme,
      viewport: { width: 1280, height: 720 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    for (const mode of ["guided", "advanced"]) {
      await page.goto(`/lab/pendulum/?mode=${mode}`);
      await expect(page.getByTestId("timeline")).toBeVisible();
      await expect(page.locator("[data-graph]:visible canvas")).toHaveCount(1);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id }) => id)).toEqual([]);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
      ).toBeLessThanOrEqual(0);
    }
    await context.close();
  });
}
