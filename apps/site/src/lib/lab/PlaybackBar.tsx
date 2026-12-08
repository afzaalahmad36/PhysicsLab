"use client";

import type { CSSProperties } from "react";
import { formatNumber } from "../format";
import { commonT as t } from "../i18n/common";
import { PLAYBACK_RATES, type PlaybackRate } from "../playback/clock";
import type { usePlayback } from "../playback/usePlayback";
import styles from "./lab.module.css";

interface Props {
  playback: ReturnType<typeof usePlayback>;
  durationS: number;
  onPlay(): void;
  /** With reduced motion there is no animation, so no play or speed controls. */
  reducedMotion: boolean;
  /** A prediction is pending: nothing can run, and the duration stays hidden. */
  locked?: boolean;
  /** Not launched yet: Play launches, and there is no flight to scrub. */
  aiming?: boolean;
  /** With reduced motion there is no Play, so a challenge needs its own launch button. */
  onLaunchStill?: (() => void) | undefined;
}

export function PlaybackBar({
  playback,
  durationS,
  onPlay,
  reducedMotion,
  locked = false,
  aiming = false,
  onLaunchStill,
}: Props) {
  const noFlight = locked || aiming;
  const time = formatNumber(playback.timeS, 2);
  return (
    <div className={styles.playback}>
      <div className={styles.row}>
        {!reducedMotion && (
          <button
            type="button"
            className="primary"
            disabled={locked}
            onClick={playback.playing ? playback.pause : onPlay}
          >
            {t(playback.playing ? "playback.pause" : "playback.play")}
          </button>
        )}
        {reducedMotion && onLaunchStill && (
          <button type="button" onClick={onLaunchStill}>
            {t("playback.launch")}
          </button>
        )}
        <button type="button" disabled={noFlight} onClick={playback.reset}>
          {t("playback.reset")}
        </button>
        {!reducedMotion && (
          <label className={styles.row}>
            {t("playback.speed")}
            <select
              value={playback.rate}
              onChange={(event) => playback.setRate(Number(event.target.value) as PlaybackRate)}
            >
              {PLAYBACK_RATES.map((rate) => (
                <option key={rate} value={rate}>
                  {t("playback.rate", { rate })}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className={styles.timeline}>
        {t("playback.timeline")}
        <input
          type="range"
          data-testid="timeline"
          dir="ltr"
          min={0}
          disabled={noFlight}
          max={noFlight ? 1 : durationS}
          step="any"
          value={noFlight ? 0 : playback.timeS}
          style={{ "--p": noFlight ? 0 : playback.timeS / durationS } as CSSProperties}
          aria-valuetext={noFlight ? undefined : t("unit.seconds", { value: time })}
          onChange={(event) => playback.seek(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
