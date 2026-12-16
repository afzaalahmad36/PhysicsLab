"use client";

import { Fragment, lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { rippleT as t } from "../../lib/i18n/ripple";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { ModePicker, ResultTiles } from "../../lib/lab/ModePicker";
import { ParamControl } from "../../lib/lab/ParamControl";
import { PlaybackBar } from "../../lib/lab/PlaybackBar";
import { commitAnswer, newQuestion, observed } from "../../lib/lab/question";
import { sampleAt } from "../../lib/playback/sample";
import { usePlayback } from "../../lib/playback/usePlayback";
import { Tabs } from "../../lib/Tabs";
import { useMediaQuery } from "../../lib/useMediaQuery";
import {
  MODES,
  PARAM_NAMES,
  PARAM_SPECS,
  parseParams,
  SLIDER_STEPS,
  type ParamName,
  type Mode,
  type Params,
} from "./definition";
import { HeightGraph, HeightTable } from "./Graphs";
import { resultText, resultTiles } from "./results";
import { runRipple } from "./run";
import { Scene } from "./Scene";
import type { Snapshot } from "./snapshot";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";
import { usePrediction } from "./usePrediction";

// Measure mode is its own chunk, downloaded only when the student enters it.
const MeasureView = lazy(() => import("./measure/MeasureView"));

const TAB_IDS = ["controls", "graph", "data"] as const;
type TabId = (typeof TAB_IDS)[number];
type State = ParsedUrl & {
  /** The URL is left as it arrived until the user changes something. */
  edited: boolean;
  /** ?debug=1 shows how long the field and a frame take. */
  debug: boolean;
};

/** What the field and the clock depend on: moving the probe does not restart the water. */
const waveKey = (p: Params) =>
  JSON.stringify([p.separationCm, p.wavelengthCm, p.frequencyHz, p.phaseDeg]);

export function RippleLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<TabId>("controls");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const tabbed = useMediaQuery(TABBED_QUERY);
  // Written by the scene while it draws and read at the next render, so it costs no render itself.
  const timings = useRef({ field: 0, frame: 0 });

  // Memory only (no storage): a reload forgets predictions.
  const { question, setQuestion, module } = usePrediction();

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    const search = window.location.search;
    const debug = new URLSearchParams(search).get("debug") === "1";
    setState({ ...parseUrlState(search), edited: false, debug });
  }, []);
  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && state.mode !== "measure" ? serializeUrlState(state) : null);

  const { mode, params } = state ?? DEFAULT_STATE;
  const run = useMemo(() => runRipple(params), [JSON.stringify(params)]);
  const playback = usePlayback(run.durationS);
  const { seek } = playback;
  const loaded = state !== null;

  /** Everything that would reveal the answer is hidden while this is true. */
  const locked = question?.phase === "predict";

  // A question's setup arrives with its code. It does not count as an edit, so no URL is written.
  const questionIndex = question?.index;
  useEffect(() => {
    if (!module || questionIndex === undefined || !loaded) return;
    const { mode: promptMode, setup } = module.promptAt(questionIndex);
    setState((s) => s && { ...s, mode: promptMode, params: setup });
  }, [module, questionIndex, loaded]);

  // The committed run has been watched to its end.
  const finished = run.durationS > 0 && playback.timeS >= run.durationS;
  useEffect(() => {
    if (finished) setQuestion((current) => current && observed(current));
  }, [finished, question?.phase, setQuestion]);

  // Reduced motion: there is no Play, so a committed answer goes straight to the end.
  const watching = question?.phase === "observe";
  // A committed answer's result stays hidden until its run is played.
  const veiled = locked || (watching && !playback.playing && playback.timeS === 0);
  useEffect(() => {
    if (reducedMotion && watching) seek(run.durationS);
  }, [reducedMotion, watching, run.durationS, seek]);

  if (!state) return <p>{t("lab.loading")}</p>;

  const change = (next: Partial<State>) => {
    const updated: State = { ...state, ...next, versionMismatch: false, edited: true };
    if (waveKey(updated.params) !== waveKey(params) || updated.mode === "measure") playback.reset();
    // Changing the setup or the mode ends a question.
    setQuestion(null);
    setState(updated);
  };
  const ask = (index: number, returnTo: Snapshot = { mode, params }) => {
    playback.reset();
    setQuestion(newQuestion(index, returnTo));
  };
  const closeQuestion = () => {
    if (!question) return;
    playback.reset();
    setQuestion(null);
    setState({ ...state, ...question.returnTo });
  };
  const setParams = (input: Partial<Record<ParamName, unknown>>) => {
    const next = parseParams({ ...params, ...input });
    if (PARAM_NAMES.some((name) => next[name] !== params[name])) change({ params: next });
  };

  const text = resultText(run);

  const modePicker = (
    <ModePicker
      modes={MODES}
      selected={mode}
      label={(id) => t(`mode.${id}`)}
      // An unanswered question hands back the setup it replaced.
      onSelect={(next: Mode) =>
        change({ mode: next, params: locked && question ? question.returnTo.params : params })
      }
    />
  );
  if (mode === "measure") {
    return (
      <div className={`${styles.lab} ${styles.standard}`}>
        {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
        {modePicker}
        <Suspense fallback={<p>{t("lab.loading")}</p>}>
          <MeasureView tabbed={tabbed} />
        </Suspense>
      </div>
    );
  }

  const questionCard = question ? (
    module ? (
      <module.PredictionPanel
        key={question.index}
        question={question}
        onCommit={(answer) => setQuestion(commitAnswer(question, answer))}
        onNext={() => ask(question.index + 1, question.returnTo)}
        onClose={closeQuestion}
      />
    ) : (
      <p>{t("lab.loading")}</p>
    )
  ) : (
    <button type="button" data-testid="ask" onClick={() => ask(0)}>
      {t("prediction.start")}
    </button>
  );

  // No controls while a question is unanswered (they could show its answer); fixed while watching.
  const controls = locked ? null : (
    <fieldset className={styles.plain} disabled={watching}>
      {PARAM_NAMES.map((name) => (
        <ParamControl
          key={name}
          name={name}
          label={t(`param.${name}`)}
          value={params[name]}
          min={PARAM_SPECS[name].min}
          max={PARAM_SPECS[name].max}
          step={SLIDER_STEPS[name]}
          onChange={(changed, input) => setParams({ [changed]: input })}
        />
      ))}
      <p>{t("controls.probeHelp")}</p>
    </fieldset>
  );
  const sceneView = (
    <Scene
      run={run}
      params={params}
      mode={mode}
      timeS={locked ? 0 : playback.timeS}
      locked={locked}
      fixed={watching}
      onProbe={(probeXCm, probeYCm) => setParams({ probeXCm, probeYCm })}
      onTiming={state.debug ? (kind, ms) => (timings.current[kind] = ms) : undefined}
    />
  );
  const playbackBar = (
    <PlaybackBar
      playback={playback}
      durationS={run.durationS}
      onPlay={playback.play}
      reducedMotion={reducedMotion}
      locked={locked}
    />
  );
  const lockedNote = <p data-testid="locked">{t("prediction.locked")}</p>;
  const position = veiled ? null : (
    <p data-testid="state">
      {t("playback.state", {
        timeS: formatNumber(playback.timeS, 2),
        yMm: formatNumber(sampleAt(run.t, run.yMm, playback.timeS), 3),
        xCm: formatNumber(params.probeXCm, 1),
        yCm: formatNumber(params.probeYCm, 1),
      })}
    </p>
  );
  const results = veiled ? null : (
    <div className={styles.resultCard}>
      <ResultTiles items={resultTiles(run)} />
      <p className={styles.results} data-testid="results">
        {text}
      </p>
      {mode === "pattern" && <p className={styles.results}>{t("results.patternNote")}</p>}
      {state.debug && (
        <p data-testid="debug">
          {t("debug.times", {
            fieldMs: formatNumber(timings.current.field, 1),
            frameMs: formatNumber(timings.current.frame, 1),
          })}
        </p>
      )}
    </div>
  );
  const graphs = veiled ? (
    locked ? lockedNote : <p>{t("graph.press")}</p>
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      {/* The single frame sizes a graph through this wrapper (lab.module.css), as in the other labs. */}
      <div data-inactive={false}>
        <HeightGraph run={run} timeS={playback.timeS} onSeek={playback.seek} />
      </div>
    </section>
  );

  return (
    <div className={`${styles.lab} ${styles.standard}`}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={veiled ? "" : text} />

      {tabbed ? (
        <>
          {/* An unanswered question comes first, and the scene does not stick: otherwise it would
              push the answers off a small screen. Keys keep the typed answer on reorder. */}
          {locked && <Fragment key="ask">{questionCard}</Fragment>}
          <section
            key="scene"
            className={locked ? undefined : styles.sticky}
            aria-label={t("section.scene")}
          >
            {sceneView}
            {playbackBar}
          </section>
          {!locked && <Fragment key="ask">{questionCard}</Fragment>}
          {results}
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
            {tab === "graph" && graphs}
            {tab === "data" && locked && lockedNote}
            {tab === "data" && !veiled && (
              <>
                {position}
                <section>
                  <HeightTable run={run} />
                </section>
              </>
            )}
          </Tabs>
        </>
      ) : (
        <>
          {modePicker}
          <div className={styles.columns}>
            <div>
              <section className={styles.sceneColumn} aria-label={t("section.scene")}>
                {sceneView}
              </section>
              {graphs}
              {playbackBar}
            </div>
            <section aria-label={t("section.controls")}>
              {/* An open question comes first, so that its outcome is not below the fold. */}
              {question && questionCard}
              {results}
              {position}
              {controls}
              {!question && questionCard}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
