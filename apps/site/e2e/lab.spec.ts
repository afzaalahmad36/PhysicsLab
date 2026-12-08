import { expect, isPhone, openLab, openTab, showGraph, test, timelineValue } from "./helpers";

const DEFAULT_RESULTS = /Range: 63\.7 m, flight time 3\.6 s, maximum height 15\.9 m/;

test("loads with the default launch and leaves the URL alone", async ({ page }) => {
  await openLab(page, "?speedMps=25");
  await expect(page.getByTestId("results")).toHaveText(DEFAULT_RESULTS);
  await expect(page.getByRole("img", { name: /Projectile path/ })).toBeVisible();
  expect(new URL(page.url()).search).toBe("?speedMps=25");
});

test("the home page links to the lab", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Projectile motion" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
});

test("changing a parameter updates results and URL, with clamping", async ({ page }) => {
  await openLab(page);
  const speed = page.getByRole("spinbutton", { name: "Speed (m/s)" });
  await speed.fill("40");
  await speed.press("Enter");
  await expect(page.getByTestId("results")).toHaveText(/Range: 163\.1 m/);
  await expect(page).toHaveURL(/speedMps=40&/);
  await expect(page.getByTestId("announcer")).toHaveText(/Range: 163\.1 m/);

  await speed.fill("500");
  await speed.press("Enter");
  await expect(speed).toHaveValue("100");

  // An emptied field keeps the current value.
  await speed.fill("");
  await speed.blur();
  await expect(speed).toHaveValue("100");
});

test("sliders work from the keyboard", async ({ page }) => {
  await openLab(page);
  const angle = page.getByRole("slider", { name: "Angle (degrees)" });
  await angle.focus();
  await angle.press("ArrowRight");
  await expect(page.getByRole("spinbutton", { name: "Angle (degrees)" })).toHaveValue("46");
});

test("plays, pauses and scrubs", async ({ page }) => {
  await openLab(page);
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.3);
  await page.getByRole("button", { name: "Pause" }).click();
  const paused = await timelineValue(page);
  await page.waitForTimeout(300);
  expect(await timelineValue(page)).toBe(paused);

  await page.getByTestId("timeline").fill("1.5");
  await openTab(page, "Data");
  await expect(page.getByTestId("state")).toHaveText(/t = 1\.50 s, x = 26\.52 m/);

  await page.getByRole("button", { name: "Reset" }).click();
  expect(await timelineValue(page)).toBe(0);
});

test("a shared URL restores the same setup", async ({ page, context }) => {
  await openLab(page);
  await page.getByRole("radio", { name: "Free" }).check();
  const values = {
    "Speed (m/s)": "32",
    "Angle (degrees)": "38",
    "Gravity (m/s²)": "3.7",
    "Launch height (m)": "12.5",
  };
  for (const [name, value] of Object.entries(values)) {
    const input = page.getByRole("spinbutton", { name });
    await input.fill(value);
    await input.press("Enter");
  }
  await expect(page).toHaveURL(/heightM=12\.5&mode=free/);
  const results = await page.getByTestId("results").textContent();

  const copy = await context.newPage();
  await copy.goto(page.url());
  await expect(copy.getByTestId("results")).toHaveText(results ?? "");
  await expect(copy.getByRole("radio", { name: "Free" })).toBeChecked();
  for (const [name, value] of Object.entries(values)) {
    await expect(copy.getByRole("spinbutton", { name })).toHaveValue(value);
  }
});

test("clamps a hostile link and keeps a different-version URL", async ({ page }) => {
  const query = "?v=2&speedMps=1e9&angleDeg=abc&junk=%3Cscript%3E";
  await openLab(page, query);
  await expect(page.getByRole("alert").filter({ hasText: "different version" })).toBeVisible();
  await expect(page.getByRole("spinbutton", { name: "Speed (m/s)" })).toHaveValue("100");
  await expect(page.getByRole("spinbutton", { name: "Angle (degrees)" })).toHaveValue("45");
  await page.waitForTimeout(500);
  expect(new URL(page.url()).search).toBe(query);
});

