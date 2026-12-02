# PhysicsLab

Free, open-source, measurement-first virtual physics lab for secondary/intermediate students
(Pakistan/South Asia) and their teachers. Must work on low-end Android phones, offline, and
later in Urdu. MVP: Projectile Motion (with launch height) and Simple Pendulum.

Full detail: [docs/PLAN.md](docs/PLAN.md). Status: [docs/PROGRESS.md](docs/PROGRESS.md).
Decisions: [docs/adr/](docs/adr/). Physics notes: [docs/validation/](docs/validation/).
Current state: Phase 4 built (summaries in docs/). Phase 5A (pilot readiness) on its branch. `SITE_URL`
in `lib/site.ts` is a placeholder. No content has had a physics review. Do not start a phase unasked.

## Locked decisions (do not re-ask)

- Next.js App Router with `output: 'export'`. No Astro (ADR-001 overrides PLAN.md).
- TypeScript strict everywhere. pnpm workspaces, no Turborepo.
- Two workspaces only: `apps/site`, `packages/physics-engine`.
- Canvas 2D + SVG overlays. No Three.js in the MVP (ADR-002).
- Simulate, then play back (ADR-003).
- Graphs: uPlot. Math: KaTeX at build time. Validation: `zod/mini`. (Add each when first needed.)
- Theory content: Markdown (not MDX) in `src/content/<locale>/`, rendered at build time.
- Styling: plain CSS modules, no Tailwind or shadcn (ADR-004). React state only, no Zustand.
- Gzip JS budgets (ADR-005): theory page < 150 KB; lab normal visit < 200 KB (soft 190), all
  lab chunks < 230 KB. Over 190 KB: lazy-load before cutting features.
- Tests: Vitest, Playwright with axe. No backend, accounts or cookies; sharing is URL state.
- Code: MIT. Content: CC BY 4.0.

## Architecture rules

- The engine is pure TypeScript: no DOM, React or rendering imports (ESLint enforced).
- The engine is deterministic: same inputs give identical output. No clocks, no randomness.
- Simulation state is authoritative; renderers only read it. Events end a run unless `terminal: false`. Those add no samples, keeping the time step uniform,
  and do not fire when a run starts on zero.
- SI units and radians internally; degrees only in the UI. All experiment state is URL-serialisable.
- Extract a new package only when a second consumer exists.

## Coding standards
- Names carry units: `speedMps`, `angleRad`, `heightM`, `timeS`, `gravityMps2`.
- No hard-coded UI strings: everything goes through the i18n catalog.
- CSS logical properties only (`margin-inline`, `inline-size`) for RTL safety.
- Traces use `Float64Array`. Keep abstractions small; no speculative features.

## Commands

Node 24 via mise (prefix `mise exec --`); pnpm via Corepack, pinned in `packageManager`.

