# ADR-011: Pin Next.js, React and React DOM to exact versions

Status: accepted (product owner instruction, Phase 5A).

## Decision

`apps/site/package.json` lists `next`, `react` and `react-dom` without ranges:

| Package | Version |
|---|---|
| `next` | 16.4.6 |
| `react` | 19.3.1 |
| `react-dom` | 19.3.1 |

These are the versions the site was built and tested with through Phase 4B. A change to any of them is a
deliberate upgrade, made on its own branch with the full test suite and the budgets re-measured.

## Why

- **`experimental.globalNotFound` is an experimental Next.js option.** The site has two root layouts (English
  at the root, other locales under `/[locale]`), so its 404 page (`src/app/global-not-found.tsx`) depends on
  it. A minor version could change or remove an experimental option without a major version notice.
- **The page structure depends on the bundler's behaviour:** which modules are shared between routes decides
  the size of a normal visit (190 KB limit, 1.5 KB left in the pendulum lab) and of the offline copy (450 KB
  ceiling, about 5 KB left). A floating range could move those numbers with no change of ours.
- **The static export format** (file names such as the `(en)` route group's data files, chunk layout) is read
  by `scripts/precache.ts` and the service worker.
- A `^` range plus a lockfile already fixes CI, but a `pnpm update` or a lockfile regeneration would move
  them silently. An exact version makes that a visible edit.

## Consequences

- Upgrades are manual. Before one: read the release notes for `globalNotFound`, build, run the whole suite
  (`pnpm test:e2e` includes the budgets and the precache ceiling), and check the 404 page on the host.
- `@types/react` and `@types/react-dom` stay on ranges: they affect type checking only.
- Security fixes still need an upgrade; this decision only stops them arriving unreviewed.
