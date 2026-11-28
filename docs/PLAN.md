# PhysicsLab: Revised Product Plan & Technical Blueprint

Version 2: a narrower, more differentiated plan built from the v1 blueprint (19 Nov 2026) and an independent review.

Prepared 24 November 2026.

> Converted from [PhysicsLab_Revised_Plan_v2.pdf](PhysicsLab_Revised_Plan_v2.pdf). Where a later decision differs from this text, the ADRs in [adr/](adr/) take precedence.

| Item | v2 baseline |
|---|---|
| Positioning | A measurement-first virtual physics **lab** for South Asian students and teachers: curriculum-aligned, works on low-end Android phones and offline, bilingual English/Urdu |
| First release | Two experiments done well: Projectile Motion (with launch height) and Simple Pendulum (exact vs small-angle) |
| Rendering | 2D first (Canvas/SVG). 3D is deferred until an experiment actually needs it |
| Stack | Astro + React islands (or Next.js static export), TypeScript physics engine package, uPlot, KaTeX, pnpm workspaces |
| Backend | None for MVP. Sharing works through URL-encoded state |
| Timeline | About 18 weeks at about 12 hours/week (about 215 hours) to a public MVP |
| Status | Proposal for review. Items marked **DECIDE** need confirmation from the product owner |

## What changed from v1

The v1 blueprint was strong on engineering discipline: a renderer-independent engine, a browser-first design with no backend, explicit non-goals, validation tests and careful licensing. All of that is kept. Its weaknesses were **positioning** (no clear reason to choose it over existing free simulation sites), **scope** (3D and tooling the first experiment does not need) and **timeline realism**. v2 fixes those three.

| Area | v1 | v2 | Why |
|---|---|---|---|
| Positioning | Integrates visualization, math, analysis and open source | Measurement-first lab, aligned to local curricula, offline-capable, bilingual | Free interactive simulations already exist (e.g. PhET, oPhysics, Falstad). A feature combination is not a reason to switch |
| Rendering | Three.js / React Three Fiber from sprint 1 | 2D Canvas/SVG. 3D deferred | Projectile and pendulum are 2D problems. 3D costs bundle size, battery, accessibility and sprint days |
| Experiment #1 | Ideal projectile, ground launch | Projectile with launch height and landing event detection | The ideal case has a closed form, so the integrator is never tested. A fixed step overshoots y = 0 |
| Experiment #2 | Unspecified among 7 | Simple pendulum, exact vs small-angle | Exercises numerical integration, energy checks and a real teaching contrast |
| Engine model | Live step(state, dt) only | Simulate first, then play back (live stepping kept for interactive runs) | Gives scrubbing, graph-cursor sync and exact reproducibility for free |
| Graphing | Plotly.js | uPlot (or hand-written SVG) | Plotly's full bundle is several MB; uPlot is roughly 50 KB |
| Framework | Next.js App Router | Astro + React islands. Next.js static export is the fallback | Content pages ship no JS; labs load only where they are used |
| Tooling | pnpm + Turborepo, 7 packages | pnpm workspaces, 2 packages | Solo/small team. Add Turbo when build time hurts |
| Experiment schema | JSON with string equation and solver lists | Typed TS modules with Zod-validated parameters | The model is code anyway. Strings were untyped indirection |
| Sharing | Cloud saves later | URL state and embed mode in MVP | Teachers are the distribution channel. Needs no backend |
| Pedagogy | Explain, then experiment | Predict → Observe → Explain, plus challenges | Cheap to build, research-backed, turns a toy into a lesson |
| i18n / offline | Not addressed | i18n and RTL scaffolding, PWA offline | Retrofitting RTL is costly. Connectivity is unreliable for the target users |
| Timeline | 14-day sprint, 16 weeks | About 18 weeks at about 12 h/week, phased | v1's 14 'days' were full workdays, which is 7–10 weeks at 10–15 h/week |

## 1. Executive summary

PhysicsLab (working name) is a free, open-source web laboratory where students **do** physics experiments rather than only watch simulations. They predict an outcome, run the experiment, take measurements with realistic instruments and uncertainty, analyze their data, and compare it with theory.

