// The parts of a Measure mode query string that every experiment has.
const SEED = /^\d{1,10}$/;
const MAX_SEED = 0xffffffff;

/** Undefined when the link has no usable seed. */
export function parseSeed(query: URLSearchParams): number | undefined {
  const text = query.get("seed") ?? "";
  const seed = SEED.test(text) ? Number(text) : undefined;
  return seed !== undefined && seed <= MAX_SEED ? seed : undefined;
}

/** A flag that is absent or unreadable takes the preset. */
export function parseFlag(query: URLSearchParams, name: string, preset: boolean): boolean {
  const value = query.get(name);
  return value === "1" ? true : value === "0" ? false : preset;
}

export const flagText = (value: boolean): string => (value ? "1" : "0");

export function measureQuery(entries: Record<string, string>): string {
  return `?${new URLSearchParams({ v: "1", mode: "measure", ...entries }).toString()}`;
}
