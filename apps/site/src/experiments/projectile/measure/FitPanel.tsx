"use client";

// The graph, the fit as plain text, and the reveal of the true values.
import { useMemo, useState } from "react";
import { measureT } from "../../../lib/i18n/measure";
import { fitLine, gravityFromFit, speedFromFit } from "../../../lib/measurement/fit";
import { pointsFor, withUncertainty } from "../../../lib/measurement/points";
import { hiddenTruth, trueFlight } from "../../../lib/measurement/readings";
import { MeasureChart } from "./MeasureChart";
import styles from "./measure.module.css";
import type { MeasureState } from "./memory";

interface Props {
  state: MeasureState;
  onFit(succeeded: boolean): void;
  onReveal(): void;
}

export function FitPanel({ state, onFit, onReveal }: Props) {
  const { setup, session, fitShown, hasFitted, revealed } = state;
  const [asTable, setAsTable] = useState(false);
  const { task } = setup;

  const { x, y, fit } = useMemo(() => {
    const points = pointsFor(task, session.trials);
    return { ...points, fit: fitLine(points.x, points.y) };
  }, [task, session.trials]);
  const line = fitShown && fit.ok ? fit : null;
  const estimate = line && (task === "g" ? gravityFromFit : speedFromFit)(line);

  const xLabel = measureT(task === "g" ? "fit.axis.h" : "fit.axis.R");
  const yLabel = measureT(task === "g" ? "fit.axis.t2" : "fit.axis.t");
  const title = measureT(`fit.graph.${task}`);

  const text = () => {
    if (!fit.ok) return <p>{measureT(`fit.problem.${fit.problem}`)}</p>;
    if (!estimate) return <p>{measureT("fit.problem.slope")}</p>;
    const slope = withUncertainty(fit.slope, fit.slopeSe, 2);
    const value = withUncertainty(estimate.value, estimate.uncertainty, 1);
    const intercept = withUncertainty(fit.intercept, fit.interceptSe, 2);
    return (
      <>
        <p className={styles.result}>
          {measureT(`fit.${task}`, {
            slope: slope.value,
            slopeSe: slope.uncertainty,
            value: value.value,
            uncertainty: value.uncertainty,
          })}
        </p>
        <p>
          {measureT(`fit.rest.${task}`, {
            intercept: intercept.value,
            interceptSe: intercept.uncertainty,
            r2: fit.r2.toFixed(4),
            n: fit.n,
          })}
        </p>
      </>
    );
  };

  const truth = revealed ? hiddenTruth(setup) : null;
  const heights = [...new Set(session.trials.map((t) => t.heightM))].sort((a, b) => a - b);

  return (
    <>
      <h2>{measureT("fit.title")}</h2>
      <div className={styles.row}>
        <button type="button" onClick={() => onFit(fit.ok)}>
          {measureT("fit.run")}
        </button>
        <button type="button" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          {measureT("fit.tableToggle")}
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
                  <th scope="col">{xLabel}</th>
                  <th scope="col">{yLabel}</th>
                  {line && <th scope="col">{measureT("fit.column.line")}</th>}
                  {line && <th scope="col">{measureT("fit.column.residual")}</th>}
                </tr>
              </thead>
              <tbody>
                {x.map((value, i) => (
                  <tr key={session.trials[i]?.number}>
                    <td data-reading={task === "speed" ? "range" : undefined}>{value.toFixed(2)}</td>
                    <td>{(y[i] as number).toFixed(4)}</td>
                    {line && <td>{(line.slope * value + line.intercept).toFixed(4)}</td>}
                    {line && <td>{(line.residuals[i] as number).toFixed(4)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <p>{title}</p>
            <MeasureChart label={title} xLabel={xLabel} yLabel={yLabel} x={x} y={y} line={line} />
            <p>
              {measureT("fit.legend.points")}
              {line && `; ${measureT("fit.legend.line")}`}
            </p>
          </>
        ))}

      {truth ? (
        <section data-testid="truth" aria-label={measureT("reveal.title")}>
          <h2>{measureT("reveal.title")}</h2>
          <p>
            {task === "g"
              ? measureT("reveal.g", { value: truth.gravityMps2.toFixed(2) })
              : measureT("reveal.speed", { value: truth.speedMps.toFixed(1) })}
          </p>
          <div className={styles.scroll} role="region" aria-label={measureT("reveal.title")} tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">{measureT("csv.column.height")}</th>
                  <th scope="col">{measureT("reveal.trueTime")}</th>
                  <th scope="col">{measureT("reveal.trueRange")}</th>
                </tr>
              </thead>
              <tbody>
                {heights.map((height) => {
                  const flight = trueFlight(setup, height);
                  return (
                    <tr key={height}>
                      <th scope="row">{height.toFixed(2)}</th>
                      <td>{flight.timeS.toFixed(3)}</td>
                      <td>{flight.rangeM.toFixed(2)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <>
          <button type="button" disabled={!hasFitted} onClick={onReveal}>
            {measureT("reveal.button")}
          </button>
          {!hasFitted && <p>{measureT("reveal.needsFit")}</p>}
        </>
      )}
    </>
  );
}
