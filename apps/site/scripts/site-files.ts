// After `next build`: writes sitemap.xml and robots.txt into out/ from the exported routes.
import { existsSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { SITE_URL } from "../src/lib/site.ts";
import { isPlaceholderSite } from "./check-placeholders.ts";
import { outDir } from "./out-dir.ts";

/** Routes of a static export: every folder holding an index.html, except the error pages. */
export function exportedRoutes(outDir: string): string[] {
  const routes: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name);
      if (name === "_next" || name === "katex" || name === "404" || name === "_not-found" || name === "offline" || name === "embed") continue;
      if (statSync(path).isDirectory()) walk(path);
    }
    if (existsSync(join(dir, "index.html"))) {
      const rel = relative(outDir, dir).split(sep).join("/");
      routes.push(rel === "" ? "/" : `/${rel}/`);
    }
  };
  walk(outDir);
  return routes.sort();
}

export function sitemapXml(routes: readonly string[], siteUrl: string): string {
  const urls = routes.map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

/**
 * A launched site: allow everything and point at the sitemap. While the address is still the placeholder the
 * build is a draft or a pilot, so search engines are asked to stay out.
 */
export const robotsTxt = (siteUrl: string): string =>
  isPlaceholderSite(siteUrl)
    ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nDisallow:\n\nSitemap: ${siteUrl}/sitemap.xml\n`;

if (import.meta.main) {
  const out = outDir();
  writeFileSync(join(out, "sitemap.xml"), sitemapXml(exportedRoutes(out), SITE_URL));
  writeFileSync(join(out, "robots.txt"), robotsTxt(SITE_URL));
}
