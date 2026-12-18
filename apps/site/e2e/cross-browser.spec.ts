// Smoke tests for Firefox and WebKit: load, change a parameter, play, round-trip the URL.
// The full suite runs in Chromium only; this file runs in every project.
import { expect, openLab, test, timelineValue } from "./helpers";

test("projectile: loads, changes a parameter, plays, and the URL reopens the same state", async ({
  page,
}) => {
  await openLab(page, "?mode=guided&speedMps=25");
  await expect(page.getByTestId("results")).toHaveText(/Range: 63\.7 m/);
  const speed = page.getByRole("spinbutton", { name: "Speed (m/s)" });
  await speed.fill("40");
  await speed.press("Enter");
  await expect(page.getByTestId("results")).toHaveText(/Range: 163\.1 m/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  await expect(page).toHaveURL(/speedMps=40/);
  const url = page.url();
  await page.goto(url);
  await expect(page.getByTestId("results")).toHaveText(/Range: 163\.1 m/);
});

test("pendulum: loads, changes a parameter, plays, and the URL reopens the same state", async ({
  page,
}) => {
  await page.goto("/lab/pendulum/?mode=guided");
  await expect(page.getByTestId("timeline")).toBeVisible();
  const length = page.getByRole("spinbutton", { name: "Length (m)" });
  await length.fill("2");
  await length.press("Enter");
  await expect(page).toHaveURL(/lengthM=2/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("spinbutton", { name: "Length (m)" })).toHaveValue("2");
});

test("spring-mass: loads, changes a parameter, plays, and the URL reopens the same state", async ({
  page,
}) => {
  await page.goto("/lab/spring-mass/?mode=guided");
  await expect(page.getByTestId("timeline")).toBeVisible();
  const mass = page.getByRole("spinbutton", { name: "Mass (kg)" });
  await mass.fill("2");
  await mass.press("Enter");
  await expect(page.getByTestId("results")).toContainText("Period 1.987 s");
  await expect(page).toHaveURL(/massKg=2/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("spinbutton", { name: "Mass (kg)" })).toHaveValue("2");
});

test("waves: loads, changes a parameter, plays, and the URL reopens the same state", async ({
  page,
}) => {
  await page.goto("/lab/waves/?mode=travelling");
  await expect(page.getByTestId("timeline")).toBeVisible();
  const tension = page.getByRole("spinbutton", { name: "Tension (N)" });
  await tension.fill("40");
  await tension.press("Enter");
  await expect(page.getByTestId("results")).toContainText("Wave speed 10.000 m/s");
  await expect(page).toHaveURL(/tensionN=40/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("spinbutton", { name: "Tension (N)" })).toHaveValue("40");
});

test("ripple tank: draws the water, changes a parameter, plays, and the URL reopens", async ({
  page,
}) => {
  await page.goto("/lab/ripple/?mode=ripples");
  await expect(page.getByTestId("timeline")).toBeVisible();
  // The water is drawn from pixel data: it is not one flat colour.
  await expect
    .poll(() =>
      page.locator("main canvas[role=img]").evaluate((element) => {
        const c = element as HTMLCanvasElement;
        const row = c.getContext("2d")?.getImageData(0, Math.round(c.height / 2), c.width, 1).data;
        return new Set(row).size;
      }),
    )
    .toBeGreaterThan(20);
  const wavelength = page.getByRole("spinbutton", { name: "Wavelength (cm)" });
  await wavelength.fill("4");
  await wavelength.press("Enter");
  await expect(page.getByTestId("results")).toContainText("Wave speed 4.00 cm/s");
  await expect(page).toHaveURL(/wavelengthCm=4/);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("spinbutton", { name: "Wavelength (cm)" })).toHaveValue("4");
});

test("circuit lab: draws the diagram, changes a value, taps the graph, and the URL reopens", async ({ page }) => {
  await page.goto("/lab/circuit/?mode=parallel");
  await expect(page.locator("main svg[role=img]")).toBeVisible();
  await expect(page.getByTestId("results")).toContainText("They carry 0.300 A and 0.200 A");
  const voltage = page.getByRole("spinbutton", { name: "Source voltage (V)" });
  await voltage.fill("12");
  await voltage.press("Enter");
  await expect(page.getByTestId("results")).toContainText("0.600 A and 0.400 A");
  await expect(page).toHaveURL(/sourceVoltageV=12/);
  // The graph is drawn, and a tap on it sets the voltage.
  const plot = page.locator("[data-graph] .u-over");
  await expect(plot).toBeVisible();
  const area = (await plot.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  await page.mouse.click(area.x + area.width * 0.25, area.y + area.height / 2);
  await expect.poll(() => new URL(page.url()).searchParams.get("sourceVoltageV")).not.toBe("12");

  const url = page.url();
  await page.goto(url);
  await expect(page.getByRole("spinbutton", { name: "Source voltage (V)" })).toHaveValue(
    new URL(url).searchParams.get("sourceVoltageV") ?? "",
  );
});

test("a theory page renders its formulas", async ({ page }) => {
  await page.goto("/theory/pendulum/");
  await expect(page.locator(".katex").first()).toBeVisible();
});

test("projector view: Space plays, R resets, the arrows change a value", async ({ page }) => {
  await page.goto("/lab/pendulum/?mode=free&view=projector");
  await expect(page.getByTestId("projector")).toBeVisible();
  // A key pressed in the first instant can be lost on a slow runner (it failed once, in WebKit on Linux),
  // so press until the run is moving. Space toggles, so a press is repeated only while it has not started.
  await expect(async () => {
    await page.keyboard.press("Space");
    await page.waitForTimeout(500);
    expect(await timelineValue(page)).toBeGreaterThan(0.05);
  }).toPass({ timeout: 10_000 });
  await page.keyboard.press("r");
  expect(await timelineValue(page)).toBe(0);
  const first = page.getByTestId("projector-params").locator("li strong").first();
  const before = await first.textContent();
  await page.keyboard.press("ArrowRight");
  await expect(first).not.toHaveText(before ?? "");
});

test("an embed page works in an iframe, and a locked value is read-only", async ({ page }) => {
  // A host page of its own, served by a route: not a lab page whose hydration a document swap would race.
  await page.route("**/__host__", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0"><iframe id="f" title="lab" style="border:0;width:400px;height:720px" src="/embed/pendulum/?mode=free&lengthM=2&lock=lengthM"></iframe></body>',
    }),
  );
  await page.goto("/__host__");
  const frame = page.frameLocator("#f");
  await expect(frame.getByTestId("timeline")).toBeVisible();
  await expect(frame.getByRole("spinbutton", { name: "Length (m)" })).toHaveAttribute("readonly", "");
  await expect(frame.getByText("Set by your teacher")).toBeVisible();
});

test("the link builder makes a link that opens the lab with the lock", async ({ page, context }) => {
  await page.goto("/teacher/");
  await page.getByRole("radio", { name: "Simple pendulum" }).check();
  await page.getByRole("radio", { name: "Free" }).check();
  await page.getByRole("checkbox", { name: /Lock this value/ }).first().check();
  const link = await page.getByTestId("student-link").inputValue();
  expect(new URL(link).searchParams.get("lock")).toBe("lengthM");
  const student = await context.newPage();
  await student.goto(link);
  await expect(student.getByRole("spinbutton", { name: "Length (m)" })).toHaveAttribute("readonly", "");
});
