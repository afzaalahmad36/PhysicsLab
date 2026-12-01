"use client";

// Measure mode. It renders none of the lab's results, graphs, timeline or ghost, so the true values
// cannot leak from them. Loaded on demand (ADR-006).
import { useEffect, useId, useState } from "react";
import { measureT } from "../../../lib/i18n/measure";
import { toCsv } from "../../../lib/measurement/csv";
import { HEIGHT_LIMITS, INSTRUMENTS } from "../../../lib/measurement/instruments";
import {
  addTrial,
  deleteTrial,
  parseHeight,
  TASK_PRESETS,
  TASKS,
  type MeasureSetup,
} from "../../../lib/measurement/readings";
import { serializeMeasureUrl } from "../../../lib/measurement/url";
import { Tabs } from "../../../lib/Tabs";
import { FitPanel } from "./FitPanel";
import styles from "./measure.module.css";
import { freshState, initialState, newSeed, remember } from "./memory";
import { TrialTable } from "./TrialTable";

const TAB_IDS = ["instrument", "data", "graph"] as const;
type TabId = (typeof TAB_IDS)[number];

function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export default function MeasureView({ tabbed }: { tabbed: boolean }) {
  // Only ever rendered in the browser, so the URL can be read straight away.
  const [state, setState] = useState(() => initialState(window.location.search));
  const [height, setHeight] = useState("20");
  const [tab, setTab] = useState<TabId>("instrument");
  const id = useId();
  const { setup, session } = state;

  useEffect(() => remember(state), [state]);
  useEffect(() => {
    window.history.replaceState(null, "", serializeMeasureUrl(setup));
  }, [setup]);

  const restart = (change: Partial<MeasureSetup>) =>
    setState(freshState({ ...setup, ...change }));

  const heightM = parseHeight(height);
  const take = () => {
    if (heightM === undefined) return;
    setState({ ...state, session: addTrial(session, setup, heightM) });
  };
  const last = session.trials.at(-1);

  const { sigmaS } = INSTRUMENTS.stopwatch;
  const instrument = (
    <>
      <fieldset className={styles.tasks}>
        <legend>{measureT("task.legend")}</legend>
        {TASKS.map((task) => (
          <label key={task} className={styles.check}>
            <input
              type="radio"
              name={`${id}-task`}
              value={task}
              checked={setup.task === task}
              onChange={() => restart({ task, ...TASK_PRESETS[task] })}
            />
            {measureT(`task.${task}`)}
          </label>
        ))}
      </fieldset>
      <h2>{measureT("instrument.title")}</h2>
      <p>{measureT(`instrument.${setup.task}`)}</p>
      <form
        className={styles.height}
        onSubmit={(event) => {
          event.preventDefault();
          take();
        }}
      >
        <label htmlFor={id}>{measureT("instrument.height")}</label>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={HEIGHT_LIMITS.min}
          max={HEIGHT_LIMITS.max}
          step="any"
          value={height}
          aria-describedby={`${id}-limits`}
          onChange={(event) => setHeight(event.target.value)}
        />
        <input
          type="range"
          aria-label={measureT("instrument.slider")}
          min={HEIGHT_LIMITS.min}
          max={HEIGHT_LIMITS.max}
          step={0.5}
          value={heightM ?? HEIGHT_LIMITS.min}
          onChange={(event) => setHeight(event.target.value)}
        />
        <p id={`${id}-limits`}>{measureT("instrument.limits", HEIGHT_LIMITS)}</p>
        <button type="submit" disabled={heightM === undefined}>
          {measureT("instrument.take")}
        </button>
      </form>
      <p aria-live="polite" data-testid="last-reading">
        {last && (
          // The range here is a tape reading, marked so tests can tell it from a leak.
          <span data-reading="range">
            {measureT("instrument.last", {
              trial: last.number,
              height: last.heightM.toFixed(2),
              time: last.timeS.toFixed(2),
              range: last.rangeM.toFixed(2),
            })}
          </span>
        )}
      </p>
      <p>{measureT("instrument.hidden")}</p>

      <h2>{measureT("task.stepsTitle")}</h2>
      <ol>
        <li>{measureT("task.repeat", { twoSigma: 2 * sigmaS })}</li>
        <li>{measureT("task.spread", HEIGHT_LIMITS)}</li>
        <li>{measureT(`task.fit.${setup.task}`)}</li>
        <li>{measureT("task.compare")}</li>
      </ol>
      <h2>{measureT("why.title")}</h2>
      <p>
        {measureT("why.shown", { sigma: sigmaS, tape: INSTRUMENTS.tape.resolutionM })}
      </p>
      <p>{measureT(`why.hidden.${setup.task}`)}</p>

      <h2>{measureT("settings.title")}</h2>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={setup.noise}
          onChange={(event) => restart({ noise: event.target.checked })}
        />
        {measureT("settings.noise")}
      </label>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={setup.mysteryG}
          onChange={(event) => restart({ mysteryG: event.target.checked })}
        />
        {measureT("settings.mystery")}
      </label>
      <p data-testid="seed">{measureT("settings.seed", { seed: setup.seed })}</p>
      <button type="button" onClick={() => restart({ seed: newSeed() })}>
        {measureT("settings.newSet")}
      </button>
      <p>{measureT("settings.clears")}</p>
    </>
  );

  const data = (
    <TrialTable
      trials={session.trials}
      onDelete={(number) => setState({ ...state, session: deleteTrial(session, number) })}
      onClear={() => setState(freshState(setup))}
      onDownload={() =>
        download(`physicslab-measurements-${setup.seed}.csv`, toCsv(setup, session.trials))
      }
    />
  );

  const graph = (
    <FitPanel
      state={state}
      onFit={(succeeded) =>
        setState({ ...state, fitShown: true, hasFitted: state.hasFitted || succeeded })
      }
      onReveal={() => setState({ ...state, revealed: true })}
    />
  );

  const panels: Record<TabId, React.ReactNode> = { instrument, data, graph };

  return (
    <div className={styles.measure} data-testid="measure">
      {tabbed ? (
        <Tabs<TabId>
          label={measureT("tabs.label")}
          tabs={TAB_IDS.map((tabId) => ({ id: tabId, title: measureT(`tabs.${tabId}`) }))}
          selected={tab}
          onSelect={setTab}
        >
          {panels[tab]}
        </Tabs>
      ) : (
        <div className={styles.columns}>
          <section>{instrument}</section>
          <section>{data}</section>
          <section className={styles.wide}>{graph}</section>
        </div>
      )}
    </div>
  );
}
