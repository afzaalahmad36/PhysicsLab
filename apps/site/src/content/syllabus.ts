// The controlled vocabulary of syllabus tags (PLAN §8). Pages refer to these ids only.
//
// PLACEHOLDERS: no board, class, chapter or outcome code here has been checked. The product owner
// fills them in from the official syllabus documents. Do not guess codes.

export interface SyllabusTag {
  board: string;
  class: string;
  chapter: string;
  outcome: string;
}

const TODO = "TODO-verify";

export const SYLLABUS_TAGS = {
  "TODO-verify-punjab": { board: "Punjab Board", class: TODO, chapter: TODO, outcome: TODO },
  "TODO-verify-federal": { board: "Federal Board", class: TODO, chapter: TODO, outcome: TODO },
  "TODO-verify-cambridge": {
    board: "Cambridge O/A-Level",
    class: TODO,
    chapter: TODO,
    outcome: TODO,
  },
} as const satisfies Record<string, SyllabusTag>;

export type SyllabusTagId = keyof typeof SYLLABUS_TAGS;
