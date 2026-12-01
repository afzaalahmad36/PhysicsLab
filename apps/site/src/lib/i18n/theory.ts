// Strings of the theory pages only. Used by server components, so none reach client JavaScript.
import { createT } from "./index";

export const theoryT = createT({
  "theory.draftBanner": "Draft: not independently reviewed",
  "theory.author": "Author",
  "theory.reviewer": "Reviewer",
  "theory.reviewStatus": "Review status",
  "theory.lastReviewed": "Last reviewed",
  "theory.syllabus": "Syllabus tags",
  "theory.syllabusTag": "{board}: class {class}, chapter {chapter}, outcome {outcome}",
  "theory.references": "References",
  "theory.license": "Text on this page: CC BY 4.0.",
  "theory.toLab": "Try it in the projectile lab",
});
