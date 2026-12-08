// Phone screenshots of projectile Guided before and after Play (design review; not part of the site).
// `node scripts/shot-phone.ts <label>` after `pnpm build`.
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { serve } from "../e2e/static-server.ts";

const label = process.argv[2] ?? "phone-before";
const TARGET = resolve(import.meta.dirname, "../../../docs/design", label);
mkdirSync(TARGET, { recursive: true });
const server = await serve(resolve(import.meta.dirname, "../out"));
const browser = await chromium.launch({ channel: process.env.CHANNEL });
try {
  for (const [width, height] of [[360, 740], [390, 844]] as const) {
    const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: "block", hasTouch: true, isMobile: true });
    const page = await context.newPage();
    await page.goto(server.origin + "/lab/projectile/");
    await page.locator('input[value="x4"]').check();
    await page.getByRole("button", { name: "Lock in my answer" }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: resolve(TARGET, `committed-${width}x${height}.png`) });
    await page.screenshot({ path: resolve(TARGET, `committed-full-${width}x${height}.png`), fullPage: true });
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(400);
    await page.screenshot({ path: resolve(TARGET, `committed-scrolled-${width}x${height}.png`) });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.getByRole("button", { name: "Play" }).click();
    await page.waitForTimeout(3000);
    await page.screenshot({ path: resolve(TARGET, `played-${width}x${height}.png`) });
    await context.close();
  }
} finally {
  await browser.close();
  await server.stop();
}
