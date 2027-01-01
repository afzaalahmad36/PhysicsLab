// Strings of the assignment-link page only (a page of its own, so no lab downloads them).
import { createT } from "./create";

export const teacherT = createT("teacher", {
  "teacher.title": "Assignment links",
  "teacher.intro":
    "Choose a lab and a starting setup, and copy a link or a piece of HTML for your students. Nothing is stored and nothing is sent anywhere: the setup is in the link itself.",
  "teacher.lab": "Lab",
  "teacher.mode": "Mode",
  "teacher.mode.guided": "Guided",
  "teacher.mode.free": "Free",
  "teacher.mode.advanced": "Advanced",
  "teacher.values": "Starting values",
  "teacher.lockNote":
    "Locked values are a convenience for setting a class up, not for assessment: a student can change the link.",
  "teacher.lock": "Lock this value (students see it, read-only, as set by you)",
  "teacher.question": "Start with a prediction question",
  "teacher.questionNone": "No question",
  "teacher.questionOption": "{number}. {text}",
  "teacher.challenge": "Start with a challenge",
  "teacher.challengeNone": "No challenge",
  "teacher.questionChallengeNote": "A question and a challenge cannot both be chosen.",
  "teacher.projector": "Open in the projector view",
  "teacher.link": "Link for students",
  "teacher.copyLink": "Copy link",
  "teacher.embed": "HTML to embed the lab in a page",
  "teacher.copyEmbed": "Copy HTML",
  "teacher.copied": "Copied.",
  "teacher.copyFailed": "Could not copy. Select the text and copy it yourself.",
  "teacher.preview": "Preview",
  "teacher.showPreview": "Show the preview",
  "teacher.hidePreview": "Hide the preview",
  "teacher.previewTitle": "Preview of the lab as students will see it",
  "teacher.embedTitle": "{lab}: PhysicsLab",
});
