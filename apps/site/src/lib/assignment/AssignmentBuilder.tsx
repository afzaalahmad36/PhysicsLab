"use client";
// A teacher's page for making an assignment link and the code to embed a lab. Everything is computed
// in the browser from the form: no storage, no network, no student data.
import { useEffect, useId, useState } from "react";
import { t } from "../i18n";
import { challengeT } from "../i18n/challenges";
import { pendulumT } from "../i18n/pendulum";
import { predictionT as pendulumPredictionT } from "../i18n/pendulum-prediction";
import { predictionT as projectilePredictionT } from "../i18n/prediction";
import { teacherT } from "../i18n/teacher";
import {
  buildQuery,
  controlsFor,
  defaultValues,
  embedCode,
  LAB_IDS,
  MODES,
  PATHS,
  studentLink,
  type LabId,
  type Setup,
} from "./build";
import styles from "./builder.module.css";
import { CHALLENGE_CHOICES, PENDULUM_QUESTION_KEYS, PROJECTILE_QUESTION_KEYS } from "./choices";

const labTitle = (lab: LabId) =>
  lab === "projectile" ? t("projectile.title") : pendulumT("pendulum.title");
const paramLabel = (lab: LabId, name: string) =>
  lab === "projectile"
    ? t(`param.${name}` as Parameters<typeof t>[0])
    : pendulumT(`param.${name}` as Parameters<typeof pendulumT>[0]);

function questionTexts(lab: LabId): string[] {
  return lab === "projectile"
    ? PROJECTILE_QUESTION_KEYS.map((key) => projectilePredictionT(key))
    : PENDULUM_QUESTION_KEYS.map((key) => pendulumPredictionT(key));
}

