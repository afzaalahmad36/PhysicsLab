// A link to the same page in each locale this build has. Shown only in a test build: while English is
// the only real language there is nothing to choose (Phase 4B, Stage A).
import { LOCALES, TEST_BUILD, localePath, type Locale } from "./locale";

export function LanguagePicker({ locale, path, label }: { locale: Locale; path: string; label: string }) {
  if (!TEST_BUILD) return null;
  return (
    // i18n:TRANSLATOR: the names are each language's own and are not translated; the label is.
    <nav aria-label={label} data-testid="language-picker">
      <ul>
        {(Object.keys(LOCALES) as Locale[]).map((id) => (
          <li key={id}>
            <a
              href={localePath(id, path)}
              hrefLang={LOCALES[id].htmlLang}
              lang={LOCALES[id].htmlLang}
              aria-current={id === locale ? "true" : undefined}
            >
              {LOCALES[id].endonym}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
