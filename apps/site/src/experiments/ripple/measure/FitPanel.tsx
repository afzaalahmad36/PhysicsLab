"use client";

// The graph, the fit as plain text, and the reveal. Nothing true is computed for the page before the
// reveal.
import { useMemo, useState } from "react";
import { ScatterChart, type ScatterSet } from "../../../lib/charts/ScatterChart";
import { rippleMeasureT as t } from "../../../lib/i18n/ripple-measure";
import styles from "../../../lib/lab/measure.module.css";
import { withUncertainty } from "../../../lib/measurement/format";
import { hiddenTruth } from "../../../lib/measurement/ripple-readings";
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

  const { x, y, fit, estimateCm } = useMemo(() => fitSet(session.trials), [session.trials]);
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
    if (!estimateCm) return <p>{t("fit.problem.slope")}</p>;
    const lambda = withUncertainty(estimateCm.value, estimateCm.uncertainty, 2);
    return (
      <>
        <p className={styles.result}>
          {t("fit.result", { value: lambda.value, uncertainty: lambda.uncertainty })}
        </p>
        <p>{t("fit.rest", { ...interceptText(), r2: fit.r2.toFixed(4), count: fit.n })}</p>
      </>
    );
  };

  const comparison = (trueCm: number) => {
    if (!fit.ok || !estimateCm) return null;
    const lambda = withUncertainty(estimateCm.value, estimateCm.uncertainty, 2);
    const difference = estimateCm.value / trueCm - 1;
    return (
      <>
        <p>
          {t("reveal.yours", {
            value: lambda.value,
            uncertainty: lambda.uncertainty,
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
    const trueCm = 100 * hiddenTruth(setup).wavelengthM;
    return (
      <div data-testid="truth">
        <h2>{t("reveal.title")}</h2>
        <p>{t("reveal.lambda", { value: trueCm.toFixed(2) })}</p>
        {comparison(trueCm)}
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
                  <th scope="col">{t("fit.axis.m")}</th>
                  <th scope="col">{t("fit.axis.delta")}</th>
                  <th scope="col">{t("fit.column.line")}</th>
                  <th scope="col">{t("fit.column.residual")}</th>
                </tr>
              </thead>
              <tbody>
                {x.map((order, i) => {
                  const delta = y[i] as number;
                  const fitted = line ? line.slope * order + line.intercept : null;
                  return (
                    <tr key={i}>
                      <td>{order}</td>
                      <td>{delta.toFixed(3)}</td>
                      <td>{fitted?.toFixed(3)}</td>
                      <td>{fitted === null ? null : (delta - fitted).toFixed(3)}</td>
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
              xLabel={t("fit.axis.m")}
              yLabel={t("fit.axis.delta")}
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