test("guided shows two controls and one graph; free shows all", async ({ page }) => {
  await openLab(page);
  await expect(page.getByRole("spinbutton")).toHaveCount(2);
  await expect(page.getByTestId("fixed-values")).toBeVisible();
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph]")).toHaveCount(1);

  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Free" }).check();
  await expect(page.getByRole("spinbutton")).toHaveCount(4);
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph]")).toHaveCount(4);
  await expect(page.locator("[data-graph] canvas")).toHaveCount(4);
});

test("graph cursor follows the timeline, and dragging a graph seeks", async ({ page }) => {
  await openLab(page);
  await openTab(page, "Graph");
  const plot = page.locator('[data-graph="yt"] .u-over');
  const cursor = page.getByTestId("graph-cursor");
  await expect(plot).toBeVisible();
  await plot.scrollIntoViewIfNeeded();

  const box = (await plot.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  expect(await timelineValue(page)).toBeCloseTo(3.604 / 2, 1);
  const offset = await cursor.evaluate((element) => parseFloat(element.style.insetInlineStart));
  expect(offset).toBeCloseTo(box.width / 2, -1);
});

test("each graph can be viewed as a table", async ({ page }) => {
  await openLab(page, "?mode=free");
  await openTab(page, "Graph");
  await showGraph(page, "Velocity against time");
  const toggle = page.getByRole("button", { name: /^View as (table|graph): Velocity against time/ });
  await toggle.click();
  await expect(page.locator('[data-graph="vt"] tbody tr')).toHaveCount(21);
  await toggle.click();
  await expect(page.locator('[data-graph="vt"] canvas')).toHaveCount(1);
});

test("reduced motion shows the finished path without animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLab(page);
  await expect.poll(() => timelineValue(page)).toBeCloseTo(3.604, 2);
  await expect(page.getByRole("button", { name: "Play" })).toHaveCount(0);
});

test("nothing scrolls sideways", async ({ page }) => {
  await openLab(page, "?mode=free&speedMps=100&gravityMps2=1");
  for (const tab of ["Controls", "Graph", "Data"] as const) {
    await openTab(page, tab);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test("phone: sticky scene, keyboard tabs and 44 px targets", async ({ page }) => {
  test.skip(!isPhone(page), "tabs are only used on portrait phones");
  await openLab(page, "?mode=free");

  await page.getByRole("tab", { name: "Controls" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Graph" })).toBeFocused();
  await expect(page.getByRole("tab", { name: "Graph" })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("End");
  await expect(page.getByRole("tab", { name: "Data" })).toBeFocused();
  await page.keyboard.press("Home");

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole("img", { name: /Projectile path/ })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Play" })).toBeInViewport();
  await expect(page.getByRole("slider", { name: "Launch height (m)" })).toBeInViewport();

  const small = await page
    .locator("button, select, input:not([type=radio]):not([type=checkbox]), fieldset > label")
    .evaluateAll((elements) =>
      elements
        .filter((element) => element.getBoundingClientRect().height < 44)
        .map((element) => element.outerHTML),
    );
  expect(small).toEqual([]);
});

test("a graph opened after scrubbing shows the cursor at that time", async ({ page }) => {
  await openLab(page);
  await page.getByTestId("timeline").fill("1.802");
  await openTab(page, "Graph");
  if (!isPhone(page)) {
    // Remount the chart, as opening the Graph tab does on a phone.
    const toggle = page.getByRole("button", { name: /View as (table|graph)/ });
    await toggle.click();
    await toggle.click();
  }
  const plot = page.locator('[data-graph="yt"] .u-over');
  await expect(plot).toBeVisible();
  const width = (await plot.boundingBox())?.width ?? 0;
  await expect
    .poll(() =>
      page.getByTestId("graph-cursor").evaluate((el) => parseFloat(el.style.insetInlineStart)),
    )
    .toBeCloseTo(width / 2, -1);
});
