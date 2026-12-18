"use client";

import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { circuitT as t } from "../../lib/i18n/circuit";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { ModePicker, ResultTiles } from "../../lib/lab/ModePicker";
import { ParamControl } from "../../lib/lab/ParamControl";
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
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";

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

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState({ ...parseUrlState(window.location.search), edited: false });
  }, []);
  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && !state.measuring ? serializeUrlState(state) : null);

  const { mode, params } = state ?? DEFAULT_STATE;
  const run = useMemo(() => runCircuit(params, mode), [JSON.stringify(params), mode]);

  if (!state) return <p>{t("lab.loading")}</p>;

  const change = (next: Partial<State>) =>
    setState({ ...state, ...next, versionMismatch: false, edited: true });
  const setParams = (input: Partial<Record<ParamName, unknown>>) => {
    const next = parseParams({ ...params, ...input });
    if (PARAM_NAMES.some((name) => next[name] !== params[name])) change({ params: next });
  };
  /** A tap on the graph: the nearest half volt. */
  const pickVoltage = (voltageV: number) =>
    setParams({ sourceVoltageV: Math.round(voltageV / SLIDER_STEPS.sourceVoltageV) * SLIDER_STEPS.sourceVoltageV });

  const text = resultText(run);
  // The second resistor does not exist in the single layout.
  const names = PARAM_NAMES.filter((name) => mode !== "single" || name !== "resistor2Ohm");

  const modePicker = (
    <ModePicker
      modes={PICKER_MODES}
      selected={state.measuring ? "measure" : mode}
      label={(id) => t(`mode.${id}`)}
      onSelect={(next: PickerMode) =>
        change(next === "measure" ? { measuring: true } : { mode: next, measuring: false })
      }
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
  const controls = (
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
  const results = (
    <div className={styles.resultCard}>
      <ResultTiles items={resultTiles(run)} />
      <p className={styles.results} data-testid="results">
        {text}
      </p>
      {params.sourceVoltageV > 0 && <p className={styles.results}>{slopeText(run)}</p>}
    </div>
  );
  const graphs = (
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
      <Announcer message={text} />

      {tabbed ? (
        <>
          <section key="scene" className={styles.sticky} aria-label={t("section.scene")}>
            <Scene run={run} />
          </section>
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
            {tab === "data" && (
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
                <Scene run={run} />
              </section>
              {graphs}
            </div>
            <section aria-label={t("section.controls")}>
              {results}
              {controls}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
