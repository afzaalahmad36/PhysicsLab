export {
  pendulumExactPeriodS,
  pendulumModel,
  pendulumSmallAnglePeriodS,
  type PendulumParams,
  type PendulumState,
} from "./models/pendulum";
export {
  projectileBestAngleRad,
  projectileFlightTimeS,
  projectileImpactAngleRad,
  projectileImpactSpeedMps,
  projectileMaxHeightM,
  projectileMinSpeedForHeightMps,
  projectileModel,
  projectileRangeM,
  type ProjectileParams,
  type ProjectileState,
} from "./models/projectile";
export { simulate } from "./simulate";
export { steppers, type NumericalSolverId, type Stepper } from "./solvers";
export type {
  EventFn,
  Model,
  SimEvent,
  SimulateOptions,
  SolverId,
  StateShape,
  Trace,
} from "./types";
