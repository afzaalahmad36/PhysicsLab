// The spring-mass lab, on a desktop and a 360 × 740 phone: behaviour, axe in both themes on every mode
// and tab, and the single frame at 1280 × 720.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, isPhone, openTab, showGraph, test, timelineValue } from "./helpers";

async function openSpring(page: Page, query = "?mode=guided"): Promise<void> {
  await page.goto(`/lab/spring-mass/${query}`);
  await expect(page.getByTestId("timeline")).toBeVisible();
}

const box = (page: Page, name: string) => page.getByRole("spinbutton", { name });
const query = (page: Page) => new URL(page.url()).searchParams;

async function setValue(page: Page, name: string, value: string): Promise<void> {
  await box(page, name).fill(value);
  await box(page, name).press("Enter");
}

async function chooseMode(page: Page, name: "Guided" | "Free" | "Advanced"): Promise<void> {
  await openTab(page, "Controls");
  await page.getByRole("radio", { name }).check();
}

test("the home page links to the lab, which starts in Guided mode", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Mass on a spring" }).click();
  await expect(page.getByTestId("results")).toHaveText(
    "Period 0.993 s, frequency 1.007 Hz. No damping: the size of the oscillation does not change.",
  );
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Guided" })).toBeChecked();
  await expect(box(page, "Mass (kg)")).toHaveValue("0.5");
  await expect(box(page, "Starting displacement (m)")).toHaveValue("0.2");
  await expect(page.getByRole("spinbutton")).toHaveCount(2);
  await expect(page.getByTestId("fixed-values")).toContainText("20 N/m, no damping, 5 periods");
  // A visit alone does not rewrite the address.
  expect(new URL(page.url()).search).toBe("");
});

test("a changed parameter updates the results and the URL, which restores it", async ({ page }) => {
  await openSpring(page);
  await openTab(page, "Controls");
  // Four times the mass, twice the period.
  await setValue(page, "Mass (kg)", "2");
  await expect(page.getByTestId("results")).toContainText("Period 1.987 s");
  await expect.poll(() => query(page).get("massKg")).toBe("2");

  await page.getByRole("slider", { name: "Starting displacement (m)" }).press("ArrowRight");
  await expect(box(page, "Starting displacement (m)")).toHaveValue("0.21");
  await expect.poll(() => query(page).get("amplitudeM")).toBe("0.21");
  // The period does not depend on the amplitude.
  await expect(page.getByTestId("results")).toContainText("Period 1.987 s");

  await page.getByRole("checkbox", { name: "Show velocity arrow" }).check();
  await expect.poll(() => query(page).get("velocity")).toBe("1");

  const url = page.url();
  await page.reload();
  await expect(page.getByTestId("timeline")).toBeVisible();
  await openTab(page, "Controls");
  await expect(box(page, "Mass (kg)")).toHaveValue("2");
  await expect(box(page, "Starting displacement (m)")).toHaveValue("0.21");
  await expect(page.getByRole("checkbox", { name: "Show velocity arrow" })).toBeChecked();
  expect(page.url()).toBe(url);
});

test("a link restores mode and solver, and clamps what is out of range", async ({ page }) => {
  await openSpring(
    page,
    "?v=9&mode=advanced&solver=semiImplicitEuler&massKg=99&amplitudeM=abc&dampingKgPerS=0.25&periods=3",
  );
  await expect(page.getByRole("alert").filter({ hasText: "different version" })).toBeVisible();
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Advanced" })).toBeChecked();
  await expect(page.getByRole("combobox", { name: "Solver" })).toHaveValue("semiImplicitEuler");
  await expect(box(page, "Mass (kg)")).toHaveValue("5");
  await expect(box(page, "Starting displacement (m)")).toHaveValue("0.2");
  await expect(box(page, "Damping (kg/s)")).toHaveValue("0.25");
  await expect(box(page, "Run length (undamped periods)")).toHaveValue("3");
});

test("play moves the block, pause holds it, reset returns it", async ({ page }) => {
  await openSpring(page);
  const state = page.getByTestId("state");
  await openTab(page, "Data");
  await expect(state).toHaveText("t = 0.00 s. x = 0.200 m, v = 0.000 m/s.");
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();
  const paused = await timelineValue(page);
  await expect(state).toContainText(`t = ${paused.toFixed(2)} s`);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(state).toContainText("t = 0.00 s");
});

test("the timeline and the graph cursor follow each other", async ({ page }) => {
  await openSpring(page);
  await openTab(page, "Graph");
  const cursor = page.getByTestId("graph-cursor");
  await expect(cursor).toHaveCount(1);
  const left = () => cursor.evaluate((e) => (e as HTMLElement).getBoundingClientRect().left);
  const start = await left();
  await page.getByTestId("timeline").fill("2.5");
  await expect.poll(left).toBeGreaterThan(start + 20);

  const plot = page.locator("[data-graph=x] .u-over");
  await plot.scrollIntoViewIfNeeded();
  const size = await plot.boundingBox();
  await plot.click({ position: { x: (size?.width ?? 0) * 0.2, y: 20 } });
  // A fifth of five periods of 0.993 s.
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.85);
  expect(await timelineValue(page)).toBeLessThan(1.15);
});

