// The 404 page. Needed because there are two root layouts (English, and /[locale]), so no single
// layout can wrap it. Next.js marks this file convention experimental (next.config.ts).
import "./globals.css";
import { RootShell } from "../views/RootShell";
import { pageTitle, siteTFor } from "../views/shared";
import { SiteFooter } from "../views/SiteFooter";
import { SiteHeader } from "../views/SiteHeader";

export const metadata = { title: pageTitle("en", siteTFor("en")("notfound.title")) };

export default function GlobalNotFound() {
  return (
    <RootShell locale="en">
      <SiteHeader locale="en" />
      <main className="narrow">
        <h1>{siteTFor("en")("notfound.title")}</h1>
        <p>{siteTFor("en")("notfound.body")}</p>
        <p>
          <a className="button primary" href="/">
            {siteTFor("en")("notfound.home")}
          </a>
        </p>
      </main>
      <SiteFooter locale="en" />
    </RootShell>
  );
}
