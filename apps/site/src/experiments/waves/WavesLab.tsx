"use client";

import { Fragment, lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { wavesT as t } from "../../lib/i18n/waves";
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
  CONTROLS,
  MODES,
  PARAM_SPECS,
  parseParams,
  SLIDER_STEPS,
  WINDOW_M,
  type Mode,
  type ParamName,
} from "./definition";
import { DisplacementGraph, DisplacementTable } from "./Graphs";
import { resultText, resultTiles, slopeText } from "./results";
import { runWaves } from "./run";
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
};

export function WavesLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<TabId>("controls");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const tabbed = useMediaQuery(TABBED_QUERY);

  // Memory only (no storage): a reload forgets predictions.
  const { question, setQuestion, module } = usePrediction();

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState({ ...parseUrlState(window.location.search), edited: false });
  }, []);
  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && state.mode !== "measure" ? serializeUrlState(state) : null);

  const { mode, params, components } = state ?? DEFAULT_STATE;
  // Recomputed only when something that runs has changed.
  const key = JSON.stringify([mode, params]);
  // Measure mode shows no run; the travelling run behind it is never rendered.
  const run = useMemo(() => runWaves(mode === "measure" ? "travelling" : mode, params), [key]);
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
  // A committed answer's result stays hidden until its run is played: the numbers and the whole curve
  // would give the answer away.
  const veiled = locked || (watching && !playback.playing && playback.timeS === 0);
  useEffect(() => {
    if (reducedMotion && watching) seek(run.durationS);
  }, [reducedMotion, watching, run.durationS, seek]);

  if (!state) return <p>{t("lab.loading")}</p>;

  const change = (next: Partial<State>) => {
    const updated: State = { ...state, ...next, versionMismatch: false, edited: true };
    if (JSON.stringify([updated.mode, updated.params]) !== key) playback.reset();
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
  const setParam = (name: ParamName, input: string) => {
    const next = parseParams({ ...params, [name]: input });
    if (next[name] !== params[name]) change({ params: next });
  };
  const standing = mode === "standing";
  const spanM = run.spanM;

  const text = resultText(run);
  const slope = slopeText(run);
  const now = (values: Float64Array) => formatNumber(sampleAt(run.t, values, playback.timeS), 3);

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

  // Nothing of the lab below is rendered while measuring, so no true value can show through.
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
      {CONTROLS[mode].map((name) => (
        <ParamControl
          key={name}
          name={name}
          label={t(`param.${name}`)}
          value={params[name]}
          min={PARAM_SPECS[name].min}
          // The graph can watch only a point that is on the string.
          max={name === "probeM" ? spanM : PARAM_SPECS[name].max}
          step={SLIDER_STEPS[name]}
          onChange={setParam}
        />
      ))}
      {standing && (
        <p>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={components}
              onChange={(event) => change({ components: event.target.checked })}
            />
            {t("controls.components")}
          </label>
        </p>
      )}
      <p data-testid="fixed-values">
        {standing ? t("controls.fixedStanding") : t("controls.fixedTravelling", { spanM: WINDOW_M })}
      </p>
    </fieldset>
  );

  const lockedNote = <p data-testid="locked">{t("prediction.locked")}</p>;
  const sceneView = (
    <Scene
      run={run}
      timeS={locked ? 0 : playback.timeS}
      components={components && standing}
      locked={locked}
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
  const position = veiled ? null : (
    <p data-testid="state">
      {t("playback.state", {
        timeS: formatNumber(playback.timeS, 2),
        yM: now(run.yM),
        probeM: formatNumber(run.probeM, 2),
      })}
    </p>
  );
  const results = veiled ? null : (
    <div className={styles.resultCard}>
      <ResultTiles items={resultTiles(run)} />
      <p className={styles.results} data-testid="results">
        {text}
      </p>
      {slope && <p data-testid="steep">{slope}</p>}
    </div>
  );
  const graphs = veiled ? (
    locked ? lockedNote : <p>{t("graph.press")}</p>
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      {/* The single frame sizes a graph through this wrapper (lab.module.css), as in the other labs. */}
      <div data-inactive={false}>
        <DisplacementGraph run={run} timeS={playback.timeS} onSeek={playback.seek} />
      </div>
    </section>
  );

  return (
    <div className={`${styles.lab} ${styles.standard}`}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={veiled ? "" : slope ? `${text} ${slope}` : text} />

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
                  <DisplacementTable run={run} />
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
