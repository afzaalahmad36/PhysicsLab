# Contributing to PhysicsLab

PhysicsLab is a free, open-source virtual physics lab for secondary students. Code is MIT, content is
CC BY 4.0 ([LICENSE](LICENSE), [CONTENT-LICENSE.md](CONTENT-LICENSE.md)). The decisions that are already made
are in [CLAUDE.md](CLAUDE.md) and [docs/adr/](docs/adr/); the plan is [docs/PLAN.md](docs/PLAN.md) and the
status [docs/PROGRESS.md](docs/PROGRESS.md).

## Working on the code

- Node 24 and pnpm (Corepack, pinned in `package.json`). `pnpm install`, then `pnpm dev`.
- Before a pull request: `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm build` followed by
  `pnpm test:e2e` (browser tests and the JavaScript budgets).
- Work on a branch (`phase-<n><letter>-<name>`, `fix/<name>` or `docs/<name>`), never on `main`. Small
  conventional commits.
- No hard-coded text: every string goes through the catalog in `apps/site/src/lib/i18n/`. After changing a
  string, run `pnpm review-packet` (a test checks that `docs/REVIEW_PACKET.md` is up to date).
- CSS uses logical properties only (`margin-inline`, `inline-size`), so right-to-left works.
- Never invent physics. A formula comes from [docs/PLAN.md](docs/PLAN.md) or [docs/validation/](docs/validation/).

## Writing or editing a theory page

Theory pages are Markdown in `apps/site/src/content/<locale>/theory/`, with a YAML header (title, author,
reviewer, `lastReviewed`, `reviewStatus`, syllabus tags, references). Syllabus codes are placeholders until
a teacher confirms them: do not make one up.

**Section order.** Use `##` for the sections, in this order:

1. **The question**: what we want to find out.
2. **Assumptions**: always the second section. The page turns it into a callout.
3. **Derivation**: the working, with `###` numbered steps.
4. **Worked example**: one example with numbers.
5. **Common misconceptions**: always the last section. The page turns it into a callout.

The renderer wraps every `##` section in a `<section>` and marks the second as the assumptions and the last as
the misconceptions (`apps/site/src/lib/content/render.ts`), so a page that changes this order gets the wrong
callouts. Sections in between may be added, but keep the second and the last where they are.

**Formulas.** Every displayed formula in the derivation has a `<!-- formula: id -->` line above it and a
check in `test/*theory.test.ts`. Numbers that the engine computes are written as `{{placeholders}}` (letters
only) and filled in at build time. The tests that snapshot the formulas (`test/*theory-latex.test.ts`) must
be proofread before they are updated with `-u`.

**Review.** A page stays "draft, not yet reviewed" until a named physics teacher has checked it.

## Translations

There is no real translation yet ([docs/I18N.md](docs/I18N.md)). Do not machine-translate a string into the
catalog: a translation comes from a person who teaches in that language.
