// `node scripts/shot-sections.ts <html> <out dir> <name> <width> <?query> <#anchor,#anchor...>`: a viewport
// screenshot at each anchor of a local file (to look at parts of a long page).
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [html, dir, name, width, query, anchors] = process.argv.slice(2);
if (!html || !dir || !name || !anchors) throw new Error("usage: shot-sections.ts <html> <dir> <name> <width> <?query> <#a,#b>");
mkdirSync(resolve(dir), { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL });
const page = await browser.newPage({ viewport: { width: Number(width), height: Number(width) < 600 ? 760 : 900 } });
await page.goto(pathToFileURL(resolve(html)).href + (query ?? ""));
for (const anchor of anchors.split(",")) {
  await page.evaluate((id) => (id === "#top" ? window.scrollTo(0, 0) : document.querySelector(id)?.scrollIntoView()), anchor);
  await page.waitForTimeout(150);
  await page.screenshot({ path: resolve(dir, `${name}-${anchor.replace("#", "")}.png`) });
}
await browser.close();
