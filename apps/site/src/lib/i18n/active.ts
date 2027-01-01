// The strings in use in this browser tab. English needs neither field. A real locale will set
// `messages` (its catalog, loaded on demand); the test pseudo-locale sets `transform`.
// Browser only: server pages never touch this, they pass the locale explicitly (see server.ts).

/**
 * A locale's messages: catalog name, then key. Two catalogs may use one key for different text ("table.title"), so
 * a key alone is not enough. A catalog that includes `common` in English includes the translated `common` here too.
 */
export type Messages = Readonly<Record<string, Readonly<Record<string, string>>>>;

export interface ActiveLocale {
  messages?: Messages;
  /** Rewrites a message template (placeholders such as {n} still in it) before values are filled in. */
  transform?: (template: string) => string;
  /** Rewrites a finished message, values included: right-to-left locales isolate quantities (isolate.ts). */
  finish?: (text: string) => string;
}

export const active: ActiveLocale = {};
