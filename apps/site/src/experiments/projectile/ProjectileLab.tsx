"use client";

import { Fragment, lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Announcer } from "../../lib/Announcer";
import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { predictionT } from "../../lib/i18n/prediction";
import { writeViewToUrl, type View } from "../../lib/lab/view";
import { sampleAt } from "../../lib/playback/sample";
import { usePlayback } from "../../lib/playback/usePlayback";
import { Tabs } from "../../lib/Tabs";
import { useMediaQuery } from "../../lib/useMediaQuery";
import { useChallenges, type ChallengeState } from "./challenges/useChallenges";
import { ParamControl } from "./Controls";
import { DataTable } from "./DataTable";
import { CONTROLS } from "./mode-controls";
import {
  MODES,
  PARAM_NAMES,
  parseParams,
  SLIDER_STEPS,
  type Mode,
  type ParamName,
} from "./definition";
import { EMPTY_HISTORY, ghostParams, markShown, sameParams } from "./ghost";
import { GraphPanel } from "./GraphPanel";
import { buildGraphs, type GraphId } from "./graphs";
import { TABBED_QUERY, useUrlWriter } from "../../lib/lab/browser";
import styles from "../../lib/lab/lab.module.css";
import { GraphSwitch, ModePicker, ResultTiles } from "../../lib/lab/ModePicker";
import { PlaybackBar } from "../../lib/lab/PlaybackBar";
import { PredictionPanel } from "./prediction/PredictionPanel";
import {
  commit,
  observed,
  promptAt,
  startPrediction,
  type Prediction,
} from "./prediction/state";
import { runProjectile } from "./run";
import { Scene } from "./Scene";
import { DEFAULT_STATE, parseUrlState, serializeUrlState, type ParsedUrl } from "./url-state";

// Measure mode is its own chunk, downloaded only when the student enters it (ADR-006).
const MeasureView = lazy(() => import("./measure/MeasureView"));
// The projector view is its own chunk too, downloaded only when it is opened (Phase 4B).
const Projector = lazy(() => import("../../lib/lab/projector/Projector"));
/** How much larger the scene and its labels are in the projector view. */
const PROJECTOR_SCALE = 1.6;

/** With reduced motion, a setup counts as seen once it has stayed on screen this long. */
const SEEN_AFTER_MS = 1000;

const TAB_IDS = ["controls", "graph", "data"] as const;
type TabId = (typeof TAB_IDS)[number];
const GRAPHS: Record<Mode, readonly GraphId[]> = {
  guided: ["yt"],
  free: ["yx", "xt", "yt", "vt"],
  measure: [],
};

type State = ParsedUrl & {
  /** The URL is left as it arrived until the user changes something. */
  edited: boolean;
};

