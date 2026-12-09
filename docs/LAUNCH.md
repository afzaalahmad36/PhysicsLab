# Launch checklist

The site is a draft. This page lists what only the owner can do before it is public, and the exact steps
for the site address. `pnpm build` helps: once `SITE_URL` is a real address, it **fails** if any
`TODO-owner` or `TODO-verify` marker is left (`apps/site/scripts/check-placeholders.ts`). Until then the
check says it was skipped.

## Set the site address (`SITE_URL`)

1. Decide the domain (below) and write it in **one place**: `SITE_URL` in
   [`apps/site/src/lib/site.ts`](../apps/site/src/lib/site.ts). Use `https://`, the bare host, no trailing
   slash, and the root path (`https://example.org`, not `https://example.org/physics`: the site and its
   service worker assume `/`).
2. What it feeds (nothing else contains the address):

   | Where | How |
   |---|---|
   | Canonical links | `metadataBase` in `views/RootShell.tsx` turns each page's relative canonical path into a full address. |
   | Sitemap | `scripts/site-files.ts` writes `<loc>` entries to `out/sitemap.xml`. |
   | robots.txt | The same script writes its `Sitemap:` line. |
   | Web app manifest | Uses only `/` paths (`app/manifest.ts`), so it needs **no** change. Check that `start_url` and `scope` are right for the host's root. |

3. One existing test asserts the placeholder: `test/site-files.test.ts`, "uses a placeholder that cannot
   resolve until the owner sets the domain". It will fail once the address is real. Replace it with a check
   that the address starts with `https://` and does not end with `/`.
4. Fill in every marker the build then reports (it lists the files):
   - Contact: `footer.contact` and `about.contribute.contact` in `apps/site/src/lib/i18n/about.ts`
     (plain text now; make the address a link if you like, in `views/SiteFooter.tsx` and `views/AboutView.tsx`).
   - `SECURITY.md` and `CODE_OF_CONDUCT.md`: the contact lines.
   - `.github/ISSUE_TEMPLATE/config.yml`: the contact link.
   - Syllabus codes: `apps/site/src/content/syllabus.ts` (`TODO-verify`), from the official documents.
5. Run `pnpm review-packet` (the text changed), then `pnpm typecheck && pnpm lint && pnpm test && pnpm build`
   and `pnpm build:test && pnpm test:e2e`.
6. After the build, look at the output: `grep canonical apps/site/out/index.html` shows the real address;
   `apps/site/out/sitemap.xml` and `robots.txt` name it; `.invalid` appears nowhere
   (`grep -r "\.invalid" apps/site/out`: only the contact-link placeholder may remain until step 4 is done).
7. Deploy, then do the checks in [DEPLOY.md](DEPLOY.md) sections 4, 6 and 7 on the real address.

## Checklist

- [ ] **Name and trademark check.** The name "PhysicsLab" has not been checked. Search trademark registers
      and the web for conflicts before the domain is bought or the name is promoted (PLAN section 13).
- [ ] **Domain** chosen and registered; `SITE_URL` set as above.
- [ ] **HTTPS** works on the domain, with a valid certificate, and http redirects to https.
- [ ] **Headers verified on the host** (`curl -I`): [DEPLOY.md](DEPLOY.md) sections 3, 4 and 7, including
      `/about/` (same framing and cache rules as the other pages) and `/embed/*` framing.
- [ ] **Offline verified on a phone**: install from the real address, visit once, switch to flight mode,
      reopen every page ([DEPLOY.md](DEPLOY.md) section 6, [PILOT.md](PILOT.md)).
- [ ] **Outside physics review done.** Give the reviewer [REVIEW_PACKET.md](REVIEW_PACKET.md); fix what they
      find; record the reviewer and date in each theory page's header.
- [ ] **Syllabus codes filled** from the official syllabus documents, never guessed.
- [ ] **Contact addresses supplied** (footer, About page, `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue-template
      config). The build check enforces this.
- [ ] **Privacy note still true.** Re-read the About page's Privacy section against the host: it says nothing
      about the host's own logs beyond "a normal request"; confirm what the host keeps and say so if needed.
      Re-check it whenever analytics, storage or an outside file is added.
- [ ] **The "draft" wording removed only after the review**, and only for what was reviewed. It is in four
      places: each theory page's `reviewStatus` (the banner shows unless it reads "independently reviewed"),
      `theory.draftBanner` in `lib/i18n/theory.ts`, `footer.status` and `about.review.*` in
      `lib/i18n/about.ts`, and the Status line in `README.md`.
- [ ] Pilot done and its fixes made ([PILOT.md](PILOT.md)).
