// Notes that explain what a solver did.
import { expect, test } from "./helpers";

test("a bob driven over the top by explicit Euler is explained", async ({ page }) => {
  await page.goto("/lab/pendulum/?mode=advanced&solver=euler&amplitudeDeg=90&dtMs=20");
  await expect(page.getByTestId("spin")).toContainText("added enough energy to make it spin");
  await page.goto("/lab/pendulum/?mode=advanced&solver=rk4&amplitudeDeg=90&dtMs=20");
  await expect(page.getByTestId("results")).toBeVisible();
  await expect(page.getByTestId("spin")).toHaveCount(0);
});
