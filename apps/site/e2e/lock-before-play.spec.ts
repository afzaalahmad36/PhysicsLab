// A committed prediction keeps the result hidden until the run is played: the numbers, the readouts and
// the whole curve would give the answer away. Memory only; nothing is stored.
import type { Page } from "@playwright/test";
import { expect, isPhone, openTab, test } from "./helpers";

async function expectNothingRevealed(page: Page, resultWord: RegExp) {
  const tabs = isPhone(page) ? (["Controls", "Graph", "Data"] as const) : (["Controls"] as const);
  for (const tab of tabs) {
    if (isPhone(page)) await openTab(page, tab);
    await expect(page.getByTestId("results")).toHaveCount(0);
    await expect(page.getByTestId("state")).toHaveCount(0);
    await expect(page.locator("[data-graph], table")).toHaveCount(0);
    await expect(page.getByTestId("velocity-vector")).toHaveCount(0);
    expect(await page.locator("main").innerText()).not.toMatch(resultWord);
  }
  await expect(page.getByTestId("announcer")).toHaveText("");
}

for (const [lab, answer, resultWord] of [
  ["projectile", "x4", /Range: \d/],
  ["pendulum", "double", /Exact period \d/],
] as const) {
  test(`${lab}: a committed answer shows no result and no curve until Play`, async ({ page }) => {
    await page.goto(`/lab/${lab}/`);
    await page.locator(`input[value="${answer}"]`).check();
    await page.getByRole("button", { name: "Lock in my answer" }).click();
    await expect(page.getByTestId("your-prediction")).toBeVisible();
    await expectNothingRevealed(page, resultWord);
    // Nothing is revealed later by itself.
    await page.waitForTimeout(1200);
    await expectNothingRevealed(page, resultWord);

    await page.getByRole("button", { name: "Play" }).click();
    if (isPhone(page)) await openTab(page, "Controls");
    await expect(page.getByTestId("results")).toBeVisible();
    if (isPhone(page)) await openTab(page, "Graph");
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  });
}
