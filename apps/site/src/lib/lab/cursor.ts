// The props that tie a graph's cursor to the timeline.
export const graphCursor = (
  run: { t: Float64Array; durationS: number },
  timeS: number,
  onSeek: (timeS: number) => void,
) => ({
  x: run.t,
  xMax: run.durationS,
  cursorX: timeS,
  onPickX: (x: number) => onSeek(Math.min(run.durationS, Math.max(0, x))),
});