The first audience is secondary and intermediate students (Matric/FSc, O/A-Level) and their teachers, especially in Pakistan and similar contexts. That means low-end Android phones, unreliable connections, bilingual classrooms and practical exams that test experimental method. Undergraduate depth (numerical methods, error analysis) is layered on top through an Advanced mode.

The MVP ships **two experiments done well**, not eight half-finished ones: Projectile Motion and the Simple Pendulum. Both run entirely in the browser with no account or backend. The scientific engine is an independent, deterministic TypeScript package, validated against analytical solutions and conservation laws.

> **The one-line pitch:** a free physics lab that works on a cheap phone, offline, in English or Urdu, where students measure, make mistakes, handle uncertainty and write up results, just as they must in the practical exam.

## 2. Positioning and wedge

### 2.1 The landscape

Free, interactive, browser-based physics simulations are a crowded space. The leading project, PhET (University of Colorado), is free, open source, translated into many languages and backed by learner-interview research. Others include oPhysics, Falstad, myPhysicsLab, The Physics Classroom and GeoGebra. Competing on 'more topics' or 'nicer visuals' is a losing strategy for a small team.

### 2.2 Underserved needs (the wedge)

| Gap | What PhysicsLab does | Why it matters |
|---|---|---|
| Simulations show ideal physics; real practicals involve measurement | Measurement mode: virtual stopwatch with reaction-time error, ruler resolution, noise toggle, repeated trials, data table, line of best fit, uncertainty, CSV and lab-report export | Directly matches practical exams and the lab name. This is the main differentiator |
| Content is not mapped to local syllabi | Every experiment is tagged to board, class, chapter and learning outcome (Punjab/Federal boards, Cambridge O/A-Level, entry tests) | Teachers adopt what fits their syllabus. This also improves local search ranking |
| Heavy pages on cheap phones and poor networks | 2D by default, strict performance budgets, PWA offline caching | Real access constraint for the target users |
| Language | English first, Urdu next, built on i18n/RTL from day one | Bilingual classrooms. Retrofitting RTL is expensive |
| Teachers cannot easily share a setup | URL-encoded state, assignment links with locked parameters, iframe embed, projector mode | Teachers are the distribution channel. Needs no backend |
| Few tools show numerical error | Advanced mode: Euler vs semi-implicit Euler vs RK4 vs analytical, energy-drift and convergence plots | Distinctive for undergraduates. Reuses the validation engine |

> **DECIDE:** Confirm the primary market (Pakistan/South Asia, bilingual) and primary user (students in practical-exam years, reached through teachers). Every later choice depends on this. If the market is global instead, keep the measurement-first wedge and drop the curriculum mapping and Urdu work.

### 2.3 Audiences, in priority order

| Priority | Audience | Mode | Primary need |
|---|---|---|---|
| 1 | Teachers (secondary/intermediate) | Projector and assignment links | A reliable demo and shareable setups that fit the syllabus |
| 2 | Students aged about 14–18 | Guided (default) | Intuition, exam-relevant practicals, works on a phone |
| 3 | Undergraduates | Advanced | Derivations, solver comparison, error analysis |
| Later | Advanced learners and researchers | n/a | Out of scope until the core is proven |

## 3. MVP scope

### 3.1 In scope

| # | Capability | Acceptance criteria |
|---|---|---|
| 1 | Projectile lab (2D) | Speed, angle, gravity and launch height controls. Analytical and numerical paths. Landing detected by event interpolation. Scrubbable timeline. Trajectory, x–t, y–t and v–t graphs synced to a scene cursor |
| 2 | Pendulum lab (2D) | Length, amplitude, g and optional damping. Exact (numerical) vs small-angle model side by side. Period readout. Energy plot |
| 3 | Predict → Observe → Explain | Before each guided run the student commits to a prediction (multiple choice or numeric). After the run, the result is compared with the prediction and a short explanation is shown |
| 4 | Challenges | At least 3 per experiment (e.g. 'hit the target at 40 m', 'which angle maximizes range from a 10 m cliff?') |
| 5 | Measurement mode | Stopwatch with configurable human reaction error, ruler with resolution, repeat trials, data table, mean and uncertainty, linear fit (e.g. T² vs L to find g), CSV export |
| 6 | Theory pages | One per experiment: assumptions, derivation (KaTeX), worked example, syllabus tags, references. Reviewed by a named physics teacher |
| 7 | Sharing | All parameters encoded in the URL. 'Assignment' links can lock parameters. Iframe embed route. Projector mode with large type and no panels |
| 8 | Platform | PWA installable and usable offline after first visit. i18n scaffolding with English strings extracted and RTL-safe layout (Urdu content can follow) |
| 9 | Quality | Engine unit, convergence and invariant tests in CI. Playwright smoke tests. Performance budgets checked on a real low-end Android device |

