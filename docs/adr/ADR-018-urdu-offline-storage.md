# ADR-018: Urdu is saved on the first visit to an Urdu page

Status: accepted (product owner decision, Phase 7A). Answers the "next-locale decision" that
[ADR-010](ADR-010-precache-ceiling.md) left open, and extends [ADR-015](ADR-015-deferred-labs.md). Built in Phase 7A
Stage A and tested with the pseudo-locale; there is no Urdu locale yet (see "As built").

## Problem

The core precache is 488.3 KB. Work stops at 490 KB and the ceiling of 500 KB is final. Urdu for two labs does not fit.

Measured on the Phase 5H build, gzip level 9, 1 KB = 1000 bytes. There is no Urdu text yet, so its size is estimated
by replacing each English letter with an Arabic-script letter (two bytes instead of one). Real Urdu will differ.

| Part (projectile and pendulum only) | English | Urdu, estimate |
|---|---|---|
| Home, two labs, About, offline page (HTML) | 23.8 KB | 28.7 KB |
| Two theory pages (HTML) | 38.7 KB | 41.1 KB |
| Text the labs load in the browser (383 strings) | 8.6 KB | 10.8 KB |
| **Total, without a font** | 71.1 KB | **80.6 KB** |

With the pseudo-locale standing in for Urdu, putting these pages in the core gives 556.7 KB.

## What the measurements also showed

1. **A first-ever visit straight to a deferred lab does not save it.** The worker does not exist yet when that page is
   requested, so it never sees the visit. Checked in Chrome: after a first visit to `/lab/waves/` the cache held the 55
   core files and not the waves page. A second online visit saves it. This affects waves, ripple and circuit today.
   It would affect most Urdu students, who will arrive from a shared link.
2. **Every site update drops the saved groups** until the next online visit (ADR-015 accepts this). For Urdu that
   means the whole language disappears offline after an update.
3. **The locale's text file lands in the core**, because the English labs' code names it (`LocaleGate`). For Urdu this
   alone would take the core to about 499 KB.

## Decision

1. **One deferred group for Urdu**, holding every page under `/ur/` and the Urdu text file. It is saved on the first
   online visit to any Urdu page. English visitors download none of it. Cap: the existing **150 KB** per group,
   including a web font if one is chosen (next stage).
2. **The Urdu text file is assigned to the group by name**, not by what refers to it. A test fails if any Urdu file is
   in the core.
3. **The first visit counts.** While it installs, and after the core is saved, the worker looks at which pages are open
   and saves their groups too. A failure there does not fail the install.
4. **An update keeps what the student had.** While it installs, the new worker also fetches each group the old cache
   holds. The fetch happens before activation, so it does not hold up page requests (the reason ADR-015 gave for not
   refilling).
5. **Offline, an unsaved Urdu page shows the Urdu offline page** if it is saved, otherwise the English one.

Points 3 and 4 apply to waves, ripple and circuit as well, and fix them.

## What it costs

- An Urdu student's first visit downloads the core (488 KB) and the Urdu group (about 81 KB, more with a font): about
  570 KB. The core is still needed: the engine, the labs' code and the styles are shared.
- After each update, a student downloads again the core and every group they had saved. Today only the core comes back.
- `sw.js` grows a little (3.6 KB now, cap 8 KB). The core must stay at or below 490 KB.

## Options not chosen

| Option | Why not |
|---|---|
| Raise the ceiling | Final by owner decision. Every English visitor would pay for Urdu. |
| One group per Urdu page | Smaller downloads, but a student who opened only the lab would lose its theory page offline. |
| A separate core for Urdu visitors | Saves the English pages' HTML only, and needs two install lists and a way to switch language. |
| Leave Urdu theory pages online only | Halves the group, but breaks "works offline" for the pages students revise from. |

## Limit of this decision

It covers Urdu for **projectile and pendulum**. With all six labs in a second language the split stops working: a file
used by both the waves group and the Urdu group goes to the core, which was 549.2 KB in a trial. Urdu for a deferred
lab needs a new decision first.

## As built

- `scripts/sw-template.js`: `saveGroups` runs in the install after the core is saved. It waits at most 20 s, so a slow
  connection does not hold up the core. What is still missing then is fetched on the next online visit.
- `scripts/precache.ts`: `deferredLocale(segment, catalogMarker)` describes a language. The marker is text found only
  in its catalog file; the build stops if no file holds it. **When `ur` is added to `LOCALES`, add
  `deferredLocale("ur", ...)` to `DEFERRED_LABS`.** The production worker has no language group until then.
- Measured: core 488.3 KB, unchanged. `sw.js` 4.3 KB (3.6 before), cap 8. A first-ever visit to waves, ripple or
  circuits now downloads 539.1, 535.9 or 528.3 KB, page and worker together (506.3, 507.0 and 504.4 before), because
  it now saves the whole lab.
- Tests (`e2e/offline.spec.ts`, `test/precache-deferred.test.ts`): a first-ever visit straight to a deferred page saves
  that group and no other; a group file that fails or never arrives does not stop the install; an update keeps the
  saved groups; a language stays out of the core, is saved whole and shows its own offline page.
