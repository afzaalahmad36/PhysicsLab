import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { t } from "../lib/i18n";
import { siteT } from "../lib/i18n/site";
import { SITE_URL } from "../lib/site";
import { SW_REGISTER_SCRIPT } from "../lib/sw-register";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: t("app.title"),
  description: siteT("site.description"),
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        {children}
        {process.env.NODE_ENV === "production" && (
          <script dangerouslySetInnerHTML={{ __html: SW_REGISTER_SCRIPT }} />
        )}
      </body>
    </html>
  );
}
