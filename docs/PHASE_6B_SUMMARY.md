# Phase 6B summary: spring-mass measurement, prediction and theory

Branch `phase-6b-spring-measure`, from `main` after PR #13. The formulas and texts are **not reviewed**. Out of
scope and not built: waves (6C), vertical orientation, assignment locks, embed and projector for the spring lab,
Urdu, backend.

## What was built

**Stage 0** ([ADR-014](adr/ADR-014-embeds-not-precached-and-header-wrap.md))

- `/embed/*` pages and their route files are left out of the precache (embeds are online use). Precache 457.6 →
  452.1 KB.
- Header links wrap on a 360 px phone instead of scrolling sideways: CSS only, 6 bytes, no JavaScript.
- The spring lab is in the Firefox/WebKit smoke spec and the pseudo-RTL spec.
- Owner decision: precache ceiling raised to **500 KB, final for the spring lab** ([ADR-010](adr/ADR-010-precache-ceiling.md)
  amendment). Waves (6C) must not raise it again; see the notes below.

**Measurement code** (pure functions on the generic layer, `lib/measurement/spring-mass-*`)

- Hidden truth from the seed: k from 10 to 40 N/m in 0.1 steps; optional spring mass 0.05 kg, **on by default**
  (my choice, so that students meet a non-zero intercept). T = 2π√((m + m_s/3)/k), marked as an approximation.
- Balance 0.1 to 5 kg to 1 g; stopwatch for N oscillations (default 10), σ = 0.2 s once on the total, rounded to
  0.01 s; amplitude is a controlled parameter (default 0.1 m).
- T² against m: k = 4π²/slope, Δk = kΔs/s; intercept reported with its uncertainty.
- Formulas and measured figures are in [validation/measurement.md](validation/measurement.md).

**Measure mode** (`/lab/spring-mass/?mode=measure`, lazy chunk)

- Task "Find k": choose mass, N and displacement, time, table, fit, CSV with the seed. The task text says the
  line need not pass through the origin when the spring has mass.
- Hidden-truth lock as in the other labs: no k, period or spring mass in the DOM until a fit exists and the
  student reveals (`e2e/spring-mass-measure.spec.ts`).
- Reveal: true k and the student's k, the intercept with its uncertainty, the **implied spring mass
  m_s = 3k·intercept/4π² with its uncertainty**, the true m_s, and why the line misses the origin. If the
  uncertainty is larger than the value (always so for a negative value), no number is printed: it says the mass
  cannot be determined from this data. The test is computed.

**Prediction** (Guided mode, lazy chunk): four questions (four times the mass, a bigger starting stretch, a
stiffer spring, a little damping). Answers are computed from the engine; the stretch answer is timed in a
simulation, not taken from a formula. The lock hides results until Play.

**Theory page** `/theory/spring-mass/`: Hooke's law to damping regimes, 18 checked formulas, a computed worked
example, misconceptions. Markdown with build-time KaTeX, no page JavaScript. Syllabus tags and references are
`TODO-verify` placeholders only.

**Also:** the question state machine and the Measure number field are shared in `lib/lab/` (the pendulum uses
them too); the review packet includes the spring questions and theory page; the home card lists Measure.

## Known difference from the other two labs

**The spring lab's question starts on a button press** ("Start a prediction"), not on a bare visit. The
projectile and pendulum labs open one by themselves. A question on the bare visit would add its 2.8 KB chunk to
the normal visit, about 188.8 KB instead of 186.0, past the owner's 188 KB stop line for this lab.
Recorded in ADR-014.

## Key files

| File | Role |
|---|---|
| `apps/site/src/lib/measurement/spring-mass-*.ts` | Readings, fit columns, CSV, URL |
| `apps/site/src/experiments/spring-mass/measure/` | Measure view, fit, reveal (lazy) |
| `apps/site/src/experiments/spring-mass/prediction/` | Questions and card (lazy) |
| `apps/site/src/experiments/spring-mass/theory-values.ts`, `content/en/theory/spring-mass.md` | Theory page |
| `apps/site/src/lib/lab/question.ts`, `MeasureField.tsx` | Shared with the pendulum |
| `docs/validation/measurement.md` | Formulas and measured figures |

## Tests

