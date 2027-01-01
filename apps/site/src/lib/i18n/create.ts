// Apart from the catalogs, so a page can make its own lookup without downloading another's strings.
import { active } from "./active";

export type MessageValues = Record<string, string | number>;

/**
 * A lookup that fills `{name}` placeholders. Pages with many strings of their own make their own
 * catalog, so those strings are not bundled into the lab. `name` is the catalog's file name: a locale's
 * messages are stored under it. A message is always one string with its placeholders: never join
 * translated fragments in code (word order differs between languages).
 */
export function createT<Catalog extends Record<string, string>>(name: string, catalog: Catalog) {
  const lookup = (key: keyof Catalog & string, values: MessageValues = {}): string => {
    const template = active.messages?.[name]?.[key] ?? (catalog[key] as string);
    const text = (active.transform?.(template) ?? template).replace(/\{(\w+)\}/g, (match, placeholder: string) =>
      String(values[placeholder] ?? match),
    );
    return active.finish?.(text) ?? text;
  };
  return Object.assign(lookup, { catalog: name });
}
