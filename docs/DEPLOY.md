# Deploying to Cloudflare Pages

Target: Cloudflare Pages, static export, served from the root path (`/`). The account steps are the
owner's. Anything about Cloudflare's behaviour that I have not been able to confirm is marked
**verify**: check it against Cloudflare's current documentation or on the deployed URL.

## 1. Connect the repository (owner)

1. Cloudflare dashboard, Workers & Pages, create a Pages project, connect to Git, choose this
   repository and the `main` branch. (Menu names change: **verify**.)
2. Build settings:

| Setting | Value |
|---|---|
| Framework preset | None |
| Root directory | `/` (repository root) |
| Build command | `pnpm install --frozen-lockfile && pnpm build` |
| Build output directory | `apps/site/out` |

3. Environment variables (Production and Preview):

| Variable | Value | Why |
|---|---|---|
| `NODE_VERSION` | `24` | The repo targets Node 24. **Verify** that the build image accepts this name and version. |
| `NEXT_TELEMETRY_DISABLED` | `1` | As in CI. |

4. pnpm: the repo pins pnpm in `packageManager` (`package.json`). **Verify** that the build image
   picks that up through Corepack. If it does not, set `PNPM_VERSION` to the version in
   `package.json`, or use `corepack enable pnpm && pnpm install --frozen-lockfile && pnpm build`
   as the build command.
5. `pnpm build` runs the KaTeX asset copy, `next build`, then writes `sitemap.xml` and `robots.txt`
   into `apps/site/out/`. It needs no secrets and no network beyond installing packages.

## 2. Set the real domain (owner, once)

The site address is a placeholder, `SITE_URL` in `apps/site/src/lib/site.ts`
(`https://physicslab-domain-not-decided.invalid`). It feeds the canonical links on every page, the
sitemap and `robots.txt`. Until it is changed, those point at an address that cannot resolve.
Change it in one place, rebuild, and redeploy. Nothing else contains the address. The exact steps and the launch checklist are in [LAUNCH.md](LAUNCH.md).

**A test deployment for the pilot does not need a domain.** Leave `SITE_URL` as it is and use the address the host
gives (`https://<project>.pages.dev`; **verify**). The labs do not use `SITE_URL`. While it is the placeholder,
`robots.txt` asks search engines to stay out, which suits an unreviewed draft. It is a request, not a lock: anyone
with the link can open the site. The `TODO-owner` contact line stays visible in the footer.

## 3. Headers

`apps/site/public/_headers` is copied to the output and read by Cloudflare Pages (**verify** the
file format against Cloudflare's current "Headers" documentation).

- Every path: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- `/_next/static/*` (file names contain a content hash) and `/katex/fonts/*`: cached for a year,
  `immutable`. The KaTeX fonts keep fixed file names, so after a KaTeX upgrade a browser that has
  the old font keeps it for up to a year; if that matters, rename or version the folder.
- Pages, route data files, `katex.css`, `icon.svg`, `robots.txt`, `sitemap.xml`, the manifest and
  `/sw.js`: `no-cache` (the browser revalidates every time).
- Framing headers: see section 7.
- Rules that match a path **add** headers rather than replace them (**verify**), so the file is
  written so that each path gets one `Cache-Control` rule. A test (`test/site-files.test.ts`)
  checks this against the paths in the export.

## 4. What to check on the deployed URL

Replace `$URL` with the deployed address.

1. `$URL/`, `/about/`, `/teacher/`, and for each of `projectile`, `pendulum`, `spring-mass`, `waves`, `ripple` and
   `circuit` both `/lab/<name>/` and `/theory/<name>/`, all load, with no console errors. Reload on each route
   directly (no server rewrites are needed).
2. A missing path such as `$URL/nope/` shows the site's 404 page. (**Verify**: Cloudflare Pages
   serves `404.html` for unmatched paths.)
3. Response headers (browser dev tools, Network, or `curl -I`):
   - `/lab/pendulum/`: `Cache-Control: no-cache` and `X-Content-Type-Options: nosniff`.
   - One file under `/_next/static/chunks/`: `Cache-Control: public, max-age=31536000, immutable`.
   - `/katex/fonts/KaTeX_Main-Regular.woff2`: the same immutable header.
   - Each of these has a single `Cache-Control` value, not two joined by a comma.
