import type { MetadataRoute } from "next";
import { t } from "../lib/i18n";
import { siteT } from "../lib/i18n/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: t("app.title"),
    short_name: t("app.title"),
    description: siteT("site.description"),
    start_url: "/",
    scope: "/",
    display: "standalone",
    // The dark theme's page colour (globals.css): navy, the family of the instrument screen.
    background_color: "#0a1020",
    theme_color: "#0a1020",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
