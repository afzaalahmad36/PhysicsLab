# Progress

## Phase 0: Spike (complete, see [PHASE_0_SUMMARY.md](PHASE_0_SUMMARY.md))

- [x] Project memory: PLAN.md, CLAUDE.md, PROGRESS.md, ADR-001..003, licenses
- [x] Tooling: pnpm workspaces, strict TS, ESLint with engine boundary
- [x] Engine types and solvers
- [x] Projectile model, landing event, `simulate()`
- [x] Plan §10 projectile tests
- [x] Static Next.js page with canvas trajectory and readout
- [x] CI workflow
- [x] PHASE_0_SUMMARY.md
- [x] CI verified on GitHub (Linux, commit 76b675c)

## Phase 1: Projectile lab (see [PHASE_1_SUMMARY.md](PHASE_1_SUMMARY.md))

- [x] Stage 0: determinism at 12 digits, landing y snapped to 0, ADR-004
- [x] Stage A: experiment definition, URL state, engine integration, playback clock, tests
- [x] Stage B: scene, controls, results, uPlot graphs, table view, Guided/Free modes (181 KB gzip JS)
- [x] Stage C: mobile layout, accessibility, Playwright, bundle check in CI, PHASE_1_SUMMARY.md
- [x] Browser tests verified on GitHub CI (Linux, commit febfd5e)
- [ ] Exit: usable on a low-end phone (needs a real device)

## Phase 2: Learning layer

2A (ADR-005):

- [x] Stage 0: ADR-005
- [x] Stage A: theory page with build-time KaTeX, content tests, theory budget
- [ ] Theory page reviewed by the author, then by an independent physics teacher
- [ ] Syllabus codes and references verified (placeholders today)
- [x] Stage B: prediction flow, four prompts, checker, tests
- [x] Stage C: three challenges (lazy), Playwright specs, PHASE_2A_SUMMARY.md
- [ ] Prompts, explanations and challenges reviewed by a physics teacher

2B (ADR-006):

- [x] Stage 0: LaTeX snapshot, ADR-006
- [x] Stage A: PRNG, instruments, stats, fit, CSV, validation note, tests (no UI)
- [x] Stage B: Measure mode UI, table, fit graph, hidden-truth lock, reveal, CSV download
- [x] Stage C: tasks A and B, browser tests, PHASE_2B_SUMMARY.md
- [x] Stage C verified on GitHub CI (Linux, commit 2d27251)
- [ ] Measurement formulas reviewed by a physics teacher

- [ ] Exit: 5 students complete a task without help, teacher reviews content

## Phase 3: Pendulum (ADR-007)

3A, engine and lab:

- [x] Stage 0: ADR-007, projectile budget cap
- [x] Stage A: non-terminal events, pendulum model, exact period, tests
- [x] Stage B: shared code moved, pendulum lab, home page link
- [x] Stage C: browser tests, budgets, [PHASE_3A_SUMMARY.md](PHASE_3A_SUMMARY.md)
- [x] Stages 0 to B verified on GitHub CI (Linux, commit 8c802b4)
- [x] Stage C verified on GitHub CI (Linux, commit 5c05460)
- [ ] Compute time measured on a real phone
- [ ] Pendulum formulas and texts reviewed by a physics teacher

3B (ADR-008): measurement, prediction, theory

- [x] Stage 0: ADR-008, spin note, tables not rebuilt during playback
- [x] Stage A: generic measurement code, pendulum adapter, statistics tests
- [x] Stage B: Measure mode, amplitude comparison, CSV, prediction prompts
- [x] Stage C: theory page
- [x] Stage D: browser tests, budgets, [PHASE_3B_SUMMARY.md](PHASE_3B_SUMMARY.md)
- [x] Stages 0 to C verified on GitHub CI (Linux, commit a3e3a38)
- [x] Stage D verified on GitHub CI (Linux, commit e11e315, the first run that included it)
- [ ] Pendulum theory page, questions and measurement task reviewed by a physics teacher
- [x] Exit: invariant and model-contrast tests pass (engine suite, locally and on GitHub CI)

## Phase 4: Platform hardening

### Phase 4A: deployment and offline

