import AxeBuilder from "@axe-core/playwright";
import {
  projectileFlightTimeS,
  projectileMaxHeightM,
  projectileRangeM,
} from "@physicslab/physics-engine";
import type { Page } from "@playwright/test";
import { PROMPTS, type Prompt } from "../src/experiments/projectile/prediction/prompts";
import { toEngineParams } from "../src/experiments/projectile/run";
import { expect, openLab, openTab, test, timelineValue } from "./helpers";

const panel = (page: Page) => page.getByTestId("prediction");
const commitButton = (page: Page) => page.getByRole("button", { name: "Lock in my answer" });

/** Result values of a prompt's runs, as the lab would print them. */
function resultNumbers(prompt: Prompt): string[] {
  const values = [prompt.setup, ...prompt.compare].flatMap((params) => {
    const engine = toEngineParams(params);
    return [
      projectileRangeM(engine),
      projectileFlightTimeS(engine),
      projectileMaxHeightM(engine),
    ];
  });
  return [...new Set(values.flatMap((value) => [value.toFixed(1), value.toFixed(2)]))];
}

/** Which of the numbers appear anywhere in the lab's DOM, including attributes. */
async function leaked(page: Page, numbers: string[]): Promise<string[]> {
  const dom = await page.locator("main").innerHTML();
  return numbers.filter((n) => new RegExp(`(?<![\\d.])${n.replace(".", "\\.")}(?!\\d)`).test(dom));
}

async function answer(page: Page, prompt: Prompt, value?: string) {
  if (prompt.type === "number") {
    await page.getByRole("spinbutton", { name: "Your answer in metres" }).fill(value ?? "10");
  } else {
    const id = value ?? prompt.options[0]?.id ?? "";
    await panel(page).locator(`input[value="${id}"]`).check();
  }
  await commitButton(page).click();
}

/** Scrubs to the end of the flight. */
async function watch(page: Page) {
  const timeline = page.getByTestId("timeline");
  await expect(timeline).toBeEnabled();
  await timeline.fill((await timeline.getAttribute("max")) ?? "0");
  await expect(page.getByTestId("outcome")).toBeVisible();
}

async function expectNothingRevealed(page: Page, prompt: Prompt) {
  const numbers = resultNumbers(prompt);
  await expect(panel(page)).toBeVisible();
  for (const tab of ["Controls", "Graph", "Data"] as const) {
    await openTab(page, tab);
    expect(await leaked(page, numbers), `result numbers in the DOM (${prompt.id})`).toEqual([]);
    await expect(page.getByTestId("results")).toHaveCount(0);
    await expect(page.getByTestId("state")).toHaveCount(0);
    await expect(page.locator("[data-graph], table")).toHaveCount(0);
  }
  await expect(page.getByTestId("announcer")).toHaveText("");
  await expect(page.getByTestId("velocity-vector")).toHaveCount(0);
  await expect(page.getByTestId("timeline")).toBeDisabled();
  await expect(page.getByTestId("timeline")).toHaveAttribute("max", "1");
}

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`no result number is in the DOM before committing (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await openLab(page, "");
    for (const prompt of PROMPTS) {
      await expectNothingRevealed(page, prompt);
      // Long enough for the announcer and any automatic drawing to have fired.
      await page.waitForTimeout(1200);
      await expectNothingRevealed(page, prompt);
      await answer(page, prompt);
      if (reducedMotion === "reduce") await expect(page.getByTestId("outcome")).toBeVisible();
      else await watch(page);
      // The check itself works: once revealed, the numbers are found.
      expect(await leaked(page, resultNumbers(prompt))).not.toEqual([]);
      await page.getByRole("button", { name: "Next question" }).click();
    }
  });
}

test("Play stays disabled until an answer is committed", async ({ page }) => {
  await openLab(page, "");
  const play = page.getByRole("button", { name: "Play" });
  await expect(play).toBeDisabled();
  await expect(commitButton(page)).toBeDisabled();
  await panel(page).locator('input[value="x4"]').check();
  await expect(play).toBeDisabled();
  await commitButton(page).click();
  await expect(play).toBeEnabled();
  // The answer cannot be changed afterwards.
  await expect(panel(page).getByRole("radio")).toHaveCount(0);
});

test("the question and its button fit on screen without scrolling far", async ({ page }) => {
  await openLab(page, "");
  await panel(page).locator('input[value="x4"]').check();
  await expect(commitButton(page)).toBeInViewport();
});

test("a right answer, after watching the flight", async ({ page }) => {
  await openLab(page, "");
  await answer(page, PROMPTS[0], "x4");
  await page.getByRole("button", { name: "Play" }).click();
  await expect.poll(() => timelineValue(page)).toBeGreaterThan(0.2);
  // Not judged until the flight has been watched.
  await expect(page.getByTestId("outcome")).toHaveCount(0);
  await watch(page);
  await expect(page.getByTestId("your-prediction")).toHaveText(
    "Your prediction: It becomes 4 times as long",
  );
  await expect(page.getByTestId("outcome")).toContainText("Result: It becomes 4 times as long");
  await expect(page.getByTestId("outcome")).toContainText("You were right.");
  await expect(page.getByTestId("outcome")).toContainText("from 22.9 m (dashed line) to 91.7 m");
});

test("a wrong answer", async ({ page }) => {
  await openLab(page, "");
  await answer(page, PROMPTS[0], "x2");
  await watch(page);
  await expect(page.getByTestId("outcome")).toContainText("Not this time.");
});

for (const [value, verdict] of [
  ["88", "You were right."],
  ["200", "Not this time."],
] as const) {
  test(`a numeric answer of ${value} m: ${verdict}`, async ({ page }) => {
    await openLab(page, "");
    for (let i = 0; i < 3; i++) {
      await answer(page, PROMPTS[i] as Prompt);
      await watch(page);
      await page.getByRole("button", { name: "Next question" }).click();
    }
    await expect(panel(page)).toContainText("within 5 m");
    await answer(page, PROMPTS[3] as Prompt, value);
    await watch(page);
    await expect(page.getByTestId("outcome")).toContainText("Result: 90.3 m");
    await expect(page.getByTestId("outcome")).toContainText(verdict);
  });
}

test("a link with parameters shows a Start button and keeps the link", async ({ page }) => {
  await openLab(page, "?speedMps=33");
  await expect(panel(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Play" })).toBeEnabled();

  await page.getByRole("button", { name: "Start a prediction" }).click();
  await expect(panel(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Play" })).toBeDisabled();
  await page.waitForTimeout(500);
  expect(new URL(page.url()).search).toBe("?speedMps=33");

  await page.getByRole("button", { name: "Close the question" }).click();
  await openTab(page, "Controls");
  await expect(page.getByRole("spinbutton", { name: "Speed (m/s)" })).toHaveValue("33");
});

test("Free mode has no questions, and switching to it ends one", async ({ page }) => {
  await openLab(page, "");
  await openTab(page, "Controls");
  await page.getByRole("radio", { name: "Free" }).check();
  await expect(panel(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Start a prediction" })).toHaveCount(0);
  await expect(page.getByTestId("results")).toContainText("Range: 63.7 m");
});

test("predictions are not stored", async ({ page, context }) => {
  await openLab(page, "");
  await answer(page, PROMPTS[0], "x4");
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(await context.cookies()).toEqual([]);
  await page.reload();
  await expect(commitButton(page)).toBeVisible();
});

test("axe and 360 px: question pending and explained", async ({ page }) => {
  const check = async () => {
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(
      violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    ).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  };
  await openLab(page, "");
  await check();
  await answer(page, PROMPTS[0], "x2");
  await watch(page);
  await check();
});
