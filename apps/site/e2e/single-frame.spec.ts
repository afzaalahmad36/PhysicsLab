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

for (const [lab, name, query, control] of [
  ["pendulum", "guided", "?mode=guided", "Length (m)"],
  ["pendulum", "free", "?mode=free", "Length (m)"],
  ["pendulum", "advanced", "?mode=advanced", "Length (m)"],
  ["projectile", "guided", "?mode=guided", "Speed (m/s)"],
  ["projectile", "free", "?mode=free", "Speed (m/s)"],
  ["waves", "travelling", "?mode=travelling", "Tension (N)"],
  ["waves", "standing", "?mode=standing", "Tension (N)"],
  ["ripple", "moving water", "?mode=ripples", "Wavelength (cm)"],
  ["ripple", "still pattern", "?mode=pattern", "Wavelength (cm)"],
] as const) {
  test(`${lab}, ${name}: everything is in one frame at 1280 x 720`, async ({ page }) => {
    await page.goto(`/lab/${lab}/${query}`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    await expect(page.locator("[data-graph]:visible canvas")).toHaveCount(1);
    await expectOneFrame(page, control);
  });
}

for (const mode of ["single", "series", "parallel"]) {
  test(`circuit, ${mode}: everything is in one frame at 1280 x 720`, async ({ page }) => {
    await page.goto(`/lab/circuit/?mode=${mode}`);
    await expect(page.locator("[data-graph]:visible canvas")).toHaveCount(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
    await expect(page.locator("main svg[role=img]")).toBeInViewport({ ratio: 1 });
    await expect(page.locator("[data-graph]:visible canvas").first()).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId("results")).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("spinbutton", { name: "Source voltage (V)" })).toBeInViewport({ ratio: 1 });
  });
}

for (const [lab, query] of [
  ["pendulum", "?mode=measure&seed=11"],
  ["projectile", "?mode=measure&seed=4242"],
  ["waves", "?mode=measure&seed=4242"],
  ["ripple", "?mode=measure&seed=4242"],
  ["circuit", "?mode=measure&seed=4242"],
  ["pendulum", "?mode=free&view=projector"],
  ["projectile", "?mode=free&view=projector"],
] as const) {
  test(`${lab} ${query}: Measure and the projector scroll inside the frame, not the page`, async ({ page }) => {
    await page.goto(`/lab/${lab}/${query}`);
    await expect(page.locator("main button, main [data-testid]").first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
    await expect(page.locator("main h1")).toBeInViewport({ ratio: 1 });
    if (query.includes("measure")) {
      await expect(page.getByRole("radio", { name: "Measure" })).toBeInViewport({ ratio: 1 });
    } else {
      await expect(page.getByRole("button", { name: "Exit projector view" })).toBeInViewport({ ratio: 1 });
    }
  });
}

test("ripple tank: an open question, and its outcome, keep the page in one frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/lab/ripple/");
  const noScroll = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  await noScroll();
  await expect(page.getByRole("img", { name: /still water/ })).toBeInViewport({ ratio: 1 });
  await page.locator('input[value="fewer"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  await expect(page.getByTestId("outcome")).toBeVisible();
  await noScroll();
  await expect(page.getByTestId("outcome").getByText("You were right.")).toBeInViewport({ ratio: 1 });
});

test("circuit: an open question, and its outcome, keep the page in one frame", async ({ page }) => {
  await page.goto("/lab/circuit/");
  const noScroll = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
  await noScroll();
  await expect(page.locator("main svg[role=img]")).toBeInViewport({ ratio: 1 });
  await page.locator('input[value="double"]').check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
  await expect(page.getByTestId("outcome")).toBeVisible();
  await noScroll();
  await expect(page.getByTestId("outcome").getByText("You were right.")).toBeInViewport({ ratio: 1 });
});

test("projectile, free: the graph switch shows one graph at a time", async ({ page }) => {
  await page.goto("/lab/projectile/?mode=free");
  await expect(page.locator("[data-graph]:visible canvas")).toHaveCount(1);
  await page.getByRole("group", { name: "Graphs" }).getByRole("button", { name: "Velocity against time" }).click();
  await expect(page.locator('[data-graph="vt"]:visible canvas')).toHaveCount(1);
  await expect(page.locator("[data-graph]:visible canvas")).toHaveCount(1);
  await expectOneFrame(page, "Speed (m/s)");
});

for (const scheme of ["light", "dark"] as const) {
  test(`lab frames, ${scheme} theme: axe finds nothing and nothing is wider than the window`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      colorScheme: scheme,
      viewport: { width: 1280, height: 720 },
      serviceWorkers: "block",
    });
    const page = await context.newPage();
    for (const url of [
      "pendulum/?mode=guided",
      "pendulum/?mode=advanced",
      "projectile/?mode=guided",
      "projectile/?mode=free",
      "waves/?mode=travelling",
      "waves/?mode=standing&components=1",
      "ripple/?mode=ripples",
      "ripple/?mode=pattern",
      "circuit/?mode=single",
      "circuit/?mode=series",
      "circuit/?mode=parallel",
    ]) {
      await page.goto(`/lab/${url}`);
      // The circuit lab has no time, so no timeline: its diagram is the sign that it has loaded.
      await expect(page.getByTestId("timeline").or(page.locator("main svg[role=img]"))).toBeVisible();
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
