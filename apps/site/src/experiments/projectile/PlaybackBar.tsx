"use client";

import { formatNumber } from "../../lib/format";
import { t } from "../../lib/i18n";
import { PLAYBACK_RATES, type PlaybackRate } from "../../lib/playback/clock";
import type { usePlayback } from "../../lib/playback/usePlayback";
import styles from "./lab.module.css";

interface Props {
  playback: ReturnType<typeof usePlayback>;
  durationS: number;
  onPlay(): void;
  /** With reduced motion there is no animation, so no play or speed controls. */
  reducedMotion: boolean;
  /** A prediction is pending: nothing can run, and the duration stays hidden. */
  locked: boolean;
}

export function PlaybackBar({ playback, durationS, onPlay, reducedMotion, locked }: Props) {
  const time = formatNumber(playback.timeS, 2);
  return (
    <div className={styles.playback}>
      <div className={styles.row}>
        {!reducedMotion && (
          <button
            type="button"
            disabled={locked}
            onClick={playback.playing ? playback.pause : onPlay}
          >
            {t(playback.playing ? "playback.pause" : "playback.play")}
          </button>
        )}
        <button type="button" disabled={locked} onClick={playback.reset}>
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
          disabled={locked}
          max={locked ? 1 : durationS}
          step="any"
          value={locked ? 0 : playback.timeS}
          aria-valuetext={locked ? undefined : t("unit.seconds", { value: time })}
          onChange={(event) => playback.seek(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
