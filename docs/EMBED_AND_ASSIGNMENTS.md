# Embed pages and assignment links (Phase 4B, Stage C)

No student data is created, stored or sent. There is no backend, no cookie, no analytics. A link
carries the setup; that is all.

## Embed pages

`/embed/projectile/` and `/embed/pendulum/`: the lab without the site around it (one small heading, the
lab, and "Open in PhysicsLab", which opens the full lab with the setup the student has now). They take the
same link keys as the labs, so modes, prediction locks, Measure's hidden truth, the projector view and
assignment locks all behave as in the lab. They are English only, not indexed, and out of the sitemap.

```html
<iframe src="https://YOUR-DOMAIN/embed/pendulum/?mode=free" title="Simple pendulum: PhysicsLab"
        width="100%" height="720" style="border:0" loading="lazy"></iframe>
```

### Framing headers (`apps/site/public/_headers`)

| Pages | Headers |
|---|---|
| `/`, `/lab/*`, `/theory/*`, `/teacher/*`, `/offline/*`, `/404.html` | `X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'` |
| `/embed/*` | `Content-Security-Policy: frame-ancestors *`, and no `X-Frame-Options` |
| Everything else (assets, the manifest, the worker) | Not framing-protected; they are not pages |

Rules that match a path add their headers, so these are listed by page, not as a catch-all that `/embed/*`
would have to undo. `test/site-files.test.ts` finds every page under `src/app/(en)` and checks its headers; a
new page without a line in `_headers` fails it. A page added under a new locale path needs its own lines.

**The owner must verify on the host** (the test server does not read `_headers`): see DEPLOY.md section 7.

## Assignment links

Keys, parsed as untrusted input (unknown names and bad values ignored, numbers clamped):

| Key | Meaning |
|---|---|
| `mode=guided` or `free` or `advanced` | As today (`advanced` is the pendulum's) |
| `speedMps=40`, `lengthM=2`, ... | A starting value (every parameter has a key) |
| `lock=speedMps,angleDeg` | Those parameters are read-only and labelled "Set by your teacher". Only names of that lab's parameters count |
| `question=2` | Start the second prediction question (Guided mode). Wraps past the last, like "Next" |
| `challenge=target-40` | Open that challenge (projectile; existing key) |
| `view=projector` | Open the projector view |

- A lock holds in the controls, in the projector view's arrow keys and in `setParam`, and survives edits to
  other values (the lab writes `lock` back). A question or challenge sets its own starting setup, and a
  challenge still limits each parameter.
- **It is not assessment.** A student can edit the link, so a lock sets a class up; it proves nothing.
- Nothing is stored: not in the browser, not on a server.

## The builder: `/teacher/`

A form: lab, mode, starting values (clamped), locks, an optional question or challenge, projector view.
It shows the link, the HTML to embed, a copy button for each, and a preview (an embed page in a frame,
loaded when asked for). It writes the link with the lab's own serializer, and a unit test opens the link
with the lab's own parser. The address is the page's own (`window.location.origin`), never a typed or
invented one. English only.

## Sizes

The teacher page is its own client page: about 159 KB JavaScript, held to the labs' 190 KB limit (no budget
was set for it; the owner may set a different one). It carries question and challenge keys, not the
engine (`lib/assignment/choices.ts`, kept equal to the labs' own by a test).

## Known limits

- Not tried on a real teacher's site, a learning platform, or inside another browser's iframe rules.
  Third-party iframes may have their own storage and service-worker rules in some browsers (**verify**).
- The two lab pages and their embed pages carry separate copies of the lab code (the bundler does not
  share a module used by exactly two routes): about 27 KB more in the offline copy.
