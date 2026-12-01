"use client";

import { useCallback, useEffect, useReducer } from "react";
import { clockReducer, INITIAL_CLOCK, type PlaybackRate } from "./clock";

/**
 * Drives the playback clock. requestAnimationFrame only decides when to render; physical time is
 * the clock's own, advanced by the elapsed time times the playback rate.
 */
export function usePlayback(durationS: number) {
  const [clock, dispatch] = useReducer(clockReducer, INITIAL_CLOCK);

  useEffect(() => {
    if (!clock.playing) return;
    let previousMs: number | undefined;
    let frame = requestAnimationFrame(function onFrame(nowMs) {
      if (previousMs !== undefined) {
        dispatch({ type: "tick", elapsedS: (nowMs - previousMs) / 1000, durationS });
      }
      previousMs = nowMs;
      frame = requestAnimationFrame(onFrame);
    });
    return () => cancelAnimationFrame(frame);
  }, [clock.playing, durationS]);

  return {
    ...clock,
    play: useCallback(() => dispatch({ type: "play", durationS }), [durationS]),
    pause: useCallback(() => dispatch({ type: "pause" }), []),
    reset: useCallback(() => dispatch({ type: "reset" }), []),
    seek: useCallback(
      (timeS: number) => dispatch({ type: "seek", timeS, durationS }),
      [durationS],
    ),
    setRate: useCallback((rate: PlaybackRate) => dispatch({ type: "setRate", rate }), []),
  };
}
