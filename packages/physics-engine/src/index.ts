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
export {
  springMassCriticalDampingKgPerS,
  springMassDampedPeriodS,
  springMassDampingRegime,
  springMassModel,
  springMassPeriodS,
  type DampingRegime,
  type SpringMassParams,
  type SpringMassState,
} from "./models/spring-mass";
export {
  fixedStringDisplacementM,
  fixedStringQuantities,
  fixedStringTransverseVelocityMps,
  stringWaveSpeedMps,
  travellingWaveDisplacementM,
  travellingWaveQuantities,
  travellingWaveTransverseVelocityMps,
  type FixedStringParams,
  type FixedStringQuantities,
  type StringParams,
  type TravellingWaveParams,
  type TravellingWaveQuantities,
} from "./models/string-waves";
export {
  RIPPLE_CORE_RADIUS_M,
  rippleDisplacementM,
  rippleLineXM,
  ripplePoint,
  rippleQuantities,
  type RippleParams,
  type RipplePoint,
  type RippleQuantities,
} from "./models/ripple-tank";
export {
  circuitSweepCurrentA,
  circuitTotalResistanceOhm,
  solveCircuit,
  type CircuitLayout,
  type CircuitParams,
  type CircuitSolution,
  type ResistorState,
} from "./models/circuit";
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
