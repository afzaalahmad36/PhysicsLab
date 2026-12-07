import { expect, test as base, type Page } from "@playwright/test";

/** Every test also fails on a console error or uncaught exception. */
export const test = base.extend<{ pageErrors: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** A URL with parameters, so no prediction question starts. Pass "" for a bare visit. */
export async function openLab(page: Page, query = "?mode=guided"): Promise<void> {
  await page.goto(`/lab/projectile/${query}`);
  await expect(page.getByTestId("timeline")).toBeVisible();
}

/** On a phone the panels are behind tabs; on a wide screen everything is already shown. */
export async function openTab(page: Page, name: "Controls" | "Graph" | "Data"): Promise<void> {
  const tab = page.getByRole("tab", { name });
  if (await tab.count()) await tab.click();
}

/** With room for one graph at a time (Phase 5D) the others are hidden until chosen in the graph switch. */
export async function showGraph(page: Page, title: string): Promise<void> {
  const choice = page.getByRole("button", { name: title, exact: true });
  if (await choice.isVisible()) await choice.click();
}

export const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 600;

export const timelineValue = async (page: Page) =>
  Number(await page.getByTestId("timeline").inputValue());
