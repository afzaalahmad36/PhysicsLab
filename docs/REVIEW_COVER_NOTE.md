# Physics review: cover note

For the physics teacher or lecturer who reviews PhysicsLab. Nothing here has had an independent review yet.
You do not need to run the app, install anything or read code.

## What to read

Open [REVIEW_PACKET.md](REVIEW_PACKET.md). It holds every question, answer, explanation, message and theory page a
student sees, for all five labs, with the numbers filled in. About 2,800 lines; sections 1 and 4 matter most.
The notes under `docs/validation/` show where each formula comes from. Read them when a number looks wrong.
[PILOT.md](PILOT.md) section (d) has the older tick list for the first two labs; this note covers all five.

## What we ask

1. Is each formula, statement and explanation correct for secondary level (Pakistan: Punjab, federal, Cambridge)?
2. Is the wording clear to a 15 to 17 year old, and free of claims that are true only under a hidden assumption?
3. Does each page state the assumptions it needs?

Report errors as: file, item, what is wrong, suggested fix. Say what you did not review. You may stay unnamed.
We write your name and the date into a page only after you agree.

## What to check, lab by lab

| Lab | Theory page | Validation note | Look hardest at |
|---|---|---|---|
| Projectile | `theory/projectile` | `projectile.md` | No air resistance and flat landing level are stated. Launch height gives a flight time with a square root. The "heavier ball" answer is conceptual (equal for all masses). Three challenges and their goals. |
| Pendulum | `theory/pendulum` | `pendulum.md` | The model is a rod, not a string, so it works past 90°. The small-angle table. The damped solution. In Measure, a 60° swing gives g about 13% low (a deliberate teaching point). Two misconception answers (forces at the lowest point and at the end of a swing) are standard physics that the notes do not derive: check them first. |
| Spring-mass | `theory/spring-mass` | `spring-mass.md` | Hooke's law at any extension. The three damping regimes and their conditions. Period T = 2π√(m/k), independent of amplitude. Energy statements. Reference list. |
| Waves on a string | `theory/waves` | `waves.md` | Small-slope assumption. v = √(T/μ). v = fλ. Standing wave from two opposite waves. Harmonics of a string fixed at both ends (nodes, fₙ = n·v/2L). The four prediction answers. |
| Ripple tank | `theory/ripple` | `ripple.md` | Two coherent point sources, closed form, no reflection or damping. Path difference: antinodal lines at Δ = mλ, nodal at (m + ½)λ, only where |Δ| is less than the source spacing d. The lines are hyperbolas. The school formula x = mλL/d is a far-field approximation (2.5% low at d = 10 cm, 8.4% at d = 5 cm): check that the page says so. Amplitude falls as 1/√r outside a 5 mm core (marked "verify" in the note: please confirm it is acceptable for a surface wave). In Measure, the reading is the antinodal line, not the brightest point. |

A sixth lab, **Ohm's law and circuits** (`docs/validation/circuit.md`), has no theory page, questions or Measure mode yet, so
there is little in the packet to read for it: check its page text in section 3 and the note.

## Items that need a person, not a check

- **Syllabus tags** in `apps/site/src/content/syllabus.ts` are placeholders. We did not invent real codes. Please
  supply or confirm them.
- **References** marked "verify" in each theory page and validation note need a real edition, chapter and page.
- **Measure mode** in every lab has a hidden true value, simulated instrument noise and a fit. Check that the task
  wording, the instrument limits and the end-of-task explanation of the error are physically honest. Formulas are in
  `docs/validation/measurement.md`.

## Record

```
Reviewer: ____ (role, institution)   Date: ____   Packet version (commit): ____
Labs reviewed: ____   Errors found (file, item, what, suggested fix): ____
Not reviewed: ____   Agrees to be named as reviewer: yes / no
```
