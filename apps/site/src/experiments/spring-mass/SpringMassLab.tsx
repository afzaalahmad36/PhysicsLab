"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { springMassT as t } from "../../lib/i18n/spring-mass";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { GraphSwitch, ModePicker, ResultTiles } from "../../lib/lab/ModePicker";
import { ParamControl } from "../../lib/lab/ParamControl";
import { PlaybackBar } from "../../lib/lab/PlaybackBar";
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

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    setState({ ...parseUrlState(window.location.search), edited: false });
  }, []);
  useUrlWriter(state?.edited ? serializeUrlState(state) : null);

  const { mode, params, solver, velocity, debug } = state ?? DEFAULT_STATE;
  const settings = effectiveSettings(mode, params, solver);
  // Recomputed only when something that runs has changed.
  const key = JSON.stringify([settings, debug]);
  const run = useMemo(
    () => runSpringMass(settings, debug ? () => performance.now() : undefined),
    [key],
  );
  const playback = usePlayback(run.durationS);

  if (!state) return <p>{t("lab.loading")}</p>;

  const change = (next: Partial<State>) => {
    const updated: State = { ...state, ...next, versionMismatch: false, edited: true };
    const after = effectiveSettings(updated.mode, updated.params, updated.solver);
    if (JSON.stringify(after) !== JSON.stringify(settings)) playback.reset();
    setState(updated);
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
      onSelect={(next) => change({ mode: next })}
    />
  );

  const controls = (
    <div>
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
          {t("controls.fixed", {
            stiffnessNPerM: params.stiffnessNPerM,
            periods: params.periods,
          })}
        </p>
      )}
    </div>
  );

  const sceneView = <Scene run={run} timeS={playback.timeS} showVelocity={velocity} />;
  const playbackBar = (
    <PlaybackBar
      playback={playback}
      durationS={run.durationS}
      onPlay={playback.play}
      reducedMotion={reducedMotion}
    />
  );

  const position = (
    <p data-testid="state">
      {t("playback.state", {
        timeS: formatNumber(playback.timeS, 2),
        xM: now(run.xM),
        vMps: now(run.vMps),
      })}
    </p>
  );

  const results = (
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
  const graphs = (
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

  return (
    <div className={`${styles.lab} ${styles.standard}`}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={drift ? `${text} ${drift}` : text} />

      {tabbed ? (
        <>
          <section className={styles.sticky} aria-label={t("section.scene")}>
            {sceneView}
            {playbackBar}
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
              {results}
              {position}
              {controls}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
