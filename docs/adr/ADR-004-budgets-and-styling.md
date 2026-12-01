# ADR-004: Revised JavaScript budgets and plain CSS modules

Status: accepted (product owner decision).

## Context

PLAN §9.1 sets < 30 KB gzip JS for theory pages and < 200 KB for lab pages, assuming Astro.
With Next.js (ADR-001), a page with no client code of ours already loads about 135 KB gzip of
React and Next runtime (measured on the Phase 0 not-found page).

PLAN §5.1 also lists Tailwind and shadcn/ui for the lab UI.

## Decision

- Theory page: **< 150 KB** gzip JS. Revisit when theory pages are built (Phase 2).
- Lab page: **< 200 KB** gzip JS in total, counting lazy chunks the page can load.
- Styling: **plain CSS modules** with native form controls. No Tailwind or shadcn/ui. This is a
  deliberate deviation from PLAN §5.1.

## Consequences

- Only about 65 KB of the lab budget is available for our code and libraries.
- If the lab page goes over 190 KB, lazy-load the table view and ghost trace before changing the
  budget.
- Accessibility that shadcn/ui primitives would provide (labels, keyboard support, focus) must
  come from native elements and be checked with axe.
