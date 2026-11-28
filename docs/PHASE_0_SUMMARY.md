# Phase 0 summary

Completed 29 November 2026.

## What was built

- A pure TypeScript physics engine: analytical, explicit Euler, semi-implicit Euler and RK4
  solvers, a projectile model with launch height, landing detection by bisection on a
  re-integrated sub-step, and `simulate()` returning `Float64Array` traces.
- An ESLint boundary rule: engine source may only use relative imports, with no DOM, clock or
  randomness globals. Checked with a deliberate violation (it fails lint).
- A static Next.js page drawing the default projectile on a canvas with a numeric readout.
- A GitHub Actions workflow: frozen-lockfile install, typecheck, lint, test, build.
- Project memory: PLAN.md, CLAUDE.md, PROGRESS.md, ADR-001..003, validation note, licenses.

## Key files

| File | Role |
|---|---|
| `packages/physics-engine/src/types.ts` | `Trace`, `Model`, `SolverId`, `SimEvent`, `EventFn` |
| `packages/physics-engine/src/solvers.ts` | Fixed-step solvers |
| `packages/physics-engine/src/simulate.ts` | Run loop and event detection |
| `packages/physics-engine/src/models/projectile.ts` | Projectile model, flight time and range |
| `apps/site/src/app/page.tsx` | The page |
| `apps/site/src/components/TrajectoryCanvas.tsx` | Canvas drawing |
| `docs/validation/projectile.md` | Equations and expected errors |

## Results

Run on a fresh clone with the CI commands (Windows 11, Node 24, pnpm 10.34.9):
install, typecheck, lint, test and build all passed. **74 tests, 0 failures.**

| Test file | Tests |
|---|---|
| analytical | 12 |
| limits | 12 |
| convergence | 5 |
| determinism | 8 |
| events | 24 |
| solvers | 13 |

One failure was found and fixed during development: with explicit Euler, a horizontal launch from
the ground was reported as landing one step late.

Page check (headless Chrome on the static export): trajectory drawn; range **63.71 m**
(u²/g = 63.71), flight time **3.604 s** (2u sin 45°/g = 3.604).

JavaScript downloaded by a modern browser: **about 135 KB gzip** (budget for a lab page: 200 KB).

## Decisions and deviations from the plan

1. **Next.js, not Astro** (ADR-001). The < 30 KB theory-page budget will not be met as written.
2. **RK4 convergence (~16x) is measured on x'' = −x**, a test-only problem. RK4 is exact for the
   projectile, so there is no error to converge. Euler's ~2x is measured on the projectile.
3. **The 1e-4 range and flight-time tolerance applies to RK4 and analytical only.** Euler at
   dt = 1e-3 s is off by about 3e-4.
4. **Interfaces refined** (ADR-003): state is a flat record of numbers, `Model.velocityKeys` was
   added, `EventFn` was defined. State and channel names carry units (`xM`, `vyMps`).
5. **Every event ends the run.** Non-terminal events wait until the pendulum needs them.
6. **Zod, uPlot and KaTeX are not installed**; nothing in Phase 0 uses them.
7. **i18n** is a small typed English catalog with no library.
8. **TypeScript 6.0**, not 7: typescript-eslint does not support 7 yet.
9. **pnpm comes from Corepack**, pinned in `package.json`. Installing it through mise hung.
10. The plan PDF moved to `docs/`; the branch was renamed from `master` to `main`.

## Known issues and limits

- **CI has never run on GitHub** (no remote). The determinism snapshots were recorded on Windows;
  confirm they match on the Linux runner.
- Not tested on a real phone, a narrow screen, or any browser other than Chrome.
- The page has no tests of its own; it was checked once by hand. Playwright is planned.
- Event detection only sees a sign change between samples. A crossing that goes and returns
  within one step would be missed (not possible for the projectile).
- At the landing sample, y may be a tiny rounding value below zero rather than exactly 0.
- The page embeds its trace in the HTML at build time; Phase 1 must simulate in the browser.
- Performance budgets are not checked in CI yet.
- No physics teacher has reviewed the validation note.

## What Phase 1 needs

Owner actions:

- Create a GitHub repository and push, to verify CI.
- Get a low-end Android phone for testing (Phase 1 exit criterion).
- Talk to 3 teachers and start looking for a physics reviewer (PLAN §13, §16).
- Show the spike to 3–5 students (PLAN §16). The page has no angle control yet, so this works
  better early in Phase 1.

Engineering (about 48 hours in PLAN §11):

- Experiment definition with Zod parameters; URL state with a version field.
- Client-side simulation, playback by sampling the trace in time, scrubbable timeline.
- Controls, uPlot graphs synced to a scene cursor, guided and free modes, mobile layout.
- Playwright smoke tests and a bundle-size check in CI. About 65 KB of the 200 KB budget remains.