### 3.2 Explicitly out of scope for the MVP

- 3D rendering (Three.js / React Three Fiber). Revisit for orbits, rotation and fields.
- Accounts, cloud saves, progress tracking, NestJS/MongoDB. URL state covers sharing.
- Air resistance on the projectile. This is the first post-MVP feature, as it is where numerical integration becomes necessary.
- AI tutor or chat. Running costs conflict with 'free', and wrong explanations damage trust. Revisit later with guardrails.
- Experiments 3–8 from v1 (spring, incline, circular motion, collisions, orbits, waves). These are added after launch, one at a time.
- Turborepo, separate renderer/visualization/ui packages, CMS.

## 4. Learning design

### 4.1 Experiment flow (guided mode)

1. **Question:** a concrete prompt tied to a syllabus outcome ("Does a heavier ball land farther?").
2. **Predict:** the student commits to an answer before seeing anything.
3. **Observe:** they run the experiment, with controls unlocked progressively.
4. **Measure:** they collect data with instruments, repeat trials and record a table.
5. **Analyze:** graphs and a fit, comparing their measured value with theory and stating the uncertainty.
6. **Explain:** a short explanation and the derivation link, contrasting the prediction with the result.
7. **Challenge:** an open task that applies the idea in a new situation.

### 4.2 Modes

| Mode | Shown | Hidden |
|---|---|---|
| Guided (default) | Question, prediction, a few controls, one graph, plain-language explanation | Solver choice, raw state, advanced math |
| Free lab | All controls, all graphs, measurement tools | Prediction prompts |
| Advanced | Solver selector, time step, error and energy-drift plots, full derivation | n/a |
| Projector | Large scene, large readouts, keyboard shortcuts | Side panels and dense text |

### 4.3 Example: pendulum measurement task

The student times 10 oscillations with the virtual stopwatch (with about 0.2 s simulated reaction error), repeats this for five lengths, plots T² against L, fits a line and derives g = 4π² / slope with its uncertainty. They then switch the amplitude from 5° to 60° and see the small-angle model fail. At 60° the exact period is about 7% longer than 2π√(L/g). This one activity covers measurement, uncertainty, graph linearization and the limits of a model.

## 5. Technical architecture

### 5.1 Stack

| Layer | Choice | Notes |
|---|---|---|
| Site and content | **Astro** + MDX, React islands for labs | Static output. Theory pages ship almost no JS. Labs are hydrated only where used. Alternative: Next.js with `output: 'export'` if the team prefers it (ADR-001) |
| Lab UI | React 19, Tailwind, shadcn/ui primitives | Accessible sliders and inputs. Zustand for lab state if needed |
| Physics engine | `packages/physics-engine`, pure TypeScript | No DOM, React or rendering imports, enforced by ESLint boundary rules. Deterministic. Float64Array for traces |
| Rendering | Canvas 2D (scene) + SVG overlays (vectors, labels) | A device-pixel-ratio cap and the reduced-motion preference are respected |
| Graphs | uPlot | Small and fast for time series. Cursor sync with the scene |
| Math | KaTeX, rendered at build time in MDX | No runtime math JS on theory pages |
| Validation | Zod | Experiment parameters and URL state are parsed and clamped |
| i18n | Message catalogs (e.g. Paraglide or i18next) | Logical CSS properties (margin-inline etc.) for RTL |
| Offline | Service worker (Workbox or vite-pwa) | Precache lab shells and theory pages |
| Testing | Vitest (engine), Playwright (smoke, a11y with axe) | Engine tests are the scientific test suite |
| Hosting | Static host (Cloudflare Pages, Netlify or GitHub Pages) | No server. Check current free-tier terms before choosing |
| Analytics | Plausible or Umami (self-hosted or cloud) | No cookies, no personal data. Users may be minors |

### 5.2 Architectural rules (carried over from v1, with additions)

