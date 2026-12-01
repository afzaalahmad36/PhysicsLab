// Challenge data and checkers, verified against simulation and on the slider steps.
import { projectileModel, simulate } from "@physicslab/physics-engine";
import { describe, expect, it } from "vitest";
import {
  CHALLENGES,
  constrain,
  findChallenge,
  type Challenge,
} from "../src/experiments/projectile/challenges/definitions";
import {
  DEFAULT_PARAMS,
  PARAM_NAMES,
  parseParams,
  SLIDER_STEPS,
  type Params,
} from "../src/experiments/projectile/definition";
import { toEngineParams } from "../src/experiments/projectile/run";
import {
  DEFAULT_STATE,
  parseUrlState,
  serializeUrlState,
} from "../src/experiments/projectile/url-state";
import { challengeT } from "../src/lib/i18n/challenges";

const get = (id: string): Challenge => {
  const challenge = findChallenge(id);
  if (!challenge) throw new Error(id);
  return challenge;
};

function simulated(params: Params) {
  const trace = simulate(projectileModel, toEngineParams(params), {
    solver: "rk4",
    dt: 0.001,
    tMax: 60,
  });
  const yM = trace.channels.yM ?? new Float64Array();
  return {
    rangeM: trace.events[0]?.state.xM ?? Number.NaN,
    maxHeightM: yM.reduce((a, b) => Math.max(a, b), 0),
  };
}

/** Every position a slider can take within the challenge's range. */
function steps(challenge: Challenge, name: "speedMps" | "angleDeg"): number[] {
  const range = challenge.ranges[name];
  if (!range) return [challenge.start[name]];
  const count = Math.round((range.max - range.min) / SLIDER_STEPS[name]);
  return Array.from({ length: count + 1 }, (_, i) => range.min + i * SLIDER_STEPS[name]);
}

describe.each(CHALLENGES)("$id", (challenge) => {
  it("starts unsolved, with a start inside its own ranges and the lab's limits", () => {
    expect(constrain(challenge, challenge.start)).toEqual(challenge.start);
    expect(parseParams(challenge.start)).toEqual(challenge.start);
    expect(challenge.check(challenge.start).success).toBe(false);
  });

  it("forces fixed parameters and clamps free ones", () => {
    const forced = constrain(challenge, {
      speedMps: 100,
      angleDeg: 0,
      gravityMps2: 1,
      heightM: 100,
    });
    for (const name of PARAM_NAMES) {
      const range = challenge.ranges[name];
      if (!range) expect(forced[name]).toBe(challenge.start[name]);
      else {
        expect(forced[name]).toBeGreaterThanOrEqual(range.min);
        expect(forced[name]).toBeLessThanOrEqual(range.max);
      }
    }
  });

  it("has fully filled-in messages", () => {
    const messages = [challenge.goal, challenge.check(challenge.start)];
    for (const { key, values } of messages) {
      expect(challengeT(key, values)).not.toMatch(/\{\w+\}/);
    }
  });
});

describe("target 40 m", () => {
  const challenge = get("target-40");
  const at = (speedMps: number, angleDeg: number) => ({ ...challenge.start, speedMps, angleDeg });

  it("accepts exactly the launches whose simulated range is within 1 m", () => {
    let hits = 0;
    for (const speedMps of [18, 19.5, 20, 20.5, 25]) {
      for (const angleDeg of [20, 35, 39, 45, 55, 70]) {
        const { rangeM } = simulated(at(speedMps, angleDeg));
        const { success } = challenge.check(at(speedMps, angleDeg));
        expect(success).toBe(Math.abs(rangeM - 40) <= 1);
        if (success) hits++;
      }
    }
    expect(hits).toBeGreaterThan(0);
  });

  it("can be solved with the sliders", () => {
    const solvable = steps(challenge, "speedMps").some((speed) =>
      steps(challenge, "angleDeg").some((angle) => challenge.check(at(speed, angle)).success),
    );
    expect(solvable).toBe(true);
  });
});

describe("cliff angle", () => {
  const challenge = get("cliff-angle");
  const at = (angleDeg: number) => ({ ...challenge.start, angleDeg });
  const best = steps(challenge, "angleDeg")
    .flatMap((a) => [a, a + 0.5])
    .reduce((a, b) => (simulated(at(b)).rangeM > simulated(at(a)).rangeM ? b : a));

  it("locks speed, gravity and height: only the angle is free", () => {
    expect(Object.keys(challenge.ranges)).toEqual(["angleDeg"]);
    expect(challenge.start).toMatchObject({ speedMps: 25, gravityMps2: 9.81, heightM: 10 });
  });

  it("accepts angles within 2° of the best, found independently as about 41°", () => {
    expect(best).toBeCloseTo(41, 0);
    const accepted = steps(challenge, "angleDeg").filter((a) => challenge.check(at(a)).success);
    expect(accepted).toEqual([40, 41, 42, 43]);
  });

  it("gives away the best angle and range only after success, computed as 41.1° and 73.0 m", () => {
    const miss = challenge.check(at(30));
    expect(challengeT(miss.key, miss.values)).not.toMatch(/41\.1|73\.0/);
    const hit = challenge.check(at(41));
    expect(challengeT(hit.key, hit.values)).toContain("The best angle is 41.1°, giving 73.0 m.");
  });
});

describe("gentle height", () => {
  const challenge = get("gentle-height");
  const at = (speedMps: number, angleDeg: number) => ({ ...challenge.start, speedMps, angleDeg });

  it("is solved by 20 m/s straight up (about 20.39 m)", () => {
    expect(simulated(at(20, 90)).maxHeightM).toBeCloseTo(20.39, 2);
    const verdict = challenge.check(at(20, 90));
    expect(verdict.success).toBe(true);
    expect(challengeT(verdict.key, verdict.values)).toContain("19.81 m/s");
  });

  it("says why a launch fails: too low, or high enough but too fast", () => {
    expect(challenge.check(at(19, 90))).toMatchObject({ success: false, key: "height.miss" });
    expect(challenge.check(at(21, 90))).toMatchObject({ success: false, key: "height.miss" });
    // Reaches 20 m at 60°, but needs about 22.9 m/s to do it.
    expect(simulated(at(23, 60)).maxHeightM).toBeCloseTo(20.2, 1);
    expect(challenge.check(at(23, 60))).toMatchObject({ success: false, key: "height.fast" });
  });
});

describe("challenges in the URL", () => {
  it("round-trips the challenge id", () => {
    const state = { ...DEFAULT_STATE, challenge: "cliff-angle" };
    expect(serializeUrlState(state)).toContain("challenge=cliff-angle");
    expect(parseUrlState(serializeUrlState(state)).challenge).toBe("cliff-angle");
  });

  it.each(["", "A B", "../x", "<script>", "a".repeat(40)])("ignores the malformed id %j", (id) => {
    expect(parseUrlState(`?${new URLSearchParams({ challenge: id })}`).challenge).toBeUndefined();
  });

  it("leaves URLs without a challenge unchanged", () => {
    expect(serializeUrlState({ params: DEFAULT_PARAMS, mode: "guided" })).not.toContain(
      "challenge",
    );
  });
});
