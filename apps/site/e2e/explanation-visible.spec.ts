// After Play, the "Explanation" heading always has visible text under it, for every question in both labs.
import { expect, test } from "./helpers";

for (const [lab, questions] of [
  ["projectile", 4],
  ["pendulum", 4],
] as const) {
  test(`${lab}: every question shows its explanation text`, async ({ page }) => {
    await page.goto(`/lab/${lab}/`);
    for (let n = 0; n < questions; n++) {
      await expect(page.getByRole("button", { name: "Lock in my answer" })).toBeVisible();
      const radio = page.locator('[data-testid="prediction"] input[type="radio"]').first();
      if (await radio.count()) await radio.check();
      else await page.locator('[data-testid="prediction"] input[type="number"]').fill("50");
      await page.getByRole("button", { name: "Lock in my answer" }).click();
      await page.getByRole("button", { name: "Play" }).click();
      // Jump to the end of the run, which is what ends the watching.
      const timeline = page.getByTestId("timeline");
      await timeline.fill((await timeline.getAttribute("max")) ?? "0");
      const outcome = page.getByTestId("outcome");
      await expect(outcome).toBeVisible();
      const details = outcome.locator("details");
      await expect(details).toHaveAttribute("open", "");
      await expect(details.locator("summary")).toBeVisible();
      const paragraph = details.locator("p").last();
      await expect(paragraph).toBeVisible();
      expect(((await paragraph.textContent()) ?? "").trim().length).toBeGreaterThan(10);
      await expect(details.locator("li").first()).toBeVisible();
      await page.getByRole("button", { name: "Next question" }).click();
    }
  });
}