- The physics engine is renderer-independent and deterministic: the same inputs always produce identical outputs.
- Simulation state is authoritative. The renderer only reads it.
- SI units internally. Angles are radians internally and degrees only in the UI. Names carry units (`speedMps`, `angleRad`).
- No backend calls in the core experience.
- **New:** all experiment state is serializable to a URL and restorable from one.
- **New:** no hard-coded UI strings, so every label goes through i18n.
- **New:** performance budgets are CI-checked (see §9).

## 6. Simulation engine

### 6.1 Two execution models

| Model | Used when | How |
|---|---|---|
| **Simulate then play back** (default) | The run is deterministic and the user does not interact mid-run (projectile, pendulum) | Compute the full trace up front (sub-millisecond), store it in typed arrays and animate by sampling time. Enables scrubbing, graph cursors, instant replay and exact reproducibility |
| **Live fixed-step** | The user drags or perturbs during the run (later experiments) | Fixed dt with an accumulator. Render cadence comes from requestAnimationFrame, and positions are interpolated between steps |

### 6.2 Core interfaces

```ts
// packages/physics-engine/src/types.ts
export type SolverId = "analytical" | "euler" | "semiImplicitEuler" | "rk4";

export interface Trace {
  t: Float64Array;                         // seconds
  channels: Record<string, Float64Array>;  // e.g. x, y, vx, vy, energy
  events: SimEvent[];                      // e.g. { type: "landed", t, state }
}

export interface Model<P, S> {
  id: string;
  initialState(p: P): S;
  derivative(s: S, p: P, t: number): S;    // for numerical solvers
  analytical?(p: P, t: number): S;         // when a closed form exists
  events?: EventFn<S>[];                   // zero-crossings: landing, turning points
  invariants?: Record<string, (s: S, p: P) => number>; // energy etc.
}

export function simulate<P, S>(
  model: Model<P, S>, params: P,
  opts: { solver: SolverId; dt: number; tMax: number }
): Trace;
```

Keep the abstraction this small until a third experiment proves what else is shared. Multi-body and field experiments will probably need a different state shape, and that is fine.

### 6.3 Event detection (required)

A fixed-step solver will step *past* the ground. Without correction, the measured range and flight time are wrong by up to one step of motion, and this error is larger than the integrator's own error. When an event function changes sign between steps, locate the crossing by interpolation (linear is enough at small dt; use bisection on a re-integrated sub-step for accuracy), then end the trace exactly at the event.

### 6.4 Solvers

| Solver | Role |
|---|---|
| Analytical | Reference and default display for ideal cases |
| Explicit Euler | Teaching only. Show its energy growth on the pendulum |
| Semi-implicit (symplectic) Euler | Default for oscillators, because energy stays bounded |
| RK4 | Default general solver. Used for drag and large-amplitude pendulum |
| Adaptive (RK45) | Not in MVP. Add when a stiff or long-horizon model needs it |

### 6.5 Projectile model with launch height

Flight time with launch height h ≥ 0:

```
T = (u sin θ + √(u² sin² θ + 2gh)) / g
```

When h > 0, the range-maximizing angle is below 45°, which is a good challenge question. A 0° launch from a height is now meaningful, which removes v1's degenerate edge case.

## 7. Experiment definitions and repository

### 7.1 Experiments as typed modules

```ts
// apps/site/src/experiments/projectile/definition.ts
import { z } from "zod";
import { projectileModel } from "@physicslab/physics-engine";

export const params = z.object({
  speedMps: z.number().min(1).max(100).default(25),
  angleDeg: z.number().min(0).max(90).default(45),
  gravity:  z.number().min(1).max(25).default(9.81),
  heightM:  z.number().min(0).max(100).default(0),
});

export const projectile = defineExperiment({
  id: "projectile-motion",
  version: 1,                        // bump when parameter semantics change
  model: projectileModel,
  params,
  solvers: ["analytical", "rk4", "euler"] as const,
  syllabus: ["pb-fsc1-ch3", "caie-9702-2.x"],   // illustrative tags
  challenges: [/* ... */],
});
```

Parameters are validated by the same schema for UI defaults, URL parsing (clamped, never trusted) and tests. The version field is encoded in shared URLs so old links can be migrated or shown with a warning.

