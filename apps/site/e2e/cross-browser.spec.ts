// Smoke tests for Firefox and WebKit: load, change a parameter, play, round-trip the URL.
// The full suite runs in Chromium only; this file runs in every project.
import { expect, openLab, test, timelineValue } from "./helpers";

test("projectile: loads, changes a parameter, plays, and the URL reopens the same state", async ({
  page,
}) => {
  await openLab(page, "?mode=guided&speedMps=25");
  await expect(page.getByTestId("results")).toHaveText(/Range: 63\.7 m/);
  const speed = page.getByRole("spinbutton", { name: "Speed (m/s)" });
  await speed.fill("40");
  await speed.press("Enter");
  await expect(page.getByTestId("results")).toHaveText(/Range: 163\.1 m/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  await expect(page).toHaveURL(/speedMps=40/);
  const url = page.url();
  await page.goto(url);
  await expect(page.getByTestId("results")).toHaveText(/Range: 163\.1 m/);
});

test("pendulum: loads, changes a parameter, plays, and the URL reopens the same state", async ({
  page,
}) => {
  await page.goto("/lab/pendulum/?mode=guided");
  await expect(page.getByTestId("timeline")).toBeVisible();
  const length = page.getByRole("spinbutton", { name: "Length (m)" });
  await length.fill("2");
  await length.press("Enter");
  await expect(page).toHaveURL(/lengthM=2/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("spinbutton", { name: "Length (m)" })).toHaveValue("2");
});

test("a theory page renders its formulas", async ({ page }) => {
  await page.goto("/theory/pendulum/");
  await expect(page.locator(".katex").first()).toBeVisible();
});
