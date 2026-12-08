// Phone: the projector button is in the top bar (not the controls panel), and the scene is about 35% of the
// height (never under 200 px, plus the bar), so the content below keeps most of the screen.
import { expect, isPhone, test } from "./helpers";

for (const lab of ["projectile", "pendulum"]) {
  test(`${lab}: projector button is outside the tab panel; the scene is at most 35% of the height (200 px at least)`, async ({ page }) => {
    test.skip(!isPhone(page), "phone layout");
    await page.goto(`/lab/${lab}/?mode=guided`);
    const button = page.getByRole("button", { name: "Projector view" });
    await expect(button).toBeVisible();
    await expect(page.getByRole("tabpanel").getByRole("button", { name: "Projector view" })).toHaveCount(0);
    const box = await page.getByRole("region", { name: "Scene" }).boundingBox();
    const height = page.viewportSize()?.height ?? 0;
    // The scene (200 px at least) and its playback bar (about 90 px) are the whole of it.
    expect(box?.height ?? 0).toBeLessThanOrEqual(Math.max(310, 0.35 * height + 8));
  });
}
