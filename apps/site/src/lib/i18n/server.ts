// Strings for server-rendered pages (home, theory, offline, the headings around a lab). The browser
// uses `active`; a server renders several pages in one process, so it must never share a "current
// locale": it asks for a locale explicitly instead.
import { LOCALES, type Locale } from "../locale";
import type { Messages } from "./active";
import type { MessageValues } from "./create";
import { isolateLtr } from "./isolate";
import { pseudoTemplate } from "./pseudo";

type Lookup<Key extends string> = (key: Key, values?: MessageValues) => string;

/** i18n:TRANSLATOR: a real locale's messages for the pages built on the server, by catalog, go here. */
export const serverMessages: Partial<Record<Locale, Messages>> = {};

/** Asking a lookup for its template: every placeholder is answered with itself. */
const keepPlaceholders = new Proxy<MessageValues>({}, { get: (_, name) => `{${String(name)}}` });

/**
 * `t` for a locale. English is `t` itself. Another locale uses its own message from the same catalog, or the English
 * one if it has none. The test pseudo-locale is made from the English template.
 */
export function forLocale<Key extends string>(t: Lookup<Key> & { catalog: string }, locale: Locale): Lookup<Key> {
  if (locale === "en") return t;
  const finish = LOCALES[locale].dir === "rtl" ? isolateLtr : (text: string) => text;
  const template = (key: Key) => {
    const own = serverMessages[locale]?.[t.catalog]?.[key];
    if (own !== undefined) return own;
    const english = t(key, keepPlaceholders);
    return locale === "xx-rtl" ? pseudoTemplate(english) : english;
  };
  return (key, values = {}) =>
    finish(
      template(key).replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match)),
    );
}
