import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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

  it("lets search engines in only once the address is real", () => {
    expect(robotsTxt("https://example.test")).toMatch(/^Disallow:$/m);
    const draft = robotsTxt("https://not-decided.invalid");
    expect(draft).toMatch(/^Disallow: \/$/m);
    expect(draft).not.toContain("Sitemap");
  });

  it("uses a placeholder that cannot resolve until the owner sets the domain", () => {
    expect(new URL(SITE_URL).hostname.endsWith(".invalid")).toBe(true);
  });
});

describe("_headers", () => {
  const text = readFileSync(resolve(import.meta.dirname, "../public/_headers"), "utf8");
  // A rule's lines accumulate: the same path can appear in several blocks.
  const rules = new Map<string, string[]>();
  let current = "";
  for (const line of text.split(String.fromCharCode(10))) {
    if (line.trim() === "" || line.startsWith("#")) continue;
    if (!line.startsWith(" ")) {
      current = line.trim();
      if (!rules.has(current)) rules.set(current, []);
    } else rules.get(current)?.push(line.trim());
  }

  // "*" matches any run of characters; the other characters in these rules are plain.
  const covers = (rule: string, path: string) => {
    const [first = "", ...rest] = rule.split("*");
    if (rest.length === 0) return rule === path;
    const last = rest.pop() ?? "";
    return path.startsWith(first) && path.endsWith(last) && path.length >= first.length + last.length;
  };
  /** Every header a path gets: the lines of all the rules that match it are added together. */
  const headersFor = (path: string) =>
    [...rules].filter(([rule]) => covers(rule, path)).flatMap(([, headers]) => headers);

  /** The pages of the English export, found from the app folder (locale pages are test builds only). */
  const pages = (() => {
    const found: string[] = [];
    const walk = (dir: string, prefix: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          const segment = entry.name.startsWith("(") ? "" : `${prefix}${entry.name}/`;
          walk(join(dir, entry.name), segment);
        } else if (entry.name === "page.tsx") found.push(prefix === "" ? "/" : `/${prefix}`);
      }
    };
    walk(resolve(import.meta.dirname, "../src/app/(en)"), "");
    return found.sort();
  })();

  it("sends nosniff and a referrer policy everywhere", () => {
    expect(rules.get("/*")).toEqual(
      expect.arrayContaining([
        "X-Content-Type-Options: nosniff",
        expect.stringMatching(/^Referrer-Policy: /),
      ]),
    );
  });

  it("finds the pages of the export", () => {
    expect(pages).toEqual(
      expect.arrayContaining([
        "/",
        "/embed/pendulum/",
        "/embed/projectile/",
        "/lab/pendulum/",
        "/lab/projectile/",
        "/offline/",
        "/teacher/",
        "/theory/pendulum/",
        "/theory/projectile/",
      ]),
    );
  });

  it("lets only the embed pages be framed, and says so for every other page", () => {
    for (const page of pages) {
      const headers = headersFor(page);
      if (page.startsWith("/embed/")) {
        expect(headers, page).toContain("Content-Security-Policy: frame-ancestors *");
        expect(headers.filter((h) => /^X-Frame-Options/i.test(h)), page).toEqual([]);
      } else {
        expect(headers, page).toContain("X-Frame-Options: DENY");
        expect(headers, page).toContain("Content-Security-Policy: frame-ancestors 'none'");
      }
      // Never both an allowing and a forbidding rule for one page.
      expect(headers.filter((h) => /frame-ancestors/i.test(h)), page).toHaveLength(1);
    }
    expect(headersFor("/404.html")).toContain("X-Frame-Options: DENY");
  });

  it("caches hashed output for a year and revalidates pages and the service worker", () => {
    expect(headersFor("/_next/static/chunks/a.js")).toContain(
      "Cache-Control: public, max-age=31536000, immutable",
    );
    for (const path of [...pages, "/sw.js", "/404.html"]) {
      expect(
        headersFor(path).filter((h) => h.startsWith("Cache-Control")),
        path,
      ).toEqual(["Cache-Control: no-cache"]);
    }
  });

  it("gives no path two Cache-Control headers", () => {
    for (const path of [
      ...pages,
      "/_next/static/chunks/a.js",
      "/katex/fonts/KaTeX_Main-Regular.woff2",
      "/katex/katex.css",
      "/sw.js",
      "/icons/icon-192.png",
      "/_next/static/media/icon.1ssh55j5o-5w5.svg",
      "/index.txt",
      "/__next._tree.txt",
      "/lab/pendulum/__next._full.txt",
      "/icon.svg",
      "/robots.txt",
      "/sitemap.xml",
      "/404.html",
      "/manifest.webmanifest",
    ]) {
      expect(
        headersFor(path).filter((h) => h.startsWith("Cache-Control")).length,
        path,
      ).toBe(1);
    }
  });
});
