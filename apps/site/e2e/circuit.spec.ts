// The circuit lab, on a desktop and a 360 × 740 phone, and its JavaScript budget (ADR-005, ADR-015).
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { SW_REGISTER_SCRIPT } from "../src/lib/sw-register";
import { expect, openTab, test } from "./helpers";

const box = (page: Page, name: string) => page.getByRole("spinbutton", { name });
const query = (page: Page) => new URL(page.url()).searchParams;
const diagram = (page: Page) => page.locator("main svg[role=img]");

async function openCircuit(page: Page, search = ""): Promise<void> {
  await page.goto(`/lab/circuit/${search}`);
  await expect(diagram(page)).toBeVisible();
}

test("the home page links to the lab, which starts as the hand example in series", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ohm's law and circuits" }).first().click();
  await expect(page.getByTestId("results")).toContainText("the same current, 0.120 A, passes through both");
  await expect(page.getByTestId("results")).toContainText("2.40 V across R₁ and 3.60 V across R₂");
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "In series" })).toBeChecked();
  await expect(box(page, "Source voltage (V)")).toHaveValue("6");
  // A visit alone does not rewrite the address.
  expect(new URL(page.url()).search).toBe("");
});

test("each layout gives the hand example's numbers, and the diagram names them", async ({ page }) => {
  await openCircuit(page, "?mode=parallel");
  await expect(page.getByTestId("results")).toContainText("They carry 0.300 A and 0.200 A, which add up to 0.500 A");
  await expect(diagram(page)).toHaveAttribute("aria-label", /two resistors in parallel, 20\.0 Ω and 30\.0 Ω/);
  await openCircuit(page, "?mode=single");
  await expect(page.getByTestId("results")).toContainText("I = V/R = 0.300 A");
  await expect(diagram(page)).toHaveAttribute("aria-label", /one resistor of 20\.0 Ω/);
  await expect(diagram(page).locator("text", { hasText: /^R2/ })).toHaveCount(0);
});

test("a changed value updates the results and writes the link, which reopens the same lab", async ({ page }) => {
  await openCircuit(page);
  await openTab(page, "Controls");
  await box(page, "Source voltage (V)").fill("12");
  await box(page, "Source voltage (V)").press("Enter");
  await expect(page.getByTestId("results")).toContainText("0.240 A");
  await expect.poll(() => query(page).get("sourceVoltageV")).toBe("12");
  await expect.poll(() => query(page).get("mode")).toBe("series");
  const link = page.url();
  await page.goto(link);
  await expect(page.getByTestId("results")).toContainText("0.240 A");
});

test("the single layout has no second resistor, and the others do", async ({ page }) => {
  await openCircuit(page, "?mode=single");
  await openTab(page, "Controls");
  await expect(box(page, "Resistor R₁ (Ω)")).toBeVisible();
  await expect(box(page, "Resistor R₂ (Ω)")).toHaveCount(0);
  await page.getByRole("radio", { name: "In parallel" }).check();
  await expect(box(page, "Resistor R₂ (Ω)")).toBeVisible();
  await expect.poll(() => query(page).get("mode")).toBe("parallel");
});

test("a link's odd values are clamped, and zero volts says no current flows", async ({ page }) => {
  await openCircuit(page, "?sourceVoltageV=999&resistor1Ohm=1&mode=nope");
  await openTab(page, "Controls");
  await expect(box(page, "Source voltage (V)")).toHaveValue("12");
  await expect(box(page, "Resistor R₁ (Ω)")).toHaveValue("10");
  await openCircuit(page, "?sourceVoltageV=0");
  await expect(page.getByTestId("results")).toContainText("no current flows");
});

test("the graph is a table too, and it is a line through the origin", async ({ page }) => {
  await openCircuit(page);
  await openTab(page, "Graph");
  await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
  await page.getByRole("button", { name: /View as table/ }).click();
  const rows = page.getByRole("region", { name: "Source voltage against current" }).locator("tbody tr");
  await expect(rows).toHaveCount(13);
  await expect(rows.nth(0)).toHaveText("00");
  await expect(rows.nth(6)).toHaveText("60.120");
});

test("tapping the graph sets the source voltage to the nearest half volt", async ({ page }) => {
  await openCircuit(page);
  await openTab(page, "Graph");
  const plot = page.locator("[data-graph] .u-over");
  await expect(plot).toBeVisible();
  await plot.scrollIntoViewIfNeeded();
  const area = await plot.boundingBox();
  if (!area) throw new Error("no plot area");
  // The plot area's left and right are inside the canvas; a point well past the default 6 V, so the value must change.
  await page.mouse.click(area.x + area.width * 0.85, area.y + area.height / 2);
  await expect.poll(() => query(page).get("sourceVoltageV")).not.toBeNull();
  const volts = Number(query(page).get("sourceVoltageV"));
  expect(volts).toBeGreaterThan(0);
  expect(volts).toBeLessThanOrEqual(12);
  expect((volts * 2) % 1).toBe(0);
});

test.describe("JavaScript budget", () => {
  const NORMAL_LIMIT = 190_000;
  const ALL_CHUNKS = 230_000;
  const kb = (bytes: number) => `${(bytes / 1000).toFixed(1)} KB`;
  const total = (files: Buffer[]) =>
    files.reduce((sum, body) => sum + gzipSync(body, { level: 9 }).length, 0);

  test("the circuit lab: a normal visit, and every chunk", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
    const pending: Promise<Buffer>[] = [];
    page.on("response", (response) => {
      if (!new URL(response.url()).pathname.endsWith(".js")) return;
      const body = response.body();
      body.catch(() => {});
      pending.push(body);
    });
    await page.goto("/lab/circuit/");
    await expect(page.locator("[data-graph] canvas")).toHaveCount(1);
    await page.waitForLoadState("networkidle");
    const scripts = await Promise.all(pending);
    // ADR-009: the registration snippet is inline, so it is added to the scripts downloaded.
    const size = total(scripts) + gzipSync(Buffer.from(SW_REGISTER_SCRIPT), { level: 9 }).length;
    console.log(`Circuit, normal visit: ${kb(size)} of ${kb(NORMAL_LIMIT)}`);
    expect(size).toBeGreaterThan(100_000);
    expect(size).toBeLessThan(NORMAL_LIMIT);
    expect(scripts.some((body) => body.includes("Total resistance"))).toBe(true);
    expect(size).toBeLessThan(ALL_CHUNKS);
  });
});
