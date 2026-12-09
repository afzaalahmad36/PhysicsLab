// The pendulum's graph area is not blank between committing an answer and pressing Play.
import { expect, openTab, isPhone, test } from "./helpers";

test("pendulum: the graph area says to press Play, until it is played", async ({ page }) => {
  await page.goto("/lab/pendulum/");
  await page.locator('input[value="double"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  if (isPhone(page)) await openTab(page, "Graph");
  await expect(page.getByText("Press Play to see the graph.")).toBeVisible();
  await expect(page.locator("[data-graph]")).toHaveCount(0);
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.getByText("Press Play to see the graph.")).toHaveCount(0);
});
