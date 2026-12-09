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
  "theory.toPendulumLab": "Try it in the pendulum lab",
  "theory.table.caption": "The small-angle approximation at different amplitudes",
  "theory.table.degrees": "Amplitude",
  "theory.table.radians": "θ (radians)",
  "theory.table.sine": "sin θ",
  "theory.table.force": "Force overstated by",
  "theory.table.period": "Period longer by",
  "theory.pendulumLink": "Pendulum theory",
  "theory.breadcrumb": "You are here",
  "theory.crumb": "Theory",
  "theory.onThisPage": "On this page",
  "theory.tryIt": "Try it yourself",
  "theory.tryItBody": "Change the values in the lab, then check the results against this page.",
});
