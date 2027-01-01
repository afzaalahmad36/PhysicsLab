// Puts a locale's strings in force in this browser tab. Called only from pages of a non-English locale
// (through LocaleGate), so English bundles never contain this file or any catalog but their own.
// i18n:TRANSLATOR: a real locale adds its catalog file here, loaded with `import()`, one per locale.
// A right-to-left one re-exports `isolateLtr` from that file and sets `active.finish` (ADR-020), so that the code
// travels with the language and not with the English install.
import { TEST_BUILD, type Locale } from "../locale";
import { active } from "./active";

export async function loadLocale(locale: Locale): Promise<void> {
  // The pseudo-locale has no pages in a production build, so its file is left out of it.
  if (TEST_BUILD && locale === "xx-rtl") {
    const pseudo = await import("./pseudo");
    active.transform = pseudo.pseudoTemplate;
    active.finish = pseudo.isolateLtr;
  }
}
