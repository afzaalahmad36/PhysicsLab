// Strings of the challenges. Imported only by the challenges chunk, which is loaded on demand.
import { createT } from "./index";

const catalog = {
  "challenge.title": "Challenges",
  "challenge.choose": "Pick a challenge.",
  "challenge.change": "You can change: {list}.",
  "challenge.fixed": "Fixed: {list}.",
  "challenge.range": "{name} {min} to {max}",
  // i18n:TRANSLATOR: what goes between the items of a list ("a; b; c").
  "challenge.separator": "; ",
  "challenge.value": "{name} {value}",
  "challenge.how": "Set your values, then launch. The results stay hidden until you do.",
  "challenge.notYet": "Not yet",
  "challenge.success": "Success",
  "challenge.others": "Other challenges",
  "challenge.close": "Close challenges",

  "target.title": "Hit the target",
  "target.goal": "Land the ball {target} m away, within {tolerance} m.",
  "target.result": "Your ball landed {range} m away.",

  "cliff.title": "Farthest from a cliff",
  "cliff.goal":
    "From a {height} m cliff at {speed} m/s, find the angle that gives the longest range, within {tolerance}°.",
  "cliff.miss": "{angle}° gave {range} m. Another angle goes farther.",
  "cliff.hit": "{angle}° gave {range} m. The best angle is {best}°, giving {bestRange} m.",

  "height.title": "Reach the height gently",
  "height.goal":
    "Reach a maximum height of {target} m (within {tolerance} m) using as little speed as you can: within {slack} m/s of the least possible.",
  "height.miss": "Your highest point was {height} m.",
  "height.fast": "You reached {height} m, but a slower launch can do it too.",
  "height.hit": "You reached {height} m. The least possible speed is {least} m/s.",
};

export type ChallengeKey = keyof typeof catalog;
export const challengeT = createT("challenges", catalog);
