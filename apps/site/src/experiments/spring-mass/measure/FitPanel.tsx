"use client";

// The graph, the fit as plain text, and the reveal. Nothing true is computed for the page before the
// reveal.
import { useMemo, useState } from "react";
import { ScatterChart, type ScatterSet } from "../../../lib/charts/ScatterChart";
import { springMassMeasureT as t } from "../../../lib/i18n/spring-mass-measure";
import styles from "../../../lib/lab/measure.module.css";
import type { LineFit } from "../../../lib/measurement/fit";
import { withUncertainty } from "../../../lib/measurement/format";
import { hiddenTruth } from "../../../lib/measurement/spring-mass-readings";
import { fitSet, impliedSpringMass } from "./analysis";
import type { MeasureState } from "./memory";

interface Props {
  state: MeasureState;
  onFit(succeeded: boolean): void;
  onReveal(): void;
}

function interceptText(fit: LineFit) {
  const { value, uncertainty } = withUncertainty(fit.intercept, fit.interceptSe, 2);
  return { intercept: value, interceptSe: uncertainty };
}

export function FitPanel({ state, onFit, onReveal }: Props) {
  const { setup, session, fitShown, hasFitted, revealed } = state;
  const [asTable, setAsTable] = useState(false);

  const { x, y, fit, estimate } = useMemo(() => fitSet(session.trials), [session.trials]);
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

  const text = () => {
    if (!fit.ok) return <p>{t(`fit.problem.${fit.problem}`)}</p>;
    if (!estimate) return <p>{t("fit.problem.slope")}</p>;
    const slope = withUncertainty(fit.slope, fit.slopeSe, 2);
    const k = withUncertainty(estimate.value, estimate.uncertainty, 1);
    return (
      <>
        <p className={styles.result}>
          {t("fit.result", {
            slope: slope.value,
            slopeSe: slope.uncertainty,
            value: k.value,
            uncertainty: k.uncertainty,
          })}
        </p>
        <p>{t("fit.rest", { ...interceptText(fit), r2: fit.r2.toFixed(4), n: fit.n })}</p>
      </>
    );
  };

  const comparison = (trueK: number) => {
    if (!fit.ok || !estimate) return null;
    const k = withUncertainty(estimate.value, estimate.uncertainty, 1);
    const difference = estimate.value / trueK - 1;
    const implied = impliedSpringMass(fit, x);
    const mass = withUncertainty(implied.massKg, implied.uncertaintyKg, 1);
    return (
      <>
        <p>
          {t("reveal.yours", {
            value: k.value,
            uncertainty: k.uncertainty,
            percent: Math.abs(100 * difference).toFixed(Math.abs(difference) < 0.01 ? 2 : 1),
            side: t(difference > 0 ? "reveal.above" : "reveal.below"),
          })}
        </p>
        <p>{t("reveal.intercept", interceptText(fit))}</p>
        <p data-testid="implied">
          {implied.determined
            ? t("reveal.mass", { mass: mass.value, massSe: mass.uncertainty })
            : t("reveal.massUnknown")}
        </p>
      </>
    );
  };

  const reveal = () => {
    const truth = hiddenTruth(setup);
    return (
      <div data-testid="truth">
        <h2>{t("reveal.title")}</h2>
        <p>{t("reveal.k", { value: truth.stiffnessNPerM.toFixed(1) })}</p>
        <p>{t("reveal.springMass", { value: truth.springMassKg.toFixed(3) })}</p>
        {comparison(truth.stiffnessNPerM)}
        <p>{t(setup.springMass ? "reveal.why" : "reveal.whyNone")}</p>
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
                  <th scope="col">{t("fit.axis.T2")}</th>
                  <th scope="col">{t("fit.column.line")}</th>
                  <th scope="col">{t("fit.column.residual")}</th>
                </tr>
              </thead>
              <tbody>
                {x.map((mass, i) => {
                  const squared = y[i] as number;
                  const fitted = line ? line.slope * mass + line.intercept : null;
                  return (
                    <tr key={i}>
                      <td>{mass.toFixed(3)}</td>
                      <td>{squared.toFixed(4)}</td>
                      <td>{fitted?.toFixed(4)}</td>
                      <td>{fitted === null ? null : (squared - fitted).toFixed(4)}</td>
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
              yLabel={t("fit.axis.T2")}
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
