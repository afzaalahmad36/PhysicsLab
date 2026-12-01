// The engine's minimum speed, expressed in terms the speed slider can actually set.
import { projectileMinSpeedForHeightMps } from "@physicslab/physics-engine";
import { PARAM_SPECS, SLIDER_STEPS } from "./definition";

export type SlowestLaunch =
  /** The target is reached, launching upwards, even at the slider's lowest speed. */
  | { anySpeedWorks: true }
  | { anySpeedWorks: false; exactMps: number; sliderMps: number };

export function slowestLaunchForHeight(
  targetHeightM: number,
  world: { gravityMps2: number; heightM: number },
): SlowestLaunch {
  const exactMps = projectileMinSpeedForHeightMps(targetHeightM, world);
  const { min } = PARAM_SPECS.speedMps;
  if (exactMps <= min) return { anySpeedWorks: true };
  // The first slider position at or above the exact speed.
  const steps = Math.ceil((exactMps - min) / SLIDER_STEPS.speedMps - 1e-9);
  return { anySpeedWorks: false, exactMps, sliderMps: min + steps * SLIDER_STEPS.speedMps };
}