- [x] Stage 0: CI green on a3e3a38; [ADR-009](adr/ADR-009-phase-4-budgets.md); Firefox and WebKit smoke specs (6 pass locally)
- [x] Stage 0 verified on GitHub CI (Linux, commit e11e315)
- [x] Stage A: deployment config ([DEPLOY.md](DEPLOY.md), `_headers`, metadata, robots, sitemap)
- [x] Stage A verified on GitHub CI (Linux, commit 68ad292)
- [x] Stage B: service worker, precache builder, manifest, icons, offline page, offline specs (7)
- [x] Stage B verified on GitHub CI (Linux, commit 12b1a01)

### Phase 4B: locale mechanism, projector, embed, assignment links

- [x] Stage 0: [ADR-010](adr/ADR-010-precache-ceiling.md) (precache 450 KB, enforced in `e2e/offline.spec.ts`; 460 since Phase 5B)
- [x] Stage A: locale and RTL mechanism, pseudo-locale xx-rtl ([I18N.md](I18N.md))
- [x] Stage A verified on GitHub CI (Linux, commit f2e015a)
- [x] Stage B: projector mode ([PROJECTOR.md](PROJECTOR.md))
- [x] Stage B verified on GitHub CI (Linux, commit 9e9a10a)
- [x] Stage C: embed and assignment links ([EMBED_AND_ASSIGNMENTS.md](EMBED_AND_ASSIGNMENTS.md))
- [x] Stage C verified on GitHub CI (Linux, commit a87f34a)
- [x] Stage D: tests and CI, [PHASE_4B_SUMMARY.md](PHASE_4B_SUMMARY.md)
- [x] Stage D verified on GitHub CI (Linux, commit 6a13398; the first run, f6a63b9, failed on one WebKit smoke test, fixed)

### Phase 4 (rest)

- [x] PWA offline (4A); locale and RTL mechanism, embed and projector modes (4B); performance budgets
- [x] Exit: budgets green, axe passes, works offline (in the automated tests)
- [ ] Not yet checked: a screen reader, a real phone, a real projector and a real host ([PILOT.md](PILOT.md),
      [DEPLOY.md](DEPLOY.md)); no real translation exists

## Phase 5A: pilot readiness (merged, PR #1)

- [x] Branch workflow rules in CLAUDE.md; framework versions pinned ([ADR-011](adr/ADR-011-pinned-framework-versions.md))
- [x] [PILOT.md](PILOT.md): phone test, five-student task, teacher questions, physics review list
- [x] [REVIEW_PACKET.md](REVIEW_PACKET.md), generated by `pnpm review-packet`, checked by a test
- [x] [REVIEW_COVER_NOTE.md](REVIEW_COVER_NOTE.md): one page for the reviewer, what to check in each of the five labs
- [x] Teacher page: locks are for convenience, not assessment
- [x] CI green on the branch; merged by the owner

## Phase 5B: visual design pass (merged, PR #2)

- [x] Stage 0: [ADR-012](adr/ADR-012-design-pass-budgets.md), before screenshots (`design/before/`), [DESIGN_BRIEF.md](design/DESIGN_BRIEF.md), three proposals
- [x] Direction chosen by the owner: Midnight (dark-led, light by `prefers-color-scheme`)
- [x] Stage A: tokens and base stylesheet, header, home hero and lab cards, buttons, tabs, mode switch, inputs, sliders, cards, dark scene card
- [x] Stage B: graphs (uPlot theme), Measure tables and fit chart, graph and measure cards; projectile lab chunk trimmed to stay unsplit (188.2 KB)
- [x] Stage C: theory, teacher, embed, offline and 404 pages; after screenshots; [PHASE_5B_SUMMARY.md](PHASE_5B_SUMMARY.md)
- [x] Owner decisions: precache ceiling 460 KB (ADR-010); logo and footer deferred
- [x] Dark theme axe checks at 360 px (`e2e/dark-theme.spec.ts`)
- [x] CI green on the branch; merged by the owner

## Phase 5C: Lab Notebook redesign (merged, PR #4)

- [x] Direction decided by the owner: warm paper with a dark instrument screen, teal and vermilion
- [x] Stage A: tokens, base styles, header, home (hero, steps, lab cards), buttons, inputs, sliders, tabs
- [x] Stage B: labs, scene palette, graphs, results, Measure, prediction, challenges, projector; [TOKENS.md](design/TOKENS.md)
- [x] Stage C: theory callouts, teacher, embed, offline, 404, install colours; design review; [PHASE_5C_SUMMARY.md](PHASE_5C_SUMMARY.md)
- [x] CI green; merged by the owner

## Phase 5D: single-frame lab layout (merged, PR #5)

