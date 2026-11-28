import type { SolverId, StateShape } from "./types";

export type NumericalSolverId = Exclude<SolverId, "analytical">;

/** One fixed step from `s` at time `t` to time `t + dt`. */
export type Stepper = <S extends StateShape<S>>(
  derivative: (s: S, t: number) => S,
  s: S,
  t: number,
  dt: number,
  velocityKeys: readonly (keyof S)[],
) => S;

/** Returns `s + h * rate`, component by component. */
function addScaled<S extends StateShape<S>>(s: S, rate: S, h: number): S {
  const out: StateShape<S> = { ...s };
  for (const key in out) {
    out[key] = s[key] + h * rate[key];
  }
  return out as S;
}

const euler: Stepper = (derivative, s, t, dt) => addScaled(s, derivative(s, t), dt);

/** Symplectic Euler: update velocities first, then positions using the new velocities. */
const semiImplicitEuler: Stepper = <S extends StateShape<S>>(
  derivative: (s: S, t: number) => S,
  s: S,
  t: number,
  dt: number,
  velocityKeys: readonly (keyof S)[],
): S => {
  const rate = derivative(s, t);
  const kicked: StateShape<S> = { ...s };
  for (const key of velocityKeys) {
    kicked[key] = s[key] + dt * rate[key];
  }
  const driftRate = derivative(kicked as S, t);
  const out: StateShape<S> = { ...kicked };
  for (const key in out) {
    if (!velocityKeys.includes(key)) {
      out[key] = s[key] + dt * driftRate[key];
    }
  }
  return out as S;
};

/** Classical fourth-order Runge-Kutta. */
const rk4: Stepper = <S extends StateShape<S>>(
  derivative: (s: S, t: number) => S,
  s: S,
  t: number,
  dt: number,
): S => {
  const k1 = derivative(s, t);
  const k2 = derivative(addScaled(s, k1, dt / 2), t + dt / 2);
  const k3 = derivative(addScaled(s, k2, dt / 2), t + dt / 2);
  const k4 = derivative(addScaled(s, k3, dt), t + dt);
  const out: StateShape<S> = { ...s };
  for (const key in out) {
    out[key] = s[key] + (dt / 6) * (k1[key] + 2 * k2[key] + 2 * k3[key] + k4[key]);
  }
  return out as S;
};

export const steppers: Record<NumericalSolverId, Stepper> = { euler, semiImplicitEuler, rk4 };
