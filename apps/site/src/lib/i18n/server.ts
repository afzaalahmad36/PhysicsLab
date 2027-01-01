// Strings for server-rendered pages (home, theory, offline, the headings around a lab). The browser
// uses `active`; a server renders several pages in one process, so it must never share a "current
// locale": it asks for a locale explicitly instead.
import { LOCALES, type Locale } from "../locale";
import type { MessageValues } from "./create";
import { isolateLtr } from "./isolate";
import { pseudoTemplate } from "./pseudo";

type Lookup<Key extends string> = (key: Key, values?: MessageValues) => string;

/** Asking a lookup for its template: every placeholder is answered with itself. */
const keepPlaceholders = new Proxy<MessageValues>({}, { get: (_, name) => `{${String(name)}}` });

/**
 * `t` for a locale. English is `t` itself. A real locale will read its catalog here; for now the only
 * other locale is the test pseudo-locale, made from the English template.
 */
export function forLocale<Key extends string>(t: Lookup<Key>, locale: Locale): Lookup<Key> {
  if (locale === "en") return t;
  const finish = LOCALES[locale].dir === "rtl" ? isolateLtr : (text: string) => text;
  return (key, values = {}) =>
    finish(
      pseudoTemplate(t(key, keepPlaceholders)).replace(/\{(\w+)\}/g, (match, name: string) =>
        String(values[name] ?? match),
      ),
    );
}
