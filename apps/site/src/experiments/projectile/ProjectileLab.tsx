"use client";

import { useEffect, useMemo, useState } from "react";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { sampleAt } from "../../lib/playback/sample";
import { usePlayback } from "../../lib/playback/usePlayback";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { ParamControl } from "./Controls";
import { MODES, PARAM_NAMES, parseParams, type Mode, type ParamName } from "./definition";
import { EMPTY_HISTORY, ghostParams, markShown } from "./ghost";
import { GraphPanel } from "./GraphPanel";
import { buildGraphs, type GraphId } from "./graphs";
import styles from "./lab.module.css";
import { PlaybackBar } from "./PlaybackBar";
import { runProjectile } from "./run";
import { Scene } from "./Scene";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";

/** Wait before writing the URL: browsers throttle rapid history.replaceState calls. */
const URL_WRITE_DELAY_MS = 250;
/** With reduced motion, a setup counts as seen once it has stayed on screen this long. */
const SEEN_AFTER_MS = 1000;

const CONTROLS: Record<Mode, readonly ParamName[]> = {
  guided: ["speedMps", "angleDeg"],
  free: PARAM_NAMES,
};
const GRAPHS: Record<Mode, readonly GraphId[]> = {
  guided: ["yt"],
  free: ["yx", "xt", "yt", "vt"],
};

type State = ParsedUrl & {
  /** The URL is left as it arrived until the user changes something. */
  edited: boolean;
};

export function ProjectileLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [history, setHistory] = useState(EMPTY_HISTORY);
  const [compare, setCompare] = useState(true);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState({ ...parseUrlState(window.location.search), edited: false });
  }, []);

  useEffect(() => {
    if (!state?.edited) return;
    const timer = window.setTimeout(() => {
      window.history.replaceState(null, "", serializeUrlState(state));
    }, URL_WRITE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const params = (state ?? DEFAULT_STATE).params;
  const run = useMemo(() => runProjectile(params), [params]);
  const graphs = useMemo(() => buildGraphs(run), [run]);
  const playback = usePlayback(run.durationS);
  const { seek } = playback;
  const loaded = state !== null;

  const ghost = ghostParams(history, params);
  const ghostRun = useMemo(() => (ghost ? runProjectile(ghost) : null), [ghost]);

  // Reduced motion: show the finished trajectory straight away instead of animating.
  useEffect(() => {
    if (!reducedMotion || !loaded) return;
    seek(run.durationS);
    const timer = window.setTimeout(
      () => setHistory((previous) => markShown(previous, params)),
      SEEN_AFTER_MS,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, loaded, run, params, seek]);

  if (!state) return <p>{t("lab.loading")}</p>;

  const setParam = (name: ParamName, input: string) => {
    const next = parseParams({ ...state.params, [name]: input });
    if (next[name] === state.params[name]) return;
    playback.reset();
    setState({ ...state, params: next, versionMismatch: false, edited: true });
  };

  const setMode = (mode: Mode) =>
    setState({ ...state, mode, versionMismatch: false, edited: true });

  const play = () => {
    setHistory((previous) => markShown(previous, params));
    playback.play();
  };

  const { results } = run;
  const now = (values: Float64Array) =>
    formatNumber(sampleAt(run.t, values, playback.timeS), 2);

  return (
    <div className={styles.lab}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}

      <fieldset className={styles.modes}>
        <legend>{t("mode.legend")}</legend>
        {MODES.map((mode) => (
          <label key={mode}>
            <input
              type="radio"
              name="mode"
              value={mode}
              checked={state.mode === mode}
              onChange={() => setMode(mode)}
            />
            {t(`mode.${mode}`)}
          </label>
        ))}
      </fieldset>

      <div className={styles.columns}>
        <section className={styles.sceneColumn} aria-label={t("section.scene")}>
          <Scene run={run} ghost={compare ? ghostRun : null} timeS={playback.timeS} />
          <PlaybackBar
            playback={playback}
            durationS={run.durationS}
            onPlay={play}
            reducedMotion={reducedMotion}
          />
          <p data-testid="state">
            {t("playback.state", {
              timeS: formatNumber(playback.timeS, 2),
              xM: now(run.xM),
              yM: now(run.yM),
            })}
          </p>
          <p className={styles.results} data-testid="results">
            {t("results.summary", {
              rangeM: formatNumber(results.rangeM, 1),
              flightTimeS: formatNumber(results.flightTimeS, 1),
              maxHeightM: formatNumber(results.maxHeightM, 1),
              impactSpeedMps: formatNumber(results.impactSpeedMps, 1),
              impactAngleDeg: formatNumber(results.impactAngleDeg, 1),
            })}
          </p>
        </section>

        <section aria-label={t("section.controls")}>
          {CONTROLS[state.mode].map((name) => (
            <ParamControl key={name} name={name} value={state.params[name]} onChange={setParam} />
          ))}
          {state.mode === "guided" && (
            <p data-testid="fixed-values">
              {t("lab.fixedValues", {
                gravityMps2: state.params.gravityMps2,
                heightM: state.params.heightM,
              })}
            </p>
          )}
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={compare}
              onChange={(event) => setCompare(event.target.checked)}
            />
            {t("lab.compare")}
          </label>
        </section>
      </div>

      <section className={styles.graphs} aria-label={t("section.graphs")}>
        {GRAPHS[state.mode].map((id) => (
          <GraphPanel
            key={id}
            graph={graphs[id]}
            run={run}
            timeS={playback.timeS}
            onSeek={seek}
          />
        ))}
      </section>
    </div>
  );
}
