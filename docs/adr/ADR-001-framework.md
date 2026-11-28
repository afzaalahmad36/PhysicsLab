# ADR-001: Next.js static export

Status: accepted (product owner decision).

## Context

PLAN §5.1 recommends Astro with React islands and names Next.js with `output: 'export'` as the
alternative.

## Decision

Next.js App Router with `output: 'export'`. No Astro.

## Consequences

- One framework for content and labs; output is plain static files with no server.
- No server-only Next.js features (route handlers needing a server, middleware, image optimisation).
- Every page ships the React runtime, so the PLAN §9.1 budget of < 30 KB gzip JS for theory pages
  is not expected to be achievable. The budget must be revisited before Phase 2. The lab-page
  budget (< 200 KB gzip) still applies.
- The repository layout in PLAN §7.2 holds, with `apps/site` being a Next.js app.
