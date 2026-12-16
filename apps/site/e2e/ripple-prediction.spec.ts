// Ripple tank predictions: nothing may show the result until an answer is locked in and the run has been
// played.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, openTab, test } from "./helpers";

async function start(page: Page, search = "") {
  await page.goto(`/lab/ripple/${search}`);
  await openTab(page, "Controls");
  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(page.getByTestId("prediction")).toBeVisible();
}

async function nothingShown(page: Page) {
  for (const id of ["results", "state", "probe"]) await expect(page.getByTestId(id)).toHaveCount(0);
  await expect(page.locator("[data-graph]")).toHaveCount(0);
}

async function answer(page: Page, value: string) {
  await page.locator(`input[value="${value}"]`).check();
  await page.getByRole("button", { name: "Lock in my answer" }).click();
}

async function axe(page: Page, state: string) {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id }) => id), `${state}, ${colorScheme}`).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: "light" });
}

/** The colours present in the middle of the tank. Still water is one colour (and the source discs). */
const waterColours = (page: Page) =>
  page.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const { width, height } = canvas;
    const context = canvas.getContext("2d");
    const seen = new Set<string>();
    for (let i = 1; i < 20; i++) {
      const data = context?.getImageData((width * i) / 20, height * 0.3, 1, 1).data;
      seen.add(data?.join(",") ?? "");
    }
    return seen.size;
  });

test("a bare visit starts no question", async ({ page }) => {
  await page.goto("/lab/ripple/");
  await expect(page.getByTestId("prediction")).toHaveCount(0);
  await expect(page.getByTestId("results")).toBeVisible();
});

test("still water and no results until an answer is locked in and played", async ({ page }) => {
  await start(page);
  await nothingShown(page);
  await expect(page.getByRole("button", { name: "Play" })).toBeDisabled();
  await expect(page.getByRole("spinbutton")).toHaveCount(0);
  await expect(page.locator("canvas")).toHaveAttribute("aria-label", /still water/);
  await expect.poll(() => waterColours(page)).toBe(1);
  await axe(page, "asked");

  await answer(page, "fewer");
  await nothingShown(page);
  await expect.poll(() => waterColours(page)).toBeGreaterThan(1);
  await page.getByRole("button", { name: "Play" }).click();
  await expect(page.getByTestId("outcome")).toContainText("You were right.", { timeout: 20_000 });
  await expect(page.getByTestId("outcome")).toContainText("Wavelength 4 cm: 4.");
  await expect(page.getByTestId("results")).toContainText("Nodal lines in the tank: 4.");
  await axe(page, "explained");
});

test("all four questions, answered from the engine", async ({ page }) => {
  // Reduced motion goes straight to the end of the run.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await start(page);
  const outcome = page.getByTestId("outcome");
  const next = page.getByRole("button", { name: "Next question" });

  await answer(page, "more");
  await expect(outcome).toContainText("Not this time.");
  await next.click();

  await answer(page, "more");
  await expect(outcome).toContainText("You were right.");
  await expect(outcome).toContainText("20 cm apart: 20.");
  await next.click();

  await answer(page, "minimum");
  await expect(outcome).toContainText("You were right.");
  await next.click();

  await answer(page, "minimum");
  await expect(outcome).toContainText("You were right.");
  await expect(outcome).toContainText("2.5 wavelengths");
});

test("closing an unanswered question hands back the values it replaced, and writes no link", async ({ page }) => {
  await start(page, "?mode=pattern&wavelengthCm=3");
  expect(new URL(page.url()).searchParams.get("wavelengthCm")).toBe("3");
  await page.getByRole("button", { name: "Close the question" }).click();
  await openTab(page, "Controls");
  await expect(page.getByRole("radio", { name: "Still pattern" })).toBeChecked();
  await expect(page.getByRole("spinbutton", { name: "Wavelength (cm)" })).toHaveValue("3");
});

test("changing the mode ends a question", async ({ page }) => {
  await start(page);
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Still pattern" }).check();
  await expect(page.getByTestId("prediction")).toHaveCount(0);
});