test("switching mode changes the controls, and what runs", async ({ page }) => {
  await openSpring(page, "?mode=free&dampingKgPerS=0.5");
  const results = page.getByTestId("results");
  await expect(results).toContainText("Underdamped");
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton")).toHaveCount(5);
  await expect(page.getByRole("combobox", { name: "Solver" })).toHaveCount(0);

  await chooseMode(page, "Guided");
  await expect(page.getByRole("spinbutton")).toHaveCount(2);
  await expect(results).toContainText("No damping");
  // The value is kept for the other modes.
  await expect.poll(() => query(page).get("dampingKgPerS")).toBe("0.5");

  await chooseMode(page, "Advanced");
  await expect(page.getByRole("spinbutton")).toHaveCount(6);
  await expect(results).toContainText("Underdamped");
  await expect(page.getByTestId("energy-drift")).toContainText("Damping removes energy");
});

test("switching the solver shows its energy drift", async ({ page }) => {
  await openSpring(page, "?mode=advanced");
  const drift = page.getByTestId("energy-drift");
  await expect(drift).toContainText("Energy with RK4: less than 0.0001% at the end");
  await openTab(page, "Controls");
  const solver = page.getByRole("combobox", { name: "Solver" });
  // Explicit Euler gains energy: (1 + (hω)²) a step, 22% over five periods at 1 ms.
  await solver.selectOption("euler");
  await expect(drift).toContainText(/Energy with Explicit Euler: \+2\d(\.\d)?% at the end/);
  await solver.selectOption("semiImplicitEuler");
  await expect(drift).toContainText(/largest change 0\.3\d*%/);
});

test("critical and overdamped motion has no period; just below, it is longer than the run", async ({
  page,
}) => {
  const results = page.getByTestId("results");
  await openSpring(page, "?mode=free&massKg=0.5&stiffnessNPerM=2&dampingKgPerS=2");
  await expect(results).toContainText("no period. Critically damped");
  await openSpring(page, "?mode=free&massKg=0.1&stiffnessNPerM=1&dampingKgPerS=5");
  await expect(results).toContainText("no period. Overdamped");
  await expect(page.getByText("No oscillation", { exact: true })).toBeVisible();
  await openSpring(page, "?mode=free&massKg=0.1&stiffnessNPerM=1&dampingKgPerS=0.63");
  await expect(results).toContainText("longer than this run. Underdamped");
});

test("a long run says that it takes a longer step", async ({ page }) => {
  await openSpring(page, "?mode=advanced&massKg=5&stiffnessNPerM=1&periods=20");
  await openTab(page, "Controls");
  await expect(page.getByTestId("step-used")).toContainText("Step used: 14.05 ms, raised from 1 ms");
});

/** axe in both themes, no sideways scrolling, and controls large enough to touch. */
async function check(page: Page, state: string): Promise<void> {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
      `${state}, ${colorScheme}`,
    ).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    state,
  ).toBeLessThanOrEqual(0);
  const heights = await page
    .locator(
      "main button, main select, main input[type=number], main input[type=range], main label:has(input[type=radio]), main label:has(input[type=checkbox])",
    )
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  expect(Math.min(...heights), `${state}: smallest control`).toBeGreaterThanOrEqual(44);
}

const GRAPHS = {
  guided: ["Displacement against time"],
  free: ["Displacement against time"],
  advanced: ["Displacement against time", "Velocity against time", "Energy against time"],
};

for (const [mode, titles] of Object.entries(GRAPHS)) {
  test(`accessibility, ${mode}: every tab, graph and table`, async ({ page }) => {
    await openSpring(page, `?mode=${mode}&velocity=1`);
    await check(page, "controls");
    await openTab(page, "Graph");
    await expect(page.locator("[data-graph] canvas")).toHaveCount(titles.length);
    for (const title of titles) {
      await showGraph(page, title);
      await check(page, title);
      await page.getByRole("button", { name: `View as table: ${title}` }).click();
      await check(page, `${title}, as a table`);
      await page.getByRole("button", { name: `View as graph: ${title}` }).click();
    }
    if (isPhone(page)) {
      await openTab(page, "Data");
      await check(page, "data tab");
    }
  });
}

test("accessibility: the notices (other version, no oscillation, raised step)", async ({ page }) => {
  await openSpring(
    page,
    "?v=9&mode=advanced&massKg=5&stiffnessNPerM=1&dampingKgPerS=5&periods=20&solver=euler",
  );
  await openTab(page, "Controls");
  await expect(page.getByTestId("step-used")).toBeVisible();
  await check(page, "notices");
});

for (const mode of ["guided", "free", "advanced"]) {
  test(`${mode}: everything is in one frame at 1280 x 720`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the viewport is fixed, so one project is enough");
    await page.setViewportSize({ width: 1280, height: 720 });
    await openSpring(page, `?mode=${mode}`);
    await expect(page.locator("[data-graph]:visible canvas").first()).toBeInViewport({ ratio: 1 });
    expect(
      await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight),
    ).toBeLessThanOrEqual(0);
    await expect(page.locator("main canvas").first()).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId("results")).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId("timeline")).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: "Play" })).toBeInViewport({ ratio: 1 });
    await expect(box(page, "Mass (kg)")).toBeInViewport({ ratio: 1 });
  });
}
