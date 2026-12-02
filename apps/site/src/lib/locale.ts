// Which locales exist, and where their pages live. English stays at the current URLs; every other
// locale lives under its own path segment (/xx-rtl/lab/pendulum/). Phase 4B, Stage A.

/** "xx-rtl" is the pseudo-locale for layout tests: it exists only in a test build. */
export type Locale = "en" | "xx-rtl";

export interface LocaleInfo {
  /** The path segment; absent for English, which has none. */
  segment: string | null;
  /** The `lang` attribute. The pseudo-locale uses ar-XB, Android's pseudo-RTL tag, so that it is a valid tag. */
  htmlLang: string;
  dir: "ltr" | "rtl";
  /** How the picker names it: always in its own words, never translated. */
  endonym: string;
}

export const LOCALES: Record<Locale, LocaleInfo> = {
  en: { segment: null, htmlLang: "en", dir: "ltr", endonym: "English" },
  "xx-rtl": { segment: "xx-rtl", htmlLang: "ar-XB", dir: "rtl", endonym: "xx-RTL (pseudo)" },
};

/**
 * A test build (`pnpm build:test`) also emits the pseudo-locale and shows the language picker.
 * The production build emits English only. Next inlines this at build time.
 */
export const TEST_BUILD = process.env.NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD === "1";

/** The locales this build emits under a path segment. Empty in production. */
export const nonEnglishLocales = (): Exclude<Locale, "en">[] => (TEST_BUILD ? ["xx-rtl"] : []);

export const isLocale = (value: string): value is Locale => value in LOCALES;

/** The URL path of a page in a locale; `path` starts and ends with "/" (or is "/"). */
export const localePath = (locale: Locale, path: string): string => {
  const { segment } = LOCALES[locale];
  return segment === null ? path : `/${segment}${path}`;
};
