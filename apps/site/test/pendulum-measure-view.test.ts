// The comparison with the truth and the two-set session of the pendulum Measure view.
import { describe, expect, it } from "vitest";
import {
  amplitudeEffect,
  compareWithTruth,
  fitSet,
} from "../src/experiments/pendulum/measure/analysis";
import {
  freshState,
  initialState,
  repeatAtAnotherAmplitude,
  type MeasureState,
} from "../src/experiments/pendulum/measure/memory";
import { addTrial, hiddenTruth, type MeasureSetup } from "../src/lib/measurement/pendulum-readings";

const setup: MeasureSetup = {
  seed: 7,
  noise: true,
  mysteryG: true,
  amplitudeDeg: 5,
  oscillations: 10,
};
const LENGTHS = [0.1, 0.5, 1, 1.5, 2, 2.5, 3];

function measured(state: MeasureState): MeasureState {
  const session = LENGTHS.reduce((s, length) => addTrial(s, state.setup, length), state.session);
  return { ...state, session, fitShown: true, hasFitted: true };
}

describe("what the amplitude does", () => {
  it.each([
    [5, 0.000476, 0.000952],
    [60, 0.073182, 0.13174],
  ])("at %i°: the period is longer and g comes out low", (degrees, longer, gLow) => {
    const effect = amplitudeEffect(degrees);
    expect(effect.longer).toBeCloseTo(longer, 5);
    expect(effect.gLow).toBeCloseTo(gLow, 4);
  });

  it("blames the model only when its error is larger than the uncertainty", () => {
    const compare = (value: number, uncertainty: number, degrees: number) =>
      compareWithTruth({ value, uncertainty }, 10, degrees);
    // 13% low at 60° with a 1% error bar.
    expect(compare(8.7, 0.1, 60)).toMatchObject({ outside: true, modelWrong: true });
    expect(compare(8.7, 0.1, 60).difference).toBeCloseTo(-0.13, 12);
    // A miss by chance at 5°.
    expect(compare(10.15, 0.1, 5)).toMatchObject({ outside: true, modelWrong: false });
    // A wide error bar that holds the truth.
    expect(compare(9, 2, 60)).toMatchObject({ outside: false, modelWrong: false });
  });

  it("shows up in the fitted g: low at 60° but not at 5°", () => {
    const small = measured(freshState(setup));
    const large = measured(repeatAtAnotherAmplitude(small));
    const g = hiddenTruth(setup).gravityMps2;
    const ratio = (state: MeasureState) =>
      (fitSet(state.session.trials).estimate?.value ?? 0) / g;
    expect(Math.abs(ratio(small) - 1)).toBeLessThan(0.03);
    expect(ratio(large)).toBeCloseTo(0.868, 1);
    const slope = (state: MeasureState) => {
      const { fit } = fitSet(state.session.trials);
      if (!fit.ok) throw new Error(fit.problem);
      return fit.slope;
    };
    expect(slope(large)).toBeGreaterThan(1.1 * slope(small));
  });
});

describe("repeating at another amplitude", () => {
  const first = measured(freshState(setup));
  const second = repeatAtAnotherAmplitude(first);

  it("keeps the set, empties the table and moves to the far end of the amplitudes", () => {
    expect(second.previous).toEqual({ trials: first.session.trials, amplitudeDeg: 5 });
    expect(second.session.trials).toEqual([]);
    expect(second.setup.amplitudeDeg).toBe(60);
    expect(second.fitShown).toBe(false);
    expect(second.hasFitted).toBe(true);
    expect(repeatAtAnotherAmplitude(measured(second)).setup.amplitudeDeg).toBe(5);
  });

  it("carries reading numbers on, so a repeat is a new reading", () => {
    const same = measured({ ...second, setup });
    expect(same.session.trials[0]?.number).toBe(LENGTHS.length + 1);
    expect(same.session.trials.map((t) => t.totalTimeS)).not.toEqual(
      first.session.trials.map((t) => t.totalTimeS),
    );
  });
});

describe("opening a session", () => {
  it("takes seed and settings from a link, and draws a seed otherwise", () => {
    const linked = initialState("?mode=measure&seed=42&noise=0&mystery=0&amplitude=30&n=5");
    expect(linked.setup).toEqual({
      seed: 42,
      noise: false,
      mysteryG: false,
      amplitudeDeg: 30,
      oscillations: 5,
    });
    const drawn = initialState("?mode=measure");
    expect(drawn.setup.seed).toBeGreaterThanOrEqual(0);
    expect(drawn.setup).toMatchObject({ noise: true, mysteryG: true, amplitudeDeg: 5 });
  });
});
