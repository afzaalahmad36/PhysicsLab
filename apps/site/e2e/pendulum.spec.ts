// The pendulum lab, on a desktop and a 360 × 740 phone.
import type { Page } from "@playwright/test";
import { expect, isPhone, openTab, test, timelineValue } from "./helpers";

async function openPendulum(page: Page, query = "?mode=guided"): Promise<void> {
  await page.goto(`/lab/pendulum/${query}`);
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
  await page.getByRole("link", { name: "Simple pendulum" }).click();
  await expect(page.getByTestId("timeline")).toBeVisible();
  // A bare visit starts a question, which hides the results until it is closed.
  await page.getByRole("button", { name: "Close the question" }).click();
  await expect(page.getByTestId("results")).toHaveText(
    "Exact period 2.041 s, small-angle period 2.006 s: the exact period is 1.74% longer (ratio 1.0174).",
  );
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Guided" })).toBeChecked();
  await expect(box(page, "Length (m)")).toHaveValue("1");
  await expect(box(page, "Amplitude (degrees)")).toHaveValue("30");
  await expect(page.getByRole("spinbutton")).toHaveCount(2);
  await expect(page.getByTestId("fixed-values")).toContainText("no damping, 5 periods");
  // A visit alone does not rewrite the address.
  expect(new URL(page.url()).search).toBe("");
});

test("a changed parameter updates the results and the URL, which restores it", async ({ page }) => {
  await openPendulum(page);
  await openTab(page, "Controls");
  await setValue(page, "Amplitude (degrees)", "60");
  await expect(page.getByTestId("results")).toContainText("7.32% longer (ratio 1.0732)");
  await expect.poll(() => query(page).get("amplitudeDeg")).toBe("60");

  await page.getByRole("slider", { name: "Length (m)" }).press("ArrowRight");
  await expect(box(page, "Length (m)")).toHaveValue("1.05");
  await expect.poll(() => query(page).get("lengthM")).toBe("1.05");

  const url = page.url();
  await page.reload();
  await expect(page.getByTestId("timeline")).toBeVisible();
  await openTab(page, "Controls");
  await expect(box(page, "Length (m)")).toHaveValue("1.05");
  await expect(box(page, "Amplitude (degrees)")).toHaveValue("60");
  expect(page.url()).toBe(url);
});

test("a link restores mode and solver, and clamps what is out of range", async ({ page }) => {
  await openPendulum(
    page,
    "?v=9&mode=advanced&solver=semiImplicitEuler&lengthM=99&amplitudeDeg=abc&dampingPerS=0.25&periods=3",
  );
  await expect(page.getByRole("alert").filter({ hasText: "different version" })).toBeVisible();
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Advanced" })).toBeChecked();
  await expect(page.getByRole("combobox", { name: "Solver" })).toHaveValue("semiImplicitEuler");
  await expect(box(page, "Length (m)")).toHaveValue("3");
  await expect(box(page, "Amplitude (degrees)")).toHaveValue("30");
  await expect(box(page, "Damping (per second)")).toHaveValue("0.25");
  await expect(box(page, "Run length (periods)")).toHaveValue("3");
});

test("play moves the pendulum, pause holds it, reset returns it", async ({ page }) => {
  await openPendulum(page);
  const state = page.getByTestId("state");
  await openTab(page, "Data");
  await expect(state).toContainText("t = 0.00 s. Solid: θ = 30.0°. Dashed: θ = 30.0°.");
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();
  const paused = await timelineValue(page);
  await expect(state).toContainText(`t = ${paused.toFixed(2)} s`);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(state).toContainText("t = 0.00 s");
});

test("the timeline and the graph cursor follow each other", async ({ page }) => {
  await openPendulum(page);
  await openTab(page, "Graph");
  const cursor = page.getByTestId("graph-cursor");
  await expect(cursor).toHaveCount(1);
  const left = () => cursor.evaluate((e) => (e as HTMLElement).getBoundingClientRect().left);
  const start = await left();
  await page.getByTestId("timeline").fill("5");
  await expect.poll(left).toBeGreaterThan(start + 20);

  const plot = page.locator("[data-graph=theta] .u-over");
  await plot.scrollIntoViewIfNeeded();
  const size = await plot.boundingBox();
  await plot.click({ position: { x: (size?.width ?? 0) * 0.2, y: 20 } });
  // A fifth of five periods of 2.041 s.
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(1.8);
  expect(await timelineValue(page)).toBeLessThan(2.3);
});

test("the graph's table lists both angles every quarter period", async ({ page }) => {
  await openPendulum(page);
  await openTab(page, "Graph");
  await page.getByRole("button", { name: "View as table: Angle against time" }).click();
  const table = page.getByRole("region", { name: "Angle against time" });
  await expect(table.locator("tbody tr")).toHaveCount(21);
  await expect(table.locator("tbody tr").first()).toHaveText("0.00030.0030.00");
});

