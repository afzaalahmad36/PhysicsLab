// Route parameters for the pages under /[locale]. Only locales this build emits are valid (none in
// production), and anything else is a 404 because `dynamicParams` is false.
import { notFound } from "next/navigation";
import { isLocale, nonEnglishLocales, type Locale } from "./locale";

export const generateLocaleParams = () => nonEnglishLocales().map((locale) => ({ locale }));

export async function localeOf(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale) || locale === "en") notFound();
  return locale;
}

export type LocaleProps = { params: Promise<{ locale: string }> };
