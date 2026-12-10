# ADR-014: Embeds are not precached; header links wrap on phones

Status: accepted (product owner instruction, Phase 6B Stage 0). Amends ADR-010 on what the precache holds.

## Precache

`/embed/*` pages and their route files are left out of the service worker's precache. An embed sits in another
site's page, which is online.

- Offline, an embed address shows the offline page like any unsaved page.
- The preview in `/teacher/` is an embed in a frame, so it no longer works offline. The link builder does.
- Labs, theory pages and locked assignment links work offline as before.

| Precache (gzip) | KB | Files |
|---|---|---|
| `main` after 6A | 457.6 | 54 |
| Without embeds | 452.1 | 52 |

With the Phase 6B content (about 31 KB, from the pendulum's equivalents) the estimate was 483 KB, over the
460 KB ceiling. The owner raised it to 500 KB (ADR-010, amendment).

## Header

Below 48 rem the header links wrap onto a second row instead of scrolling sideways, with narrower padding.
CSS only: 6 bytes gzip more, no JavaScript. On a 360 px phone the header is now 140 px tall (two link rows).

## The spring lab's question starts on a button press

Added in Phase 6B Stage B. On a first, bare visit the projectile and pendulum labs open a prediction question by
themselves. **The spring lab does not**: Guided mode shows a "Start a prediction" button. This is a known
difference between the labs.

The reason is bytes. A question on the bare visit would add its 2.8 KB chunk to the normal visit: about
188.8 KB instead of 186.0, past the owner's 188 KB stop line for this lab.
