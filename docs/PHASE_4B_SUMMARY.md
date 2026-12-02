# Phase 4B summary: locales, projector, embed and assignment links

Engineering is built and passes locally three times in a row and on GitHub CI (Linux, commit 6a13398). The first Stage D run failed on one WebKit smoke test (a lost key press, and an iframe test that raced a hydrating page); both were test and timing faults, fixed. The texts, questions and formulas are
**not independently reviewed**, and **no real translation exists**. Hosting behaviour that could not be
confirmed here is marked "verify" in [DEPLOY.md](DEPLOY.md).

## What was built

- **Stage 0:** [ADR-010](adr/ADR-010-precache-ceiling.md) (precache under 450 KB, tested).
- **Stage A, locales ([I18N.md](I18N.md)):** English stays at the current URLs; other locales live under a
  path segment. A test build (`pnpm build:test`, `out-test/`) adds the pseudo-locale `xx-rtl` (accented,
  at least 30% longer, right to left) and a language picker; the production build emits neither. Joined
  sentences became single messages. RTL audit in I18N.md.
- **Stage B, projector view ([PROJECTOR.md](PROJECTOR.md)):** `?view=projector` or a button, on both labs. Large
  scene and readouts, shortcuts (Space, R, arrows, Shift for ten steps, Esc), a legend. A lazy chunk.
- **Stage C, embed and assignments ([EMBED_AND_ASSIGNMENTS.md](EMBED_AND_ASSIGNMENTS.md)):** `/embed/*` pages;
  framing allowed only there (`_headers`); `lock` and `question` link keys; `/teacher/` link builder.
- **Stage D:** the remaining gaps closed (below).

## Key files (under `apps/site/`)

| File | Role |
|---|---|
| `src/lib/locale.ts`, `lib/i18n/{active,create,server,pseudo,load,LocaleGate}` | Locales, string lookup, pseudo-locale |
| `src/app/(en)/`, `src/app/[locale]/*.locale.tsx`, `src/views/` | English routes, test-only locale routes, shared server views |
| `src/lib/lab/projector/Projector.tsx`, `lib/lab/view.ts` | Projector chunk, the `view` key |
| `src/lib/lab/assignment.ts`, `lib/lab/ParamControl.tsx` | `lock` and `question` keys, locked controls |
| `src/views/{Projectile,Pendulum}Embed.tsx`, `OpenFull.tsx` | Embed pages |
| `src/lib/assignment/` | The link builder (`build.ts` pure, `AssignmentBuilder.tsx`, `choices.ts`) |
| `public/_headers` | Cache and framing headers |
| `scripts/{build-test,out-dir,palette-png}.ts` | Test build, export folder, icon palette PNG |
| `e2e/{pseudo-rtl,projector,embed-assignment}.spec.ts` | New browser specs |

## Tests

| Suite | After 4A | Now |
|---|---|---|
| Engine | 207 | 207 |
| Site (Vitest) | 451 | 484 |
| Browser, desktop | | 143 passed, 3 skipped |
| Browser, 360 × 740 | | 132 passed, 14 skipped |
| Offline project (Chromium) | 7 | 11 |
| Pseudo-locale project (Chromium, test build, 360 px) | | 20 |
| Firefox / WebKit smoke | 3 each | 6 each |

Browser total: **318 passed, 17 skipped** (each skip is a desktop-only or phone-only case), identical in
three consecutive full runs. Cross-browser (Firefox, WebKit): loading, parameter change, play, URL round
trip, KaTeX, the projector shortcuts, an embed in an iframe with a locked value, and the builder.

### Stage D additions

- Pseudo-locale: the prediction question, the challenge, a locked value and a link's question in the
  pseudo-locale (axe, overflow, no plain English left), and a pseudo-locale offline spec against the test
  build (the pseudo pages are precached there, never in production).
- Firefox and WebKit: projector shortcuts, an embed iframe, the link builder.

### Edits to earlier tests and config

- `test/site-files.test.ts`: the header rules were rewritten. The old test asserted "no framing headers"; the
  framing rules are now checked per page (found from `src/app/(en)`).
- `playwright.config.ts`: a pseudo-locale project and a second server (`out-test`, port 4174); the desktop
  and phone projects ignore the new files. `e2e/serve.ts`: a `SERVE_DIR` variable.
