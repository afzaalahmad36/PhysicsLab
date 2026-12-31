# PhysicsLab

A free, open-source virtual physics lab for secondary and intermediate students (mainly Pakistan and
South Asia) and their teachers. You predict, run, measure and explain, in the browser, on a low-end
phone, offline. Six labs so far: **projectile motion** (with launch height), the **simple pendulum**, a **mass on
a spring**, **waves on a string**, a **ripple tank** and **simple circuits**. Each has prediction questions, a
Measure mode and a theory page.

**Status: draft, not live.** No content has had a physics review, the public address is not decided, and
the syllabus tags are placeholders. See [docs/PROGRESS.md](docs/PROGRESS.md) and, for what stands between
this and a launch, [docs/LAUNCH.md](docs/LAUNCH.md).

| Home | Projectile lab | Pendulum lab (phone) |
|---|---|---|
| ![Home page](docs/design/after-5g/home-1280x720.png) | ![Projectile lab, guided mode](docs/design/after-5g/projectile-guided-1280x720.png) | ![Pendulum lab on a 360 px phone](docs/design/after-5g/pendulum-guided-360x740.png) |

## Set up

You need Node 24 and pnpm. pnpm is pinned in `package.json` (`packageManager`) and comes through
[Corepack](https://nodejs.org/api/corepack.html): run `corepack enable` once. The project uses
[mise](https://mise.jdx.dev) to get Node 24; with it, prefix a command with `mise exec --` (in PowerShell,
`mise.exe exec -- ...`).

```
pnpm install
pnpm dev          # the site, with live reload
```

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server for the site. |
| `pnpm typecheck` | TypeScript (strict) in every workspace. |
| `pnpm lint` | ESLint, no warnings allowed. It also keeps the physics engine free of DOM and React. |
| `pnpm test` | Vitest: engine tests (including determinism snapshots) and site tests. |
| `pnpm build` | Static export to `apps/site/out/`, then the sitemap, `robots.txt`, the offline worker and the launch placeholder check. |
| `pnpm build:test` | The same build plus a pseudo-locale (`xx-rtl`) into `apps/site/out-test/`, for layout tests. |
| `pnpm test:e2e` | Playwright browser tests (with axe) and the JavaScript budgets, run against the last build. |
| `pnpm review-packet` | Regenerates `docs/REVIEW_PACKET.md`, every sentence a student reads, for a physics reviewer. |

Set `NEXT_TELEMETRY_DISABLED=1` to stop Next.js sending telemetry.

## Project structure

```
apps/site/                 The website (Next.js App Router, static export)
  src/app/                 Routes
  src/views/               Server-rendered page frames (header, footer, About, labs)
  src/experiments/         The six labs: definition, URL state, run, scene, graphs, UI
  src/lib/                 Shared parts: playback, charts, measurement, i18n, content loading
  src/content/<locale>/    Theory pages (Markdown)
  e2e/  test/              Browser tests and unit tests
packages/physics-engine/   Models and solvers: pure, deterministic TypeScript, no DOM
docs/                      Plan, progress, decisions (adr/), physics notes (validation/), deploy and launch notes
```

The decisions already made are in [CLAUDE.md](CLAUDE.md) and [docs/adr/](docs/adr/); the plan is
[docs/PLAN.md](docs/PLAN.md). To contribute, read [CONTRIBUTING.md](CONTRIBUTING.md).

## Privacy

No cookies, no accounts, no analytics, and nothing you enter is stored or sent. The service worker saves
the site's own files so the labs work offline. The full note is on the site's About page.

## Licences

- Source code: [MIT](LICENSE).
- Original content (theory text, explanations, diagrams, documentation): [CC BY 4.0](CONTENT-LICENSE.md).
  Credit it as "PhysicsLab by Afzaal Ahmad, CC BY 4.0".
- Third-party material keeps its own licence, with attribution recorded next to it.

[Code of conduct](CODE_OF_CONDUCT.md) · [Security policy](SECURITY.md)
