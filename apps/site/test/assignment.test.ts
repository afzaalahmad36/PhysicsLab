import { describe, expect, it } from "vitest";
import { PROMPTS as PENDULUM_PROMPTS } from "../src/experiments/pendulum/prediction/prompts";
import { parseUrlState as parsePendulum } from "../src/experiments/pendulum/url-state";
import { CHALLENGES } from "../src/experiments/projectile/challenges/definitions";
import { PROMPTS as PROJECTILE_PROMPTS } from "../src/experiments/projectile/prediction/prompts";
import { parseUrlState as parseProjectile } from "../src/experiments/projectile/url-state";
import {
  buildQuery,
  controlsFor,
  defaultValues,
  embedCode,
  embedUrl,
  studentLink,
  type Setup,
} from "../src/lib/assignment/build";
import { predictionT as pendulumPredictionT } from "../src/lib/i18n/pendulum-prediction";
import { predictionT as projectilePredictionT } from "../src/lib/i18n/prediction";
import {
  CHALLENGE_CHOICES,
  PENDULUM_QUESTION_KEYS,
  PROJECTILE_QUESTION_KEYS,
} from "../src/lib/assignment/choices";
import { parseLock, parseQuestion, writeLock } from "../src/lib/lab/assignment";

const NAMES = ["speedMps", "angleDeg", "gravityMps2", "heightM"] as const;
const lock = (search: string) => parseLock(new URLSearchParams(search), NAMES);
const question = (search: string) => parseQuestion(new URLSearchParams(search));

describe("lock and question keys in a link", () => {
  it("keeps only the lab's own parameter names, once each, in the lab's order", () => {
    expect(lock("lock=angleDeg,speedMps")).toEqual(["speedMps", "angleDeg"]);
    expect(lock("lock=speedMps,speedMps,nope,__proto__,constructor")).toEqual(["speedMps"]);
    expect(lock("lock=")).toBeUndefined();
    expect(lock("lock=nope")).toBeUndefined();
    expect(lock("")).toBeUndefined();
  });

  it("reads a question as a 1-based whole number and ignores anything else", () => {
    expect(question("question=1")).toBe(0);
    expect(question("question=4")).toBe(3);
    for (const junk of [
      "question=0",
      "question=-1",
      "question=1.5",
      "question=abc",
      "question=",
      "question=1e3",
      "question=1000",
      "question=%00",
    ]) {
      expect(question(junk), junk).toBeUndefined();
    }
  });

  it("writes only a non-empty lock", () => {
    const query = new URLSearchParams();
    writeLock(query, []);
    writeLock(query, undefined);
    expect(query.toString()).toBe("");
    writeLock(query, ["speedMps", "angleDeg"]);
    expect(query.get("lock")).toBe("speedMps,angleDeg");
  });

  it("both labs read the keys, ignore unknown ones, and an ordinary link is unchanged", () => {
    const projectile = parseProjectile("?mode=free&lock=speedMps,bad&question=2&other=1");
    expect(projectile).toMatchObject({ mode: "free", lock: ["speedMps"], question: 1 });
    const pendulum = parsePendulum("?mode=guided&lock=lengthM&question=3");
    expect(pendulum).toMatchObject({ lock: ["lengthM"], question: 2 });
    expect(parseProjectile("?mode=free")).not.toHaveProperty("lock");
    expect(parsePendulum("?mode=free")).not.toHaveProperty("question");
  });

  it("clamps a locked value like any other", () => {
    expect(parseProjectile("?speedMps=5000&lock=speedMps").params.speedMps).toBe(100);
    expect(parsePendulum("?lengthM=-3&lock=lengthM").params.lengthM).toBe(0.1);
  });
});

const setup = (overrides: Partial<Setup> = {}): Setup => ({
  lab: "pendulum",
  mode: "free",
  values: { ...defaultValues("pendulum"), lengthM: "2", amplitudeDeg: "20" },
  lock: ["lengthM"],
  question: "",
  challenge: "",
  projector: false,
  ...overrides,
});

