# ADR-015: Deferred labs, cached on their first online visit

Status: accepted (product owner decision, Phase 6C: waves need a caching strategy, not a higher ceiling; cap of
150 KB gzip per deferred lab).

**Amended by [ADR-018](ADR-018-urdu-offline-storage.md) (Phase 7A):** a first-ever visit straight to a deferred lab now
saves it, and an update fetches again every group the student had. "An update" below describes the earlier behaviour.

## Problem

The precache is 485.7 KB gzip of a final 500 KB ceiling (ADR-010), with 14.3 KB left. A waves lab needs far more,
and the owner will not raise the ceiling again.

## Decision

The worker's files fall into two kinds:

- **Core:** fetched when the worker installs, as before. Every page and file that is not a deferred lab's.
- **Deferred group, one per lab:** the lab's pages and the build files that only those pages use (directly or
  through other files, lazy chunks included). **Not fetched at install.**

A deferred lab is declared in `scripts/precache.ts` (`DEFERRED_LABS`, a name and the page paths it owns). The build
works out the rest: a file belongs to a lab only if it is reachable from that lab's pages and from no core page.
A file two deferred labs use is not owned by either and stays in core.

**Filling.** A navigation to one of a deferred lab's pages, online, makes the worker fetch every file of the
group that is not yet in its cache (`cache: "reload"`), in the background, after the page itself is served. Any
page of the lab fills the whole group (the lab page and its theory page). A failed file is skipped and the next
visit fetches what is still missing; a group is never marked complete. The page loads from the network as for
any visit.

**Serving.** The group's files are served cache-first like core files. Offline, a deferred lab that was
never visited shows the offline page, as any unsaved page does.

**An update.** A new worker version has a new cache without the group. The group returns on the next online
visit to the lab; offline users keep nothing of it until then. The worker does not refill on activation,
because work inside `activate` holds up every page request until it ends.

## Limits

Gzip level 9, 1 KB = 1000 bytes.

| What | Limit |
|---|---|
| Core precache | 500 KB, final (ADR-010); stop and report above 490 |
| Each deferred lab's group | **150 KB** |
| Worker `sw.js` | 8 KB (unchanged) |

`e2e/offline.spec.ts` computes both and fails above either cap. The home page, the header link and the offline
page's lab list belong to core and grow it a little for each new lab.

## What is tested

A copy of the export with the spring lab declared deferred (no real lab is deferred yet): the install does not
hold its files, a visit fills them all, the lab, its Measure mode, its prediction and its theory page then work
with the server stopped, a lab never visited shows the offline page, and a file that failed is fetched on the
next visit. `test/precache-deferred.test.ts` covers the split itself.

## Not decided

Showing the student that a lab is available offline once visited, or a "save for offline" control. Not built.
