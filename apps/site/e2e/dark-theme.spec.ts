// Accessibility in the dark theme, at phone width (Phase 5B). The other specs run in the light theme; this
// one emulates `prefers-color-scheme: dark` and runs axe on every kind of view.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./helpers";

/** --bg of the dark theme (globals.css). */
const DARK_PAGE = "rgb(10, 16, 32)";

test.use({ colorScheme: "dark", viewport: { width: 360, height: 740 } });
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "phone-360", "the viewport is fixed, so one project is enough");
});

async function check(page: Page) {
  // The theme under test really is the dark one.
  await expect(page.locator("body")).toHaveCSS("background-color", DARK_PAGE);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual(
    [],
  );
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
  ).toBeLessThanOrEqual(0);
}

/** A lab is ready when its timeline, or in Measure mode its tabs, are there. */
async function openView(page: Page, path: string) {
  await page.goto(path);
  if (path.includes("mode=measure")) await expect(page.getByRole("tab").first()).toBeVisible();
  else if (path.startsWith("/lab/")) await expect(page.getByTestId("timeline")).toBeVisible();
  else await expect(page.locator("main h1")).toBeVisible();
}

const VIEWS: [name: string, path: string][] = [
  ["home", "/"],
  ["projectile, prediction open", "/lab/projectile/"],
  ["projectile, guided", "/lab/projectile/?mode=guided"],
  ["projectile, free", "/lab/projectile/?mode=free"],
  ["projectile, measure", "/lab/projectile/?mode=measure&seed=4242"],
  ["pendulum, prediction open", "/lab/pendulum/"],
  ["pendulum, guided", "/lab/pendulum/?mode=guided"],
  ["pendulum, free", "/lab/pendulum/?mode=free"],
  ["pendulum, advanced", "/lab/pendulum/?mode=advanced"],
  ["pendulum, measure", "/lab/pendulum/?mode=measure&seed=11"],
  ["projectile theory", "/theory/projectile/"],
  ["pendulum theory", "/theory/pendulum/"],
  ["teacher page", "/teacher/"],
  ["projectile projector", "/lab/projectile/?mode=free&view=projector"],
  ["pendulum projector", "/lab/pendulum/?mode=free&view=projector"],
];

for (const [name, path] of VIEWS) {
  test(`dark theme, axe at 360 px: ${name}`, async ({ page }) => {
    await openView(page, path);
    if (path.includes("view=projector")) {
      await expect(page.getByRole("button", { name: "Exit projector view" })).toBeVisible();
    }
    await check(page);
  });
}

test("dark theme, axe at 360 px: a prediction answered and explained", async ({ page }) => {
  await openView(page, "/lab/projectile/");
  await page.locator('input[value="x4"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  await check(page);
  await page.getByTestId("timeline").focus();
  await page.keyboard.press("End");
  await expect(page.getByTestId("results")).toBeVisible();
  await check(page);
});

test("dark theme, axe at 360 px: a fitted Measure graph", async ({ page }) => {
  await openView(page, "/lab/pendulum/?mode=measure&seed=11");
  for (const length of ["0.3", "1", "2", "3"]) {
    await page.getByRole("spinbutton", { name: "Length L (m)" }).fill(length);
    await page.getByRole("button", { name: /^Time \d+ oscillations$/ }).click();
  }
  await page.getByRole("tab", { name: "Graph" }).click();
  await page.getByRole("button", { name: "Fit a line" }).click();
  await expect(page.locator("main canvas")).toHaveCount(1);
  await check(page);
});