### 7.2 Repository layout

```
physicslab/
  apps/site/                 Astro site: pages, MDX content, lab islands
    src/content/<locale>/... theory pages (MDX + frontmatter)
    src/experiments/         definitions, scenes, UI per experiment
    src/lib/                 url-state, i18n, measurement tools
  packages/physics-engine/   models, solvers, events, tests (no DOM)
  docs/adr/                  architecture decision records
  docs/validation/           per-model validation notes
  .github/workflows/ci.yml   install, typecheck, lint, test, build, budgets
  LICENSE CONTENT-LICENSE.md CONTRIBUTING.md CODE_OF_CONDUCT.md
```

Extract further packages (renderer, charts, ui) only once a second consumer exists.

## 8. Content, i18n and licensing

- **Theory page template:** question → assumptions → derivation → worked example → common misconceptions → syllabus tags → references. Each page records its author, reviewer and last-reviewed date.
- **Syllabus tags** are a controlled vocabulary in one file (board, class, chapter, outcome code). They power filtering and SEO landing pages such as 'FSc Part 1 practicals'.
- **i18n:** UI strings come from catalogs from day one. Content is mirrored per locale (content/en, content/ur). Use logical CSS properties. Physics notation stays left-to-right inside RTL text.
- **Licensing (unchanged from v1):** MIT for code and CC BY 4.0 for original content. Third-party material keeps its own license and recorded attribution. Do not copy PhET or textbook visuals or text. This is not legal advice.

## 9. UX, accessibility, performance and offline

### 9.1 Performance budgets (targets to validate)

| Metric | Target | Measured on |
|---|---|---|
| JS on a theory page | < 30 KB gzip | CI bundle check |
| JS on a lab page (total) | < 200 KB gzip | CI bundle check |
| Largest Contentful Paint | < 2.5 s on throttled 4G | Lighthouse CI + real device |
| Animation | Steady 60 fps, or 30 fps in low-power mode | Real low-end Android phone |
| Repeat visit offline | Lab fully works | Playwright offline test |

### 9.2 Accessibility

- Every control has a label and keyboard support. Sliders are paired with numeric inputs. Focus is always visible.
- Each graph has a 'view as table' option, and key results are given as text ("Range: 63.7 m, flight time 3.6 s").
- State is never shown by color alone. Respect prefers-reduced-motion, which shows the final trajectory without animation.
- Run axe checks in CI for each lab page.

### 9.3 Mobile layout

Portrait layout: scene on top (sticky), with tabs below for Controls / Graph / Data / Theory. Touch targets are at least 44 px. Nothing depends on hover.

## 10. Validation and testing

| Test type | Examples |
|---|---|
| Analytical agreement | RK4 projectile vs closed form: position error < 1e-6 m at dt = 1e-3 s. Range and flight time with landing-event detection within 1e-4 relative |
| Limiting cases | 90° launch: range = 0. Complementary angles give equal range (h = 0). h > 0 means the optimal angle < 45° |
| Convergence | Error ratio when halving dt is about 2 for Euler and about 16 for RK4 (checks the order of accuracy) |
| Invariants | Pendulum energy: explicit Euler drifts up, semi-implicit stays bounded, RK4 stays within tolerance over 100 periods |
| Model contrast | Exact period / small-angle period ≈ 1.073 at 60° and ≈ 1.180 at 90° (complete elliptic integral) |
| Determinism | Same params and solver give a byte-identical trace (snapshot test) |
| URL state | Round-trip property test. Out-of-range and malformed values are clamped or rejected |
| Measurement tools | With noise off, the fitted g equals the true g. With noise on, the reported uncertainty covers the truth in about 68% of seeded runs |
| Human review | A named physics teacher signs off on each theory page and model note |

## 11. Roadmap

This plan assumes **about 12 hours per week** from one developer, plus part-time help from a physics reviewer. Hours are estimates; re-plan after Phase 0.

