# Phase 3B summary: pendulum measurement, prediction and theory

Completed 1 December 2026. Engineering is done; the texts, questions and formulas are
**not independently reviewed**.

## What was built

**Measure mode** (`/lab/pendulum/?mode=measure`, loaded on demand)

- Stopwatch for N oscillations (default 10, 1 to 20): one reaction error of σ = 0.2 s on the whole
  timing. Ruler to 1 mm. Amplitude 5° to 60°. Mystery g, on by default.
- Table, T² against L fit, g with its uncertainty, table view of the graph, CSV.
- "Repeat at another amplitude" keeps the first set as a second line, so the slope can be seen to
  rise.
- No true period or g until a fit exists and the student reveals. The reveal says by how much
  each result misses, why a large swing gives a low g, and, when the amplitude's error exceeds the
  uncertainty, that "the error bar is precise but the model is wrong".

**Prediction** (Guided mode, loaded on demand): four questions (length, mass, a bigger swing, how
much longer at 60°), started on a bare visit, locked until committed. Answers come from the engine;
the mass question is conceptual.

**Theory page** `/theory/pendulum/`: restoring force to damping, a computed small-angle table and
worked example, misconceptions, placeholder syllabus tags, references marked "verify".

**Also:** a note when explicit Euler drives the bob over the top; data tables are no longer rebuilt
during playback in either lab; generic measurement code shared with the projectile lab.

The engine was not changed.

## Key files

Under `apps/site/src/` unless noted.

| File | Role |
|---|---|
| `lib/measurement/session.ts`, `query.ts`, `csv-table.ts`, `format.ts` | Shared measurement parts |
| `lib/measurement/pendulum-*.ts` | Pendulum readings, fit columns, CSV, URL |
| `experiments/pendulum/measure/` | Measure view, analysis, session (lazy) |
| `experiments/pendulum/prediction/`, `question.ts`, `usePrediction.ts` | Questions (lazy) and lock |
| `experiments/pendulum/theory-values.ts`, `content/en/theory/pendulum.md` | Theory page |
| `lib/charts/ScatterChart.tsx`, `lib/content/TheoryPage.tsx` | Shared chart and page layout |
| `docs/validation/measurement.md` | Formulas and measured figures |
| `docs/adr/ADR-008-phase-3b-budgets.md` | Budgets |

## Tests

| Suite | After 3A | Now |
|---|---|---|
| Engine | 207 | 207 |
| Site | 359 | 437 |
| Browser, desktop and 360 × 740 | 154 passed, 8 skipped | 199 passed, 13 skipped |

Every skip is a desktop-only or phone-only case. The browser suite passed three times in a row.
axe reports no violations on every pendulum Measure and prediction view and the theory page.

### Edits to earlier tests

- `e2e/pendulum.spec.ts`, home page test: closes the question a bare visit now starts.
- `e2e/pendulum-budget.spec.ts`, normal visit: answers the first question before the graph.
- `e2e/budget.spec.ts` and `pendulum-budget.spec.ts`: a normal visit now fails above 190 KB
  (ADR-008), replacing the 187.1 KB projectile cap.

No unit test or snapshot written before 3B was changed.

## Measured bias and coverage

Eight lengths from 0.1 to 3 m; noise off over every mystery g, otherwise 4,000 seeds.

| Noise off | Fitted g against true g |
|---|---|
| 5° | −0.133% to −0.063% |
| 60° | −13.200% to −13.146% |
| 5°, lengths 0.1, 0.15, 0.2 m | −0.44% to +0.28% |
| 5°, lengths 1, 1.05, 1.1 m | −1.05% to +0.95% |

| Noise on | Slope within 1 SE | t predicts | True g within Δg | Median Δg/g |
|---|---|---|---|---|
| 5°, 1 timing per length | 64.3% | 64.4% | 63.4% | 0.86% |
| 5°, 5 per length | 67.2% | 67.6% | 66.0% | 0.41% |
| 60°, 1 per length | 62.2% | 64.4% | 0.0% | 0.80% |
| 60°, 5 per length | 67.3% | 67.6% | 0.0% | 0.38% |

