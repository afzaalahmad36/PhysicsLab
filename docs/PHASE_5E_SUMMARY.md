# Phase 5E: polish, byte-neutral

Branch `phase-5e-polish` (from `main` at `6e8167b`; the 5D, phone-fix and table PRs are all merged).
Screenshots: `docs/design/before-5e/` and `docs/design/after-5e/`, 20 views at 1280x720, 1366x768 and
360x740, light and dark (`apps/site/scripts/screenshots-frame.ts`).

## Items

| # | Item | Result |
|---|---|---|
| 1 | Tables | Lab tables were done in PR #9. Here the Measure tables follow: up to four columns they are as wide as their columns, five or more (the trials) keep the full width; mono right-aligned numbers, sticky header and last row, scrolling inside the card. |
| 2 | Explanation text | **Fixed.** The catalog is complete (every question has an explanation and evidence, checked by a unit test), but the `<details>` was closed by default, so the heading had nothing under it. It is now open (`<details open>`); a student may still fold it. New e2e test walks every question in both labs. |
| 3 | Pendulum blank graph before Play | **Done** (approved by the owner): new string `graph.press`, "Press Play to see the graph.", shown in the graph area after committing and before Play. The projectile already shows "Launch to see the results." there, so it is unchanged. |
| 4 | Dark theme | Screen `#050a08` (was `#0c1512`, 1.00:1 against the page) with a `#5b6d65` edge, 3.4:1 against the page. `accent-color` is now on `:root` (one rule, the checkbox rule removed); `color-scheme: light dark` was already set. |
| 5 | Time slider | Filled track, using the existing `--p` mechanism: 2 lines in `PlaybackBar.tsx`, +0.005 KB. |
| 6 | 404 | Heading and link existed; one sentence added (`notfound.body`). Server page: no JS. |
| 7 | CONTRIBUTING.md | New; documents the theory section order (question, assumptions second, derivation, worked example, misconceptions last). |
| 8 | Precache | See below. |

**Item 2 reverses part of the 5D follow-up** (item 6 there asked for the explanation to be collapsed after the
answer). The controls stay in view because they come before the question card in the right column.

**Item 3.** No existing pendulum string fit: `prediction.locked` says to make a prediction first (wrong after
committing) and `prediction.watch` lives in the lazy prediction chunk. The owner approved one new string, which cost
+0.028 KB. The Data tab on a phone is still empty between committing and Play; only the graph area was asked for.

## Bytes (gzip level 9, 1 KB = 1000 B)

The method counts every script a page references, so the totals are larger than the budget spec's normal
visit; the differences are valid. Main is `6e8167b`.

| | main | 5E | growth |
|---|---|---|---|
| Projectile lab, JS | 206.837 | 206.849 | +0.012 |
| Pendulum lab, JS | 203.661 | 203.689 | +0.028 (the new string) |
| Embeds, JS | 206.768 / 203.590 | 206.779 / 203.621 | +0.011 / +0.031 |
| Teacher page, JS | 198.490 | 198.504 | +0.014 |
| Precache | 449.0 | 449.2 | +0.2 (CSS, the 404 sentence, the new string) |

Both labs stay under the 190 KB normal-visit rule (the budget specs pass). No new dependency, font or image.

## Why the precache fell from 454.3 to 448.6 KB (item 8)

I rebuilt the end of 5C (`b1507a3`), the end of 5D (`c346d57`) and main, and compared the precache file by file.

| | 5C | 5D | change |
|---|---|---|---|
| JS | 298.3 | 290.6 | **-7.7** |
| CSS | 10.7 | 11.6 | +0.9 |
| HTML | 57.8 | 57.8 | 0 |
| Other (fonts, icons, manifest) | 87.5 | 87.5 | 0 |
| Files | 59 | 58 | -1 |
| Total | 454.3 | 447.6 | -6.7 |

(448.6 is the 5D follow-up, 449.0 main after the phone and table fixes.)

All of the drop is JS, and it is the bundler's chunking, not removed code. In 5C each lab and its embed carried
their own copy of the lab code: two 14.8 KB chunks for the projectile (lab, embed) and two 12.4 KB for the
pendulum. In 5D the projectile's shared code moved into one 10.1 KB chunk that the lab and the embed both load,
leaving only a 6.0 KB part for each: 29.5 KB became 22.1 KB (-7.4 KB). The pendulum pair is unchanged. This is
the split-point effect of ADR-012, and the same change is why the projectile's normal visit grew by 0.98 KB in 5D:
the shared part is now fetched as a separate chunk, which compresses a little worse. The CSS rose by 0.9 KB
for the new layout.

## Tests

Lint, typecheck, 207 engine and 495 site unit tests, desktop, phone-360 and offline projects (327 passed,
48 skipped) and pseudo-RTL (20 passed). Axe runs in the existing specs in light and dark.

New: `test/explanation-text.test.ts` (every question's explanation and evidence are real text, no
placeholder left), `e2e/explanation-visible.spec.ts` (every question in both labs shows its explanation
after Play). `e2e/pendulum-placeholder.spec.ts` (the placeholder shows before Play and goes after). **No existing spec was edited.**