export function ProjectileLab() {
  // null until the URL has been read, which can only happen in the browser.
  const [state, setState] = useState<State | null>(null);
  const [history, setHistory] = useState(EMPTY_HISTORY);
  const [compare, setCompare] = useState(true);
  const [tab, setTab] = useState<TabId>("controls");
  const [graphId, setGraphId] = useState("yx");
  // Memory only (no storage): a reload forgets predictions.
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const { challenge, setChallenge, module } = useChallenges();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const tabbed = useMediaQuery(TABBED_QUERY);

  useEffect(() => {
    // The static page cannot know the query string, so state is set once after mounting.
    const parsed = parseUrlState(window.location.search);
    // A question starts by itself only on a bare URL, so it never replaces a shared setup.
    const bare = new URLSearchParams(window.location.search).size === 0;
    // An assignment link can ask for a particular question; the other keys keep their meaning.
    const asked = parsed.question !== undefined && parsed.mode === "guided" ? parsed.question : null;
    const first = bare ? 0 : asked;
    setState({
      ...parsed,
      params: first === null ? parsed.params : promptAt(first).setup,
      edited: false,
    });
    if (first !== null) setPrediction(startPrediction(first, parsed.params));
    if (parsed.challenge && parsed.mode !== "measure") {
      setChallenge({
        id: parsed.challenge,
        launched: null,
        watched: null,
        returnTo: DEFAULT_STATE.params,
      });
    }
  }, [setChallenge]);

  // Measure mode writes its own URL, which must not carry the lab's values.
  useUrlWriter(state?.edited && state.mode !== "measure" ? serializeUrlState(state) : null);

  const params = (state ?? DEFAULT_STATE).params;
  const run = useMemo(() => runProjectile(params), [params]);
  const graphs = useMemo(() => buildGraphs(run), [run]);
  const playback = usePlayback(run.durationS);
  const { seek } = playback;
  const loaded = state !== null;

  const openChallenge = challenge?.id ? module?.findChallenge(challenge.id) : undefined;
  /** A challenge is open and the setup on screen has not been launched. */
  const aiming =
    !!challenge?.id && !(challenge.launched && sameParams(challenge.launched, params));

  // A linked challenge can only be applied once its code has arrived.
  const challengeId = challenge?.id;
  useEffect(() => {
    if (!module || !challengeId || !loaded) return;
    const found = module.findChallenge(challengeId);
    if (!found) {
      // An unknown id in a link: carry on without a challenge.
      setChallenge(null);
      setState((s) => s && { ...s, challenge: undefined });
      return;
    }
    const query = new URLSearchParams(window.location.search);
    const given = PARAM_NAMES.some((name) => query.has(name));
    setState((s) => {
      if (!s) return s;
      const next = module.constrain(found, given ? s.params : found.start);
      return sameParams(next, s.params) ? s : { ...s, params: next };
    });
    // Runs when the challenge or its code changes, not on every parameter change.
  }, [module, challengeId, loaded, setChallenge]);

  const prompt = prediction ? promptAt(prediction.index) : null;
  /** Everything that would reveal the answer is hidden while this is true. */
  const locked = prediction?.phase === "predict";

  // A question draws its own comparison runs; otherwise the last watched setup is the ghost.
  const ghost = prompt ? null : ghostParams(history, params);
  /** No results, graphs or flight: a question is unanswered or a challenge not yet launched. */
  // Nor may a committed answer's result show before its flight is played: the numbers and the whole
  // curve would give the answer away.
  const unplayed = prediction?.phase === "observe" && !playback.playing && playback.timeS === 0;
  const hidden = locked || aiming || unplayed;
  const ghosts = useMemo(
    () => (prompt ? prompt.compare : ghost ? [ghost] : []).map(runProjectile),
    [prompt, ghost],
  );

  // The committed flight has been watched to its end.
  const finished = run.durationS > 0 && playback.timeS >= run.durationS;
  useEffect(() => {
    if (finished) setPrediction((current) => current && observed(current));
  }, [finished, prediction?.phase]);

  // The same for a challenge launch. A flight of zero length is over as soon as it starts.
  const landed = finished || run.durationS === 0;
  useEffect(() => {
    if (aiming || !landed) return;
    setChallenge((c) => (c?.launched && c.watched !== c.launched ? { ...c, watched: c.launched } : c));
  }, [aiming, landed, setChallenge]);

  // Reduced motion: show the finished trajectory straight away instead of animating.
  useEffect(() => {
    if (!reducedMotion || !loaded || locked || challenge) return;
    seek(run.durationS);
    const timer = window.setTimeout(
      () => setHistory((previous) => markShown(previous, params)),
      SEEN_AFTER_MS,
    );
    return () => window.clearTimeout(timer);
  }, [reducedMotion, loaded, locked, challenge, run, params, seek]);

  if (!state) return <p>{t("lab.loading")}</p>;

  /** The projector view; Measure mode has none (its hidden-truth lock is left exactly as it is). */
  const projector = state.view === "projector" && state.mode !== "measure";
  const setView = (view: View) => {
    setState({ ...state, view });
    writeViewToUrl(view);
  };

  /** Parameters an assignment link fixed. Checked here as well as shown, so no shortcut can change one. */
  const fixed = state.lock ?? [];
  const setParam = (name: ParamName, input: string) => {
    if (fixed.includes(name)) return;
    const parsed = parseParams({ ...state.params, [name]: input });
    const next = openChallenge && module ? module.constrain(openChallenge, parsed) : parsed;
    if (next[name] === state.params[name]) return;
    playback.reset();
    // Changing the setup ends an answered question.
    setPrediction(null);
    setState({ ...state, params: next, versionMismatch: false, edited: true });
  };

  const setMode = (mode: Mode) => {
    // Free mode has no questions. An unanswered one also hands back the earlier setup.
    const restored = prediction?.phase === "predict" ? prediction.returnTo : state.params;
    if (restored !== state.params) playback.reset();
    setPrediction(null);
    const measuring = mode === "measure";
    if (measuring) {
      playback.reset();
      setChallenge(null);
    }
    setState({
      ...state,
      mode,
      params: restored,
      challenge: measuring ? undefined : state.challenge,
      versionMismatch: false,
      edited: true,
    });
  };

  // Questions set up the lab without writing the URL, so a shared link survives a reload.
  const ask = (index: number, returnTo = state.params) => {
    playback.reset();
    setChallenge(null);
    setPrediction(startPrediction(index, returnTo));
    setState({ ...state, params: promptAt(index).setup, challenge: undefined });
  };

  // The list (id null) or one challenge. Opening one writes the URL, so it can be shared.
  const showChallenges = (id: string | null, setup?: State["params"]) => {
    playback.reset();
    setPrediction(null);
    const returnTo =
      challenge?.returnTo ?? (prediction ? prediction.returnTo : state.params);
    const next: ChallengeState = { id, launched: null, watched: null, returnTo };
    setChallenge(next);
    setState({
      ...state,
      params: setup ?? returnTo,
      challenge: id ?? undefined,
      edited: true,
    });
  };

  const closeChallenges = (returnTo: State["params"]) => {
    playback.reset();
    setChallenge(null);
    setState({ ...state, params: returnTo, challenge: undefined, edited: true });
  };

  const closeQuestion = (returnTo: State["params"]) => {
    playback.reset();
    setPrediction(null);
    setState({ ...state, params: returnTo });
  };

  const launch = () => {
    setHistory((previous) => markShown(previous, params));
    if (challenge) setChallenge({ ...challenge, launched: params });
  };

  const play = () => {
    launch();
    playback.play();
  };

  const launchStill = () => {
    launch();
    seek(run.durationS);
  };

  /** An arrow key in the projector view: some whole slider steps, kept inside the limits. */
  const stepParam = (name: ParamName, steps: number) =>
    setParam(name, String(Number((state.params[name] + steps * SLIDER_STEPS[name]).toFixed(6))));

  const { results } = run;
  const now = (values: Float64Array) =>
    formatNumber(sampleAt(run.t, values, playback.timeS), 2);
  const summary = t("results.summary", {
    rangeM: formatNumber(results.rangeM, 1),
    flightTimeS: formatNumber(results.flightTimeS, 1),
    maxHeightM: formatNumber(results.maxHeightM, 1),
    impactSpeedMps: formatNumber(results.impactSpeedMps, 1),
    impactAngleDeg: formatNumber(results.impactAngleDeg, 1),
  });

  const projectorButton = (
    <p>
      <button type="button" onClick={() => setView("projector")}>
        {t("projector.enter")}
      </button>
    </p>
  );

  const modePicker = (
    <ModePicker
      modes={MODES}
      selected={state.mode}
      label={(mode) => t(`mode.${mode}`)}
      onSelect={setMode}
    />
  );

  const challengeCard =
    challenge &&
    (module ? (
      <module.ChallengePanel
        challenge={openChallenge}
        watched={
          !aiming && challenge.watched && sameParams(challenge.watched, params)
            ? challenge.watched
            : null
        }
        onOpen={(item) => showChallenges(item.id, item.start)}
        onList={() => showChallenges(null)}
        onClose={() => closeChallenges(challenge.returnTo)}
      />
    ) : (
      <p>{t("lab.loading")}</p>
    ));

  const questionCard = challengeCard || (
    <>
      <button type="button" onClick={() => showChallenges(null)}>
        {t("lab.challenges")}
      </button>
      {state.mode === "guided" &&
        (prediction ? (
      <PredictionPanel
        key={prediction.index}
        prediction={prediction}
        onCommit={(answer) => setPrediction(commit(prediction, answer))}
        onNext={() => ask(prediction.index + 1, prediction.returnTo)}
        onClose={() => closeQuestion(prediction.returnTo)}
      />
    ) : (
      <button type="button" onClick={() => ask(0)}>
        {predictionT("prediction.start")}
      </button>
        ))}
    </>
  );

  // No controls while a question is unanswered (they could show its answer); fixed while watching.
  const controls = locked ? null : (
    <fieldset className={styles.plain} disabled={prediction?.phase === "observe"}>
      {/* A challenge shows exactly the parameters it lets the student change. */}
      {(openChallenge
        ? PARAM_NAMES.filter((name) => openChallenge.ranges[name])
        : CONTROLS[state.mode]
      ).map((name) => (
        <ParamControl
          key={name}
          name={name}
          value={state.params[name]}
          range={openChallenge?.ranges[name]}
          onChange={setParam}
          locked={fixed.includes(name)}
        />
      ))}
      {state.mode === "guided" && !openChallenge && (
        <p data-testid="fixed-values">
          {t("lab.fixedValues", {
            gravityMps2: state.params.gravityMps2,
            heightM: state.params.heightM,
          })}
        </p>
      )}
      {/* A question draws its own comparison runs. */}
      {!prompt && (
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={compare}
            onChange={(event) => setCompare(event.target.checked)}
          />
          {t("lab.compare")}
        </label>
      )}
    </fieldset>
  );

  const lockedNote = (
    <p data-testid="locked">
      {locked ? predictionT("prediction.locked") : t("lab.aiming")}
    </p>
  );

  const sceneView = (
    <Scene
      run={run}
      ghosts={locked || (!prompt && !compare) ? [] : ghosts}
      timeS={aiming ? 0 : playback.timeS}
      locked={locked || unplayed}
      aim={openChallenge?.view}
      aiming={aiming}
      scale={projector ? PROJECTOR_SCALE : 1}
    />
  );
  const playbackBar = (
    <PlaybackBar
      playback={playback}
      durationS={run.durationS}
      onPlay={play}
      reducedMotion={reducedMotion}
      locked={locked}
      aiming={aiming}
      onLaunchStill={openChallenge ? launchStill : undefined}
    />
  );
  const scene = (
    <>
      {sceneView}
      {playbackBar}
    </>
  );

  const position = hidden ? null : (
    <p data-testid="state">
      {t("playback.state", {
        timeS: formatNumber(playback.timeS, 2),
        xM: now(run.xM),
        yM: now(run.yM),
      })}
    </p>
  );

  const resultsText = hidden ? null : (
    <div className={styles.resultCard}>
      <ResultTiles
        items={[
          [t("results.range"), t("unit.metres", { value: formatNumber(results.rangeM, 1) })],
          [t("results.flightTime"), t("unit.seconds", { value: formatNumber(results.flightTimeS, 1) })],
          [t("results.maxHeight"), t("unit.metres", { value: formatNumber(results.maxHeightM, 1) })],
        ]}
      />
      <p className={styles.results} data-testid="results">
        {summary}
      </p>
    </div>
  );

  // With room for one graph at a time the others are only hidden, so every graph stays in the page.
  const ids = GRAPHS[state.mode];
  const shown = ids.includes(graphId as GraphId) ? graphId : ids[0];
  const graphPanels = hidden ? (
    lockedNote
  ) : (
    <section className={styles.graphs} aria-label={t("section.graphs")}>
      {ids.length > 1 && (
        <GraphSwitch
          graphs={ids.map((id) => ({ id, title: t(graphs[id].titleKey) }))}
          selected={shown ?? ""}
          onSelect={setGraphId}
        />
      )}
      {ids.map((id) => (
        <div key={id} data-inactive={id !== shown}>
          <GraphPanel graph={graphs[id]} run={run} timeS={playback.timeS} onSeek={seek} />
        </div>
      ))}
    </section>
  );

  // Nothing of the lab below is rendered while measuring, so no true value can show through.
  if (state.mode === "measure") {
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

  if (projector) {
    // Nothing may reveal an unanswered question, so nothing can be changed or run while one is open,
    // and nothing can be changed while an answer is being watched. A challenge still limits each
    // parameter (setParam constrains it) and still needs its launch.
    const adjustable = !locked && prediction?.phase !== "observe";
    const names = openChallenge
      ? PARAM_NAMES.filter((name) => openChallenge.ranges[name])
      : CONTROLS[state.mode];
    return (
      <div className={styles.lab}>
        {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
        <Announcer message={hidden ? "" : summary} />
        <Suspense fallback={<p>{t("lab.loading")}</p>}>
          <Projector
            scene={<section aria-label={t("section.scene")}>{scene}</section>}
            readout={
              hidden ? null : (
                <>
                  {position}
                  {resultsText}
                </>
              )
            }
            question={prediction || challenge ? questionCard : null}
            params={
              adjustable
                ? names.map((name) => ({
                    name,
                    label: t(`param.${name}`),
                    value: String(state.params[name]),
                    locked: fixed.includes(name),
                  }))
                : []
            }
            onPlayPause={
              locked || reducedMotion ? undefined : playback.playing ? playback.pause : play
            }
            onReset={hidden ? undefined : playback.reset}
            onStep={adjustable ? (name, steps) => stepParam(name as ParamName, steps) : undefined}
            onExit={() => setView("standard")}
            exitLabel={t("projector.exit")}
            lockedLabel={t("lab.lockedByTeacher")}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className={`${styles.lab} ${styles.standard}`}>
      {state.versionMismatch && <p role="alert">{t("lab.versionWarning")}</p>}
      <Announcer message={hidden ? "" : summary} />

      {tabbed ? (
        <>
          <div className={styles.topAction}>{projectorButton}</div>
          {/* An unanswered question comes first, and the empty scene does not stick: otherwise it
              would push the answers off a small screen. Keys keep the typed answer on reorder. */}
          {locked && <Fragment key="ask">{questionCard}</Fragment>}
          <section
            key="scene"
            className={locked ? undefined : styles.sticky}
            aria-label={t("section.scene")}
          >
            {scene}
          </section>
          {!locked && <Fragment key="ask">{questionCard}</Fragment>}
          {resultsText}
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
            {tab === "graph" && graphPanels}
            {tab === "data" && hidden && lockedNote}
            {tab === "data" && !hidden && (
              <>
                {position}
                {ids.map((id) => (
                  <section key={id}>
                    <h2 className={styles.dataTitle}>{t(graphs[id].titleKey)}</h2>
                    <DataTable graph={graphs[id]} run={run} />
                  </section>
                ))}
              </>
            )}
          </Tabs>
        </>
      ) : (
        <>
          {modePicker}
          {projectorButton}
          <div className={styles.columns}>
            <div>
              <section className={styles.sceneColumn} aria-label={t("section.scene")}>
                {sceneView}
              </section>
              {graphPanels}
              {playbackBar}
            </div>
            <section aria-label={t("section.controls")}>
              {resultsText}
              {position}
              {challenge && questionCard}
              {controls}
              {!challenge && questionCard}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
