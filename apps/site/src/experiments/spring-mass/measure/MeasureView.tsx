"use client";

// Spring-mass Measure mode: find k from T² against m. It renders no moving block, period readout or
// graph of the motion, so the true values cannot leak. Loaded on demand.
import { useEffect, useState } from "react";
import { downloadCsv } from "../../../lib/download";
import { springMassMeasureT as t } from "../../../lib/i18n/spring-mass-measure";
import { MeasureField } from "../../../lib/lab/MeasureField";
import styles from "../../../lib/lab/measure.module.css";
import { INSTRUMENTS } from "../../../lib/measurement/instruments";
import { parseOnScale, type Scale } from "../../../lib/measurement/session";
import { toCsv } from "../../../lib/measurement/spring-mass-csv";
import {
  addTrial,
  AMPLITUDE_SCALE,
  deleteTrial,
  MASS_SCALE,
  OSCILLATION_SCALE,
  parseMass,
  type MeasureSetup,
} from "../../../lib/measurement/spring-mass-readings";
import { serializeMeasureUrl } from "../../../lib/measurement/spring-mass-url";
import { Tabs } from "../../../lib/Tabs";
import { FitPanel } from "./FitPanel";
import { freshState, initialState, newSeed, remember } from "./memory";
import { TrialTable } from "./TrialTable";

const TAB_IDS = ["instrument", "data", "graph"] as const;
type TabId = (typeof TAB_IDS)[number];

export default function MeasureView({ tabbed }: { tabbed: boolean }) {
  // Only ever rendered in the browser, so the URL can be read straight away.
  const [state, setState] = useState(() => initialState(window.location.search));
  const { setup, session } = state;
  const [mass, setMass] = useState("0.5");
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
  const setNumber = (name: "amplitudeM" | "oscillations", scale: Scale, input: string) => {
    const value = parseOnScale(input, scale);
    if (value !== undefined) setState({ ...state, setup: { ...setup, [name]: value } });
  };

  const massKg = parseMass(mass);
  const amplitudeText = amplitude ?? String(setup.amplitudeM);
  const oscillationsText = oscillations ?? String(setup.oscillations);
  const usable =
    massKg !== undefined &&
    parseOnScale(amplitudeText, AMPLITUDE_SCALE) === setup.amplitudeM &&
    parseOnScale(oscillationsText, OSCILLATION_SCALE) === setup.oscillations;
  const take = () => {
    if (!usable) return;
    setState({ ...state, session: addTrial(session, setup, massKg) });
  };
  const last = session.trials.at(-1);
  const { sigmaS } = INSTRUMENTS.stopwatch;

  const instrument = (
    <>
      <h2>{t("instrument.title")}</h2>
      <p>{t("instrument.intro")}</p>
      <form
        className={styles.height}
        onSubmit={(event) => {
          event.preventDefault();
          take();
        }}
      >
        <MeasureField
          label={t("instrument.mass")}
          sliderLabel={t("instrument.massSlider")}
          scale={MASS_SCALE}
          sliderStep={0.1}
          value={mass}
          onChange={setMass}
        />
        <MeasureField
          label={t("instrument.amplitude")}
          sliderLabel={t("instrument.amplitudeSlider")}
          scale={AMPLITUDE_SCALE}
          sliderStep={0.01}
          value={amplitudeText}
          onChange={(input) => {
            setAmplitude(input);
            setNumber("amplitudeM", AMPLITUDE_SCALE, input);
          }}
        />
        <MeasureField
          label={t("instrument.oscillations")}
          sliderLabel={t("instrument.oscillationsSlider")}
          scale={OSCILLATION_SCALE}
          sliderStep={1}
          value={oscillationsText}
          onChange={(input) => {
            setOscillations(input);
            setNumber("oscillations", OSCILLATION_SCALE, input);
          }}
        />
        <p>
          {t("instrument.limits", {
            minM: MASS_SCALE.min,
            maxM: MASS_SCALE.max,
            minA: AMPLITUDE_SCALE.min,
            maxA: AMPLITUDE_SCALE.max,
            minN: OSCILLATION_SCALE.min,
            maxN: OSCILLATION_SCALE.max,
          })}
        </p>
        <button type="submit" disabled={!usable}>
          {t("instrument.take", { n: setup.oscillations })}
        </button>
      </form>
      <p aria-live="polite" data-testid="last-reading">
        {last &&
          t("instrument.last", {
            trial: last.number,
            mass: last.massKg.toFixed(3),
            n: last.oscillations,
            total: last.totalTimeS.toFixed(2),
          })}
      </p>

      <h2>{t("task.stepsTitle")}</h2>
      <ol>
        <li>{t("task.spread", { minM: MASS_SCALE.min, maxM: MASS_SCALE.max })}</li>
        <li>{t("task.fit")}</li>
        <li>{t(setup.springMass ? "task.originSpring" : "task.originNone")}</li>
        <li>{t("task.compare")}</li>
      </ol>
      <h2>{t("why.title")}</h2>
      <p>{t("why.shown", { sigma: sigmaS })}</p>
      <p>{t("why.hidden")}</p>

      <h2>{t("settings.title")}</h2>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={setup.noise}
          onChange={(event) => restart({ noise: event.target.checked })}
        />
        {t("settings.noise")}
      </label>
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={setup.springMass}
          onChange={(event) => restart({ springMass: event.target.checked })}
        />
        {t("settings.springMass")}
      </label>
      <p data-testid="seed">{t("settings.seed", { seed: setup.seed })}</p>
      <button type="button" onClick={() => restart({ seed: newSeed() })}>
        {t("settings.newSet")}
      </button>
      <p>{t("settings.clears")}</p>
    </>
  );

  const data = (
    <TrialTable
      trials={session.trials}
      onDelete={(number) => setState({ ...state, session: deleteTrial(session, number) })}
      onClear={() => setState(freshState(setup))}
      onDownload={() =>
        downloadCsv(`physicslab-spring-mass-${setup.seed}.csv`, toCsv(setup, session.trials))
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
          label={t("tabs.label")}
          tabs={TAB_IDS.map((id) => ({ id, title: t(`tabs.${id}`) }))}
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
