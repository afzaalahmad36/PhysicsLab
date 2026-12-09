# Phase 5F: launch readiness

Branch `phase-5f-launch-readiness` (from `main` at `b240065`, PR #10 merged). No features, no lab changes.
Screenshots: `docs/design/after-5f/` (About, home, two labs and the projector; 1280x720 and 360x740; light and dark).

## What was done

| # | Item | Result |
|---|---|---|
| 1 | Footer | `views/SiteFooter.tsx` on home, both labs, both theory pages, teacher, offline, 404 and About: licence line (MIT code, CC BY 4.0 original content, third-party keeps its own), draft status, About and Repository links, contact placeholder. Not on `/embed/*`. The projector hides it with CSS (`body:has([data-testid="projector"])`), so no lab code changed. It is a `div role="contentinfo"`, not a `<footer>`: the theory pages already have a footer in `main` and existing specs find it by tag. |
| 2 | About | `/about/` (English, and the pseudo-locale in the test build): mission, audience, what the labs do, review status, how to contribute, licences and attribution, privacy. Strings in `lib/i18n/about.ts`; `docs/REVIEW_PACKET.md` regenerated. |
| 3 | Privacy note | See the evidence table below. |
| 4 | README | Setup, commands, structure, status, licences, three screenshots from `docs/design/after-5e/`. |
| 5 | Community files | `.github/ISSUE_TEMPLATE/` (physics error, bug, suggestion, config), `PULL_REQUEST_TEMPLATE.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant 2.1, with its attribution). **PLAN.md has no section 8.1**; section 8 covers licensing only and section 7.2 lists `CODE_OF_CONDUCT.md`. The issue and PR templates are my own wording. |
| 6 | `docs/LAUNCH.md` | Exact `SITE_URL` steps and the checklist. Findings: the manifest uses only `/` paths, so it needs no change; `test/site-files.test.ts` asserts the placeholder and will fail on launch (LAUNCH.md says what to replace it with). |
| 7 | CI check | `scripts/check-placeholders.ts`, last step of `pnpm build` (so CI and the host's build both run it). Skipped while `SITE_URL` ends in `.invalid`; otherwise fails and lists every file in the export (not the route-data duplicates) and `SECURITY.md`, `CODE_OF_CONDUCT.md`, `.github/ISSUE_TEMPLATE/config.yml` that still hold `TODO-owner`. Tried by hand with a real address: exit 1, 14 files listed. Unit tests cover pass, fail, skip and wiring. |

**Beyond the brief (small):** the check also fails on `TODO-verify` (the syllabus placeholders in `content/syllabus.ts`), since the checklist requires those filled. The lab frame now sits in a flex column (header, frame, footer) so the footer takes its height without the page scrolling (`lab.module.css`, replaces `calc(100dvh - 49px)`).

## Bytes (gzip level 9, 1 KB = 1000 B; same method as 5E)

| | main | 5F | growth |
|---|---|---|---|
| Projectile lab, JS | 206.849 | 206.849 | 0 |
| Pendulum lab, JS | 203.689 | 203.691 | +0.002 |
| Embeds, JS | 206.779 / 203.621 | 206.779 / 203.622 | 0 / +0.001 |
| Teacher page, JS | 198.504 | 198.504 | 0 |
| About, JS | n/a | 174.380 | same scripts as home |
| Lab page HTML | 2.812 | 3.150 | +0.34 |
| **Precache** | **449.2** | **424.1** | **-25.1** |

The +0.002 KB is not code: the raw size of every script of both labs is identical to main. Only the name hash
inside a 721-byte loader chunk changed, and gzip compresses the new hash 2 bytes worse. Normal visits stay under 190 KB
(the budget specs pass).

**Precache.** With the footer and About the precache first came to 462.2 KB, over the 460 KB ceiling (ADR-010). I stopped and asked;
the owner chose to fix the cause. The exclusion in `precache.ts` matched only the last path segment, so the per-page
route-data files under `__next.*/` (`__PAGE__.txt`, 10 files, 38 KB) were precached although nothing requests them. They
are now excluded (as the file's own comment said). Without them main would have been 416.5 KB; with About and the footer it
is 424.1 KB, 36 KB under the ceiling. The ceiling is unchanged.

## Privacy claims and the evidence

| Claim | Evidence |
|---|---|
| No cookies | `grep -i cookie` over `src/`, `scripts/`, `public/`: only a comment in `sw-template.js` saying it sets none. `e2e/footer-about.spec.ts` visits every page type and both Measure modes, then checks `context.cookies()` and `document.cookie` are empty. |
| No accounts | Static export (`output: 'export'`): no route handlers or server code; no sign-in code in `src/`. |
| No analytics, no outside files | No `http(s)://` URL in `src/` apart from `SITE_URL` (the grep of the export finds only XML namespaces and error-message links in framework code). Fonts are system fonts (`globals.css`, no `@font-face`). The same spec records every request on those pages: none leaves the site's origin, and none is a POST. |
| Nothing stored | `grep` for `localStorage`, `sessionStorage`, `indexedDB`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `EventSource` in `src/`: no hits. The spec checks both storages are empty and no IndexedDB database exists after using the labs. Prediction and Measure state are in memory (CLAUDE.md). |
| Links stay on the device | Settings are written with `history.replaceState` (`lib/lab/browser.ts`, `view.ts`, both `MeasureView.tsx`). The teacher link goes to the clipboard on a click (`AssignmentBuilder.tsx:86`). |
| CSV stays on the device | `lib/download.ts`: `Blob`, `URL.createObjectURL`, a link click; no network call. |
| Service worker caches site files only | `scripts/sw-template.js`: caches only URLs in the build's own list, ignores other origins and non-GET, never adds fetched pages (4 `fetch` calls: the install loop on that list, and pass-through of the page request). Registration: `lib/sw-register.ts`. |

Not checkable from the repo, so the note says only what the site does: the host receives an ordinary request for every page and
file and may keep its own logs. LAUNCH.md has a checklist item to confirm this with the real host.

## Existing specs and tests

- `e2e/pseudo-rtl.spec.ts`: one line added to `PAGES` (`/xx-rtl/about/`). Nothing else.
- `test/precache.test.ts`: two fixture files added (route-data under `__next.*/`) to prove the exclusion; no assertion changed.
- No other existing spec or test edited. First e2e run found the theory specs failing on a second `<footer>`; fixed in the component (role div), not in the specs.

New: `e2e/footer-about.spec.ts` (footer on 8 pages, About axe in light and dark at 1280 and 360, embeds and projector have none, privacy claims),
`test/check-placeholders.test.ts`.

## Checks (local, Windows)

Typecheck, lint, 207 engine and 502 site unit tests, e2e 401 passed and 48 skipped (desktop, phone-360, offline, pseudo-rtl; axe clean in light and dark, single-frame at 1280x720 still passes with the footer).

CI: see below.
