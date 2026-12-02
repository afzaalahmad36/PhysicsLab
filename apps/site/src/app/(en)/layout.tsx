import type { ReactNode } from "react";
import { RootShell, rootMetadata, rootViewport } from "../../views/RootShell";
import "../globals.css";

export const metadata = rootMetadata("en");
export const viewport = rootViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>;
}
