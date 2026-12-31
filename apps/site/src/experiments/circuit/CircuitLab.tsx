"use client";

import { Fragment, lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { circuitT as t } from "../../lib/i18n/circuit";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { ModePicker, ResultTiles } from "../../lib/lab/ModePicker";
import { ParamControl } from "../../lib/lab/ParamControl";
import { commitAnswer, newQuestion, observed } from "../../lib/lab/question";
import { Tabs } from "../../lib/Tabs";
import { useMediaQuery } from "../../lib/useMediaQuery";
import {
  MODES,
  PARAM_NAMES,
  PARAM_SPECS,
  parseParams,
  SLIDER_STEPS,
  type ParamName,
} from "./definition";
import { ResistorTable, SweepTable, VoltageGraph } from "./Graphs";
import { resultText, resultTiles, slopeText } from "./results";
import { runCircuit } from "./run";
import { Scene } from "./Scene";
import type { Snapshot } from "./snapshot";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";
import { usePrediction } from "./usePrediction";

// Measure mode is its own chunk, downloaded only when the student enters it.
const MeasureView = lazy(() => import("./measure/MeasureView"));

const PICKER_MODES = [...MODES, "measure"] as const;
type PickerMode = (typeof PICKER_MODES)[number];
const TAB_IDS = ["controls", "graph", "data"] as const;
type TabId = (typeof TAB_IDS)[number];
type State = ParsedUrl & {
  /** The URL is left as it arrived until the user changes something. */
  edited: boolean;
};

export function CircuitLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [tab, setTab] = useState<TabId>("controls");
  const tabbed = useMediaQuery(TABBED_QUERY);
  // Memory only (no storage): a reload forgets predictions.
  const { question, setQuestion, module } = usePrediction();

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState({ ...parseUrlState(window.location.search), edited: false });
  }, []);
  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && !state.measuring ? serializeUrlState(state) : null);

  const { mode, params } = state ?? DEFAULT_STATE;
  const run = useMemo(() => runCircuit(params, mode), [JSON.stringify(params), mode]);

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

  if (!state) return <p>{t("lab.loading")}</p>;

  const change = (next: Partial<State>) => {
    // Changing the setup or the layout ends a question.
    setQuestion(null);
    setState({ ...state, ...next, versionMismatch: false, edited: true });
  };
  const ask = (index: number, returnTo: Snapshot = { mode, params }) => setQuestion(newQuestion(index, returnTo));
  const closeQuestion = () => {
    if (!question) return;
    setQuestion(null);
    setState({ ...state, ...question.returnTo });
  };
  const setParams = (input: Partial<Record<ParamName, unknown>>) => {
    const next = parseParams({ ...params, ...input });
    if (PARAM_NAMES.some((name) => next[name] !== params[name])) change({ params: next });
  };
  /** A tap on the graph: the nearest half volt. */
  const pickVoltage = (voltageV: number) =>
    setParams({ sourceVoltageV: Math.round(voltageV / SLIDER_STEPS.sourceVoltageV) * SLIDER_STEPS.sourceVoltageV });

  const text = resultText(run);
  const lockedNote = <p data-testid="locked">{t("prediction.locked")}</p>;
  // The second resistor does not exist in the single layout.
  const names = PARAM_NAMES.filter((name) => mode !== "single" || name !== "resistor2Ohm");

  const modePicker = (
    <ModePicker
      modes={PICKER_MODES}
      selected={state.measuring ? "measure" : mode}
      label={(id) => t(`mode.${id}`)}
      // An unanswered question hands back the setup it replaced.
      onSelect={(next: PickerMode) => {
        const handBack = locked && question ? { params: question.returnTo.params } : {};
        change(next === "measure" ? { measuring: true, ...handBack } : { mode: next, measuring: false, ...handBack });
      }}
    />
  );
  if (state.measuring) {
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
        // The lab is static, so a locked-in answer goes straight to the explanation.
        onCommit={(answer) => setQuestion(observed(commitAnswer(question, answer)))}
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
  // No controls while a question is unanswered: they could show its answer.
  const controls = locked ? null : (
    <fieldset className={styles.plain}>
      {names.map((name) => (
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
      <p>{t("controls.graphHelp")}</p>
    </fieldset>
  );
  const results = locked ? null : (
    <div className={styles.resultCard}>
      <ResultTiles items={resultTiles(run)} />
      <p className={styles.results} data-testid="results">
        {text}
      </p>
      {params.sourceVoltageV > 0 && <p className={styles.results}>{slopeText(run)}</p>}
    </div>
  );
  const graphs = locked ? (
    lockedNote
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      {/* The single frame sizes a graph through this wrapper (lab.module.css), as in the other labs. */}
      <div data-inactive={false}>
        <VoltageGraph run={run} onPickVoltageV={pickVoltage} />
      </div>
    </section>
  );

  return (
    <div className={`${styles.lab} ${styles.standard}`}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={locked ? "" : text} />

      {tabbed ? (
        <>
          {/* An unanswered question comes first, and the scene does not stick: otherwise it would
              push the answers off a small screen. Keys keep the typed answer on reorder. */}
          {locked && <Fragment key="ask">{questionCard}</Fragment>}
          <section key="scene" className={locked ? undefined : styles.sticky} aria-label={t("section.scene")}>
            <Scene run={run} locked={locked} />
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
                <section>
                  <ResistorTable run={run} />
                </section>
                <section>
                  <SweepTable run={run} />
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
                <Scene run={run} locked={locked} />
              </section>
              {graphs}
            </div>
            <section aria-label={t("section.controls")}>
              {/* An open question comes first, so that its outcome is not below the fold. */}
              {question && questionCard}
              {results}
              {controls}
              {!question && questionCard}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