| Phase | Weeks | Hrs | Outcome | Exit criteria |
|---|---|---|---|---|
| 0. Spike | 1–2 | 24 | Engine: projectile model, RK4/Euler, landing event, tests. Bare canvas page | All §10 projectile tests pass. Decision made on Astro vs Next (ADR) |
| 1. Projectile lab | 3–6 | 48 | Full lab UI, scrubbable timeline, uPlot graphs, URL state, guided/free modes | Usable on a low-end phone. Smoke tests in CI |
| 2. Learning layer | 7–9 | 36 | Theory page, prediction flow, challenges, measurement mode and CSV | 5 students complete a task without help. Teacher reviews content |
| 3. Pendulum | 10–12 | 36 | Pendulum lab with exact vs small-angle, solver comparison, T² vs L activity | Invariant and model-contrast tests pass |
| 4. Platform hardening | 13–15 | 36 | PWA offline, i18n/RTL pass, accessibility, performance budgets, embed and projector modes | Budgets green. axe passes. Works offline |
| 5. Pilot and launch | 16–18 | 36 | Classroom pilot with 1–2 teachers, fixes, docs, public launch | Pilot feedback addressed. README, demo and CONTRIBUTING done |
| Total | 18 | ~216 | | |

### 11.1 After the MVP (one at a time, each gated by learner feedback)

- Projectile with quadratic drag (first true numerical-only model)
- Spring-mass with damping, then inclined plane with friction
- Urdu content translation for both labs
- Teacher assignment links that collect anonymous class results (the first backend; justify before building)
- 3D, introduced with orbits/gravitation, where it actually helps

## 12. Metrics

| Question | Signal |
|---|---|
| Do learners engage? | Share of sessions that change at least 1 parameter. Share that complete a prediction |
| Do they learn? | Prediction accuracy before vs after a run. Challenge completion |
| Do teachers adopt? | Assignment and embed links created. Projector-mode sessions. Returning referrers |
| Does it work for the target users? | Real-user LCP on mobile. Offline sessions. Error rate |
| Is it trustworthy? | Scientific issues reported and time to fix |

All analytics are cookieless and aggregate, with no personal data. Publish a short privacy note at launch.

## 13. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Content and review effort is underestimated (the real bottleneck) | High | Two experiments only. Fixed page template. Recruit the reviewer before Phase 2 |
| The wedge is not validated, so we build yet another simulation site | Medium | Teacher interviews in Phase 0–1. Pilot before launch. Kill or adjust scope based on findings |
| Solo-developer burnout or schedule slip | High | Phase exit criteria. Cut scope, not quality. Visible public progress |
| Numerical artefacts mislead students | Medium | Event detection, invariant tests, analytical default in guided mode |
| Low-end device performance | Medium | 2D, budgets in CI, real-device testing from Phase 1 |
| Name or trademark conflict | Medium | Choose a distinctive name before creating the repository and domain |
| Licensing mistakes in content or assets | Low | Provenance record per asset. Original diagrams only |

## 14. Sustainability

Costs stay near zero while the site is static. Funding options, in rough order of fit: education and open-source grants, university or school-network sponsorship of specific modules, and voluntary donations. Optional paid institutional features (class dashboards) come only after free teacher tools have proven demand. No advertising inside labs. Core experiments and content stay free.

## 15. Decisions needing confirmation

| # | Decision | Recommendation |
|---|---|---|
| 1 | Primary market and user | Pakistan/South Asia secondary students, reached through teachers |
| 2 | Name | Something distinctive and searchable, decided before the repository is created |
| 3 | Site framework | Astro + React islands (Next.js static export if the team strongly prefers it) |
| 4 | Second experiment | Simple pendulum |
| 5 | Physics reviewer | A named teacher or lecturer, committed before Phase 2 |
| 6 | Urdu timing | Scaffolding in MVP. Content translation immediately after launch |
| 7 | Hosting | A static host on a free tier, with terms checked at decision time |

## 16. Next steps (this week)

1. Talk to 3 teachers for 20 minutes each: how do they teach practicals now, and what would they share with students?
2. Shortlist 3 names and check the domain, GitHub and trademark.
3. Run the Phase 0 spike: create physics-engine with the projectile model, RK4, landing detection and the §10 tests, then draw it on a bare canvas.
4. Write ADR-001 (framework), ADR-002 (2D first), ADR-003 (simulate then play back).
5. Show the spike to 3–5 students with one task: find the angle that lands farthest from a 10 m cliff.

> **Rule for the whole project:** one accurate, useful, shareable experiment in students' hands beats a complete architecture with no users. Ship the projectile lab, learn from it, then expand.
