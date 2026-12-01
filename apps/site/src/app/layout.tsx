import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { t } from "../lib/i18n";
import "./globals.css";

export const metadata: Metadata = { title: t("app.title") };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>{children}</body>
    </html>
  );
}
