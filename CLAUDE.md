# PhysicsLab

Free, open-source, measurement-first virtual physics lab for secondary/intermediate students
(Pakistan/South Asia) and their teachers. Must work on low-end Android phones, offline, and
later in Urdu. MVP: Projectile Motion (with launch height) and Simple Pendulum.

Full detail: [docs/PLAN.md](docs/PLAN.md). Status: [docs/PROGRESS.md](docs/PROGRESS.md).
Decisions: [docs/adr/](docs/adr/). Physics notes: [docs/validation/](docs/validation/).

Current state: Phase 3 built ([3A](docs/PHASE_3A_SUMMARY.md), [3B](docs/PHASE_3B_SUMMARY.md)). Now
in Phase 4A (deployment and offline, ADR-009): Stages 0 and A done; Stage B needs a
plan and approval ([DEPLOY.md](docs/DEPLOY.md); `SITE_URL` in `lib/site.ts` is a placeholder). Firefox/WebKit run only `e2e/cross-browser.spec.ts`. No content has had a physics review.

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
- Tests: Vitest (engine and site logic), Playwright with axe (browser).
- No backend, accounts or cookies. Sharing is URL state.
- Code: MIT. Original content: CC BY 4.0.

## Architecture rules

- The engine is pure TypeScript: no DOM, React or rendering imports (ESLint enforced).
- The engine is deterministic: same inputs give identical output. No clocks, no randomness.
- Simulation state is authoritative; renderers only read it.
- Events end a run unless `terminal: false`. Those add no samples, keeping the time step uniform,
  and do not fire when a run starts on zero.
- SI units and radians internally; degrees only in the UI.
- All experiment state must be serialisable to a URL (from Phase 1).
- Extract a new package only when a second consumer exists.

## Coding standards

- Names carry units: `speedMps`, `angleRad`, `heightM`, `timeS`, `gravityMps2`.
- No hard-coded UI strings: everything goes through the i18n catalog.
- CSS logical properties only (`margin-inline`, `inline-size`) for RTL safety.
- Traces use `Float64Array`.
- Keep abstractions small. No speculative features.

## Commands

Node 24 is managed by mise and may not be on PATH; prefix with `mise exec --`.
pnpm comes from Corepack (`corepack enable pnpm`), pinned in `packageManager`.

- `pnpm install` (CI: `--frozen-lockfile`)
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`
- `pnpm test:e2e`: browser tests and the JS budget, against the last `pnpm build`. Uses the
  installed Chrome locally and Playwright's Chromium in CI.
- In PowerShell use `mise.exe exec -- ...` (the `mise` profile function drops `--`).
- `pnpm dev`: site dev server. Static output lands in `apps/site/out/`.
- Update determinism snapshots only for intended numerical changes:
  `pnpm --filter @physicslab/physics-engine exec vitest run -u`

TypeScript is pinned to 6.0 because typescript-eslint does not support 7 yet.
Set `NEXT_TELEMETRY_DISABLED=1`.

## Pendulum

- `experiments/pendulum/`: definition, URL state, run, scene, graphs, UI. Strings:
  `lib/i18n/pendulum.ts`. Shared lab parts: `lib/lab/`; strings both labs use: `lib/i18n/common.ts`
  (import `createT` from `./create`, so one lab never downloads the other's text).
- Step used = max(chosen, run length / 20,000). Advanced must show a raised step.
- Damping, solver and step apply only in Advanced. `?debug=1` shows compute time.
- Budgets (ADR-008): both labs' normal visits fail above 190 KB (ceiling 200); new lazy chunks
  under 25 KB each. If a limit would be passed, report and ask.
- `lib/measurement/`: `session`, `query`, `csv-table`, `format`, `prng`, `stats`, `fit` are shared;
  `readings`, `points`, `csv`, `url` are the projectile's, `pendulum-*` the pendulum's. Keep the
  folder flat (a test reads every entry as a file).
- Pendulum g: fit T² against L. At 60° the slope rises and g comes out about 13% low.
- Pendulum `measure/` and `prediction/` are lazy chunks (import them only with `import()`). A bare
  URL starts a question; use `?mode=guided` in browser tests unless that is wanted.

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
- A bare lab URL starts a question; in browser tests use `?mode=guided` unless that is wanted.
- `experiments/projectile/challenges/`: data, engine-based checkers and panel in a lazy chunk.
  Import it only with `import()` (types are fine); it must stay out of a normal visit.
- `lib/measurement/`: seeded PRNG, instruments, trials, stats, fit, CSV. All randomness lives here,
  never in the engine; never `Math.random`. Formulas: `docs/validation/measurement.md`.
  Task B fits t against R (not R against t): the noise must be on the y axis. The launch speed is
  hidden in both tasks, or a tape reading would give the true time.
- Measure mode budget (ADR-006): lazy chunk under 25 KB, outside the normal-visit total.
- `experiments/projectile/measure/`: the Measure view, a lazy chunk. It renders none of the lab's
  results, graphs or timeline, which is what keeps true values hidden (`e2e/measure.spec.ts`).
  Its session lives in memory only. Elements showing tape readings carry
  `data-reading="range"`.
- `test/*theory-latex.test.ts` snapshot the theory formulas: proofread, then update with `-u`.
- `apps/site/scripts/katex-assets.ts` writes `public/katex/` (CSS and the fonts in use) before
  `build` and `dev`.
- Every displayed formula in a theory page's derivation needs a `<!-- formula: id -->` and a check
  in `test/*theory.test.ts`. Computed numbers are `{{placeholders}}` (letters only) from the engine.

## Working rules

- Follow the plan. If it looks wrong, say so briefly and propose a change; never deviate silently.
- Work in small steps. After each: typecheck, lint, test, then a conventional commit.
- Build only the current phase. No speculative packages, features or abstractions.
- Never invent physics: every formula matches docs/PLAN.md or is derived in docs/validation/.
- Keep this file (under 120 lines) and docs/PROGRESS.md up to date.
- Keep replies terse. Do not paste large files back.
