import { describe, expect, it } from "vitest";
import {
  clockReducer,
  INITIAL_CLOCK,
  MAX_FRAME_S,
  PLAYBACK_RATES,
  type ClockAction,
  type ClockState,
} from "../src/lib/playback/clock";
import { sampleAt } from "../src/lib/playback/sample";

const durationS = 2;
const apply = (state: ClockState, ...actions: ClockAction[]) => actions.reduce(clockReducer, state);
const playing = apply(INITIAL_CLOCK, { type: "play", durationS });
const tick = (elapsedS: number): ClockAction => ({ type: "tick", elapsedS, durationS });

describe("playback clock", () => {
  it("starts stopped at zero and does not advance until played", () => {
    expect(apply(INITIAL_CLOCK, tick(0.1))).toEqual(INITIAL_CLOCK);
  });

  it.each(PLAYBACK_RATES)("advances by elapsed time times the rate (%s×)", (rate) => {
    const state = apply(playing, { type: "setRate", rate }, tick(0.1), tick(0.1));
    expect(state.timeS).toBeCloseTo(0.2 * rate, 12);
  });

  it("gives the same time however the interval is split into frames", () => {
    const coarse = apply(playing, tick(0.1), tick(0.1));
    const fine = apply(playing, ...Array.from({ length: 20 }, () => tick(0.01)));
    expect(fine.timeS).toBeCloseTo(coarse.timeS, 12);
  });

  it("caps a long gap between frames and ignores a negative one", () => {
    expect(apply(playing, tick(30)).timeS).toBe(MAX_FRAME_S);
    expect(apply(playing, tick(-1)).timeS).toBe(0);
  });

  it("stops exactly at the end, and play then starts again", () => {
    const end = apply(playing, ...Array.from({ length: 20 }, () => tick(0.25)));
    expect(end).toMatchObject({ timeS: durationS, playing: false });
    expect(apply(end, { type: "play", durationS })).toMatchObject({ timeS: 0, playing: true });
  });

  it("pauses in place and resumes from there", () => {
    const paused = apply(playing, tick(0.1), { type: "pause" }, tick(0.1));
    expect(paused).toMatchObject({ timeS: 0.1, playing: false });
    expect(apply(paused, { type: "play", durationS }).timeS).toBe(0.1);
  });

  it("reset returns to zero and keeps the rate", () => {
    const state = apply(playing, { type: "setRate", rate: 2 }, tick(0.1), { type: "reset" });
    expect(state).toEqual({ timeS: 0, playing: false, rate: 2 });
  });

  it("seek clamps to the run, pauses, and ignores non-numbers", () => {
    const seek = (timeS: number) => apply(playing, { type: "seek", timeS, durationS });
    expect(seek(1.5)).toMatchObject({ timeS: 1.5, playing: false });
    expect(seek(-1).timeS).toBe(0);
    expect(seek(99).timeS).toBe(durationS);
    expect(seek(Number.NaN)).toEqual(playing);
  });

  it("treats a seek that misses the end by rounding as the end", () => {
    // What a range input reports when dragged fully to the right of this duration.
    const duration = 3.604010097790761;
    const rounded = apply(INITIAL_CLOCK, {
      type: "seek",
      timeS: 3.60401009779076,
      durationS: duration,
    });
    expect(rounded.timeS).toBe(duration);
    const short = apply(INITIAL_CLOCK, { type: "seek", timeS: 3.6, durationS: duration });
    expect(short.timeS).toBe(3.6);
  });

  it("does not play a run of zero length", () => {
    expect(apply(INITIAL_CLOCK, { type: "play", durationS: 0 })).toEqual(INITIAL_CLOCK);
  });
});

describe("sampling a trace by time", () => {
  const times = Float64Array.from([0, 1, 2, 4]);
  const values = Float64Array.from([0, 10, 40, 20]);

  it.each([
    [0, 0],
    [0.5, 5],
    [1, 10],
    [1.25, 17.5],
    [3, 30],
    [4, 20],
    [-1, 0],
    [9, 20],
  ])("at t = %s is %s", (timeS, expected) => {
    expect(sampleAt(times, values, timeS)).toBeCloseTo(expected, 12);
  });

  it("handles a single sample", () => {
    expect(sampleAt(Float64Array.of(0), Float64Array.of(7), 3)).toBe(7);
  });

  it("rejects empty or mismatched arrays", () => {
    expect(() => sampleAt(new Float64Array(), new Float64Array(), 0)).toThrow(RangeError);
    expect(() => sampleAt(times, Float64Array.of(1), 0)).toThrow(RangeError);
  });
});
