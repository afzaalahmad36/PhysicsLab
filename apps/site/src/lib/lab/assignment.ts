// Assignment links (Phase 4B, Stage C): a teacher's link can lock some parameters and start a chosen
// prediction question. Both are plain URL keys, parsed as untrusted input: unknown names and junk
// values are ignored, nothing is stored, and there is no server. It is a convenience for a class, not
// an assessment: a student can edit the link.
//
//   lock=speedMps,angleDeg   those parameters are shown read-only, "set by your teacher"
//   question=2               start the second prediction question (it wraps past the last, as "Next" does)

export const LOCK_KEY = "lock";
export const QUESTION_KEY = "question";

/** The locked parameters, in the lab's own order. Names that are not the lab's parameters are dropped. */
export function parseLock<Name extends string>(
  query: URLSearchParams,
  names: readonly Name[],
): Name[] | undefined {
  const given = (query.get(LOCK_KEY) ?? "").split(",");
  const locked = names.filter((name) => given.includes(name));
  return locked.length > 0 ? locked : undefined;
}

/** A 1-based question number in a link, as a 0-based index. Anything but a small whole number is ignored. */
export function parseQuestion(query: URLSearchParams): number | undefined {
  const raw = query.get(QUESTION_KEY);
  if (raw === null || !/^\d{1,3}$/.test(raw)) return undefined;
  const number = Number(raw);
  return number >= 1 ? number - 1 : undefined;
}

export function writeLock(query: URLSearchParams, lock: readonly string[] | undefined): void {
  if (lock && lock.length > 0) query.set(LOCK_KEY, lock.join(","));
}