describe("building a link", () => {
  it("opens, in the lab, as the setup it was built from", () => {
    const parsed = parsePendulum(buildQuery(setup()));
    expect(parsed).toMatchObject({ mode: "free", lock: ["lengthM"] });
    expect(parsed.params).toMatchObject({ lengthM: 2, amplitudeDeg: 20 });
  });

  it("clamps what was typed, and falls back to the default for junk", () => {
    const parsed = parseProjectile(
      buildQuery(
        setup({
          lab: "projectile",
          mode: "free",
          values: { ...defaultValues("projectile"), speedMps: "9999", angleDeg: "abc" },
          lock: [],
        }),
      ),
    );
    expect(parsed.params.speedMps).toBe(100);
    expect(parsed.params.angleDeg).toBe(45);
  });

  it("locks only parameters the mode lets a student change", () => {
    // In Guided mode gravity is fixed anyway, so it cannot be locked.
    const query = buildQuery(
      setup({
        lab: "projectile",
        mode: "guided",
        values: defaultValues("projectile"),
        lock: ["gravityMps2", "speedMps"],
      }),
    );
    expect(parseProjectile(query).lock).toEqual(["speedMps"]);
    expect(controlsFor("projectile", "guided")).toEqual(["speedMps", "angleDeg"]);
  });

  it("asks for a question only in Guided mode, and not together with a challenge", () => {
    expect(buildQuery(setup({ mode: "guided", question: "2" }))).toContain("question=2");
    expect(buildQuery(setup({ mode: "free", question: "2" }))).not.toContain("question");
    const both = buildQuery(
      setup({
        lab: "projectile",
        mode: "guided",
        values: defaultValues("projectile"),
        question: "2",
        challenge: CHALLENGES[0]?.id ?? "",
      }),
    );
    expect(both).not.toContain("question");
    expect(both).toContain("challenge=");
    expect(buildQuery(setup({ mode: "guided", question: "0" }))).not.toContain("question");
    expect(buildQuery(setup({ mode: "guided", question: "x" }))).not.toContain("question");
  });

  it("can ask for the projector view", () => {
    expect(parsePendulum(buildQuery(setup({ projector: true }))).view).toBe("projector");
    expect(parsePendulum(buildQuery(setup())).view).toBeUndefined();
  });

  it("makes a student link and an embed address from the page's own address", () => {
    const query = buildQuery(setup());
    expect(studentLink(setup(), "https://example.test")).toBe(
      `https://example.test/lab/pendulum/${query}`,
    );
    expect(embedUrl(setup(), "https://example.test")).toBe(
      `https://example.test/embed/pendulum/${query}`,
    );
    expect(studentLink(setup(), "")).toBe(`/lab/pendulum/${query}`);
  });

  it("writes embed HTML whose address, once decoded, is the embed address", () => {
    const code = embedCode(setup(), "https://example.test", 'A "quoted" <title>');
    expect(code).toMatch(/^<iframe src="[^"]+" title="[^"]+" width="100%"/);
    const src = /src="([^"]+)"/.exec(code)?.[1] ?? "";
    expect(src).not.toMatch(/&(?!amp;)/);
    expect(src.replace(/&amp;/g, "&")).toBe(embedUrl(setup(), "https://example.test"));
    expect(code).toContain("&quot;quoted&quot; &lt;title>");
    expect(code).not.toContain("<script");
  });
});

describe("the choices the builder offers", () => {
  it("match the labs' own questions and challenges, in order", () => {
    expect(PROJECTILE_QUESTION_KEYS).toEqual(PROJECTILE_PROMPTS.map((prompt) => prompt.questionKey));
    expect(PENDULUM_QUESTION_KEYS).toEqual(PENDULUM_PROMPTS.map((prompt) => prompt.questionKey));
    expect(CHALLENGE_CHOICES).toEqual(
      CHALLENGES.map(({ id, titleKey }) => ({ id, titleKey })),
    );
  });

  it("are questions and challenges the labs have, in plain text", () => {
    for (const prompt of PROJECTILE_PROMPTS) {
      expect(projectilePredictionT(prompt.questionKey)).not.toMatch(/[{}]/);
    }
    for (const prompt of PENDULUM_PROMPTS) {
      expect(pendulumPredictionT(prompt.questionKey)).not.toMatch(/[{}]/);
    }
    expect(CHALLENGES.length).toBeGreaterThan(0);
  });
});
