# ADR-016: A wave field is drawn as a small image, scaled up

Status: accepted (Phase 6E).

## Context

The ripple tank shows a value at every point of an area and animates it. It must work on low-end Android
phones, with Canvas 2D only (ADR-002). The field has a closed form (docs/validation/ripple.md).

## Decision

- The field is computed on a **320 × 120 grid** (38,400 cells of 2.5 mm: a tank 80 cm × 30 cm, of which a narrow screen shows the middle), written to `ImageData`, and scaled up by
  `drawImage` with the browser's smoothing.
- The two time-independent parts, P and Q, are computed once per change of the waves. A frame is then
  `P cos ωt − Q sin ωt` and a colour per cell. Moving the probe recomputes nothing.
- Colour saturates close to the sources, so that the weaker waves far away still show.
- Lines (nodal hyperbolas), sources and probe are drawn over the image at full resolution.
- `?debug=1` shows the time for the field and for a frame.

## Consequences

- Sharpness is limited: a 1 cm wavelength has 4 cells, the fewest the controls allow.
- No Web Worker and no WebGL. If a frame costs more than about 16 ms on a target phone, lower the grid
  first.