- With 40,000 seeds, one timing per length gave 63.5% at both amplitudes: a real shortfall of about
  1 point, as unequal errors predict. Nothing was tuned.
- The intercept bias σ²/N² = 0.0004 s² is lost in scatter at the real σ (0.0011 ± 0.0004 at 5°,
  0.0009 ± 0.0004 at 60°, with 4,000 seeds). With σ tenfold it is clear: 0.047 ± 0.004 and
  0.045 ± 0.004 against 0.040. The slope is unbiased (0.9999 of noise-free).
- At 60° the statistics are sound and the answer is wrong: the model's error is typically 16 times
  the uncertainty or more.

## Bundle sizes (gzip level 9, 1 KB = 1000 bytes)

| Part | KB | Limit |
|---|---|---|
| Pendulum, normal visit (with the first question) | 187.2 | 190 (ceiling 200) |
| Pendulum, prediction chunk | 2.8 | 25 |
| Pendulum, Measure chunk | 7.9 | 25 |
| Pendulum, all chunks | 195.1 | 230 |
| Projectile, normal visit | 186.8 | 190 (ceiling 200) |
| Projectile, Measure chunk | 7.2 | 25 |
| Projectile, all chunks | 196.1 | 230 |
| Theory page JavaScript, each | 134.9 | 150 |

## Deviations and decisions

- At 60° the slope of T² against L **rises** and g comes out low; the specification said the slope
  falls.
- The 0.15% noise-off limit at 5° holds for spread lengths only; the task text asks for them.
- The true time comes from the exact period formula, which matches RK4 at 1 ms to 5e-13.
- A bare visit starts a question, as in the projectile lab.
- The amplitude is fixed while a set has readings, so one line never mixes two.
- "The model is wrong" appears only if the amplitude's error exceeds the uncertainty. With timing
  error off this happens even at 5° (0.10% low against an uncertainty near 0.02%), correctly.
- Percentages under 1% are shown with two decimals.
- With reduced motion a committed answer goes straight to the explanation.
- Pendulum measurement files are flat (`pendulum-*.ts`): an existing test reads every entry of the
  folder as a file.
- Tables are memoised rather than throttled. Checked once by counting; there is no permanent test.
- Theory: K(k) is named, not written as an integral; damping is three short formulas to fit a phone;
  the table is built by the page. Its review status reads "draft, not independently reviewed", the
  projectile page's "draft, not yet reviewed".

## Known issues and limits

- **Not reviewed** by a physics teacher: questions, explanations, task text, theory page. Two
  misconception answers (forces at the lowest point and at the end of a swing) are standard physics
  not derived in the validation notes.
- **Little budget headroom:** 2.8 KB (pendulum) and 3.2 KB (projectile) before 190 KB.
- The lock is for learning, not assessment: with timing error off, the T column is the true period
  to rounding, and the code can be read.
- Trials are lost on reload; a link repeats the settings and seed, not the table.
- Δg comes from first-order propagation.
- The question card exists twice, one per lab, and could drift apart.
- Chrome only. Not tried on a real phone, Firefox, Safari or a screen reader.
- Phase 3's exit criterion (invariant and model-contrast tests) is met. Phase 2's, five students
  completing a task unaided, has not been attempted.

## What Phase 4 (platform hardening) needs

Owner decisions:

- Budgets for PWA code, and whether the 190 KB limit stays: offline support adds JavaScript.
- Hosting (PLAN §5.1), which decides how the service worker is served and cached.
- Whether Urdu content follows in this phase or only RTL-safe layout.

Owner actions:

- Independent physics review, syllabus codes, references.
- Timing and use on a real low-end Android phone, including `?debug=1` on the pendulum.

Engineering notes (PLAN §11: offline, i18n/RTL, accessibility, budgets, embed and projector modes):

- Locale selection does not exist yet; each page imports English catalogs directly.
- RTL: canvas labels and uPlot charts are drawn left to right; some sentences are joined from two
  strings (for example "Without damping:" plus the periods); numbers always use a decimal dot.
- Offline: the KaTeX CSS and fonts in `public/katex/` and every lazy chunk need precaching.
- Test in Firefox and Safari, and with a screen reader.
