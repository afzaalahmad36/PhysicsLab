// Phase 4B, Stage B: the projector view (?view=projector) on both labs: what it shows and hides, the
// keyboard shortcuts, and that it cannot get around a prediction lock or Measure's hidden truth.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { expect, test } from "./helpers";

const LABS = [
  { name: "projectile", path: "/lab/projectile/", first: "Speed (m/s)", second: "Angle (degrees)" },
  { name: "pendulum", path: "/lab/pendulum/", first: "Length (m)", second: "Amplitude (degrees)" },
] as const;
type Lab = (typeof LABS)[number];

const projector = (page: Page) => page.getByTestId("projector");
const timeline = (page: Page) => page.getByTestId("timeline");
const params = (page: Page) => page.getByTestId("projector-params");
const timeValue = async (page: Page) => Number(await timeline(page).inputValue());

async function open(page: Page, lab: Lab, query = "?mode=free&view=projector") {
  await page.goto(`${lab.path}${query}`);
  await expect(projector(page)).toBeVisible();
}

async function checkLayout(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
    state,
  ).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    `${state}: horizontal overflow`,
  ).toBeLessThanOrEqual(0);
  const heights = await page
    .locator("main button, main select, main input[type=range], main label:has(input[type=radio])")
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  expect(Math.min(...heights), `${state}: smallest control`).toBeGreaterThanOrEqual(44);
}