- `pnpm install` (CI: `--frozen-lockfile`)
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`
- `pnpm test:e2e`: browser tests and the JS budget, against the last `pnpm build`. Uses the
  installed Chrome locally and Playwright's Chromium in CI.
- In PowerShell use `mise.exe exec -- ...` (the `mise` profile function drops `--`).
- `pnpm dev`: site dev server. Static output lands in `apps/site/out/`.
- Update determinism snapshots only for intended numerical changes:
  `pnpm --filter @physicslab/physics-engine exec vitest run -u`

TypeScript is pinned to 6.0 (typescript-eslint does not support 7 yet). Set `NEXT_TELEMETRY_DISABLED=1`.

## Pendulum

- `experiments/pendulum/`: definition, URL state, run, scene, graphs, UI. Strings:
  `lib/i18n/pendulum.ts`. Shared lab parts: `lib/lab/`; strings both labs use: `lib/i18n/common.ts`
  (import `createT` from `./create`, so one lab never downloads the other's text).
- Step used = max(chosen, run length / 20,000); Advanced must show a raised step. Damping, solver and
  step apply only in Advanced. `?debug=1` shows compute time.
- Budgets (ADR-008): both labs' normal visits fail above 190 KB (ceiling 200); new lazy chunks
  under 25 KB each. If a limit would be passed, report and ask.
- `lib/measurement/`: `session`, `query`, `csv-table`, `format`, `prng`, `stats`, `fit` are shared;
  `readings`, `points`, `csv`, `url` are the projectile's, `pendulum-*` the pendulum's. Keep the
  folder flat (a test reads every entry as a file).
- Pendulum g: fit T² against L; at 60° the slope rises and g is about 13% low.
- Pendulum `measure/` and `prediction/` are lazy chunks (import only with `import()`). A bare URL
  starts a question; use `?mode=guided` in browser tests unless that is wanted.

## Offline and locales (Phase 4)

- `pnpm build` ends with `scripts/site-files.ts` (sitemap, robots) and `scripts/precache.ts` (writes
  `out/sw.js` from `scripts/sw-template.js`). The worker never skips waiting. Registration snippet
  `lib/sw-register.ts` (< 1 KB, counted in budget specs). Existing e2e projects block service workers;
  `e2e/offline.spec.ts` (own project, own servers) tests the worker; `e2e/cross-browser.spec.ts` is the
  only spec Firefox and WebKit run. Deploy notes: `docs/DEPLOY.md`.
- English stays at the current URLs (`src/app/(en)/`); other locales live under `src/app/[locale]/*.locale.tsx`,
  pages only in `pnpm build:test` (`out-test/`, pseudo-locale `xx-rtl`). No real translation (`docs/I18N.md`).
- Projector view `?view=projector` (`docs/PROJECTOR.md`): lazy chunk; the lab decides what each key may do.
- Embed `/embed/*`, `/teacher/` builder, link keys `lock`, `question` (`docs/EMBED_AND_ASSIGNMENTS.md`). Only
  `/embed/*` may be framed: a new page needs lines in `public/_headers` (a test checks). Keep each lab's view
  in its own file: one file importing both labs doubles the bundle.
- Server pages take a `locale` and use `forLocale(t, locale)`, never a global. One string per message.

## Layout

- `packages/physics-engine/src`: `types`, `solvers`, `simulate`, `models/`; tests in `../test`.
- `apps/site/src`: `app/` (routes), `experiments/projectile/` (definition, URL state, run, UI),
  `lib/playback/` (clock, sampling, hook), `lib/charts/` (uPlot wrapper, loaded on demand),
  `lib/content/` (Markdown and KaTeX at build time), `content/<locale>/` (theory text),
  `content/syllabus.ts` (tag vocabulary; placeholders, never invent codes),
  `lib/i18n/` (`en.ts` is bundled into the lab; page-only strings get their own catalog).
  Tests in `apps/site/test`; browser tests in `apps/site/e2e`.
- `experiments/projectile/prediction/`: prompts (data, answers computed from the engine), checker,
  state, panel. While a prediction is pending nothing may reveal the result, including DOM
  attributes and the canvas scale (`e2e/prediction.spec.ts` guards this). Memory only.
- `experiments/projectile/challenges/`: data, engine-based checkers and panel in a lazy chunk.
  Import it only with `import()` (types are fine); it must stay out of a normal visit.
- Measurement randomness lives in `lib/measurement/` only (never the engine, never `Math.random`).
  Formulas: `docs/validation/measurement.md`. Task B fits t against R (noise on the y axis); the
  launch speed is hidden in both tasks, or a tape reading would give the true time.
- `experiments/projectile/measure/`: the Measure view, a lazy chunk. It renders none of the lab's
  results, graphs or timeline, which is what keeps true values hidden (`e2e/measure.spec.ts`).
  Its session lives in memory only. Tape readings carry `data-reading="range"`.
- `test/*theory-latex.test.ts` snapshot the theory formulas: proofread, then update with `-u`.
- `scripts/katex-assets.ts` writes `public/katex/` (CSS, fonts in use) before `build` and `dev`.
- Every displayed formula in a theory page's derivation needs a `<!-- formula: id -->` and a check
  in `test/*theory.test.ts`. Computed numbers are `{{placeholders}}` (letters only) from the engine.

## Working rules

- Never commit to main. Branch per phase from an up-to-date main: `phase-<n><letter>-<name>`, `fix/<name>`,
  `docs/<name>`. Stages of a phase stay on its branch. Report branch state before the first branch.
- On the branch: small steps, conventional commits, typecheck, lint and test after each. Push the branch,
  wait for CI, fix failures there and report what differed on Linux.
- Never merge to main. When a stage is done and CI is green, stop and report (branch, commits, tests, CI):
  the owner merges. No next phase before the previous branch is merged and main pulled.
- Follow the plan; if it looks wrong, say so and propose a change. Never deviate silently.
- Build only the current phase. Never invent physics: formulas match docs/PLAN.md or docs/validation/.
- Keep docs/PROGRESS.md up to date and this file under 120 lines. Keep replies terse.
