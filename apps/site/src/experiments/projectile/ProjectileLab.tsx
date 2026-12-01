"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { predictionT } from "../../lib/i18n/prediction";
import { sampleAt } from "../../lib/playback/sample";
import { usePlayback } from "../../lib/playback/usePlayback";
import { Tabs } from "../../lib/Tabs";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { ParamControl } from "./Controls";
import { DataTable } from "./DataTable";
import { MODES, PARAM_NAMES, parseParams, type Mode, type ParamName } from "./definition";
import { EMPTY_HISTORY, ghostParams, markShown } from "./ghost";
import { GraphPanel } from "./GraphPanel";
import { buildGraphs, type GraphId } from "./graphs";
import styles from "./lab.module.css";
import { PlaybackBar } from "./PlaybackBar";
import { PredictionPanel } from "./prediction/PredictionPanel";
import {
  commit,
  observed,
  promptAt,
  startPrediction,
  type Prediction,
} from "./prediction/state";
import { runProjectile } from "./run";
import { Scene } from "./Scene";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";

/** Wait before writing the URL: browsers throttle rapid history.replaceState calls. */
const URL_WRITE_DELAY_MS = 250;
/** With reduced motion, a setup counts as seen once it has stayed on screen this long. */
const SEEN_AFTER_MS = 1000;
/** Portrait phones get tabs under a sticky scene (PLAN §9.3). Mirrors lab.module.css. */
const TABBED_QUERY = "(orientation: portrait) and (max-width: 51.99rem)";

