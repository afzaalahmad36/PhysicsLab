// `node scripts/shot-file.ts <html file> <png file> [width] [?query]`: one full-page screenshot of a local file.
import { chromium } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [html, png, width, query] = process.argv.slice(2);
if (!html || !png) throw new Error("usage: shot-file.ts <html> <png> [width]");
const browser = await chromium.launch({ channel: process.env.CHANNEL });
const page = await browser.newPage({ viewport: { width: Number(width ?? 1280), height: 800 } });
await page.goto(pathToFileURL(resolve(html)).href + (query ?? ""));
await page.screenshot({ path: resolve(png), fullPage: true });
await browser.close();
