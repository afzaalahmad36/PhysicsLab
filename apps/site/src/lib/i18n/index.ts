// Scaffold only: English catalogs. Locale selection arrives with the first second language.
import { createT } from "./create";
import { en } from "./en";

export { createT, type MessageValues } from "./create";
export type MessageKey = keyof typeof en;

export const t = createT("en", en);
