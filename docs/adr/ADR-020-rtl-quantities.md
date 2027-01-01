# ADR-020: Values, units and formulas in right-to-left text

Status: accepted (Phase 7A Stage C). Applies to every right-to-left locale; only the pseudo-locale exists today.

## Problem

Inside an Urdu sentence a browser draws "15.9 m" as "m 15.9", and "-3.20" alone as "3.20-". The browser follows the
Unicode rules; it cannot know that a number and its unit belong together.

## Decision

1. **Digits stay Latin with a decimal dot**, as already ruled in [I18N.md](../I18N.md). Units and symbols (m/s, g, θ)
   stay Latin too.
2. **Each left-to-right run of a finished message is isolated** with two invisible Unicode marks (`lib/i18n/isolate.ts`).
   Both lookups do it (`createT` in the browser, `forLocale` at build time), so a translator writes the number, then the
   unit, and adds no marks. Sentence punctuation stays outside the run.
3. **Theory text** in a right-to-left script gets the same treatment when it is built. Formulas were left to right
   already.
4. **Table cells and number boxes** are left to right, with the digits lined up on the right.
5. **CSV files hold no marks**: `csvText` removes them.

English loads none of this code and its text is unchanged. The code is bundled into each right-to-left language's own
file, so it is not in the English install, where it took the core precache from 488.3 to 489.5 KB. The pseudo-locale's file is
now left out of production builds as well. Core precache after this stage: 487.8 KB.

## Options not chosen

| Option | Why not |
|---|---|
| Ask translators to add marks | Invisible characters in several hundred strings, easy to lose and hard to review |
| Wrap each value in an HTML element | Does not work in canvas text, labels for screen readers or menus |
| Urdu digits | Ruled out earlier. Graphs, formulas and instruments would still show Latin digits |

## Limits

- An equation that mixes an Urdu word with symbols ("g = 4π² / slope") reads from right to left in pieces. Translators
  should use a symbol there, or put the words outside the equation.
- Two quantities joined by a Latin comma stay one left-to-right run. Use the Urdu comma (،) between them.
- Measured in Chrome with sample Urdu. Not read by a fluent reader, and not tried with a screen reader.

## Tests

`test/isolate.test.ts` (what is isolated, CSV, theory text) and `e2e/pseudo-rtl.spec.ts` (the order in which characters
are really drawn, negative numbers in a table, number boxes).