4. A parameter in the URL round-trips: `/lab/projectile/?mode=guided&speedMps=40` shows speed 40.
5. `$URL/sitemap.xml` and `$URL/robots.txt` load. Before section 2 is done, `robots.txt` says `Disallow: /`. After
   it, the sitemap lists the 15 pages with the real domain (not `.invalid`) and `robots.txt` allows everything.
6. View source of any page: the canonical link is the real address of that page.
7. Compression: **verify** that Cloudflare serves JavaScript compressed (`content-encoding: br` or
   `gzip`). The budgets are measured in gzip.

## 5. Roll back

Pages keeps every deployment. In the project, open Deployments, pick the last good one and use the
rollback or "promote" action (**verify** the current wording). To stop a bad deploy reaching users,
this is faster than reverting the commit. Then fix `main` and let the next push deploy.

Preview deployments: every branch and pull request gets its own preview URL (**verify**). The
canonical links in a preview still name the production placeholder; that is harmless.

## 6. Service worker (Stage B)

`pnpm build` also writes `out/sw.js`, the service worker, with the list of every exported file and
a version made from their content hashes. The first online visit saves the core on the device: every page and file
except the embeds and those of the waves, ripple and circuit labs (about 1.9 MB, 488 KB compressed, 55 files;
measured in Phase 6H). Those three labs are each saved on the first online visit to their lab or theory page (36
to 46 KB compressed; [ADR-015](adr/ADR-015-deferred-labs.md)). It adds nothing to the user's data or cookies.

- **Updates:** a new worker installs in the background, fetches again any of those three labs the device had
  ([ADR-018](adr/ADR-018-urdu-offline-storage.md)), and waits. It takes over on the first visit
  after every tab of the site has closed. Nothing is switched under a student mid-lab.
- **Pages** are fetched from the network first (4 seconds at most), then the saved copy, then
  `/offline/`. Fetched pages are never added to the saved set, so a saved page never points at files
  that are not saved.
- **Check on the deployed URL** (Chrome dev tools, Application, Service workers and Cache storage):
  1. `sw.js` is registered with scope `/`, and its response is `no-cache` (verify the `_headers` rule
     applies to `/sw.js`; if a CDN caches it, users stay on the old version).
  2. One cache named `physicslab-<version>` holds about 55 entries, and more after a visit to the waves, ripple or
     circuit lab.
  3. Offline (dev tools, Network, Offline) after one visit: reload each lab and theory page. Waves, ripple and
     circuit must have been opened once online; otherwise the offline page is the right result.
  4. After a deploy: the new worker shows as "waiting"; close all tabs and reopen; the old cache is
     gone.
- **Remove a bad worker:** deploy a build whose `sw.js` is fixed; users get it on their next visit
  (the `no-cache` rule makes the browser check). To unregister by hand: dev tools, Application,
  Service workers, Unregister, then Clear site data.
- Verify on the host: `/sw.js` served as JavaScript with no redirect; the manifest is served as
  `application/manifest+json` or `application/json`.

## 7. Framing and embed pages (Phase 4B)

Only `/embed/*` may be put in an iframe; every other page is sent with `X-Frame-Options: DENY` and
`Content-Security-Policy: frame-ancestors 'none'`. See [EMBED_AND_ASSIGNMENTS.md](EMBED_AND_ASSIGNMENTS.md).
Check on the deployed URL (`curl -I`), and mark any difference:

1. `/embed/pendulum/` and `/embed/projectile/`: `Content-Security-Policy: frame-ancestors *`, and **no**
   `X-Frame-Options` header.
2. `/`, `/lab/pendulum/`, `/theory/pendulum/`, `/teacher/` and an unknown path (404): both framing headers.
3. Each page has **one** `Cache-Control: no-cache`, not two joined (the framing rules are separate lines
   from the cache rules; **verify** that Cloudflare Pages merges rules that match one path as documented).
4. From a page on another origin (any local test page), the embed page loads in an iframe and a lab page
   shows the browser's refusal to frame it.
5. The service worker still registers inside the iframe (**verify**: browsers may partition or block storage
   and workers for third-party frames; the lab itself needs neither).
6. `/teacher/`'s preview frame loads (same origin).