test("each mode shows its own controls, and damping acts only in Advanced", async ({ page }) => {
  await openPendulum(page, "?mode=advanced&dampingPerS=0.5");
  await expect(page.getByTestId("results")).toContainText("Without damping:");
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton")).toHaveCount(6);
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(2);

  await chooseMode(page, "Free");
  await expect(page.getByRole("spinbutton")).toHaveCount(4);
  await expect(page.getByRole("combobox", { name: "Solver" })).toHaveCount(0);
  await expect(page.getByTestId("results")).not.toContainText("Without damping:");
  await expect(page.getByTestId("energy-drift")).toHaveCount(0);
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);

  // The chosen value is kept for the return to Advanced.
  await chooseMode(page, "Advanced");
  await expect(box(page, "Damping (per second)")).toHaveValue("0.5");
});

test("switching the solver shows the energy drift", async ({ page }) => {
  await openPendulum(page, "?mode=advanced");
  const drift = page.getByTestId("energy-drift");
  await expect(drift).toContainText("Energy with RK4: less than 0.0001% at the end");
  await openTab(page, "Controls");
  const solver = page.getByRole("combobox", { name: "Solver" });

  await solver.selectOption("euler");
  await expect(drift).toContainText(/Energy with Explicit Euler: \+\d+(\.\d+)?% at the end/);
  const gained = Number(/\+([\d.]+)%/.exec((await drift.textContent()) ?? "")?.[1]);
  expect(gained).toBeGreaterThan(5);
  await expect.poll(() => query(page).get("solver")).toBe("euler");
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph=energy] canvas")).toHaveCount(1);
  await expect(page.getByText("does not conserve this energy, so it is not drawn")).toBeVisible();

  await openTab(page, "Controls");
  await solver.selectOption("analytical");
  await expect(drift).toHaveCount(0);
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph=energy]")).toHaveCount(0);
  await expect(page.getByText("so there is no energy graph")).toBeVisible();
});

test("a raised time step is shown next to the control", async ({ page }) => {
  await openPendulum(page, "?mode=advanced");
  await openTab(page, "Controls");
  const note = page.getByTestId("step-used");
  await expect(note).toHaveCount(0);
  await setValue(page, "Length (m)", "3");
  await setValue(page, "Gravity (m/s²)", "1");
  await setValue(page, "Amplitude (degrees)", "90");
  await setValue(page, "Run length (periods)", "20");
  await expect(note).toHaveText(
    "Step used: 12.85 ms, raised from 1 ms to keep long runs fast.",
  );
  // A chosen step longer than the cap runs as chosen.
  await setValue(page, "Time step (ms)", "20");
  await expect(note).toHaveCount(0);
});

test("the compute time shows only with ?debug=1, which later URLs keep", async ({ page }) => {
  await openPendulum(page);
  await expect(page.getByTestId("debug")).toHaveCount(0);

  await openPendulum(page, "?debug=1");
  await expect(page.getByTestId("debug")).toContainText(/Compute: \d+\.\d ms .* step 1 ms/);
  await openTab(page, "Controls");
  await setValue(page, "Length (m)", "2");
  await expect.poll(() => query(page).get("lengthM")).toBe("2");
  expect(query(page).get("debug")).toBe("1");
});

test("with reduced motion there is no Play, and the timeline still works", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openPendulum(page);
  await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
  expect(await timelineValue(page)).toBe(0);
  await page.getByTestId("timeline").fill("1");
  await openTab(page, "Data");
  await expect(page.getByTestId("state")).toContainText("t = 1.00 s");
});

test("the canvas is sharp but never above twice the CSS size", async ({ page }) => {
  await openPendulum(page);
  const ratio = await page
    .getByRole("img", { name: /^Pendulum of length/ })
    .evaluate((e) => (e as HTMLCanvasElement).width / e.getBoundingClientRect().width);
  const device = await page.evaluate(() => window.devicePixelRatio);
  expect(ratio).toBeCloseTo(Math.min(device, 2), 1);
});

test("controls are at least 44 px high and work from the keyboard", async ({ page }) => {
  await openPendulum(page, "?mode=advanced");
  await openTab(page, "Controls");
  const heights = await page
    .locator("main button, main select, main input[type=number], main input[type=range]")
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  expect(heights.length).toBeGreaterThan(10);
  expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);

  await box(page, "Amplitude (degrees)").press("Tab");
  await expect(page.getByRole("slider", { name: "Amplitude (degrees)" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(box(page, "Amplitude (degrees)")).toHaveValue("31");
});

test("on a phone the sticky scene leaves more than half the screen", async ({ page }) => {
  test.skip(!isPhone(page), "the scene sticks only in portrait on a narrow screen");
  await openPendulum(page, "?mode=advanced&solver=semiImplicitEuler");
  const scene = page.getByRole("region", { name: "Scene" });
  const height = await scene.evaluate((e) => e.getBoundingClientRect().height);
  expect(height).toBeLessThan((page.viewportSize()?.height ?? 0) / 2);
});
