// The ripple tank, on a desktop and a 360 × 740 phone.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, isPhone, openTab, test } from "./helpers";

const box = (page: Page, name: string) => page.getByRole("spinbutton", { name });
const query = (page: Page) => new URL(page.url()).searchParams;
const canvas = (page: Page) => page.locator("main canvas[role=img]");
const WAVELENGTH = "Wavelength (cm)";
const X = "Probe, sideways x (cm)";

async function openRipple(page: Page, search = ""): Promise<void> {
  await page.goto(`/lab/ripple/${search}`);
  await expect(page.getByTestId("timeline")).toBeVisible();
}

/** The colour of the canvas at a place given in cm from the point midway between the sources. */
function colourAt(page: Page, xCm: number, yCm: number): Promise<number[]> {
  return canvas(page).evaluate(
    (element, [x, y]) => {
      const c = element as HTMLCanvasElement;
      // The same placing as the scene: 40 cm × 30 cm always fits, the sources centred across.
      const pxPerCm = Math.min(c.width / 40, c.height / 30);
      const px = c.width / 2 + (x ?? 0) * pxPerCm;
      const py = (c.height - 30 * pxPerCm) / 2 + (26 - (y ?? 0)) * pxPerCm;
      return [...(c.getContext("2d")?.getImageData(px, py, 1, 1).data ?? [])];
    },
    [xCm, yCm],
  );
}

test("the home page links to the tank, which starts with moving water", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ripple tank" }).first().click();
  await expect(page.getByTestId("results")).toContainText("Nodal lines in the tank: 10. Wave speed 2.00 cm/s");
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Moving water" })).toBeChecked();
  await expect(box(page, "Distance between sources (cm)")).toHaveValue("10");
  // A visit alone does not rewrite the address.
  expect(new URL(page.url()).search).toBe("");
});

test("the probe reports the hand example, a maximum on the middle line, and the reverse when opposite", async ({
  page,
}) => {
  await openRipple(page, "?probeXCm=5&probeYCm=7.5");
  await expect(page.getByTestId("results")).toContainText("-5.00 cm, which is -2.50 wavelengths");
  await expect(page.getByTestId("results")).toContainText("arrive opposite");
  await openRipple(page, "?probeXCm=0&probeYCm=15");
  await expect(page.getByTestId("results")).toContainText("arrive in step");
  await openRipple(page, "?probeXCm=0&probeYCm=15&phaseDeg=180");
  await expect(page.getByTestId("results")).toContainText("arrive opposite");
});

test("changing the wavelength changes the speed and the lines, and writes the link", async ({ page }) => {
  await openRipple(page);
  await openTab(page, "Controls");
  await box(page, WAVELENGTH).fill("4");
  await box(page, WAVELENGTH).press("Enter");
  await expect(page.getByTestId("results")).toContainText("Nodal lines in the tank: 4. Wave speed 4.00 cm/s");
  await expect.poll(() => query(page).get("wavelengthCm")).toBe("4");
  await expect.poll(() => query(page).get("mode")).toBe("ripples");
});

test("tapping the water and dragging the ring move the probe without restarting the water", async ({
  page,
}) => {
  await openRipple(page);
  const timeline = page.getByTestId("timeline");
  await timeline.fill("1.5");
  const area = (await canvas(page).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  await canvas(page).click({ position: { x: area.width * 0.75, y: area.height * 0.3 } });
  await expect.poll(() => Number(query(page).get("probeXCm"))).toBeGreaterThan(5);
  const tapped = Number(query(page).get("probeXCm"));

  const ring = (await page.getByTestId("probe").boundingBox()) ?? { x: 0, y: 0 };
  await page.mouse.move(ring.x + 22, ring.y + 22);
  await page.mouse.down();
  await page.mouse.move(ring.x - 38, ring.y + 22, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => Number(query(page).get("probeXCm"))).toBeLessThan(tapped);
  await expect(timeline).toHaveValue("1.5");
});

test("the pattern view is dark on a nodal line, bright on the middle line, and says why", async ({ page }) => {
  await openRipple(page);
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Still pattern" }).check();
  await expect.poll(() => query(page).get("mode")).toBe("pattern");
  await expect(page.getByText("A nodal line is not perfectly still")).toBeVisible();
  await expect(canvas(page)).toHaveAttribute("aria-label", /with 10 nodal lines dashed/);
  // Green channel: the middle line is antinodal. Beside the dashed line through (5, 7.5) it is dark.
  await expect
    .poll(async () => ((await colourAt(page, 0, 12))[1] ?? 0) - ((await colourAt(page, 5.2, 7.5))[1] ?? 255))
    .toBeGreaterThan(30);
});

test("play advances the water, reset returns it, and the frames differ", async ({ page }) => {
  await openRipple(page);
  const before = await colourAt(page, 3, 10);
  await page.getByTestId("timeline").fill("0.5");
  await expect.poll(() => colourAt(page, 3, 10)).not.toEqual(before);
  await page.getByRole("button", { name: "Play" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByTestId("timeline")).toHaveValue("0");
});

test("with reduced motion there is no Play, and the timeline still moves the water", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRipple(page);
  await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
  const before = await colourAt(page, 3, 10);
  await page.getByTestId("timeline").fill("0.5");
  await expect.poll(() => colourAt(page, 3, 10)).not.toEqual(before);
});

test("a link keeps its values, clamps them, and another version is flagged", async ({ page }) => {
  await openRipple(page, "?v=1&separationCm=6&probeXCm=999");
  await openTab(page, "Controls");
  await expect(box(page, "Distance between sources (cm)")).toHaveValue("6");
  await expect(box(page, X)).toHaveValue("40");
  await openRipple(page, "?v=7");
  await expect(page.locator("main p[role=alert]")).toContainText("different version");
});

test("?debug=1 shows the compute times, and a normal visit does not", async ({ page }) => {
  await openRipple(page);
  await expect(page.getByTestId("debug")).toHaveCount(0);
  await openRipple(page, "?debug=1");
  await expect(page.getByTestId("debug")).toContainText("ms");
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
      "main button, main select, main input[type=number], main input[type=range], main label:has(input[type=radio])",
    )
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  expect(Math.min(...heights), `${state}: smallest control`).toBeGreaterThanOrEqual(44);
}

for (const mode of ["ripples", "pattern"]) {
  test(`accessibility, ${mode}: every tab, graph and table`, async ({ page }) => {
    await openRipple(page, `?mode=${mode}`);
    await check(page, "controls");
    await openTab(page, "Graph");
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
    await check(page, "graph");
    await page.getByRole("button", { name: /^View as table/ }).click();
    await check(page, "graph, as a table");
    if (isPhone(page)) {
      await openTab(page, "Data");
      await check(page, "data tab");
    }
  });
}
