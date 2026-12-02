import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { exportedRoutes, robotsTxt, sitemapXml } from "../scripts/site-files";
import { SITE_URL } from "../src/lib/site";

function fakeExport(): string {
  const out = mkdtempSync(join(tmpdir(), "export-"));
  for (const page of ["", "lab/projectile", "lab/pendulum", "theory/pendulum", "404", "_not-found"]) {
    mkdirSync(join(out, page), { recursive: true });
    writeFileSync(join(out, page, "index.html"), "x");
  }
  mkdirSync(join(out, "_next/static"), { recursive: true });
  writeFileSync(join(out, "_next/static/index.html"), "x");
  return out;
}

describe("sitemap and robots", () => {
  it("lists every exported page and no error page or build folder", () => {
    expect(exportedRoutes(fakeExport())).toEqual([
      "/",
      "/lab/pendulum/",
      "/lab/projectile/",
      "/theory/pendulum/",
    ]);
  });

  it("builds absolute URLs from the site address", () => {
    const xml = sitemapXml(["/", "/lab/pendulum/"], "https://example.test");
    expect(xml).toContain("<loc>https://example.test/</loc>");
    expect(xml).toContain("<loc>https://example.test/lab/pendulum/</loc>");
    expect(robotsTxt("https://example.test")).toContain("Sitemap: https://example.test/sitemap.xml");
  });

  it("uses a placeholder that cannot resolve until the owner sets the domain", () => {
    expect(new URL(SITE_URL).hostname.endsWith(".invalid")).toBe(true);
  });
});

describe("_headers", () => {
  const text = readFileSync(resolve(import.meta.dirname, "../public/_headers"), "utf8");
  const rules = new Map<string, string[]>();
  let current = "";
  for (const line of text.split("\n")) {
    if (line.trim() === "" || line.startsWith("#")) continue;
    if (!line.startsWith(" ")) rules.set((current = line.trim()), []);
    else rules.get(current)?.push(line.trim());
  }

  it("sends nosniff and a referrer policy everywhere, and no framing headers", () => {
    expect(rules.get("/*")).toEqual(
      expect.arrayContaining([
        "X-Content-Type-Options: nosniff",
        expect.stringMatching(/^Referrer-Policy: /),
      ]),
    );
    expect(text).not.toMatch(/X-Frame-Options|frame-ancestors/i);
  });

  it("caches hashed output for a year and revalidates pages and the service worker", () => {
    expect(rules.get("/_next/static/*")).toEqual([
      "Cache-Control: public, max-age=31536000, immutable",
    ]);
    for (const path of ["/", "/lab/*", "/theory/*", "/sw.js", "/404.html"]) {
      expect(rules.get(path), path).toEqual(["Cache-Control: no-cache"]);
    }
  });

  it("gives no path two Cache-Control headers", () => {
    // "*" matches any run of characters; the other characters in these rules are plain.
    const covers = (rule: string, path: string) => {
      const [first = "", ...rest] = rule.split("*");
      if (rest.length === 0) return rule === path;
      const last = rest.pop() ?? "";
      return path.startsWith(first) && path.endsWith(last) && path.length >= first.length + last.length;
    };
    for (const path of [
      "/",
      "/lab/pendulum/",
      "/theory/projectile/",
      "/_next/static/chunks/a.js",
      "/katex/fonts/KaTeX_Main-Regular.woff2",
      "/katex/katex.css",
      "/sw.js",
      "/offline/",
      "/icons/icon-192.png",
      "/icon.svg",
      "/_next/static/media/icon.1ssh55j5o-5w5.svg",
      "/index.txt",
      "/__next._tree.txt",
      "/lab/pendulum/__next._full.txt",
      "/robots.txt",
      "/sitemap.xml",
      "/404.html",
      "/manifest.webmanifest",
    ]) {
      const count = [...rules]
        .filter(([rule]) => covers(rule, path))
        .flatMap(([, headers]) => headers)
        .filter((header) => header.startsWith("Cache-Control")).length;
      expect(count, path).toBe(1);
    }
  });
});
