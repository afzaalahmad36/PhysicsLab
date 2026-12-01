"use client";

// Pendulum Measure mode: find g from T² against L. It renders no swinging pendulum, period readout
// or graph of the motion, so the true values cannot leak. Loaded on demand (ADR-008).
import { useEffect, useId, useState } from "react";
import { downloadCsv } from "../../../lib/download";
import { measureT } from "../../../lib/i18n/pendulum-measure";
import styles from "../../../lib/lab/measure.module.css";
import { INSTRUMENTS, roundTo } from "../../../lib/measurement/instruments";
import { toCsv } from "../../../lib/measurement/pendulum-csv";
import {
  addTrial,
  AMPLITUDE_SCALE,
  deleteTrial,
  LENGTH_SCALE,
  OSCILLATION_SCALE,
  parseLength,
  type MeasureSetup,
} from "../../../lib/measurement/pendulum-readings";
import { serializeMeasureUrl } from "../../../lib/measurement/pendulum-url";
import { parseOnScale, type Scale } from "../../../lib/measurement/session";
import { Tabs } from "../../../lib/Tabs";
import { FitPanel } from "./FitPanel";
import { freshState, initialState, newSeed, remember, repeatAtAnotherAmplitude } from "./memory";
import { TrialTable } from "./TrialTable";

const TAB_IDS = ["instrument", "data", "graph"] as const;
type TabId = (typeof TAB_IDS)[number];

interface FieldProps {
  label: string;
  sliderLabel: string;
  scale: Scale;
  sliderStep: number;
  value: string;
  disabled?: boolean;
  onChange(value: string): void;
}

/** A number input with its slider. */
function Field({ label, sliderLabel, scale, sliderStep, value, disabled, onChange }: FieldProps) {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={scale.min}
        max={scale.max}
        step="any"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      <input
        type="range"
        aria-label={sliderLabel}
        min={scale.min}
        max={scale.max}
        step={sliderStep}
        value={parseOnScale(value, scale) ?? scale.min}
        disabled={disabled}
        onChange={(event) => onChange(String(roundTo(Number(event.target.value), scale.resolution)))}
      />
    </>
  );
}

export default function MeasureView({ tabbed }: { tabbed: boolean }) {
  // Only ever rendered in the browser, so the URL can be read straight away.
  const [state, setState] = useState(() => initialState(window.location.search));
  const { setup, session } = state;
  const [length, setLength] = useState("1");
  // Typed text; the setup changes once it is a usable value.
  const [amplitude, setAmplitude] = useState<string | null>(null);
  const [oscillations, setOscillations] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("instrument");

  useEffect(() => remember(state), [state]);
  useEffect(() => {
    window.history.replaceState(null, "", serializeMeasureUrl(setup));
  }, [setup]);

  const restart = (change: Partial<MeasureSetup>) => {
    setState(freshState({ ...setup, ...change }));
  };
  const setNumber = (name: "amplitudeDeg" | "oscillations", scale: Scale, input: string) => {
    const value = parseOnScale(input, scale);
    if (value !== undefined) setState({ ...state, setup: { ...setup, [name]: value } });
  };

  const lengthM = parseLength(length);
  const amplitudeText = amplitude ?? String(setup.amplitudeDeg);
  const oscillationsText = oscillations ?? String(setup.oscillations);
  const usable =
    lengthM !== undefined &&
    parseOnScale(amplitudeText, AMPLITUDE_SCALE) === setup.amplitudeDeg &&
    parseOnScale(oscillationsText, OSCILLATION_SCALE) === setup.oscillations;
  const take = () => {
    if (!usable) return;
    setState({ ...state, session: addTrial(session, setup, lengthM) });
  };
  const last = session.trials.at(-1);
  const locked = session.trials.length > 0;
  const { sigmaS } = INSTRUMENTS.stopwatch;

  const instrument = (
    <>
      <h2>{measureT("instrument.title")}</h2>
      <p>{measureT("instrument.intro")}</p>
      <form
        className={styles.height}
        onSubmit={(event) => {
          event.preventDefault();
          take();
        }}
      >
        <Field
          label={measureT("instrument.length")}
          sliderLabel={measureT("instrument.lengthSlider")}
          scale={LENGTH_SCALE}
          sliderStep={0.05}
          value={length}
          onChange={setLength}
        />
        <Field
          label={measureT("instrument.amplitude")}
          sliderLabel={measureT("instrument.amplitudeSlider")}
          scale={AMPLITUDE_SCALE}
          sliderStep={1}
          value={amplitudeText}
          disabled={locked}
          onChange={(input) => {
            setAmplitude(input);
            setNumber("amplitudeDeg", AMPLITUDE_SCALE, input);
          }}
        />
        {locked && <p>{measureT("instrument.amplitudeFixed")}</p>}
        <Field
          label={measureT("instrument.oscillations")}
          sliderLabel={measureT("instrument.oscillationsSlider")}
          scale={OSCILLATION_SCALE}
          sliderStep={1}
          value={oscillationsText}
          onChange={(input) => {
            setOscillations(input);
            setNumber("oscillations", OSCILLATION_SCALE, input);
          }}
        />
        <p>
          {measureT("instrument.limits", {
            minL: LENGTH_SCALE.min,
            maxL: LENGTH_SCALE.max,
            minA: AMPLITUDE_SCALE.min,
            maxA: AMPLITUDE_SCALE.max,
            minN: OSCILLATION_SCALE.min,
            maxN: OSCILLATION_SCALE.max,
          })}
        </p>
        <button type="submit" disabled={!usable}>
          {measureT("instrument.take", { n: setup.oscillations })}
        </button>
      </form>
      <p aria-live="polite" data-testid="last-reading">
        {last &&
          measureT("instrument.last", {
            trial: last.number,
            length: last.lengthM.toFixed(3),
            n: last.oscillations,
            total: last.totalTimeS.toFixed(2),
          })}
      </p>

      <h2>{measureT("task.stepsTitle")}</h2>
      <ol>
        <li>{measureT("task.spread", { minL: LENGTH_SCALE.min, maxL: LENGTH_SCALE.max })}</li>
        <li>{measureT("task.amplitude")}</li>
        <li>{measureT("task.fit")}</li>
        <li>{measureT("task.compare")}</li>
      </ol>
      <h2>{measureT("why.title")}</h2>
      <p>{measureT("why.shown", { sigma: sigmaS })}</p>
      <p>{measureT("why.hidden")}</p>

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
      state={state}
      onDelete={(number) => setState({ ...state, session: deleteTrial(session, number) })}
      onClear={() => setState(freshState(setup))}
      onDownload={() =>
        downloadCsv(
          `physicslab-pendulum-${setup.seed}.csv`,
          toCsv(setup, [...(state.previous?.trials ?? []), ...session.trials]),
        )
      }
    />
  );

  const graph = (
    <FitPanel
      state={state}
      onFit={(succeeded) =>
        setState({ ...state, fitShown: true, hasFitted: state.hasFitted || succeeded })
      }
      onRepeat={() => {
        setAmplitude(null);
        setState(repeatAtAnotherAmplitude(state));
        setTab("instrument");
      }}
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
