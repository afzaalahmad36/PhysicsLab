"use client";

// Waves Measure mode: find the string's mass per metre from f² against T. It renders no moving string,
// resonance frequency formula or graph of the wave, so the true value cannot leak. Loaded on demand.
import { useEffect, useState } from "react";
import { downloadCsv } from "../../../lib/download";
import { wavesMeasureT as t } from "../../../lib/i18n/waves-measure";
import { MeasureField } from "../../../lib/lab/MeasureField";
import styles from "../../../lib/lab/measure.module.css";
import { parseOnScale, type Scale } from "../../../lib/measurement/session";
import { toCsv } from "../../../lib/measurement/waves-csv";
import {
  addTrial,
  deleteTrial,
  GENERATOR,
  HARMONIC_SCALE,
  LENGTH_SCALE,
  parseTension,
  TENSION_SCALE,
  type MeasureSetup,
} from "../../../lib/measurement/waves-readings";
import { serializeMeasureUrl } from "../../../lib/measurement/waves-url";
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
  const [tension, setTension] = useState("20");
  // Typed text; the setup changes (and the readings restart) once it is a usable value.
  const [length, setLength] = useState<string | null>(null);
  const [harmonic, setHarmonic] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("instrument");

  useEffect(() => remember(state), [state]);
  useEffect(() => {
    window.history.replaceState(null, "", serializeMeasureUrl(setup));
  }, [setup]);

  const restart = (change: Partial<MeasureSetup>) => {
    setState(freshState({ ...setup, ...change }));
  };
  // The fit assumes one length and one harmonic, so changing either starts a new set of readings.
  const setNumber = (name: "lengthM" | "harmonic", scale: Scale, input: string) => {
    const value = parseOnScale(input, scale);
    if (value !== undefined && value !== setup[name]) restart({ [name]: value });
  };

  const tensionN = parseTension(tension);
  const lengthText = length ?? String(setup.lengthM);
  const harmonicText = harmonic ?? String(setup.harmonic);
  const usable = tensionN !== undefined;
  const take = () => {
    if (tensionN === undefined) return;
    setState({ ...state, session: addTrial(session, setup, tensionN) });
  };
  const last = session.trials.at(-1);

  const instrument = (
    <>
      <h2>{t("instrument.title")}</h2>
      <p>{t("instrument.intro", { lengthM: setup.lengthM.toFixed(2), n: setup.harmonic })}</p>
      <form
        className={styles.height}
        onSubmit={(event) => {
          event.preventDefault();
          take();
        }}
      >
        <MeasureField
          label={t("instrument.tension")}
          sliderLabel={t("instrument.tensionSlider")}
          scale={TENSION_SCALE}
          sliderStep={0.5}
          value={tension}
          onChange={setTension}
        />
        <p>
          {t("instrument.limits", { minT: TENSION_SCALE.min, maxT: TENSION_SCALE.max })}
        </p>
        <button type="submit" disabled={!usable}>
          {t("instrument.take")}
        </button>
      </form>
      <p aria-live="polite" data-testid="last-reading">
        {last &&
          t("instrument.last", {
            trial: last.number,
            tension: last.tensionN.toFixed(1),
            frequency: last.frequencyHz.toFixed(2),
          })}
      </p>

      <h2>{t("task.stepsTitle")}</h2>
      <ol>
        <li>{t("task.spread", { minT: TENSION_SCALE.min, maxT: TENSION_SCALE.max })}</li>
        <li>{t("task.fit")}</li>
        <li>{t("task.origin")}</li>
        <li>{t("task.compare")}</li>
      </ol>
      <h2>{t("why.title")}</h2>
      <p>{t("why.shown", { sigma: GENERATOR.sigmaHz })}</p>
      <p>{t("why.hidden")}</p>

      <h2>{t("settings.title")}</h2>
      <MeasureField
        label={t("settings.length")}
        sliderLabel={t("settings.lengthSlider")}
        scale={LENGTH_SCALE}
        sliderStep={0.05}
        value={lengthText}
        onChange={(input) => {
          setLength(input);
          setNumber("lengthM", LENGTH_SCALE, input);
        }}
      />
      <MeasureField
        label={t("settings.harmonic")}
        sliderLabel={t("settings.harmonicSlider")}
        scale={HARMONIC_SCALE}
        sliderStep={1}
        value={harmonicText}
        onChange={(input) => {
          setHarmonic(input);
          setNumber("harmonic", HARMONIC_SCALE, input);
        }}
      />
      <label className={styles.check}>
        <input
          type="checkbox"
          checked={setup.noise}
          onChange={(event) => restart({ noise: event.target.checked })}
        />
        {t("settings.noise")}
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
      onDownload={() => downloadCsv(`physicslab-waves-${setup.seed}.csv`, toCsv(setup, session.trials))}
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
