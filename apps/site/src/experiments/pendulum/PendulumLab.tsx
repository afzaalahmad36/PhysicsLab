"use client";

import { Fragment, lazy, Suspense, useEffect, useId, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { pendulumT as t } from "../../lib/i18n/pendulum";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { ModePicker } from "../../lib/lab/ModePicker";
import { ParamControl } from "../../lib/lab/ParamControl";
import { PlaybackBar } from "../../lib/lab/PlaybackBar";
import { sampleAt } from "../../lib/playback/sample";
import { usePlayback } from "../../lib/playback/usePlayback";
import { Tabs } from "../../lib/Tabs";
import { useMediaQuery } from "../../lib/useMediaQuery";
import {
  MODES,
  PARAM_SPECS,
  parseParams,
  SLIDER_STEPS,
  SOLVERS,
  type Mode,
  type ParamName,
  type Solver,
} from "./definition";
import { AngleGraph, AngleTable, EnergyGraph, EnergyTable } from "./Graphs";
import { energyText, formatStepMs, periodText, spinText } from "./results";
import { commitAnswer, newQuestion, observed } from "./question";
import { effectiveSettings, runPendulum } from "./run";
import { Scene } from "./Scene";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";
import { usePrediction } from "./usePrediction";

// Measure mode is its own chunk, downloaded only when the student enters it (ADR-008).
const MeasureView = lazy(() => import("./measure/MeasureView"));

const TAB_IDS = ["controls", "graph", "data"] as const;
type TabId = (typeof TAB_IDS)[number];
const CONTROLS: Record<Mode, readonly ParamName[]> = {
  guided: ["lengthM", "amplitudeDeg"],
  free: ["lengthM", "amplitudeDeg", "gravityMps2", "periods"],
  advanced: ["lengthM", "amplitudeDeg", "gravityMps2", "dampingPerS", "periods", "dtMs"],
  measure: [],
};

type State = ParsedUrl & {
  /** The URL is left as it arrived until the user changes something. */
  edited: boolean;
};

export function PendulumLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<TabId>("controls");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const tabbed = useMediaQuery(TABBED_QUERY);
  const solverId = useId();
  // Memory only (no storage): a reload forgets predictions.
  const { question, setQuestion, module } = usePrediction();

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    const parsed = parseUrlState(window.location.search);
    setState({ ...parsed, edited: false });
    // A question starts by itself only on a bare URL, so it never replaces a shared setup.
    if (new URLSearchParams(window.location.search).size === 0) {
      setQuestion(newQuestion(0, parsed.params));
    }
  }, [setQuestion]);
  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && state.mode !== "measure" ? serializeUrlState(state) : null);

  const { mode, params, solver, debug } = state ?? DEFAULT_STATE;
  const settings = effectiveSettings(mode, params, solver);
  // Recomputed only when something that runs has changed.
  const key = JSON.stringify([settings, debug]);
  const run = useMemo(
    () => runPendulum(settings, debug ? () => performance.now() : undefined),
    [key],
  );
  const playback = usePlayback(run.durationS);
  const { seek } = playback;
  const loaded = state !== null;

  /** Everything that would reveal the answer is hidden while this is true. */
  const locked = question?.phase === "predict";

  // A question's setup arrives with its code. It does not count as an edit, so no URL is written.
  const questionIndex = question?.index;
  useEffect(() => {
    if (!module || questionIndex === undefined || !loaded) return;
    const { setup } = module.promptAt(questionIndex);
    setState((s) => s && { ...s, params: setup });
  }, [module, questionIndex, loaded]);

  // The committed run has been watched to its end.
  const finished = run.durationS > 0 && playback.timeS >= run.durationS;
  useEffect(() => {
    if (finished) setQuestion((current) => current && observed(current));
  }, [finished, question?.phase, setQuestion]);

  // Reduced motion: there is no Play, so a committed answer goes straight to the end.
  const watching = question?.phase === "observe";
  useEffect(() => {
    if (reducedMotion && watching) seek(run.durationS);
  }, [reducedMotion, watching, run.durationS, seek]);

  if (!state) return <p>{t("lab.loading")}</p>;

  const change = (next: Partial<State>) => {
    const updated: State = { ...state, ...next, versionMismatch: false, edited: true };
    const after = effectiveSettings(updated.mode, updated.params, updated.solver);
    if (JSON.stringify(after) !== JSON.stringify(settings)) playback.reset();
    // Changing the setup or the mode ends a question.
    setQuestion(null);
    setState(updated);
  };
  // An unanswered question hands back the setup it replaced.
  const restored = locked && question ? question.returnTo : params;
  const setMode = (next: Mode) => change({ mode: next, params: restored });
  const ask = (index: number, returnTo = params) => {
    playback.reset();
    setQuestion(newQuestion(index, returnTo));
  };
  const closeQuestion = () => {
    if (!question) return;
    playback.reset();
    setQuestion(null);
    setState({ ...state, params: question.returnTo });
  };
  const setParam = (name: ParamName, input: string) => {
    const next = parseParams({ ...params, [name]: input });
    if (next[name] !== params[name]) change({ params: next });
  };

  const now = (values: Float64Array) => formatNumber(sampleAt(run.t, values, playback.timeS), 1);
  const periods = periodText(run);
  const drift = mode === "advanced" ? energyText(run) : null;
  const spin = spinText(run);

  const modePicker = (
    <ModePicker
      modes={MODES}
      selected={mode}
      label={(id) => t(`mode.${id}`)}
      onSelect={setMode}
    />
  );

  const questionCard =
    mode !== "guided" ? null : question ? (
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
      <button type="button" onClick={() => ask(0)}>
        {t("prediction.start")}
      </button>
    );

  // No controls while a question is unanswered (they could show its answer); fixed while watching.
  const controls = locked ? null : (
    <fieldset className={styles.plain} disabled={watching}>
      {mode === "advanced" && (
        <p className={styles.row}>
          <label htmlFor={solverId}>{t("controls.solver")}</label>
          <select
            id={solverId}
            value={solver}
            onChange={(event) => change({ solver: event.target.value as Solver })}
          >
            {SOLVERS.map((id) => (
              <option key={id} value={id}>
                {t(`solver.${id}`)}
              </option>
            ))}
          </select>
        </p>
      )}
      {CONTROLS[mode].map((name) => (
        <div key={name}>
          <ParamControl
            name={name}
            label={t(`param.${name}`)}
            value={params[name]}
            min={PARAM_SPECS[name].min}
            max={PARAM_SPECS[name].max}
            step={SLIDER_STEPS[name]}
            onChange={setParam}
          />
          {/* The step on screen must never differ silently from the one that runs. */}
          {name === "dtMs" && run.dtS > run.chosenDtS && (
            <p data-testid="step-used">
              {t("controls.stepRaised", {
                used: formatStepMs(run.dtS),
                chosen: formatStepMs(run.chosenDtS),
              })}
            </p>
          )}
        </div>
      ))}
      {mode === "guided" && (
        <p data-testid="fixed-values">
          {t("controls.fixed", {
            gravityMps2: params.gravityMps2,
            periods: params.periods,
          })}
        </p>
      )}
    </fieldset>
  );

  const lockedNote = <p data-testid="locked">{t("prediction.locked")}</p>;

  const scene = (
    <>
      <Scene run={run} timeS={locked ? 0 : playback.timeS} />
      <PlaybackBar
        playback={playback}
        durationS={run.durationS}
        onPlay={playback.play}
        reducedMotion={reducedMotion}
        locked={locked}
      />
    </>
  );

  const position = locked ? null : (
    <p data-testid="state">
      {t("playback.state", {
        timeS: formatNumber(playback.timeS, 2),
        thetaDeg: now(run.thetaDeg),
        smallDeg: now(run.smallDeg),
      })}
    </p>
  );

  const results = locked ? null : (
    <>
      <p className={styles.results} data-testid="results">
        {periods}
      </p>
      {drift && <p data-testid="energy-drift">{drift}</p>}
      {spin && <p data-testid="spin">{spin}</p>}
      {debug && (
        <p data-testid="debug">
          {t("debug.timing", {
            total: formatNumber(run.computeMs, 1),
            steps: run.t.length - 1,
            dtMs: formatStepMs(run.dtS),
          })}
        </p>
      )}
    </>
  );

  const graphProps = { run, timeS: playback.timeS, onSeek: playback.seek };
  const graphs = locked ? (
    lockedNote
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      <AngleGraph {...graphProps} />
      {mode === "advanced" && <EnergyGraph {...graphProps} />}
    </section>
  );

  // Nothing of the lab below is rendered while measuring, so no true value can show through.
  if (mode === "measure") {
    return (
      <div className={styles.lab}>
        {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
        {modePicker}
        <Suspense fallback={<p>{t("lab.loading")}</p>}>
          <MeasureView tabbed={tabbed} />
        </Suspense>
      </div>
    );
  }

  return (
    <div className={styles.lab}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={locked ? "" : drift ? `${periods} ${drift}` : periods} />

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
            {scene}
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
            {tab === "data" && !locked && (
              <>
                {position}
                <section>
                  <h2 className={styles.dataTitle}>{t("graph.theta")}</h2>
                  <AngleTable run={run} />
                </section>
                {mode === "advanced" && run.energyChange && (
                  <section>
                    <h2 className={styles.dataTitle}>{t("graph.energy")}</h2>
                    <EnergyTable run={run} />
                    <p>{t("graph.energyNote")}</p>
                  </section>
                )}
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
              {results}
            </section>
            <section aria-label={t("section.controls")}>
              {questionCard}
              {controls}
            </section>
          </div>
          {graphs}
        </>
      )}
    </div>
  );
}
