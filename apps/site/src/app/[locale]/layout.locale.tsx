// Root layout of every non-English locale. A production build emits none of these pages.
import type { ReactNode } from "react";
import { generateLocaleParams, localeOf, type LocaleProps } from "../../lib/locale-params";
import { RootShell, rootViewport } from "../../views/RootShell";
import { rootMetadata } from "../../views/RootShell";
import "../globals.css";

export const dynamicParams = false;
export const generateStaticParams = generateLocaleParams;
export const viewport = rootViewport;

export async function generateMetadata({ params }: LocaleProps) {
  return rootMetadata(await localeOf(params));
}

export default async function RootLayout({
  children,
  params,
}: LocaleProps & { children: ReactNode }) {
  return <RootShell locale={await localeOf(params)}>{children}</RootShell>;
}