- [x] Stage A: pendulum lab fits one frame at 1280x720; graph switch; charts follow their container
- [x] Stage B: projectile lab, same pattern (+0.98 KB accepted by the owner)
- [x] Stage C: Measure, projector, embed; design review; [PHASE_5D_SUMMARY.md](PHASE_5D_SUMMARY.md)
- [x] CI green; merged by the owner
- [x] Follow-up on `phase-5d-followup`: lock before Play, result tiles, legend once, collapsible explanation, wider frame
- [x] Phone fix on `fix/phone-lock-and-bar`: lock verified at 360 and 390 px (no leak), projector button in the top bar, sticky scene about 35%

## Phase 5E: polish (byte-neutral)

- [x] Explanation open by default, with tests; dark screen and edge; time slider fill; 404 sentence; Measure tables; CONTRIBUTING.md; [PHASE_5E_SUMMARY.md](PHASE_5E_SUMMARY.md)
- [x] Pendulum placeholder before Play (approved: `graph.press`, +0.028 KB)
- [x] CI green; merged by the owner (PR #10)

## Phase 5F: launch readiness (no features, no lab changes)

- [x] Footer on every page except projector and embed; About page with the privacy note; README; community files; issue and PR templates
- [x] docs/LAUNCH.md (SITE_URL steps, checklist); build fails on `TODO-owner`/`TODO-verify` once SITE_URL is real
- [x] Precache route-data exclusion fixed (owner approved): 424 KB; [PHASE_5F_SUMMARY.md](PHASE_5F_SUMMARY.md)
- [x] CI green; merged by the owner (PR #11)

## Phase 5G: modern UI (restyle only: no new topics, routes or features; system fonts)

- [x] Stage 0: [DESIGN_BRIEF_5G.md](design/DESIGN_BRIEF_5G.md), two proposals (Notebook refined, Observatory), contrast table, previews
- [x] Direction chosen by the owner: B, Observatory; header links on labs, "On this page", subject lines
- [x] Stage A: tokens, base styles, header navigation, footer, home; contrast test for every token pair
- [x] Stage B: labs, scenes and graphs, Measure, prediction, challenges, projector, embed (CSS only, lab JS unchanged)
- [x] Stage C: theory, teacher, About, offline, 404; screenshots; [PHASE_5G_SUMMARY.md](PHASE_5G_SUMMARY.md) (precache 431.7 KB)
- [x] CI green; merged by the owner (PR #12)

## Phase 6A: spring-mass engine and lab ([ADR-013](adr/ADR-013-phase-6-split-and-budgets.md))

No measurement mode and no theory page (6B).

- [x] Stage 0: ADR-013, bundle baseline on main (38ea08b)
- [x] Stage A: [validation note](validation/spring-mass.md), spring-mass model, tests (no UI); existing bundles unchanged
- [x] Stage A verified on GitHub CI (Linux, commit fd0c0c0)
- [x] Stage B: step cap, drift text, table rows and graph cursor moved to `lib/lab/`; spring lab at
      `/lab/spring-mass/`, home card and header link. Normal visits: spring 185.0, pendulum 189.4,
      projectile 188.8 KB; precache 457.6 of 460 KB
- [x] Stage B verified on GitHub CI (Linux, commit 7360a45)
- [x] Stage C: browser and budget specs, [PHASE_6A_SUMMARY.md](PHASE_6A_SUMMARY.md)
- [x] Stage C verified on GitHub CI (Linux, commit b3fd87e)
- [x] Merged by the owner (PR #13)
- [ ] Spring-mass formulas reviewed by a physics teacher

## Phase 6B: spring-mass measurement, prediction, theory ([ADR-014](adr/ADR-014-embeds-not-precached-and-header-wrap.md))

- [x] Stage 0: embeds not precached (452.1 KB), header links wrap, spring lab in smoke and pseudo-RTL specs
- [x] Owner decision: precache ceiling 500 KB, final for the spring lab (ADR-010); stop above 490
- [x] Stage A: measurement code (figures in validation/measurement.md)
- [x] Stage B: Measure mode and four predictions, both lazy. Normal visits: spring 186.0, pendulum 189.4,
      projectile 188.8 KB; precache 463.3 KB. A question starts from a button, not on a bare visit (that
      would add the 2.8 KB chunk to the normal visit, about 188.8 KB)
- [x] Stage C: `/theory/spring-mass/`; the reveal prints the spring mass only when its uncertainty is not
      larger than it. Precache 485.6 KB (stop above 490)
- [x] Stage D: browser, offline and budget specs, [PHASE_6B_SUMMARY.md](PHASE_6B_SUMMARY.md). Precache 485.6 KB;
      first-visit download of the spring lab 488.6 KB
- [x] Merged by the owner (PR #14)

## Phase 6C: waves ([ADR-015](adr/ADR-015-deferred-labs.md))

Transverse waves on a string: travelling and standing waves (owner choice). Measure, prediction and theory are 6D.

- [x] Stage 0: deferred labs (cached on first online visit), 150 KB cap each; core precache 485.7 of 500 KB
- [x] Stage A: wave validation note, engine (closed form, no solver), 24 tests; no bundle changes
- [x] Stage B: empty route (175.4 KB by a rough count, 7 files), then the lab at `/lab/waves/` (travelling and standing, one graph, no Measure/prediction/theory), home card, header link; normal visit 182.7 KB of 188; other labs unchanged (spring 186.0, pendulum 189.4, projectile 188.8); waves group 3 files
- [x] Stage C: browser, budget, offline, axe and pseudo-RTL specs; [summary](PHASE_6C_SUMMARY.md)
- [x] Merged to main (PR #16)

## Phase 5H: pilot preparation

- [x] [PILOT.md](PILOT.md) covers all six labs: phone test, student task (pendulum, circuit if time), review list
- [x] [DEPLOY.md](DEPLOY.md) and README brought up to date; a test deployment needs no domain
- [x] While `SITE_URL` is the placeholder, `robots.txt` asks search engines to stay out
- [x] About page and site description name all six labs' topics
- [x] Merged to main (PR #29)

## Phase 7A: Urdu groundwork (projectile and pendulum only)

No translation is published in this phase. A fluent speaker translates; physics text waits for the physics review.

- [x] Stage 0: offline storage proposal, [ADR-018](adr/ADR-018-urdu-offline-storage.md) (approved by the owner)
- [x] Stage A: a language is a deferred group; a first-ever visit straight to waves, ripple or circuits now saves it, and
      an update keeps saved labs; core precache 488.3 KB, unchanged; `sw.js` 4.3 of 8 KB. Merged to main (PR #31)
- [x] Stage B: Urdu uses the phone's own font, no download ([ADR-019](adr/ADR-019-urdu-font.md), approved by the owner); no
      letter-spacing and taller lines in right-to-left text; core precache 488.3 KB, unchanged. Merged to main (PR #33)
- [x] Stage C: digits stay Latin; values, units and formulas keep their order in right-to-left text, tables and number
      boxes ([ADR-020](adr/ADR-020-rtl-quantities.md)); ripple tank tap test no longer fails at random;
      core precache 487.8 KB (488.3 before). Merged to main (PR #35)
- [x] Stage D: translator's files in [translation/](translation/README.md): 518 messages with context (384 can be
      translated now, 103 wait for the physics review), a glossary and instructions; generated, and checked by a test.
      Code changes needed before Urdu is loaded are listed in [I18N.md](I18N.md). Merged to main (PR #37)

- [x] Fix after Stage D: a language's messages are stored by catalog, so the 69 keys that two labs share cannot show one
      lab's text in the other; "Assignment links" added to the translation sheet. Merged to main (PR #39)

## Phase 5: Pilot and launch

- [ ] Classroom pilot, fixes, docs, public launch
- [ ] Exit: pilot feedback addressed; README, demo and CONTRIBUTING done

## Human tasks (from PLAN §16)

- [ ] Talk to 3 teachers
- [ ] Recruit a physics reviewer (before Phase 2)

## Phase 6D: waves Measure, prediction and theory

Task "Find the mass per metre": f² against T, μ = n²/(4L² slope) (owner choice). Waves group stays under 150 KB; install under 500 KB.

- [x] Stage A: measurement formulas (validation/measurement.md), pure code in `lib/measurement/waves-*`, tests (no UI)
- [x] Stage B: Measure mode at `?mode=measure` (lazy chunk 7.2 KB; waves normal visit 182.9 KB of 188; core precache 486.2; waves group 20.4 of 150 KB)
- [x] Stage C: prediction (4 questions, lazy chunk 2.7 KB) and theory page `/theory/waves/` (JS 134.9 KB, 16 checked formulas); waves normal visit 183.7 KB of 188; core precache 486.2; waves group 46.3 of 150 KB
- [x] Stage D: single-frame/axe specs, final checks (533 browser, 653 site, 298 engine tests), [PHASE_6D_SUMMARY.md](PHASE_6D_SUMMARY.md)
- [x] Merged to main (PR #18)

## Phase 6E: ripple tank, two-source interference

Closed form only, no grid solver, barriers or refraction (owner choice). Measure, prediction and theory would be 6F.

- [x] Stage A: validation note, engine and tests (no site changes)
- [x] Stage B: lab at `/lab/ripple/` (moving water and still pattern, probe), ADR-016; JS about 183 KB; ripple group 13.6 of 150 KB; core precache 487.4 (report above 490)
- [x] Stage C: browser, budget, offline, axe, one-frame, pseudo-RTL and cross-browser specs; [summary](PHASE_6E_SUMMARY.md)
- [x] Merged to main (PR #20)

## Phase 6F: ripple tank Measure, prediction and theory

- [x] Stage A: wavelength task, noise model and `lib/measurement/ripple-*` with tests (no UI); the reading is the antinodal line, not the brightest point
- [x] Stage B: Measure mode at `?mode=measure` (lazy chunk; ripple normal visit 183.4 KB of 190; ripple group 21.1 of 150 KB; core precache 487.4)
- [x] Stage C: prediction (4 questions) and theory page `/theory/ripple/` (13 checked formulas); ripple normal visit 184.4 KB of 190; ripple group 43.1 of 150 KB; core precache 487.4
- [x] Stage D: one-frame specs, final checks (601 browser, 704 site, 311 engine tests), [PHASE_6F_SUMMARY.md](PHASE_6F_SUMMARY.md)
- [x] Merged to main (PR #22)

## Phase 6G: Ohm's law and simple circuits

Steady DC, ideal source, one or two ohmic resistors (single, series, parallel); closed form and static (ADR-017, planned for Stage B). Measure, prediction and theory would be 6H.

- [x] Stage A: [validation/circuit.md](validation/circuit.md), engine `models/circuit.ts` and 14 tests (no site changes)
- [x] Stage B: lab at `/lab/circuit/` (SVG diagram, three layouts, controls, results, V against I graph that sets the voltage when tapped), [ADR-017](adr/ADR-017-static-lab.md), deferred group (11.2 of 150 KB); normal visit 180.7 KB of 190; core precache 488.2 KB (report above 490); `e2e/circuit.spec.ts`
- [x] Stage C: one-frame, axe light and dark, pseudo-RTL (diagram does not mirror), cross-browser and offline specs; first visit 503.1 KB (limit 650); core precache 488.2 KB, 1.8 KB below the report line; 626 browser, 714 site, 325 engine tests; [PHASE_6G_SUMMARY.md](PHASE_6G_SUMMARY.md)
- [x] Merged to main (PR #25)

## Phase 6H: circuit lab Measure, prediction and theory

One hidden resistor only (owner choice); no series or parallel task, projector, embed or locks. Theory page joins the circuit deferred group so core precache stays 488.2 KB.

- [x] Stage A: resistance task, meter model and `lib/measurement/circuit-*` with tests (no UI); the fit plots I against V so the noisy ammeter is on y; [measurement.md](validation/measurement.md); 731 site tests
- [x] Stage B: Measure mode at `?mode=measure` (lazy chunk 6.7 of 25 KB; circuit normal visit 181.0 KB of 190; circuit group 18.1 of 150 KB; core precache 488.2 KB, unchanged); `e2e/circuit-measure.spec.ts`; 738 site tests
- [x] Stage C: prediction (4 questions, static: lock in, then explanation; the diagram hides current, voltage and power until locked) and theory page `/theory/circuit/` (12 checked formulas, example 9 V, 47 Ω, 68 Ω); circuit normal visit 181.9 KB of 190; prediction chunk 2.7 of 25 KB; circuit group 35.6 of 150 KB (5 files); theory JS 134.9 of 150 KB; core precache 488.2 KB, unchanged; 766 site tests
- [x] Stage D: one-frame, pseudo-RTL and offline specs for the new views; review cover note covers six labs; final checks (661 browser, 766 site, 325 engine tests); core precache 488.3 KB (1.7 KB below the report line); [PHASE_6H_SUMMARY.md](PHASE_6H_SUMMARY.md)
- [x] Merged to main (PR #27)
