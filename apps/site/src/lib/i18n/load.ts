// Puts a locale's strings in force in this browser tab. Called only from pages of a non-English locale
// (through LocaleGate), so English bundles never contain this file or any catalog but their own.
// i18n:TRANSLATOR: a real locale adds its catalog file here, loaded with `import()`, one per locale.
import { LOCALES, type Locale } from "../locale";
import { active } from "./active";

export async function loadLocale(locale: Locale): Promise<void> {
  if (LOCALES[locale].dir === "rtl") {
    active.finish = (await import("./isolate")).isolateLtr;
  }
  if (locale === "xx-rtl") {
    active.transform = (await import("./pseudo")).pseudoTemplate;
  }
}