export function AssignmentBuilder() {
  const id = useId();
  const [setup, setSetup] = useState<Setup>({
    lab: "projectile",
    mode: "guided",
    values: defaultValues("projectile"),
    lock: [],
    question: "",
    challenge: "",
    projector: false,
  });
  // The page's own address, known only in the browser; relative until then.
  const [origin, setOrigin] = useState("");
  const [status, setStatus] = useState("");
  // The preview is a whole lab, so it is loaded only when asked for.
  const [preview, setPreview] = useState(false);
  useEffect(() => setOrigin(window.location.origin), []);

  const { lab, mode } = setup;
  const controls = controlsFor(lab, mode);
  const change = (next: Partial<Setup>) => {
    setStatus("");
    setSetup((current) => ({ ...current, ...next }));
  };
  const chooseLab = (next: LabId) =>
    change({
      lab: next,
      mode: "guided",
      values: defaultValues(next),
      lock: [],
      question: "",
      challenge: "",
    });
  // A question belongs to Guided mode; a challenge to the projectile lab's Guided or Free mode.
  const chooseMode = (next: string) =>
    change({
      mode: next,
      question: next === "guided" ? setup.question : "",
      challenge: next === "advanced" ? "" : setup.challenge,
    });

  const link = studentLink(setup, origin);
  const code = embedCode(setup, origin, teacherT("teacher.embedTitle", { lab: labTitle(lab) }));
  const previewSrc = `${PATHS[lab].embed}${buildQuery(setup)}`;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(teacherT("teacher.copied"));
    } catch {
      setStatus(teacherT("teacher.copyFailed"));
    }
  };

  return (
    <div className={styles.builder}>
      <p>{teacherT("teacher.intro")}</p>

      <fieldset>
        <legend>{teacherT("teacher.lab")}</legend>
        {LAB_IDS.map((option) => (
          <label key={option} className={styles.choice}>
            <input
              type="radio"
              name={`${id}-lab`}
              checked={lab === option}
              onChange={() => chooseLab(option)}
            />
            {labTitle(option)}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>{teacherT("teacher.mode")}</legend>
        {MODES[lab].map((option) => (
          <label key={option} className={styles.choice}>
            <input
              type="radio"
              name={`${id}-mode`}
              checked={mode === option}
              onChange={() => chooseMode(option)}
            />
            {teacherT(`teacher.mode.${option}` as Parameters<typeof teacherT>[0])}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend>{teacherT("teacher.values")}</legend>
        {controls.map((name) => (
          <div key={name} className={styles.param}>
            <label htmlFor={`${id}-${name}`}>{paramLabel(lab, name)}</label>
            <input
              id={`${id}-${name}`}
              type="number"
              inputMode="decimal"
              step="any"
              value={setup.values[name] ?? ""}
              onChange={(event) =>
                change({ values: { ...setup.values, [name]: event.target.value } })
              }
            />
            <label className={styles.choice}>
              <input
                type="checkbox"
                checked={setup.lock.includes(name)}
                onChange={(event) =>
                  change({
                    lock: event.target.checked
                      ? [...setup.lock, name]
                      : setup.lock.filter((locked) => locked !== name),
                  })
                }
              />
              {teacherT("teacher.lock")}
            </label>
          </div>
        ))}
      </fieldset>
      <p className={styles.note}>{teacherT("teacher.lockNote")}</p>

      {mode === "guided" && (
        <p>
          <label htmlFor={`${id}-question`}>{teacherT("teacher.question")}</label>{" "}
          <select
            id={`${id}-question`}
            value={setup.question}
            disabled={setup.challenge !== ""}
            onChange={(event) => change({ question: event.target.value })}
          >
            <option value="">{teacherT("teacher.questionNone")}</option>
            {questionTexts(lab).map((text, index) => (
              <option key={text} value={String(index + 1)}>
                {teacherT("teacher.questionOption", { number: index + 1, text })}
              </option>
            ))}
          </select>
        </p>
      )}

      {lab === "projectile" && (
        <p>
          <label htmlFor={`${id}-challenge`}>{teacherT("teacher.challenge")}</label>{" "}
          <select
            id={`${id}-challenge`}
            value={setup.challenge}
            disabled={setup.question !== ""}
            onChange={(event) => change({ challenge: event.target.value })}
          >
            <option value="">{teacherT("teacher.challengeNone")}</option>
            {CHALLENGE_CHOICES.map((challenge) => (
              <option key={challenge.id} value={challenge.id}>
                {challengeT(challenge.titleKey)}
              </option>
            ))}
          </select>
        </p>
      )}
      {lab === "projectile" && mode === "guided" && (
        <p className={styles.note}>{teacherT("teacher.questionChallengeNote")}</p>
      )}

      <label className={styles.choice}>
        <input
          type="checkbox"
          checked={setup.projector}
          onChange={(event) => change({ projector: event.target.checked })}
        />
        {teacherT("teacher.projector")}
      </label>

      <h2>{teacherT("teacher.link")}</h2>
      <p className={styles.copy}>
        <input
          type="text"
          readOnly
          aria-label={teacherT("teacher.link")}
          data-testid="student-link"
          value={link}
          onFocus={(event) => event.currentTarget.select()}
        />
        <button type="button" onClick={() => void copy(link)}>
          {teacherT("teacher.copyLink")}
        </button>
      </p>

      <h2>{teacherT("teacher.embed")}</h2>
      <p className={styles.copy}>
        <textarea
          readOnly
          rows={4}
          aria-label={teacherT("teacher.embed")}
          data-testid="embed-code"
          value={code}
          onFocus={(event) => event.currentTarget.select()}
        />
        <button type="button" onClick={() => void copy(code)}>
          {teacherT("teacher.copyEmbed")}
        </button>
      </p>
      <p role="status" data-testid="copy-status">
        {status}
      </p>

      <h2>{teacherT("teacher.preview")}</h2>
      <p>
        <button type="button" aria-expanded={preview} onClick={() => setPreview(!preview)}>
          {teacherT(preview ? "teacher.hidePreview" : "teacher.showPreview")}
        </button>
      </p>
      {/* The same page that a teacher's own site would frame. */}
      {preview && (
        <iframe
          key={previewSrc}
          className={styles.preview}
          src={previewSrc}
          title={teacherT("teacher.previewTitle")}
          data-testid="preview"
        />
      )}
    </div>
  );
}
