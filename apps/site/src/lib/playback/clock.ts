// The playback clock: the only source of physical time for the animation. Pure, so it is testable.

export const PLAYBACK_RATES = [0.25, 0.5, 1, 2] as const;
export type PlaybackRate = (typeof PLAYBACK_RATES)[number];

/** Longest real-time gap counted in one frame, so a hidden tab does not make the ball jump. */
export const MAX_FRAME_S = 0.25;
/** A seek this close to the end counts as the end. */
const END_TOLERANCE_S = 1e-9;

export interface ClockState {
  timeS: number;
  playing: boolean;
  rate: PlaybackRate;
}

export const INITIAL_CLOCK: ClockState = { timeS: 0, playing: false, rate: 1 };

export type ClockAction =
  | { type: "play"; durationS: number }
  | { type: "pause" }
  | { type: "reset" }
  | { type: "seek"; timeS: number; durationS: number }
  | { type: "setRate"; rate: PlaybackRate }
  | { type: "tick"; elapsedS: number; durationS: number };

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));

export function clockReducer(state: ClockState, action: ClockAction): ClockState {
  switch (action.type) {
    case "play": {
      if (action.durationS <= 0) return state;
      // Playing from the end starts again.
      const timeS = state.timeS >= action.durationS ? 0 : state.timeS;
      return { ...state, timeS, playing: true };
    }
    case "pause":
      return { ...state, playing: false };
    case "reset":
      return { ...state, timeS: 0, playing: false };
    case "seek": {
      if (!Number.isFinite(action.timeS)) return state;
      const timeS = clamp(action.timeS, action.durationS);
      // A range input rounds its value, so dragging to the end can fall short by a hair.
      const atEnd = action.durationS - timeS < END_TOLERANCE_S;
      return { ...state, timeS: atEnd ? action.durationS : timeS, playing: false };
    }
    case "setRate":
      return { ...state, rate: action.rate };
    case "tick": {
      if (!state.playing) return state;
      const elapsedS = clamp(action.elapsedS, MAX_FRAME_S);
      const timeS = clamp(state.timeS + elapsedS * state.rate, action.durationS);
      return { ...state, timeS, playing: timeS < action.durationS };
    }
  }
}
