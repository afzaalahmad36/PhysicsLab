// Every question in both labs has real text for its explanation and each line of evidence: nothing is
// empty, and no {placeholder} is left unfilled.
import { describe, expect, it } from "vitest";
import { PROMPTS as pendulumPrompts } from "../src/experiments/pendulum/prediction/prompts";
import { PROMPTS as projectilePrompts } from "../src/experiments/projectile/prediction/prompts";
import { predictionT as pendulumT } from "../src/lib/i18n/pendulum-prediction";
import { predictionT as projectileT } from "../src/lib/i18n/prediction";

type Lab = {
  name: string;
  prompts: readonly { explanationKey: string; evidence(): { key: string; values: Record<string, string> }[] }[];
  t: (key: never, values?: Record<string, string | number>) => string;
};

const labs = [
  { name: "projectile", prompts: projectilePrompts, t: projectileT },
  { name: "pendulum", prompts: pendulumPrompts, t: pendulumT },
] as unknown as Lab[];

for (const { name, prompts, t } of labs) {
  describe(`${name} explanations`, () => {
    prompts.forEach((prompt, index) => {
      it(`question ${index + 1} has an explanation and evidence text`, () => {
        const lines = [
          t(prompt.explanationKey as never),
          ...prompt.evidence().map((item) => t(item.key as never, item.values)),
        ];
        expect(lines.length).toBeGreaterThan(1);
        for (const line of lines) {
          expect(line.trim().length).toBeGreaterThan(10);
          expect(line).not.toMatch(/[{}]/);
        }
      });
    });
  });
}
