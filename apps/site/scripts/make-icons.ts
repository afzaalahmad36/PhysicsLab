// Renders src/app/icon.svg to public/icons/icon-192.png and icon-512.png with Playwright's browser.
// Run by hand (`node scripts/make-icons.ts`) when the icon changes; the PNGs are committed.
// Set CHANNEL=chrome to use the installed Chrome instead of Playwright's Chromium.
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const svg = readFileSync(resolve(root, "src/app/icon.svg"), "utf8");
mkdirSync(resolve(root, "public/icons"), { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL });
for (const size of [192, 512]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`,
  );
  await page.screenshot({ path: resolve(root, `public/icons/icon-${size}.png`), omitBackground: true });
  await page.close();
}
await browser.close();
