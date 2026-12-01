import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openLab, openTab, test } from "./helpers";

const panel = (page: Page) => page.getByTestId("challenge");
const status = (page: Page) => page.getByTestId("status");
const verdict = (page: Page) => page.getByTestId("verdict");

async function openChallenge(page: Page, id: string) {
  await openLab(page, `?challenge=${id}`);
  await expect(panel(page)).toContainText("Not yet");
  await openTab(page, "Controls");
}

async function set(page: Page, name: string, value: string) {
  const input = page.getByRole("spinbutton", { name });
  await input.fill(value);
  await input.press("Enter");
}

/** Plays (launches), then scrubs to the end of the flight. */
async function launch(page: Page) {
  await page.getByRole("button", { name: "Play" }).click();
  const timeline = page.getByTestId("timeline");
  await expect(timeline).toBeEnabled();
  await timeline.fill((await timeline.getAttribute("max")) ?? "0");
  await expect(verdict(page)).toBeVisible();
}

test("opens from the list, writes a shareable URL, and closes back", async ({ page }) => {
  await openLab(page, "?speedMps=33");
  await page.getByRole("button", { name: "Challenges" }).click();
  await page.getByRole("button", { name: "Hit the target" }).click();
  await expect(panel(page)).toContainText("Land the ball 40 m away, within 1 m.");
  await expect(panel(page)).toContainText("Speed (m/s) 10 to 30; Angle (degrees) 5 to 85");
  await expect(page).toHaveURL(/speedMps=15&.*challenge=target-40/);

  await page.getByRole("button", { name: "Close challenges" }).click();
  await expect(panel(page)).toHaveCount(0);
  await expect(page).not.toHaveURL(/challenge=/);
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton", { name: "Speed (m/s)" })).toHaveValue("33");
});

test("target: results stay hidden until launch, then failure and success", async ({ page }) => {
  await openChallenge(page, "target-40");
  await expect(page.getByTestId("results")).toHaveCount(0);
  await expect(page.getByTestId("timeline")).toBeDisabled();
  await set(page, "Speed (m/s)", "25");
  await expect(page.getByTestId("results")).toHaveCount(0);

  await launch(page);
  await expect(status(page)).toHaveText("Not yet");
  await expect(verdict(page)).toHaveText("Your ball landed 63.7 m away.");
  await expect(page.getByTestId("results")).toBeVisible();

  // Changing a value hides everything again.
  await set(page, "Speed (m/s)", "20");
  await expect(verdict(page)).toHaveCount(0);
  await expect(page.getByTestId("results")).toHaveCount(0);
  await set(page, "Angle (degrees)", "39");
  await launch(page);
  await expect(status(page)).toHaveText("Success");
});

test("cliff: only the angle is free, and a link cannot change the rest", async ({ page }) => {
  await openLab(page, "?challenge=cliff-angle&speedMps=99&gravityMps2=1&heightM=0&angleDeg=60");
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton")).toHaveCount(1);
  await expect(panel(page)).toContainText("Speed (m/s) 25; Gravity (m/s²) 9.81; Launch height (m) 10");
  await expect(page.getByRole("spinbutton", { name: "Angle (degrees)" })).toHaveValue("60");

  await launch(page);
  await expect(status(page)).toHaveText("Not yet");
  await expect(verdict(page)).toContainText("Another angle goes farther.");
  await expect(panel(page)).not.toContainText("41.1");

  await set(page, "Angle (degrees)", "41");
  await launch(page);
  await expect(status(page)).toHaveText("Success");
  await expect(verdict(page)).toContainText("The best angle is 41.1°, giving 73.0 m.");
});

test("height: too fast is not enough; 20 m/s straight up succeeds", async ({ page }) => {
  await openChallenge(page, "gentle-height");
  await set(page, "Speed (m/s)", "23");
  await set(page, "Angle (degrees)", "60");
  await launch(page);
  await expect(verdict(page)).toContainText("a slower launch can do it too");
  await expect(status(page)).toHaveText("Not yet");

  await set(page, "Speed (m/s)", "20");
  await set(page, "Angle (degrees)", "90");
  await launch(page);
  await expect(status(page)).toHaveText("Success");
});

test("reduced motion: nothing is drawn until Launch", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openChallenge(page, "target-40");
  await page.waitForTimeout(500);
  await expect(page.getByTestId("results")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
  await page.getByRole("button", { name: "Launch" }).click();
  await expect(verdict(page)).toBeVisible();
  await expect(page.getByTestId("results")).toBeVisible();
});

test("an unknown challenge in a link is ignored", async ({ page }) => {
  await openLab(page, "?challenge=nope&speedMps=30");
  await expect(page.getByTestId("results")).toBeVisible();
  await expect(panel(page)).toHaveCount(0);
});

test("starting a challenge ends a pending prediction", async ({ page }) => {
  await openLab(page, "");
  await page.getByRole("button", { name: "Challenges" }).click();
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await expect(panel(page)).toContainText("Pick a challenge.");
});

test("axe and 360 px: list, aiming and solved", async ({ page }) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    ).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  };
  await openLab(page);
  await page.getByRole("button", { name: "Challenges" }).click();
  await expect(panel(page)).toContainText("Pick a challenge.");
  await check();
  await page.getByRole("button", { name: "Farthest from a cliff" }).click();
  await check();
  await openTab(page, "Controls");
  await set(page, "Angle (degrees)", "41");
  await launch(page);
  await check();
});

test("the verdict is brought into view and not covered by the scene", async ({ page }) => {
  await openChallenge(page, "target-40");
  // Scrolled down to the last slider, as after choosing a value on a phone.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await launch(page);
  await expect(status(page)).toBeInViewport();
  const covered = await status(page).evaluate((element) => {
    const box = element.getBoundingClientRect();
    const onTop = document.elementFromPoint(box.left + 5, box.top + box.height / 2);
    return !element.contains(onTop);
  });
  expect(covered).toBe(false);
});
