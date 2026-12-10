"use client";

import { Fragment, lazy, Suspense, useEffect, useId, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { springMassT as t } from "../../lib/i18n/spring-mass";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { GraphSwitch, ModePicker, ResultTiles } from "../../lib/lab/ModePicker";
import { ParamControl } from "../../lib/lab/ParamControl";
import { PlaybackBar } from "../../lib/lab/PlaybackBar";
import { commitAnswer, newQuestion, observed } from "../../lib/lab/question";
import { formatStepMs } from "../../lib/lab/step";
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
  SOLVERS,
  type ParamName,
  type Solver,
} from "./definition";
import {
  EnergyGraph,
  EnergyTable,
  PositionGraph,
  PositionTable,
  VelocityGraph,
  VelocityTable,
} from "./Graphs";
import { energyText, resultText, resultTiles } from "./results";
import { effectiveSettings, runSpringMass } from "./run";
import { Scene } from "./Scene";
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

export function SpringMassLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<TabId>("controls");
  // Which graph a wide screen shows (Advanced has three); a phone shows them all.
  const [graphId, setGraphId] = useState("x");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const tabbed = useMediaQuery(TABBED_QUERY);
  const solverId = useId();

  // Memory only (no storage): a reload forgets predictions.
  const { question, setQuestion, module } = usePrediction();

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState({ ...parseUrlState(window.location.search), edited: false });
  }, []);
  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && state.mode !== "measure" ? serializeUrlState(state) : null);

  const { mode, params, solver, velocity, debug } = state ?? DEFAULT_STATE;
  // A question's setup runs as in Free mode, so that its damping applies.
  const settings = effectiveSettings(question ? "free" : mode, params, solver);
  // Recomputed only when something that runs has changed.
  const key = JSON.stringify([settings, debug]);
  const run = useMemo(
    () => runSpringMass(settings, debug ? () => performance.now() : undefined),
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
  // A committed answer's result stays hidden until its run is played: the numbers and the whole curve
  // would give the answer away.
  const veiled = locked || (watching && !playback.playing && playback.timeS === 0);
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

  const text = resultText(run);
  const drift = mode === "advanced" ? energyText(run) : null;
  const now = (values: Float64Array) => formatNumber(sampleAt(run.t, values, playback.timeS), 3);

  const modePicker = (
    <ModePicker
      modes={MODES}
      selected={mode}
      label={(id) => t(`mode.${id}`)}
      // An unanswered question hands back the setup it replaced.
      onSelect={(next) =>
        change({ mode: next, params: locked && question ? question.returnTo : params })
      }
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
      <p>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={velocity}
            onChange={(event) => change({ velocity: event.target.checked })}
          />
          {t("controls.velocity")}
        </label>
      </p>
      {mode === "guided" && (
        <p data-testid="fixed-values">
          {t(settings.dampingKgPerS > 0 ? "controls.fixedDamped" : "controls.fixed", {
            stiffnessNPerM: params.stiffnessNPerM,
            dampingKgPerS: settings.dampingKgPerS,
            periods: params.periods,
          })}
        </p>
      )}
    </fieldset>
  );
  const lockedNote = <p data-testid="locked">{t("prediction.locked")}</p>;

  const sceneView = <Scene run={run} timeS={locked ? 0 : playback.timeS} showVelocity={velocity} />;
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
        xM: now(run.xM),
        vMps: now(run.vMps),
      })}
    </p>
  );

  const results = veiled ? null : (
    <>
      <div className={styles.resultCard}>
        <ResultTiles items={resultTiles(run)} />
        <p className={styles.results} data-testid="results">
          {text}
        </p>
      </div>
      {drift && <p data-testid="energy-drift">{drift}</p>}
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
  const advanced = mode === "advanced";
  // With room for one graph at a time the others are only hidden, so all stay in the page.
  const shown = advanced ? graphId : "x";
  const graphs = veiled ? (
    locked ? lockedNote : <p>{t("graph.press")}</p>
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      {advanced && (
        <GraphSwitch
          graphs={[
            { id: "x", title: t("graph.x") },
            { id: "v", title: t("graph.v") },
            { id: "energy", title: t("graph.energy") },
          ]}
          selected={shown}
          onSelect={setGraphId}
        />
      )}
      <div data-inactive={shown !== "x"}>
        <PositionGraph {...graphProps} />
      </div>
      {advanced && (
        <>
          <div data-inactive={shown !== "v"}>
            <VelocityGraph {...graphProps} />
          </div>
          <div data-inactive={shown !== "energy"}>
            <EnergyGraph {...graphProps} />
          </div>
        </>
      )}
    </section>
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

  return (
    <div className={`${styles.lab} ${styles.standard}`}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={veiled ? "" : drift ? `${text} ${drift}` : text} />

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
                  <h2 className={styles.dataTitle}>{t("graph.x")}</h2>
                  <PositionTable run={run} />
                </section>
                {advanced && (
                  <>
                    <section>
                      <h2 className={styles.dataTitle}>{t("graph.v")}</h2>
                      <VelocityTable run={run} />
                    </section>
                    <section>
                      <h2 className={styles.dataTitle}>{t("graph.energy")}</h2>
                      <EnergyTable run={run} />
                    </section>
                  </>
                )}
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
