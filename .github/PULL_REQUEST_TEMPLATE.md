## What and why

<!-- One or two sentences. Link the issue if there is one. -->

## Checklist

- [ ] On a branch (`phase-<n><letter>-<name>`, `fix/<name>` or `docs/<name>`), not `main`
- [ ] `pnpm typecheck`, `pnpm lint` and `pnpm test` pass; for a page or lab change, `pnpm build` and `pnpm test:e2e` too
- [ ] No hard-coded text: strings are in the catalog, and `pnpm review-packet` was run if any changed
- [ ] Physics: every formula comes from `docs/PLAN.md` or `docs/validation/` (none invented)
- [ ] Lab JavaScript did not grow, or the growth is explained below
- [ ] My contribution is under the project licences (code MIT, content CC BY 4.0), and any third-party material is recorded with its licence

## Bytes (for a change that touches the site)

<!-- Gzip size of each lab page's JavaScript and of the precache, before and after. -->
