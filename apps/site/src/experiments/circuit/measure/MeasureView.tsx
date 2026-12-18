"use client";

// Circuit Measure mode: find the resistance from the current against the voltage. It renders no diagram, result
// tiles or sweep, so the true value cannot leak. Loaded on demand.
import { useEffect, useState } from "react";
import { downloadCsv } from "../../../lib/download";
import { circuitMeasureT as t } from "../../../lib/i18n/circuit-measure";
import { MeasureField } from "../../../lib/lab/MeasureField";
import styles from "../../../lib/lab/measure.module.css";
import { toCsv } from "../../../lib/measurement/circuit-csv";
import {
  addTrial,
  deleteTrial,
  METERS,
  parseVoltage,
  VOLTAGE_SCALE,
  DEFAULT_VOLTAGE_V,
} from "../../../lib/measurement/circuit-readings";
import { serializeMeasureUrl } from "../../../lib/measurement/circuit-url";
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
  const [voltage, setVoltage] = useState(String(DEFAULT_VOLTAGE_V));
  const [tab, setTab] = useState<TabId>("instrument");

  useEffect(() => remember(state), [state]);
  useEffect(() => {
    window.history.replaceState(null, "", serializeMeasureUrl(setup));
  }, [setup]);

  const restart = (change: Partial<typeof setup>) => setState(freshState({ ...setup, ...change }));

  const v = parseVoltage(voltage);
  const take = () => {
    if (v === undefined) return;
    setState({ ...state, session: addTrial(session, setup, v) });
  };
  const last = session.trials.at(-1);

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
          label={t("instrument.voltage")}
          sliderLabel={t("instrument.voltageSlider")}
          scale={VOLTAGE_SCALE}
          sliderStep={0.5}
          value={voltage}
          onChange={setVoltage}
        />
        <p>{t("instrument.limits")}</p>
        <button type="submit" disabled={v === undefined}>
          {t("instrument.take")}
        </button>
      </form>
      <p aria-live="polite" data-testid="last-reading">
        {last &&
          t("instrument.last", {
            trial: last.number,
            v: last.voltageV.toFixed(2),
            i: Math.round(1000 * last.currentA),
          })}
      </p>

      <h2>{t("task.stepsTitle")}</h2>
      <ol>
        <li>{t("task.spread")}</li>
        <li>{t("task.fit")}</li>
        <li>{t("task.origin")}</li>
        <li>{t("task.compare")}</li>
      </ol>
      <h2>{t("why.title")}</h2>
      <p>
        {t("why.shown", {
          sigmaV: METERS.voltmeter.sigmaV,
          sigmaA: 1000 * METERS.ammeter.sigmaA,
          fraction: 100 * METERS.ammeter.sigmaFraction,
        })}
      </p>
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
      onClear={() => restart({})}
      onDownload={() => downloadCsv(`physicslab-circuit-${setup.seed}.csv`, toCsv(setup, session.trials))}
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
