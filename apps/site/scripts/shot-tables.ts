// Screenshots of the "view as table" state of both labs (design review; not part of the site).
// `node scripts/shot-tables.ts <label>` after `pnpm build`.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { serve } from "../e2e/static-server.ts";

const label = process.argv[2] ?? "tables";
const TARGET = resolve(import.meta.dirname, "../../../docs/design", label);
mkdirSync(TARGET, { recursive: true });
const server = await serve(resolve(import.meta.dirname, "../out"));
const browser = await chromium.launch({ channel: process.env.CHANNEL });
try {
  for (const scheme of ["light", "dark"] as const) {
    for (const [width, height] of [[1280, 720], [360, 740]] as const) {
      const context = await browser.newContext({ viewport: { width, height }, colorScheme: scheme, serviceWorkers: "block" });
      const page = await context.newPage();
      for (const [lab, query] of [["projectile", "free"], ["pendulum", "advanced"]] as const) {
        await page.goto(`${server.origin}/lab/${lab.split("-")[0]}/?mode=${query}`);
        await page.locator("main button").first().waitFor();
        if (width < 600) await page.getByRole("tab", { name: "Graph" }).click();
        const toggle = page.getByRole("button", { name: /^View as table/ }).first();
        if (await toggle.count()) await toggle.click();
        await page.waitForTimeout(600);
        const region = page.getByRole("region").filter({ has: page.locator("table") }).first();
        if (await region.count()) await region.scrollIntoViewIfNeeded();
        await page.screenshot({ path: resolve(TARGET, `${lab}-${width}x${height}-${scheme}.png`) });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await server.stop();
}
