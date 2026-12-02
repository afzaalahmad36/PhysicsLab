// What a teacher can pick as a starting question or challenge: only the text keys and ids, in the
// labs' own order. The prompts and challenges themselves hold the engine's checkers, which a form
// does not need (they would add about 40 KB to the page and to the offline copy). test/assignment.test.ts
// checks that these lists match the labs' own.
import type { ChallengeKey } from "../i18n/challenges";
import type { PredictionKey as PendulumKey } from "../i18n/pendulum-prediction";
import type { PredictionKey as ProjectileKey } from "../i18n/prediction";

export const PROJECTILE_QUESTION_KEYS: readonly ProjectileKey[] = [
  "speed.question",
  "angle.question",
  "mass.question",
  "guess.question",
];

export const PENDULUM_QUESTION_KEYS: readonly PendulumKey[] = [
  "length.question",
  "mass.question",
  "swing.question",
  "percent.question",
];

export const CHALLENGE_CHOICES: readonly { id: string; titleKey: ChallengeKey }[] = [
  { id: "target-40", titleKey: "target.title" },
  { id: "cliff-angle", titleKey: "cliff.title" },
  { id: "gentle-height", titleKey: "height.title" },
];