for (const lab of LABS) {
  test.describe(lab.name, () => {
    test("opens from a button, writes the link, and a link opens it", async ({ page }) => {
      await page.goto(`${lab.path}?mode=guided`);
      await page.getByRole("button", { name: "Projector view" }).click();
      await expect(projector(page)).toBeVisible();
      await expect(page).toHaveURL(/view=projector/);
      await page.getByRole("button", { name: "Exit projector view" }).click();
      await expect(projector(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Projector view" })).toBeVisible();
      await expect.poll(() => page.url()).not.toContain("view=projector");

      await open(page, lab);
      await expect(page.getByRole("radio", { name: "Free" })).toHaveCount(0);
    });

    test("shows the scene and readouts, and hides the controls, graphs, tabs and tables", async ({
      page,
    }) => {
      await open(page, lab);
      await expect(page.getByRole("img", { name: /path|pendulum/i }).first()).toBeVisible();
      await expect(page.getByTestId("results")).toBeVisible();
      await expect(page.getByTestId("state")).toBeVisible();
      await expect(page.getByRole("radio")).toHaveCount(0);
      await expect(page.getByRole("tab")).toHaveCount(0);
      await expect(page.getByRole("spinbutton")).toHaveCount(0);
      await expect(page.locator("[data-graph], section[aria-label=Graphs]")).toHaveCount(0);
      await expect(page.locator("table")).toHaveCount(0);
      await expect(page.getByTestId("fixed-values")).toHaveCount(0);
      // The large type is applied.
      const size = await projector(page).evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
      expect(size).toBeGreaterThanOrEqual(20);
      // The shortcuts are listed.
      const keys = page.getByTestId("projector-keys");
      for (const text of ["Space", "R", "Esc", "Play or pause", "Reset", "Choose the parameter"]) {
        await expect(keys).toContainText(text);
      }
    });

    test("Space plays and pauses, R resets", async ({ page }) => {
      await open(page, lab);
      expect(await timeValue(page)).toBe(0);
      await page.keyboard.press("Space");
      await expect.poll(() => timeValue(page)).toBeGreaterThan(0.2);
      await page.keyboard.press("Space");
      const paused = await timeValue(page);
      await page.waitForTimeout(300);
      expect(await timeValue(page)).toBe(paused);
      await page.keyboard.press("r");
      expect(await timeValue(page)).toBe(0);
    });

    test("the arrows change the chosen parameter, ten steps with Shift, within the limits", async ({
      page,
    }) => {
      await open(page, lab);
      const first = params(page).locator("li").first();
      const firstValue = first.locator("strong");
      await expect(first).toHaveAttribute("aria-current", "true");
      const before = (await firstValue.textContent()) ?? "";
      await page.keyboard.press("ArrowRight");
      await expect(firstValue).not.toHaveText(before);
      const once = (await firstValue.textContent()) ?? "";
      await page.keyboard.press("ArrowLeft");
      await expect(firstValue).toHaveText(before);
      await page.keyboard.press("Shift+ArrowRight");
      await expect(firstValue).not.toHaveText(once);
      await expect(page).toHaveURL(/view=projector/);

      // The next parameter is chosen with the down arrow, and the first is left alone.
      const afterShift = (await firstValue.textContent()) ?? "";
      await page.keyboard.press("ArrowDown");
      const second = params(page).locator("li").nth(1);
      await expect(second).toHaveAttribute("aria-current", "true");
      await expect(page.getByTestId("projector-keys")).toContainText(lab.second);
      const secondBefore = (await second.locator("strong").textContent()) ?? "";
      await page.keyboard.press("ArrowRight");
      await expect(second.locator("strong")).not.toHaveText(secondBefore);
      await expect(firstValue).toHaveText(afterShift);

      // Holding an arrow down never leaves the limits.
      for (let i = 0; i < 40; i += 1) await page.keyboard.press("Shift+ArrowLeft");
      const low = (await second.locator("strong").textContent()) ?? "";
      await page.keyboard.press("Shift+ArrowLeft");
      await expect(second.locator("strong")).toHaveText(low);
      expect(Number(low)).toBeGreaterThanOrEqual(0);
    });

    test("Escape leaves the projector view; keys typed into a field are left to the field", async ({
      page,
    }) => {
      await open(page, lab);
      await page.keyboard.press("Escape");
      await expect(projector(page)).toHaveCount(0);
      // In the standard view Space in a number field is not "play".
      const field = page.getByRole("spinbutton", { name: lab.first });
      await field.focus();
      await page.keyboard.press("Space");
      expect(await timeValue(page)).toBe(0);
    });

    test("a prediction stays locked: nothing runs, changes or reveals", async ({ page }) => {
      await page.goto(lab.path);
      const lockIn = page.getByRole("button", { name: "Lock in my answer" });
      await expect(lockIn).toBeVisible();
      await page.getByRole("button", { name: "Projector view" }).click();
      await expect(projector(page)).toBeVisible();
      await expect(lockIn).toBeVisible();
      // Nothing that would reveal the answer, and no parameters or shortcuts that act.
      await expect(page.getByTestId("results")).toHaveCount(0);
      await expect(page.getByTestId("state")).toHaveCount(0);
      await expect(params(page)).toHaveCount(0);
      await expect(timeline(page)).toBeDisabled();
      const keys = page.getByTestId("projector-keys");
      await expect(keys).not.toContainText("Play or pause");
      await expect(keys).not.toContainText("Choose the parameter");

      for (const key of ["Space", "r", "ArrowRight", "ArrowDown", "Shift+ArrowLeft"]) {
        await page.keyboard.press(key);
      }
      // The question is still open, and no setup was changed or written to the link.
      await expect(lockIn).toBeVisible();
      await expect(page.getByTestId("results")).toHaveCount(0);
      expect(new URL(page.url()).searchParams.get(lab.name === "pendulum" ? "lengthM" : "speedMps")).toBeNull();
      expect(await timeValue(page).catch(() => 0)).toBe(0);
    });

    test("Measure mode has no projector view and keeps its lock", async ({ page }) => {
      await page.goto(`${lab.path}?mode=measure&seed=11&view=projector`);
      await expect(page.getByTestId("measure")).toBeVisible();
      await expect(projector(page)).toHaveCount(0);
      await expect(page.getByRole("button", { name: "Projector view" })).toHaveCount(0);
      await expect(page.getByTestId("results")).toHaveCount(0);
      await expect(page.getByTestId("timeline")).toHaveCount(0);
    });

    test("axe, width and control size", async ({ page }) => {
      await open(page, lab);
      await checkLayout(page, "projector");
      await page.keyboard.press("ArrowDown");
      await checkLayout(page, "projector, second parameter chosen");
      await page.goto(lab.path);
      await page.getByRole("button", { name: "Projector view" }).click();
      await expect(projector(page)).toBeVisible();
      await checkLayout(page, "projector, question open");
    });
  });
}

test("the projector view is its own chunk: not in a normal visit, under 25 KB", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "the same files are served to every viewport");
  const marker = "Choose the parameter";
  const bodies: Promise<{ path: string; body: Buffer }>[] = [];
  page.on("response", (response) => {
    const path = new URL(response.url()).pathname;
    if (!path.endsWith(".js")) return;
    const body = response.body().then((buffer) => ({ path, body: buffer }));
    body.catch(() => {});
    bodies.push(body);
  });
  for (const lab of LABS) {
    await page.goto(`${lab.path}?mode=guided`);
    await expect(page.getByTestId("timeline")).toBeVisible();
    await page.waitForLoadState("networkidle");
  }
  const normal = await Promise.all(bodies);
  expect(normal.filter((file) => file.body.includes(marker))).toEqual([]);

  bodies.length = 0;
  await page.goto(`${LABS[0].path}?mode=free&view=projector`);
  await expect(projector(page)).toBeVisible();
  await page.waitForLoadState("networkidle");
  const chunks = (await Promise.all(bodies)).filter((file) => file.body.includes(marker));
  expect(chunks).toHaveLength(1);
  const size = gzipSync(chunks[0]?.body ?? Buffer.alloc(0), { level: 9 }).length;
  console.log(`Projector chunk: ${(size / 1000).toFixed(1)} KB of 25.0 KB`);
  expect(size).toBeLessThan(25_000);
});