| Suite | Before 6B | Now |
|---|---|---|
| Engine | 274 | 274 (unchanged) |
| Site | 523 | 585 (62 new) |
| Browser, desktop and 360 × 740 | 437 passed, 54 skipped | 465 passed, 56 skipped by design |

New browser specs: `spring-mass-measure` (lock, reveal, CSV, axe light and dark on every panel),
`spring-mass-prediction` (gates, all four questions, axe), `spring-mass-theory` (sections, links, axe light and
dark, no page JavaScript), `spring-mass-lazy-budget`. In `offline.spec.ts`: the spring lab, its theory page,
prediction and Measure mode work offline after one online visit, and the first-visit download is measured.
The pseudo-RTL spec also opens the theory page and Measure mode. Existing browser specs changed only as listed
below.

### Edits to earlier tests

- `spring-mass-lab.test.ts`: the "unknown mode" in the URL test was `measure`; it is now `magic`.
- `review-packet.test.ts`: expects 12 questions (was 8) and the spring theory page.
- `offline.spec.ts`: the list of pages reloaded offline has the spring lab and its theory page; the embed
  test was rewritten in Stage 0 (ADR-014).
- `pseudo-rtl.spec.ts`, `cross-browser.spec.ts`: spring pages added (Stage 0 and Stage C).

## Statistics (4000 seeds, 8 masses; nothing tuned)

| Quantity | Result | Student t predicts |
|---|---|---|
| Slope within 1 SE (1 / 5 timings per mass) | 62.5% / 67.1% | 64.4% / 67.6% |
| k within Δk | 62.7% / 67.1% | |
| **m_s within Δm_s** | **82.0% / 86.7%** | 64.4% / 67.6% |
| Fitted k error, noise off, rounding only | −0.05% to +0.05% | |

Δm_s is **too wide**: the timing noise in T² grows with the mass, the intercept rests on the light masses, and
least squares overstates its uncertainty. With 8 single timings a spring mass is printed only 30% of the time
(60% with 5 timings per mass). The page errs towards "cannot be determined". Details in measurement.md.

## Bundle sizes (gzip level 9, 1 KB = 1000 B)

| Normal visit | Before 6B | Now | Limit |
|---|---|---|---|
| Spring-mass lab | 185.0 | 186.0 | 190 (owner stop line 188) |
| Projectile lab | 188.8 | 188.8 | 190 |
| Pendulum lab | 189.4 | 189.4 | 190 |
| Projectile / pendulum embed | 189.2 / 186.2 | 189.2 / 186.2 | 190 |
| Teacher page | 159.0 | 159.0 | 190 |

| Lazy chunk | Size | Limit |
|---|---|---|
| Spring Measure | 7.4 | 25 |
| Spring prediction | 2.8 | 25 |
| Pendulum Measure (shared field moved out) | 8.0 | 25 |

All chunks: spring lab with Measure 196.1, pendulum with Measure 197.3 (was 197.2), projectile 198.2; limit 230.
Theory pages: JavaScript 134.9 (limit 150); spring theory HTML 22.2 KB.

## Precache and first-visit download

| | KB gzip | Files |
|---|---|---|
| Precache before 6B (main) | 457.6 | 54 |
| After Stage 0 (embeds left out) | 452.1 | 52 |
| After Stage B (Measure, prediction) | 463.3 | 54 |
| **Final (theory page)** | **485.6** | **55** |

Ceiling 500 KB; the owner is to be told above 490. **Real first-visit download of the spring lab, page and
worker precache together, each file once: 488.6 KB gzip, 57 files** (measured in `offline.spec.ts`, level 9
compression; real transfer depends on the host's compression). Headroom to the ceiling is 14.4 KB of
precache.

## Notes for Phase 6C

- **Waves need a precache strategy** (per-lab caching, or caching a lab on its first visit), **not a ceiling
  raise**. The ceiling is final.
- The spring mass estimate's uncertainty could use a weighted fit if noise that grows with mass is to be
  modelled; not done here.
- The projectile and pendulum labs still start a question on a bare visit. Whether the spring lab should
  match is a decision about bytes (see above).
- The desktop right column buries the pendulum's and projectile's open question below the controls; the spring
  lab puts it first.
- Physics review is still pending: the formulas, the `m + m_s/3` approximation (marked verify), the question
  explanations and the theory page.
