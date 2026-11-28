# PhysicsLab

Free, open-source, measurement-first virtual physics lab for secondary/intermediate students
(Pakistan/South Asia) and their teachers. Must work on low-end Android phones, offline, and
later in Urdu. MVP: Projectile Motion (with launch height) and Simple Pendulum.

Full detail: [docs/PLAN.md](docs/PLAN.md). Status: [docs/PROGRESS.md](docs/PROGRESS.md).
Decisions: [docs/adr/](docs/adr/). Physics notes: [docs/validation/](docs/validation/).

Current state: Phase 0 complete ([summary](docs/PHASE_0_SUMMARY.md)). Do not start Phase 1
without the owner's go-ahead.

## Locked decisions (do not re-ask)

- Next.js App Router with `output: 'export'`. No Astro (ADR-001 overrides PLAN.md).
- TypeScript strict everywhere. pnpm workspaces, no Turborepo.
- Two workspaces only: `apps/site`, `packages/physics-engine`.
- Canvas 2D + SVG overlays. No Three.js in the MVP (ADR-002).
- Simulate, then play back (ADR-003).
- Graphs: uPlot. Math: KaTeX at build time. Validation: Zod. (Add each when first needed.)
- Tests: Vitest for the engine, Playwright later.
- No backend, accounts or cookies. Sharing is URL state.
- Code: MIT. Original content: CC BY 4.0.

## Architecture rules

- The engine is pure TypeScript: no DOM, React or rendering imports (ESLint enforced).
- The engine is deterministic: same inputs give identical output. No clocks, no randomness.
- Simulation state is authoritative; renderers only read it.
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
- `pnpm dev`: site dev server. Static output lands in `apps/site/out/`.
- Update determinism snapshots only for intended numerical changes:
  `pnpm --filter @physicslab/physics-engine exec vitest run -u`

TypeScript is pinned to 6.0 because typescript-eslint does not support 7 yet.
Set `NEXT_TELEMETRY_DISABLED=1`.

## Layout

- `packages/physics-engine/src`: `types`, `solvers`, `simulate`, `models/`; tests in `../test`.
- `apps/site/src`: `app/`, `components/`, `lib/` (i18n catalog in `lib/i18n/en.ts`).

## Working rules

- Follow the plan. If it looks wrong, say so briefly and propose a change; never deviate silently.
- Work in small steps. After each: typecheck, lint, test, then a conventional commit.
- Build only the current phase. No speculative packages, features or abstractions.
- Never invent physics: every formula matches docs/PLAN.md or is derived in docs/validation/.
- Keep this file (under 120 lines) and docs/PROGRESS.md up to date.
- Keep replies terse. Do not paste large files back.
