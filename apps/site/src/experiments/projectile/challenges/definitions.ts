// Challenges as data. Every verdict is computed from the engine's results.
import {
  projectileBestAngleRad,
  projectileMaxHeightM,
  projectileRangeM,
} from "@physicslab/physics-engine";
import { formatNumber } from "../../../lib/format";
import type { ChallengeKey } from "../../../lib/i18n/challenges";
import { PARAM_NAMES, type ParamName, type Params } from "../definition";
import { slowestLaunchForHeight } from "../min-speed";
import { toEngineParams } from "../run";

export interface Message {
  key: ChallengeKey;
  values: Record<string, string>;
}

export interface Verdict extends Message {
  success: boolean;
}

export interface Challenge {
  id: string;
  titleKey: ChallengeKey;
  goal: Message;
  /** Where the lab starts. Parameters without a range stay at these values. */
  start: Params;
  /** The parameters the student may change, and their allowed ranges. */
  ranges: Partial<Record<ParamName, { min: number; max: number }>>;
  /** What the scene shows while aiming: a fixed area and the target. */
  view: { xMaxM: number; yMaxM: number; targetXM?: number; targetYM?: number; toleranceM?: number };
  check(params: Params): Verdict;
}

const DEG_PER_RAD = 180 / Math.PI;
const one = (value: number) => formatNumber(value, 1);

const TARGET_M = 40;
const TARGET_TOLERANCE_M = 1;

const target: Challenge = {
  id: "target-40",
  titleKey: "target.title",
  goal: {
    key: "target.goal",
    values: { target: String(TARGET_M), tolerance: String(TARGET_TOLERANCE_M) },
  },
  start: { speedMps: 15, angleDeg: 45, gravityMps2: 9.81, heightM: 0 },
  ranges: { speedMps: { min: 10, max: 30 }, angleDeg: { min: 5, max: 85 } },
  view: { xMaxM: 60, yMaxM: 20, targetXM: TARGET_M, toleranceM: TARGET_TOLERANCE_M },
  check(params) {
    const range = projectileRangeM(toEngineParams(params));
    return {
      success: Math.abs(range - TARGET_M) <= TARGET_TOLERANCE_M,
      key: "target.result",
      values: { range: one(range) },
    };
  },
};

const CLIFF_TOLERANCE_DEG = 2;
const cliffStart: Params = { speedMps: 25, angleDeg: 20, gravityMps2: 9.81, heightM: 10 };

const cliff: Challenge = {
  id: "cliff-angle",
  titleKey: "cliff.title",
  goal: {
    key: "cliff.goal",
    values: {
      height: String(cliffStart.heightM),
      speed: String(cliffStart.speedMps),
      tolerance: String(CLIFF_TOLERANCE_DEG),
    },
  },
  start: cliffStart,
  // Only the angle is free.
  ranges: { angleDeg: { min: 0, max: 90 } },
  view: { xMaxM: 80, yMaxM: 45 },
  check(params) {
    const engine = toEngineParams(params);
    const bestRad = projectileBestAngleRad(engine);
    const best = bestRad * DEG_PER_RAD;
    const success = Math.abs(params.angleDeg - best) <= CLIFF_TOLERANCE_DEG;
    const values = { angle: String(params.angleDeg), range: one(projectileRangeM(engine)) };
    // The answer is only given away once the student has found it.
    return success
      ? {
          success,
          key: "cliff.hit",
          values: {
            ...values,
            best: one(best),
            bestRange: one(projectileRangeM({ ...engine, angleRad: bestRad })),
          },
        }
      : { success, key: "cliff.miss", values };
  },
};

const HEIGHT_M = 20;
const HEIGHT_TOLERANCE_M = 0.5;
const SPEED_SLACK_MPS = 0.5;

const height: Challenge = {
  id: "gentle-height",
  titleKey: "height.title",
  goal: {
    key: "height.goal",
    values: {
      target: String(HEIGHT_M),
      tolerance: String(HEIGHT_TOLERANCE_M),
      slack: String(SPEED_SLACK_MPS),
    },
  },
  start: { speedMps: 10, angleDeg: 45, gravityMps2: 9.81, heightM: 0 },
  ranges: { speedMps: { min: 1, max: 40 }, angleDeg: { min: 5, max: 90 } },
  view: { xMaxM: 30, yMaxM: 25, targetYM: HEIGHT_M, toleranceM: HEIGHT_TOLERANCE_M },
  check(params) {
    const reached = projectileMaxHeightM(toEngineParams(params));
    const slowest = slowestLaunchForHeight(HEIGHT_M, params);
    if (slowest.anySpeedWorks) throw new Error("The height challenge needs a minimum speed");
    const values = { height: one(reached), least: formatNumber(slowest.exactMps, 2) };
    if (Math.abs(reached - HEIGHT_M) > HEIGHT_TOLERANCE_M) {
      return { success: false, key: "height.miss", values };
    }
    return params.speedMps <= slowest.exactMps + SPEED_SLACK_MPS
      ? { success: true, key: "height.hit", values }
      : { success: false, key: "height.fast", values };
  },
};

export const CHALLENGES: readonly Challenge[] = [target, cliff, height];

export const findChallenge = (id: string) => CHALLENGES.find((c) => c.id === id);

/** Fixed parameters take the challenge's values; free ones are kept within its ranges. */
export function constrain(challenge: Challenge, params: Params): Params {
  return Object.fromEntries(
    PARAM_NAMES.map((name) => {
      const range = challenge.ranges[name];
      return [
        name,
        range ? Math.min(range.max, Math.max(range.min, params[name])) : challenge.start[name],
      ];
    }),
  ) as Params;
}
