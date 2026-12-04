// The <html> and <body> of every page. Both root layouts (English at the root, other locales under
// /[locale]) use it, so `lang`, `dir` and the worker registration are set in one place.
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { LOCALES, type Locale } from "../lib/locale";
import { SITE_URL } from "../lib/site";
import { SW_REGISTER_SCRIPT } from "../lib/sw-register";
import { siteTFor, tFor } from "./shared";

export const rootMetadata = (locale: Locale): Metadata => ({
  metadataBase: new URL(SITE_URL),
  title: tFor(locale)("app.title"),
  description: siteTFor(locale)("site.description"),
});
export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // The browser's own bar takes the page colour of the theme in use (globals.css, --bg).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef3fb" },
    { media: "(prefers-color-scheme: dark)", color: "#080e1c" },
  ],
};

export function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const { htmlLang, dir } = LOCALES[locale];
  return (
    <html lang={htmlLang} dir={dir}>
      <body>
        {children}
        {process.env.NODE_ENV === "production" && (
          <script dangerouslySetInnerHTML={{ __html: SW_REGISTER_SCRIPT }} />
        )}
      </body>
    </html>
  );
}
