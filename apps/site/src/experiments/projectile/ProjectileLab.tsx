"use client";

// Stage A wiring only: unstyled inputs and text. The scene, controls and graphs arrive in Stage B.
import { useEffect, useMemo, useState } from "react";
import { t } from "../../lib/i18n";
import { PLAYBACK_RATES, type PlaybackRate } from "../../lib/playback/clock";
import { sampleAt } from "../../lib/playback/sample";
import { usePlayback } from "../../lib/playback/usePlayback";
import { PARAM_NAMES, PARAM_SPECS, parseParams, type ParamName } from "./definition";
import { runProjectile } from "./run";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";

/** Wait before writing the URL: browsers throttle rapid history.replaceState calls. */
const URL_WRITE_DELAY_MS = 250;

export function ProjectileLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<ParsedUrl | null>(null);

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState(parseUrlState(window.location.search));
  }, []);

  useEffect(() => {
    if (!state) return;
    const timer = window.setTimeout(() => {
      window.history.replaceState(null, "", serializeUrlState(state));
    }, URL_WRITE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const params = (state ?? DEFAULT_STATE).params;
  const run = useMemo(() => runProjectile(params), [params]);
  const playback = usePlayback(run.durationS);

  if (!state) return <p>{t("lab.loading")}</p>;

  const setParam = (name: ParamName, input: string) => {
    playback.reset();
    setState({ ...state, params: parseParams({ ...state.params, [name]: input }) });
  };

  const { results } = run;
  const now = (values: Float64Array) => sampleAt(run.t, values, playback.timeS).toFixed(2);

  return (
    <>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}

      {PARAM_NAMES.map((name) => (
        <p key={name}>
          <label>
            {t(`param.${name}`)}{" "}
            <input
              // Remount when the committed value changes, so a clamped value is shown.
              key={state.params[name]}
              name={name}
              type="number"
              min={PARAM_SPECS[name].min}
              max={PARAM_SPECS[name].max}
              step="any"
              defaultValue={state.params[name]}
              onBlur={(event) => setParam(name, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") setParam(name, event.currentTarget.value);
              }}
            />
          </label>
        </p>
      ))}

      <p>
        <button type="button" onClick={playback.playing ? playback.pause : playback.play}>
          {t(playback.playing ? "playback.pause" : "playback.play")}
        </button>{" "}
        <button type="button" onClick={playback.reset}>
          {t("playback.reset")}
        </button>{" "}
        <label>
          {t("playback.speed")}{" "}
          <select
            value={playback.rate}
            onChange={(event) => playback.setRate(Number(event.target.value) as PlaybackRate)}
          >
            {PLAYBACK_RATES.map((rate) => (
              <option key={rate} value={rate}>
                {t("playback.rate", { rate })}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          {t("playback.timeline")}{" "}
          <input
            type="range"
            min={0}
            max={run.durationS}
            step="any"
            value={playback.timeS}
            onChange={(event) => playback.seek(Number(event.target.value))}
          />
        </label>
      </p>
      <p data-testid="state">
        {t("playback.state", {
          timeS: playback.timeS.toFixed(2),
          xM: now(run.xM),
          yM: now(run.yM),
        })}
      </p>

      <p data-testid="results">
        {t("results.summary", {
          rangeM: results.rangeM.toFixed(1),
          flightTimeS: results.flightTimeS.toFixed(1),
          maxHeightM: results.maxHeightM.toFixed(1),
          impactSpeedMps: results.impactSpeedMps.toFixed(1),
          impactAngleDeg: results.impactAngleDeg.toFixed(1),
        })}
      </p>
    </>
  );
}
