# Phase 4A summary: deployment and offline

Engineering is built and passes locally and on GitHub CI (Linux, commit 12b1a01). Hosting
behaviour that could not be confirmed here is marked "verify" in [DEPLOY.md](DEPLOY.md).

## What was built

- **Stage 0:** [ADR-009](adr/ADR-009-phase-4-budgets.md); Firefox and WebKit smoke projects (local and CI).
- **Stage A:** `public/_headers`, canonical links, description, `sitemap.xml` and `robots.txt` built
  from the exported routes, [DEPLOY.md](DEPLOY.md). The site address is a placeholder (`SITE_URL`,
  `.invalid`), to be set by the owner.
- **Stage B:** hand-written service worker, a build step that lists every exported file with a
  content hash, a registration snippet, web app manifest, 192 and 512 icons, an offline page, and
  offline tests.

## Key files (under `apps/site/`)

| File | Role |
|---|---|
| `scripts/sw-template.js` | The worker; the build fills in its version and file list |
| `scripts/precache.ts` | Lists the export, hashes it, writes `out/sw.js` |
| `scripts/site-files.ts` | Sitemap and `robots.txt` |
| `src/lib/sw-register.ts` | The inline registration snippet (production builds only) |
| `src/app/manifest.ts`, `src/app/offline/page.tsx`, `public/icons/` | Manifest, offline page, icons |
| `scripts/make-icons.ts` | Renders `icon.svg` to the PNG icons (run by hand) |
| `e2e/offline.spec.ts`, `e2e/static-server.ts` | Offline tests with a server they can stop |
| `e2e/cross-browser.spec.ts` | The only spec Firefox and WebKit run |

## How the worker behaves

- Install: fetch every listed file into a cache named for the version; one failure fails the install.
- Activate: delete other `physicslab-*` caches. No `skipWaiting`, no `clients.claim`: a new worker waits
  and takes over on the first visit after all tabs close.
- Pages: network first, but after 4 seconds the saved copy is used (so a bad connection does not
  hang); then `/offline/`. Query strings are ignored when matching, so lab links with parameters work.
- Pages fetched from the network are not added to the cache (a newer page could name files that
  are not saved). Files of this version: cache first. Everything else is left to the network.
- No user data is stored and no cookies are set.

## Tests

| Suite | Before 4A | Now |
|---|---|---|
| Engine | 207 | 207 |
| Site (Vitest) | 437 | 451 |
| Chromium, desktop and 360 × 740 | 199 passed, 13 skipped | 199 passed, 13 skipped (unchanged specs) |
| Offline project (Chromium) | | 7 |
| Firefox and WebKit smoke | | 3 each |

Local total: 212 passed, 13 skipped. The offline tests ran three times in a row. Firefox and WebKit
passed on GitHub CI (Linux) at Stage 0 and Stage A; and Stage B passed on CI at commit 12b1a01.

### Edits to earlier tests and config

- `playwright.config.ts`: the desktop and phone projects set `serviceWorkers: "block"`, so the
  existing specs behave as before the worker existed; they ignore the two new spec files.
- `e2e/budget.spec.ts` and `e2e/pendulum-budget.spec.ts`: the normal-visit size now adds the inline
  registration snippet (ADR-009).
- No test file or snapshot written earlier was otherwise changed.

## Sizes (gzip level 9, 1 KB = 1000 bytes)

| Part | KB | Limit |
|---|---|---|
| Projectile, normal visit (with snippet) | 187.0 | 190 soft, 200 hard |
| Pendulum, normal visit (with snippet) | 187.4 | 190 soft, 200 hard |
| Registration snippet | about 0.2 | 1 |
| `sw.js` | 2.5 | 8 |
| All chunks | 196.1 projectile, 195.1 pendulum | 230 |
| Precache (43 files) | 394.5 gzip, 1516.5 raw | 450 ([ADR-010](adr/ADR-010-precache-ceiling.md)), tested |

## Cross-browser

- Chromium, Firefox, WebKit: load, change a parameter, play and URL round trip pass for both labs,
  and KaTeX renders on a theory page. WebKit here is Playwright's build, not Safari.
- Service-worker behaviour is tested in Chromium only. Firefox and WebKit load the page with the
  worker registered; nothing further is claimed.

## Deviations and decisions

- **4-second network wait** for pages before using the saved copy (not in the spec).
- **No "update ready" notice**, as agreed: there was no budget for it.
- **Route data files are not precached.** The labs use plain links; a test proves no page requests
  them.
- A worker only waits when a controlled tab exists; the first tab after installing is uncontrolled
  (no `clients.claim`), so a deploy then activates at once. Normal.
- The icon is the existing placeholder glyph. A real logo is a design decision for the owner.
- The offline page is `noindex` and left out of the sitemap.
- KaTeX fonts are `immutable` although their file names are fixed (as requested).

## Known issues and limits

- **Not verified on a real host:** `_headers` rules, `/sw.js` caching, Node and pnpm versions in
  Cloudflare's build, 404 handling, compression.
- Not tried on a real phone, or the worker in Firefox, Safari or WebKit.
- First visit downloads about 395 KB compressed more in the background (1.5 MB raw): on a metered
  connection that is a cost, and nothing lets the user decline.
- Every deploy changes the version (any file changing re-downloads the whole set): there is no
  per-file reuse.
- Canonical links and the sitemap are wrong until `SITE_URL` is set.
- Content still has no physics review.

## What 4B needs

- Owner: final domain, hosting account, whether to add an "update ready"
  notice (and the budget for it), a logo.
- Embed mode needs framing headers in `_headers`, which are deliberately absent now.
- Locale and RTL work, projector mode and assignment links, as in the Phase 4 plan. Adding a locale
  adds catalogs and pages to the precache.
