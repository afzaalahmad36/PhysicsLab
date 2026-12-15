"use client";

// The graph, the fit as plain text, and the reveal. Nothing true is computed for the page before the
// reveal.
import { useMemo, useState } from "react";
import { ScatterChart, type ScatterSet } from "../../../lib/charts/ScatterChart";
import { wavesMeasureT as t } from "../../../lib/i18n/waves-measure";
import styles from "../../../lib/lab/measure.module.css";
import { withUncertainty } from "../../../lib/measurement/format";
import { hiddenTruth } from "../../../lib/measurement/waves-readings";
import { fitSet, interceptConsistentWithZero } from "./analysis";
import type { MeasureState } from "./memory";

interface Props {
  state: MeasureState;
  onFit(succeeded: boolean): void;
  onReveal(): void;
}

export function FitPanel({ state, onFit, onReveal }: Props) {
  const { setup, session, fitShown, hasFitted, revealed } = state;
  const [asTable, setAsTable] = useState(false);

  const { x, y, fit, estimate } = useMemo(
    () => fitSet(session.trials, setup),
    [session.trials, setup],
  );
  const line = fitShown && fit.ok ? fit : null;

  const sets = useMemo<ScatterSet[]>(
    () => [
      {
        x,
        y,
        line,
        pointColor: "var(--series-1)",
        lineColor: "var(--series-1)",
        dash: [],
        filled: true,
      },
    ],
    [x, y, line],
  );

  const interceptText = () => {
    if (!fit.ok) return null;
    const { value, uncertainty } = withUncertainty(fit.intercept, fit.interceptSe, 2);
    return { intercept: value, interceptSe: uncertainty };
  };

  const text = () => {
    if (!fit.ok) return <p>{t(`fit.problem.${fit.problem}`)}</p>;
    if (!estimate) return <p>{t("fit.problem.slope")}</p>;
    const slope = withUncertainty(fit.slope, fit.slopeSe, 2);
    const mu = withUncertainty(estimate.value, estimate.uncertainty, 1);
    return (
      <>
        <p className={styles.result}>
          {t("fit.result", {
            slope: slope.value,
            slopeSe: slope.uncertainty,
            n: setup.harmonic,
            lengthM: setup.lengthM,
            value: mu.value,
            uncertainty: mu.uncertainty,
          })}
        </p>
        <p>{t("fit.rest", { ...interceptText(), r2: fit.r2.toFixed(4), count: fit.n })}</p>
      </>
    );
  };

  const comparison = (trueMu: number) => {
    if (!fit.ok || !estimate) return null;
    const mu = withUncertainty(estimate.value, estimate.uncertainty, 1);
    const difference = estimate.value / trueMu - 1;
    return (
      <>
        <p>
          {t("reveal.yours", {
            value: mu.value,
            uncertainty: mu.uncertainty,
            percent: Math.abs(100 * difference).toFixed(Math.abs(difference) < 0.01 ? 2 : 1),
            side: t(difference > 0 ? "reveal.above" : "reveal.below"),
          })}
        </p>
        <p data-testid="intercept-note">
          {t("reveal.intercept", { ...interceptText() })}{" "}
          {t(interceptConsistentWithZero(fit) ? "reveal.originYes" : "reveal.originNo")}
        </p>
      </>
    );
  };

  const reveal = () => {
    const truth = hiddenTruth(setup);
    return (
      <div data-testid="truth">
        <h2>{t("reveal.title")}</h2>
        <p>{t("reveal.mu", { value: truth.linearDensityKgPerM.toFixed(4) })}</p>
        {comparison(truth.linearDensityKgPerM)}
        <p>{t("reveal.why")}</p>
      </div>
    );
  };

  const title = t("fit.graph");

  return (
    <>
      <h2>{t("fit.title")}</h2>
      <div className={styles.row}>
        <button type="button" onClick={() => onFit(fit.ok)}>
          {t("fit.run")}
        </button>
        <button type="button" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          {t("fit.tableToggle")}
        </button>
      </div>
      <div aria-live="polite" data-testid="fit">
        {fitShown && text()}
      </div>

      {x.length > 0 &&
        (asTable ? (
          <div className={styles.scroll} role="region" aria-label={title} tabIndex={0}>
            <table data-testid="fit-table">
              <caption>{title}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("fit.axis.T")}</th>
                  <th scope="col">{t("fit.axis.f2")}</th>
                  <th scope="col">{t("fit.column.line")}</th>
                  <th scope="col">{t("fit.column.residual")}</th>
                </tr>
              </thead>
              <tbody>
                {x.map((tension, i) => {
                  const squared = y[i] as number;
                  const fitted = line ? line.slope * tension + line.intercept : null;
                  return (
                    <tr key={i}>
                      <td>{tension.toFixed(1)}</td>
                      <td>{squared.toFixed(2)}</td>
                      <td>{fitted?.toFixed(2)}</td>
                      <td>{fitted === null ? null : (squared - fitted).toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <p>{title}</p>
            <ScatterChart
              label={title}
              xLabel={t("fit.axis.T")}
              yLabel={t("fit.axis.f2")}
              sets={sets}
            />
          </>
        ))}

      {revealed ? (
        reveal()
      ) : (
        <>
          <button type="button" disabled={!hasFitted} onClick={onReveal}>
            {t("reveal.button")}
          </button>
          {!hasFitted && <p>{t("reveal.needsFit")}</p>}
        </>
      )}
    </>
  );
}
