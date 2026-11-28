# ADR-002: 2D rendering first

Status: accepted.

## Context

Projectile motion and the simple pendulum are planar problems. 3D costs bundle size, battery,
accessibility and development time (PLAN, "What changed from v1").

## Decision

Canvas 2D for the scene with SVG overlays for vectors and labels. No Three.js in the MVP.

## Consequences

- Fits low-end phones and the performance budgets.
- Renderers read simulation state only, so a 3D renderer can be added later without engine changes.
- Revisit for orbits, rotation and fields (PLAN §3.2).
