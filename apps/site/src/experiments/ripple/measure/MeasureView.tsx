"use client";

// Ripple tank Measure mode: find the wavelength from Δ against m. It renders no water, pattern or nodal
// lines, so the true value cannot leak. Loaded on demand.
import { useEffect, useState } from "react";
import { downloadCsv } from "../../../lib/download";
import { rippleMeasureT as t } from "../../../lib/i18n/ripple-measure";
import { MeasureField } from "../../../lib/lab/MeasureField";
import styles from "../../../lib/lab/measure.module.css";
import { toCsv } from "../../../lib/measurement/ripple-csv";
import {
  addTrial,
  deleteTrial,
  ORDER_SCALE,
  parseOrder,
  REACH_M,
  TAPE_X,
  type MeasureSetup,
} from "../../../lib/measurement/ripple-readings";
import { serializeMeasureUrl } from "../../../lib/measurement/ripple-url";
import { parseOnScale, type Scale } from "../../../lib/measurement/session";
import { Tabs } from "../../../lib/Tabs";
import { FitPanel } from "./FitPanel";
import { freshState, initialState, newSeed, remember } from "./memory";
import { TrialTable } from "./TrialTable";

const TAB_IDS = ["instrument", "data", "graph"] as const;
type TabId = (typeof TAB_IDS)[number];

/** The settings as typed, in centimetres. SEPARATION_SCALE and DISTANCE_SCALE in that unit. */
const SEPARATION_CM: Scale = { min: 6, max: 20, resolution: 0.5 };
const DISTANCE_CM: Scale = { min: 10, max: 25, resolution: 1 };
const inCm = (valueM: number) => String(Number((100 * valueM).toFixed(1)));

export default function MeasureView({ tabbed }: { tabbed: boolean }) {
  // Only ever rendered in the browser, so the URL can be read straight away.
  const [state, setState] = useState(() => initialState(window.location.search));
  const { setup, session } = state;
  const [order, setOrder] = useState("1");
  /** The order last asked for, when no line of it crosses the measuring line. */
  const [missed, setMissed] = useState<number | null>(null);
  // Typed text; the setup changes (and the readings restart) once it is a usable value.
  const [separation, setSeparation] = useState<string | null>(null);
  const [distance, setDistance] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("instrument");

  useEffect(() => remember(state), [state]);
  useEffect(() => {
    window.history.replaceState(null, "", serializeMeasureUrl(setup));
  }, [setup]);

  const restart = (change: Partial<MeasureSetup>) => {
    setMissed(null);
    setState(freshState({ ...setup, ...change }));
  };
  // The fit assumes one d and one L, so changing either starts a new set of readings.
  const setNumber = (name: "separationM" | "distanceM", scale: Scale, input: string) => {
    const value = parseOnScale(input, scale);
    if (value === undefined) return;
    const valueM = Number((value / 100).toFixed(3));
    if (valueM !== setup[name]) restart({ [name]: valueM });
  };

  const m = parseOrder(order);
  const take = () => {
    if (m === undefined) return;
    const next = addTrial(session, setup, m);
    setMissed(next === session ? m : null);
    setState({ ...state, session: next });
  };
  const last = session.trials.at(-1);

  const instrument = (
    <>
      <h2>{t("instrument.title")}</h2>
      <p>{t("instrument.intro", { d: inCm(setup.separationM), L: inCm(setup.distanceM) })}</p>
      <form
        className={styles.height}
        onSubmit={(event) => {
          event.preventDefault();
          take();
        }}
      >
        <MeasureField
          label={t("instrument.order")}
          sliderLabel={t("instrument.orderSlider")}
          scale={ORDER_SCALE}
          sliderStep={1}
          value={order}
          onChange={setOrder}
        />
        <p>{t("instrument.limits", { reach: 100 * REACH_M })}</p>
        <button type="submit" disabled={m === undefined}>
          {t("instrument.take")}
        </button>
      </form>
      <p aria-live="polite" data-testid="last-reading">
        {missed !== null
          ? t("instrument.none", { order: missed })
          : last &&
            t("instrument.last", {
              trial: last.number,
              order: last.order,
              x: (100 * last.xM).toFixed(1),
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
      <p>{t("why.shown", { sigma: 1000 * TAPE_X.sigmaM })}</p>
      <p>{t("why.hidden")}</p>

      <h2>{t("settings.title")}</h2>
      <MeasureField
        label={t("settings.separation")}
        sliderLabel={t("settings.separationSlider")}
        scale={SEPARATION_CM}
        sliderStep={0.5}
        value={separation ?? inCm(setup.separationM)}
        onChange={(input) => {
          setSeparation(input);
          setNumber("separationM", SEPARATION_CM, input);
        }}
      />
      <MeasureField
        label={t("settings.distance")}
        sliderLabel={t("settings.distanceSlider")}
        scale={DISTANCE_CM}
        sliderStep={1}
        value={distance ?? inCm(setup.distanceM)}
        onChange={(input) => {
          setDistance(input);
          setNumber("distanceM", DISTANCE_CM, input);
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
      onClear={() => restart({})}
      onDownload={() => downloadCsv(`physicslab-ripple-${setup.seed}.csv`, toCsv(setup, session.trials))}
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
