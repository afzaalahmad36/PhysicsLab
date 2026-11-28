// Scaffold only: English catalog. Locale selection arrives with the first second language.
import { en } from "./en";

export type MessageKey = keyof typeof en;

/** Looks up a message and fills its `{name}` placeholders. */
export function t(key: MessageKey, values: Record<string, string | number> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match));
}