- `.github/workflows/ci.yml`: also runs `pnpm build:test`.
- `e2e/offline.spec.ts` and `e2e/cross-browser.spec.ts` gained tests (none changed).
- No other spec or snapshot written earlier was changed. The lab specs of Phases 1 to 3 and the budget
  specs run unchanged.

## Sizes (gzip level 9, 1 KB = 1000 bytes)

| Part | KB | Limit |
|---|---|---|
| Projectile, normal visit | 188.0 (4A: 187.0) | 190 soft, 200 hard |
| Pendulum, normal visit | 188.5 (4A: 187.4) | 190 soft, 200 hard |
| Projectile / pendulum, all chunks | 197.2 / 196.2 | 230 |
| Projector chunk | 1.3 | 25 |
| Embed pages, JavaScript | 187.8 / 185.4 | 190 (my choice, no limit was set) |
| Teacher page, JavaScript | 158.9 | 190 (my choice, no limit was set) |
| Theory pages, JavaScript | 134.9 | 150 |
| Precache | 445.1 (59 files) | 450 |
| `sw.js` | 2.8 | 8 |

Growth of the English normal visits over Phase 4B: projectile +1.0 KB, pendulum +1.1 KB. The pendulum has
1.5 KB left under 190.

## Deviations and decisions

- **Two root layouts** (English at the root, locales under `/[locale]`) need Next.js's experimental
  `global-not-found` for the 404 page. **Verify** it after a Next upgrade.
- **Locale files are `.locale.tsx`** so that only a test build counts them as pages (a production build has no
  non-English locale and Next refuses a dynamic route with nothing to emit).
- **The pseudo-locale's language tag is `ar-XB`**, not `xx-RTL`, which axe rejects as invalid.
- **Projector view is a view, not a mode;** Measure has none (its hidden-truth lock is untouched).
- **Entering the projector view writes only its key** to the link; the setup that came with a question is not
  written.
- **`question` is 1-based and wraps**, like "Next question".
- **Framing headers are listed per page**, not as a catch-all (rules add up, and could not be undone for
  `/embed/*`).
- **The 512 icon is a palette PNG** (13.6 KB down to 7.8 KB; the 192 icon too). The embed pages' separate copies of the lab code pushed the
  precache to 456.5 KB, over the ceiling; the icons and a lighter builder brought it back to 445.1 KB.
- **The builder lists question and challenge keys, not the engine**, kept equal to the labs' by a test.
- **Embed, teacher and 404 pages are English only.**
- **The offline fallback for a never-visited pseudo-locale page is the English offline page** (the worker has
  one fallback).

## Known issues and limits

- **Failures on Linux can only be read from annotations:** GitHub gives no job log without admin rights, so CI now
  also writes Playwright's failures as annotations (`reporter: github`).

- **Not verified on a real host:** the framing headers, `_headers` rule merging, the worker inside a
  third-party iframe (DEPLOY.md sections 6 and 7).
- **Little headroom:** 1.5 KB (pendulum) and 2.0 KB (projectile) under 190 KB; about 5 KB under the precache
  ceiling. One real locale under a path prefix will exceed it (ADR-010 lists the choices).
- **The bundler duplicates the lab code** between a lab page and its embed page: about 27 KB in the offline
  copy.
- **Not tried:** a real projector or classroom, a teacher's own site or a learning platform, a real phone,
  Safari itself (Playwright's WebKit only), a screen reader, real Arabic-script text.
- **Locks are not assessment:** a student can edit the link.
- **The language picker is test-only;** nothing yet decides how a student would choose a language.
- **Content has had no physics review.**

## What Phase 5 (pilot and launch) needs

Owner decisions and actions:

- Hosting, the real domain (`SITE_URL`), and the Cloudflare steps; verify DEPLOY.md sections 4, 6 and 7 and report
  any difference.
- Test offline on a real Android phone (`?debug=1` times), the 5-student Measure task, and 2 to 3 teacher
  conversations, including whether the projector view and assignment links match how they teach.
- Independent physics review of the labs' texts and both theory pages; syllabus codes; reference checks.
- Whether a real Urdu locale follows (and the precache choice that comes with it), and a logo.

Engineering notes:

- The first teacher feedback decides what changes; fix guidance text before adding features.
- Real-locale work starts from I18N.md ("Adding a real locale").
