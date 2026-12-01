// Scaffold only: English catalogs. Locale selection arrives with the first second language.
import { en } from "./en";

export type MessageKey = keyof typeof en;
export type MessageValues = Record<string, string | number>;

/**
 * A lookup that fills `{name}` placeholders. Pages with many strings of their own make their own
 * catalog, so those strings are not bundled into the lab.
 */
export function createT<Catalog extends Record<string, string>>(catalog: Catalog) {
  return (key: keyof Catalog & string, values: MessageValues = {}): string =>
    (catalog[key] as string).replace(/\{(\w+)\}/g, (match, name: string) =>
      String(values[name] ?? match),
    );
}

export const t = createT(en);
