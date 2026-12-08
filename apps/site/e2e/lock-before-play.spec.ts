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

/** The scene canvas holds no path, vector or ghost pixels: only its ground, ball and empty background. */
async function expectEmptyScene(page: Page) {
  const found = await page.locator("main canvas").first().evaluate((canvas: HTMLCanvasElement) => {
    const data = canvas.getContext("2d")?.getImageData(0, 0, canvas.width, canvas.height).data ?? [];
    const near = (i: number, r: number, g: number, b: number) =>
      Math.abs((data[i] ?? 0) - r) < 24 && Math.abs((data[i + 1] ?? 0) - g) < 24 && Math.abs((data[i + 2] ?? 0) - b) < 24;
    for (let i = 0; i < data.length; i += 4) {
      if (near(i, 255, 179, 71) || near(i, 127, 227, 203) || near(i, 111, 143, 132)) return true; // path, vector, ghost
    }
    return false;
  });
  expect(found).toBe(false);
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
    if (lab === "projectile") await expectEmptyScene(page);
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
