# Phase 2A summary: theory, prediction, challenges

Completed 1 December 2026. Engineering is done. The content has **not** been reviewed.

## What was built

**Theory page** (`/theory/projectile/`): question, assumptions, derivation, worked example,
misconceptions, syllabus tags and references. Markdown rendered at build time with KaTeX; no
JavaScript of its own. Shows "Draft: not independently reviewed".

**Prediction flow** (Guided mode): four questions (double the speed, best angle, heavier ball,
range guess within 5 m). Commit, watch, then see the answer, a verdict and an explanation. While a
question is unanswered nothing reveals the result: no text, graphs, tables, path, scene scale,
timeline duration, screen-reader announcement or parameter controls. Kept in memory only.

**Challenges** (either mode, lazy-loaded, shareable as `?challenge=<id>`):

| Id | Goal | Free | Success |
|---|---|---|---|
| `target-40` | Land 40 m away | speed 10–30, angle 5–85 | within 1 m |
| `cliff-angle` | Longest range from a 10 m cliff at 25 m/s | angle only | within 2° of θ* (41.1°) |
| `gentle-height` | Reach 20 m with the least speed | speed 1–40, angle 5–90 | height ±0.5 m and speed within 0.5 m/s of 19.81 |

Results and path stay hidden until the student launches; otherwise a challenge could be solved by
reading the live results while dragging a slider.

## Key files

Under `apps/site/` unless noted.

| File | Role |
|---|---|
| `src/content/en/theory/projectile.md` | Theory text, authorship and review fields |
| `src/content/syllabus.ts` | Syllabus tag vocabulary (placeholders) |
| `src/lib/content/render.ts` | Markdown and KaTeX to HTML |
| `scripts/katex-assets.ts` | KaTeX CSS and the two fonts shipped |
| `src/experiments/projectile/worked-example.ts` | Worked-example numbers from the engine |
| `src/experiments/projectile/prediction/` | Prompts, checker, state, panel |
| `src/experiments/projectile/challenges/` | Definitions, checkers, panel, lazy loading |
| `src/lib/i18n/{theory,prediction,challenges}.ts` | Strings |
| `packages/physics-engine/src/models/projectile.ts` | Best angle and minimum speed added |
| `docs/validation/projectile.md` | New derivations |

## Test results

| Suite | Count |
|---|---|
| Engine | 136 |
| Site: theory content | 24 |
| Site: prediction | 19 |
| Site: challenges | 23 |
| Site: minimum speed | 5 |
| Site: URL, playback, engine integration, scene (from Phase 1) | 164 |
| Browser (47 specs on desktop and 360 × 740) | 90 passed, 4 skipped by design |

All pass. The browser suite also passed four times in a row. The 4 skips are the desktop-only
budget tests and the phone-only tab test. axe reports no violations on the theory page, the lab with
a question pending and answered, and challenges listed, open and solved.

## Bundle sizes (gzip level 9, 1 KB = 1000 bytes)

| Part | KB | Limit |
|---|---|---|
| Shared framework | 134.9 | |
| Lab page code | 29.2 | |
| uPlot (lazy, part of a normal visit) | 21.9 | |
| **Lab, normal visit** | **186.0** | 200 hard, 190 soft |
| Challenges chunk (lazy) | 2.1 | |
| **Lab, all chunks** | **188.1** | 230 |
| Theory JavaScript (framework only) | 134.9 | 150 |
| Theory HTML | 16.2 | 100 soft |
| CSS on the theory page, of which KaTeX 3.2 | 3.6 | |
| KaTeX fonts (not gzipped: Main-Regular 26.3, Math-Italic 16.4) | 42.7 | |

## Deviations from the plan and choices made

- Markdown, not MDX; budget definitions changed (ADR-005).
- Parameter controls are hidden or fixed during a question, beyond the lock list.
- "Close the question" lets a student skip.
- Challenge results are hidden until launch (not in the plan text).
- With reduced motion, challenges use a "Launch" button and nothing draws before it.
- On phones an unanswered question comes above the scene, and a challenge verdict scrolls into view.
- The worked example uses 20 m/s, 30° and 15 m so that it gives away no question or challenge.
- The "heavier ball" answer is conceptual: mass is not in the model.
- KaTeX 0.16 (required by `rehype-katex`), two fonts, no glyph subsetting.
- A slider seek that misses the end by rounding now counts as the end.

## Known issues and limits

- **No independent review.** Author and reviewer are the same person. Theory text, question
  wording, explanations and challenge tolerances are all unchecked.
- Syllabus class, chapter and outcome codes are `TODO-verify`. References are unverified.
- Formula tests evaluate a code version of each formula, not the LaTeX: a typo in displayed maths
  would pass.
- A student can leave a question by switching to Free mode, and can solve the cliff challenge by
  trial and error or from the theory page's formula.
- Predictions and challenge success are forgotten on reload; there is no record for a teacher.
- Only 4 KB remain before the lab's 190 KB soft limit.
- Next embeds page content in the HTML as inline scripts, which the JavaScript budgets do not count.
- Still not tested on a real phone, in Firefox or Safari, or with a screen reader.
- The Phase 2 exit criterion "5 students complete a task without help" is not met or attempted.

## What 2B needs

Owner actions:

- Review the theory page, questions and challenges; have an independent physics teacher do the same.
- Fill in syllabus codes and check the references.
- Test on a low-end Android phone and with 5 students.
- Decide the measurement-mode values: reaction-time error (PLAN §4.3 suggests about 0.2 s), ruler
  resolution, number of trials, and how uncertainty is defined for the students' exam board.

Engineering:

- Stopwatch, ruler, repeated trials, data table, mean and uncertainty, linear fit, CSV export.
- Randomness must be seeded and live outside the engine, so runs can be reproduced.
- PLAN §10: with noise off the fitted g equals the true g; with noise on the uncertainty covers the
  truth in about 68% of seeded runs. Both need tests.
- PLAN's example (T² against L) needs the pendulum, which is Phase 3. Choose a projectile
  measurement task for 2B.
- Measurement mode must be a lazy chunk from the start, and its budget treatment decided: ADR-005
  lets only the challenges chunk sit outside the normal-visit total.
