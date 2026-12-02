// The 404 page. Needed because there are two root layouts (English, and /[locale]), so no single
// layout can wrap it. Next.js marks this file convention experimental (next.config.ts).
import "./globals.css";
import { RootShell } from "../views/RootShell";
import { siteTFor } from "../views/shared";

export default function GlobalNotFound() {
  return (
    <RootShell locale="en">
      <main>
        <h1>{siteTFor("en")("notfound.title")}</h1>
        <p>
          <a href="/">{siteTFor("en")("notfound.home")}</a>
        </p>
      </main>
    </RootShell>
  );
}
