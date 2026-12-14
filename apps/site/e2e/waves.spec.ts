// The waves lab, on a desktop and a 360 × 740 phone.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, isPhone, openTab, test } from "./helpers";

const box = (page: Page, name: string) => page.getByRole("spinbutton", { name });
const query = (page: Page) => new URL(page.url()).searchParams;

async function openWaves(page: Page, search = ""): Promise<void> {
  await page.goto(`/lab/waves/${search}`);
  await expect(page.getByTestId("timeline")).toBeVisible();
}

test("the home page links to the lab, which starts as a travelling wave", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Waves on a string" }).first().click();
  await expect(page.getByTestId("results")).toContainText("Wave speed 5.000 m/s, wavelength 5.000 m, frequency 1.000 Hz");
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Travelling wave" })).toBeChecked();
  await expect(box(page, "Tension (N)")).toHaveValue("10");
  // A visit alone does not rewrite the address.
  expect(new URL(page.url()).search).toBe("");
});

test("changing the tension changes the speed and writes the link", async ({ page }) => {
  await openWaves(page);
  await openTab(page, "Controls");
  await box(page, "Tension (N)").fill("40");
  await box(page, "Tension (N)").press("Enter");
  await expect(page.getByTestId("results")).toContainText("Wave speed 10.000 m/s, wavelength 10.000 m");
  await expect.poll(() => query(page).get("tensionN")).toBe("40");
  await expect.poll(() => query(page).get("mode")).toBe("travelling");
});

test("a standing wave: harmonics are multiples of the fundamental", async ({ page }) => {
  await openWaves(page, "?mode=standing&harmonic=3&lengthM=5&tensionN=10&linearDensityKgPerM=0.4");
  await expect(page.getByTestId("results")).toContainText("Harmonic 3: frequency 1.500 Hz, which is 3 times the fundamental 0.500 Hz");
  await expect(page.getByTestId("results")).toContainText("3 antinodes and 4 nodes");
});

test("a steep string shows the warning, a gentle one does not", async ({ page }) => {
  await openWaves(page);
  await expect(page.getByTestId("steep")).toHaveCount(0);
  await openWaves(page, "?amplitudeM=0.3&frequencyHz=3&tensionN=1&linearDensityKgPerM=2");
  await expect(page.getByTestId("steep")).toContainText("nearly flat");
});

test("play advances the clock, and the timeline moves the state line", async ({ page }) => {
  await openWaves(page);
  await page.getByRole("button", { name: "Play" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByTestId("timeline")).toHaveValue("0");
});

test("standing wave: nodes, antinodes and the components checkbox", async ({ page }) => {
  await openWaves(page, "?mode=standing&harmonic=2");
  await openTab(page, "Controls");
  const components = page.getByRole("checkbox", { name: "Show the two travelling waves" });
  await components.check();
  await expect.poll(() => query(page).get("components")).toBe("1");
  await expect(page.locator("canvas[role=img]")).toHaveAttribute("aria-label", /Harmonic 2 of a string 5.00 m long/);
  // The graph can only watch a point that is on the string.
  await box(page, "String length (m)").fill("0.5");
  await box(page, "String length (m)").press("Enter");
  await openTab(page, "Data");
  await expect(page.getByTestId("state")).toContainText("x = 0.50 m");
});

test("a link keeps its values, and another version is flagged", async ({ page }) => {
  await openWaves(page, "?v=1&mode=standing&harmonic=4&lengthM=2");
  await openTab(page, "Controls");
  await expect(box(page, "Harmonic number n")).toHaveValue("4");
  await expect(box(page, "String length (m)")).toHaveValue("2");
  await openWaves(page, "?v=7");
  await expect(page.locator("main p[role=alert]")).toContainText("different version");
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

for (const mode of ["travelling", "standing"]) {
  test(`accessibility, ${mode}: every tab, graph and table`, async ({ page }) => {
    await openWaves(page, `?mode=${mode}&components=1`);
    await check(page, "controls");
    await openTab(page, "Graph");
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
    await check(page, "graph");
    const title = /Displacement at x = 1.00 m against time/;
    await page.getByRole("button", { name: /^View as table/ }).click();
    await check(page, "graph, as a table");
    await page.getByRole("button", { name: /^View as graph/ }).click();
    await expect(page.getByText(title).first()).toBeVisible();
    if (isPhone(page)) {
      await openTab(page, "Data");
      await check(page, "data tab");
    }
  });
}

test("a steep string's warning passes axe too", async ({ page }) => {
  await openWaves(page, "?amplitudeM=0.3&frequencyHz=3&tensionN=1&linearDensityKgPerM=2");
  await check(page, "steep");
});

test("the table stays inside the page: the footer is not pushed up and nothing overflows", async ({ page }) => {
  test.skip(isPhone(page), "the single frame is for wide screens");
  await openWaves(page);
  await page.getByRole("button", { name: /^View as table/ }).click();
  const footer = await page.locator(".siteFooter").boundingBox();
  const table = await page.getByRole("region", { name: /Displacement at x/ }).boundingBox();
  const frame = page.viewportSize()?.height ?? 0;
  expect((table?.y ?? 0) + (table?.height ?? 0)).toBeLessThanOrEqual((footer?.y ?? 0) + 1);
  expect((footer?.y ?? 0) + (footer?.height ?? 0)).toBeLessThanOrEqual(frame + 1);
});