const TAB_IDS = ["controls", "graph", "data"] as const;
type TabId = (typeof TAB_IDS)[number];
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
  const [tab, setTab] = useState<TabId>("controls");
  // Memory only (no storage): a reload forgets predictions.
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const tabbed = useMediaQuery(TABBED_QUERY);

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    const parsed = parseUrlState(window.location.search);
    // A question starts by itself only on a bare URL, so it never replaces a shared setup.
    const bare = new URLSearchParams(window.location.search).size === 0;
    setState({ ...parsed, params: bare ? promptAt(0).setup : parsed.params, edited: false });
    if (bare) setPrediction(startPrediction(0, parsed.params));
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

  const prompt = prediction ? promptAt(prediction.index) : null;
  /** Everything that would reveal the answer is hidden while this is true. */
  const locked = prediction?.phase === "predict";

  // A question draws its own comparison runs; otherwise the last watched setup is the ghost.
  const ghost = prompt ? null : ghostParams(history, params);
  const ghosts = useMemo(
    () => (prompt ? prompt.compare : ghost ? [ghost] : []).map(runProjectile),
    [prompt, ghost],
  );

  // The committed flight has been watched to its end.
  const finished = run.durationS > 0 && playback.timeS >= run.durationS;
  useEffect(() => {
    if (finished) setPrediction((current) => current && observed(current));
  }, [finished, prediction?.phase]);

  // Reduced motion: show the finished trajectory straight away instead of animating.
  useEffect(() => {
    if (!reducedMotion || !loaded || locked) return;
    seek(run.durationS);
    const timer = window.setTimeout(
      () => setHistory((previous) => markShown(previous, params)),
      SEEN_AFTER_MS,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, loaded, locked, run, params, seek]);

  if (!state) return <p>{t("lab.loading")}</p>;

  const setParam = (name: ParamName, input: string) => {
    const next = parseParams({ ...state.params, [name]: input });
    if (next[name] === state.params[name]) return;
    playback.reset();
    // Changing the setup ends an answered question.
    setPrediction(null);
    setState({ ...state, params: next, versionMismatch: false, edited: true });
  };

  const setMode = (mode: Mode) => {
    // Free mode has no questions. An unanswered one also hands back the earlier setup.
    const restored = prediction?.phase === "predict" ? prediction.returnTo : state.params;
    if (restored !== state.params) playback.reset();
    setPrediction(null);
    setState({ ...state, mode, params: restored, versionMismatch: false, edited: true });
  };

  // Questions set up the lab without writing the URL, so a shared link survives a reload.
  const ask = (index: number, returnTo = state.params) => {
    playback.reset();
    setPrediction(startPrediction(index, returnTo));
    setState({ ...state, params: promptAt(index).setup });
  };

  const closeQuestion = (returnTo: State["params"]) => {
    playback.reset();
    setPrediction(null);
    setState({ ...state, params: returnTo });
  };

  const play = () => {
    setHistory((previous) => markShown(previous, params));
    playback.play();
  };

  const { results } = run;
  const now = (values: Float64Array) =>
    formatNumber(sampleAt(run.t, values, playback.timeS), 2);
  const summary = t("results.summary", {
    rangeM: formatNumber(results.rangeM, 1),
    flightTimeS: formatNumber(results.flightTimeS, 1),
    maxHeightM: formatNumber(results.maxHeightM, 1),
    impactSpeedMps: formatNumber(results.impactSpeedMps, 1),
    impactAngleDeg: formatNumber(results.impactAngleDeg, 1),
  });

  const modePicker = (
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
  );

  const questionCard =
    state.mode === "guided" &&
    (prediction ? (
      <PredictionPanel
        key={prediction.index}
        prediction={prediction}
        onCommit={(answer) => setPrediction(commit(prediction, answer))}
        onNext={() => ask(prediction.index + 1, prediction.returnTo)}
        onClose={() => closeQuestion(prediction.returnTo)}
      />
    ) : (
      <button type="button" onClick={() => ask(0)}>
        {predictionT("prediction.start")}
      </button>
    ));

  // No controls while a question is unanswered (they could show its answer); fixed while watching.
  const controls = locked ? null : (
    <fieldset className={styles.plain} disabled={prediction?.phase === "observe"}>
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
      {/* A question draws its own comparison runs. */}
      {!prompt && (
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={compare}
            onChange={(event) => setCompare(event.target.checked)}
          />
          {t("lab.compare")}
        </label>
      )}
    </fieldset>
  );

  const lockedNote = <p data-testid="locked">{predictionT("prediction.locked")}</p>;

  const scene = (
    <>
      <Scene
        run={run}
        ghosts={locked || (!prompt && !compare) ? [] : ghosts}
        timeS={playback.timeS}
        locked={locked}
      />
      <PlaybackBar
        playback={playback}
        durationS={run.durationS}
        onPlay={play}
        reducedMotion={reducedMotion}
        locked={locked}
      />
    </>
  );

  const position = locked ? null : (
    <p data-testid="state">
      {t("playback.state", {
        timeS: formatNumber(playback.timeS, 2),
        xM: now(run.xM),
        yM: now(run.yM),
      })}
    </p>
  );

  const resultsText = locked ? null : (
    <p className={styles.results} data-testid="results">
      {summary}
    </p>
  );

  const graphPanels = locked ? (
    lockedNote
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      {GRAPHS[state.mode].map((id) => (
        <GraphPanel key={id} graph={graphs[id]} run={run} timeS={playback.timeS} onSeek={seek} />
      ))}
    </section>
  );

  return (
    <div className={styles.lab}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={locked ? "" : summary} />

      {tabbed ? (
        <>
          {/* An unanswered question comes first, and the empty scene does not stick: otherwise it
              would push the answers off a small screen. Keys keep the typed answer on reorder. */}
          {locked && <Fragment key="ask">{questionCard}</Fragment>}
          <section
            key="scene"
            className={locked ? undefined : styles.sticky}
            aria-label={t("section.scene")}
          >
            {scene}
          </section>
          {!locked && <Fragment key="ask">{questionCard}</Fragment>}
          {resultsText}
          <Tabs<TabId>
            label={t("tabs.label")}
            tabs={TAB_IDS.map((id) => ({ id, title: t(`tabs.${id}`) }))}
            selected={tab}
            onSelect={setTab}
          >
            {tab === "controls" && (
              <div className={styles.tabbedControls}>
                {modePicker}
                {controls}
              </div>
            )}
            {tab === "graph" && graphPanels}
            {tab === "data" && locked && lockedNote}
            {tab === "data" && !locked && (
              <>
                {position}
                {GRAPHS[state.mode].map((id) => (
                  <section key={id}>
                    <h2 className={styles.dataTitle}>{t(graphs[id].titleKey)}</h2>
                    <DataTable graph={graphs[id]} run={run} />
                  </section>
                ))}
              </>
            )}
          </Tabs>
        </>
      ) : (
        <>
          {modePicker}
          <div className={styles.columns}>
            <section className={styles.sceneColumn} aria-label={t("section.scene")}>
              {scene}
              {position}
              {resultsText}
            </section>
            <section aria-label={t("section.controls")}>
              {questionCard}
              {controls}
            </section>
          </div>
          {graphPanels}
        </>
      )}
    </div>
  );
}
