"use client";

import { useEffect, useId, useRef } from "react";
import { t } from "../../../lib/i18n";
import { challengeT } from "../../../lib/i18n/challenges";
import { PARAM_NAMES, type Params } from "../definition";
import styles from "../../../lib/lab/lab.module.css";
import card from "../../../lib/lab/card.module.css";
import { CHALLENGES, type Challenge } from "./definitions";

interface Props {
  /** The open challenge, or undefined to show the list. */
  challenge: Challenge | undefined;
  /** The setup whose flight has been watched, if it is the one on screen. */
  watched: Params | null;
  onOpen(challenge: Challenge): void;
  onList(): void;
  onClose(): void;
}

function allowed(challenge: Challenge) {
  const separator = challengeT("challenge.separator");
  const free = PARAM_NAMES.flatMap((name) => {
    const range = challenge.ranges[name];
    return range
      ? [challengeT("challenge.range", { name: t(`param.${name}`), ...range })]
      : [];
  });
  const fixed = PARAM_NAMES.filter((name) => !challenge.ranges[name]).map((name) =>
    challengeT("challenge.value", { name: t(`param.${name}`), value: challenge.start[name] }),
  );
  return { free: free.join(separator), fixed: fixed.join(separator) };
}

export function ChallengePanel({ challenge, watched, onOpen, onList, onClose }: Props) {
  const id = useId();
  const verdict = challenge && watched ? challenge.check(watched) : null;
  const limits = challenge && allowed(challenge);
  const result = useRef<HTMLDivElement>(null);

  // On a phone the student may have scrolled down to the sliders: bring the verdict into view.
  useEffect(() => {
    if (watched) result.current?.scrollIntoView({ block: "nearest" });
  }, [watched]);

  return (
    <section className={card.prediction} aria-labelledby={id} data-testid="challenge">
      <h2 id={id}>{challengeT(challenge ? challenge.titleKey : "challenge.title")}</h2>

      {challenge && limits ? (
        <>
          <p>{challengeT(challenge.goal.key, challenge.goal.values)}</p>
          <p>{challengeT("challenge.change", { list: limits.free })}</p>
          <p>{challengeT("challenge.fixed", { list: limits.fixed })}</p>
          <p>{challengeT("challenge.how")}</p>
          <div ref={result} className={styles.result} aria-live="polite">
            <p className={card.verdict} data-testid="status">
              {challengeT(verdict?.success ? "challenge.success" : "challenge.notYet")}
            </p>
            {verdict && <p data-testid="verdict">{challengeT(verdict.key, verdict.values)}</p>}
          </div>
        </>
      ) : (
        <>
          <p>{challengeT("challenge.choose")}</p>
          <ul className={card.choices}>
            {CHALLENGES.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onOpen(item)}>
                  {challengeT(item.titleKey)}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className={styles.row}>
        {challenge && (
          <button type="button" onClick={onList}>
            {challengeT("challenge.others")}
          </button>
        )}
        <button type="button" onClick={onClose}>
          {challengeT("challenge.close")}
        </button>
      </div>
    </section>
  );
}
