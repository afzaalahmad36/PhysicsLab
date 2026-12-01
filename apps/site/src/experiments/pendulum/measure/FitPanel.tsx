"use client";

// The graph, the fits as plain text, and the reveal of the true g. Nothing true is computed for the
// page before the reveal.
import { useMemo, useState } from "react";
import { ScatterChart, type ScatterSet } from "../../../lib/charts/ScatterChart";
import { measureT } from "../../../lib/i18n/pendulum-measure";
import styles from "../../../lib/lab/measure.module.css";
import { withUncertainty } from "../../../lib/measurement/format";
import { hiddenTruth } from "../../../lib/measurement/pendulum-readings";
import { amplitudeEffect, compareWithTruth, fitSet } from "./analysis";
import type { MeasureState } from "./memory";

interface Props {
  state: MeasureState;
  onFit(succeeded: boolean): void;
  onRepeat(): void;
  onReveal(): void;
}

/** Told apart by filled or hollow points and by line style, not only by colour. */
const STYLE = {
  current: { pointColor: "#0b57a4", lineColor: "#0b57a4", dash: [] as number[], filled: true },
  previous: { pointColor: "#a34700", lineColor: "#a34700", dash: [8, 5], filled: false },
};

const oneDecimal = (fraction: number) => Math.abs(100 * fraction).toFixed(1);

export function FitPanel({ state, onFit, onRepeat, onReveal }: Props) {
  const { setup, session, previous, fitShown, hasFitted, revealed } = state;
  const [asTable, setAsTable] = useState(false);

  const current = useMemo(() => fitSet(session.trials), [session.trials]);
  const kept = useMemo(() => (previous ? fitSet(previous.trials) : null), [previous]);
  const line = fitShown && current.fit.ok ? current.fit : null;
  const estimate = line ? current.estimate : null;

  const sets = useMemo(() => {
    const list: (ScatterSet & { id: "current" | "previous"; amplitudeDeg: number })[] = [];
    if (previous && kept) {
      list.push({
        id: "previous",
        amplitudeDeg: previous.amplitudeDeg,
        x: kept.x,
        y: kept.y,
        line: kept.fit.ok ? kept.fit : null,
        ...STYLE.previous,
      });
    }
    if (current.x.length > 0) {
      list.push({
        id: "current",
        amplitudeDeg: setup.amplitudeDeg,
        x: current.x,
        y: current.y,
        line,
        ...STYLE.current,
      });
    }
    return list;
  }, [previous, kept, current, line, setup.amplitudeDeg]);

  const figures = (fit: NonNullable<typeof line>, value: number, uncertainty: number) => {
    const slope = withUncertainty(fit.slope, fit.slopeSe, 2);
    const g = withUncertainty(value, uncertainty, 1);
    return {
      slope: slope.value,
      slopeSe: slope.uncertainty,
      value: g.value,
      uncertainty: g.uncertainty,
    };
  };

  const text = () => {
    if (!current.fit.ok) return <p>{measureT(`fit.problem.${current.fit.problem}`)}</p>;
    if (!estimate) return <p>{measureT("fit.problem.slope")}</p>;
    const intercept = withUncertainty(current.fit.intercept, current.fit.interceptSe, 2);
    return (
      <>
        <p className={styles.result}>
          {measureT("fit.result", {
            amplitude: setup.amplitudeDeg,
            ...figures(current.fit, estimate.value, estimate.uncertainty),
          })}
        </p>
        <p>
          {measureT("fit.rest", {
            intercept: intercept.value,
            interceptSe: intercept.uncertainty,
            r2: current.fit.r2.toFixed(4),
            n: current.fit.n,
          })}
        </p>
      </>
    );
  };

  const reveal = () => {
    const trueG = hiddenTruth(setup).gravityMps2;
    const results = [
      ...(previous && kept?.estimate
        ? [{ amplitudeDeg: previous.amplitudeDeg, estimate: kept.estimate }]
        : []),
      ...(estimate ? [{ amplitudeDeg: setup.amplitudeDeg, estimate }] : []),
    ];
    const largest = Math.max(setup.amplitudeDeg, previous?.amplitudeDeg ?? 0);
    const effect = amplitudeEffect(largest);
    return (
      <div data-testid="truth">
        <h2>{measureT("reveal.title")}</h2>
        <p>{measureT("reveal.g", { value: trueG.toFixed(2) })}</p>
        {results.map(({ amplitudeDeg, estimate: result }) => {
          const comparison = compareWithTruth(result, trueG, amplitudeDeg);
          const g = withUncertainty(result.value, result.uncertainty, 1);
          return (
            <div key={amplitudeDeg + result.value}>
              <p>
                {measureT("reveal.set", {
                  amplitude: amplitudeDeg,
                  value: g.value,
                  uncertainty: g.uncertainty,
                  percent: oneDecimal(comparison.difference),
                  side: measureT(comparison.difference > 0 ? "reveal.above" : "reveal.below"),
                })}
              </p>
              {comparison.modelWrong && (
                <p>{measureT("reveal.modelWrong", { amplitude: amplitudeDeg })}</p>
              )}
            </div>
          );
        })}
        <p>
          {measureT("reveal.why", {
            amplitude: largest,
            longer: oneDecimal(effect.longer),
            low: oneDecimal(effect.gLow),
          })}
        </p>
      </div>
    );
  };

  const rows = sets.flatMap((set) =>
    set.x.map((x, i) => ({ set, x, y: set.y[i] as number, key: `${set.id}-${i}` })),
  );
  const title = measureT("fit.graph");

  return (
    <>
      <h2>{measureT("fit.title")}</h2>
      <div className={styles.row}>
        <button type="button" onClick={() => onFit(current.fit.ok)}>
          {measureT("fit.run")}
        </button>
        <button type="button" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          {measureT("fit.tableToggle")}
        </button>
      </div>
      <div aria-live="polite" data-testid="fit">
        {fitShown && text()}
        {previous && kept?.fit.ok && kept.estimate && (
          <p>
            {measureT("fit.previous", {
              amplitude: previous.amplitudeDeg,
              ...figures(kept.fit, kept.estimate.value, kept.estimate.uncertainty),
            })}
          </p>
        )}
      </div>

      {sets.length > 0 &&
        (asTable ? (
          <div className={styles.scroll} role="region" aria-label={title} tabIndex={0}>
            <table data-testid="fit-table">
              <caption>{title}</caption>
              <thead>
                <tr>
                  <th scope="col">{measureT("fit.column.amplitude")}</th>
                  <th scope="col">{measureT("fit.axis.L")}</th>
                  <th scope="col">{measureT("fit.axis.T2")}</th>
                  <th scope="col">{measureT("fit.column.line")}</th>
                  <th scope="col">{measureT("fit.column.residual")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ set, x, y, key }) => {
                  const fitted = set.line ? set.line.slope * x + set.line.intercept : null;
                  return (
                    <tr key={key}>
                      <td>{set.amplitudeDeg}</td>
                      <td>{x.toFixed(3)}</td>
                      <td>{y.toFixed(4)}</td>
                      <td>{fitted?.toFixed(4)}</td>
                      <td>{fitted === null ? null : (y - fitted).toFixed(4)}</td>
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
              xLabel={measureT("fit.axis.L")}
              yLabel={measureT("fit.axis.T2")}
              sets={sets}
            />
            <ul>
              {sets.map((set) => (
                <li key={set.id}>
                  <svg width="32" height="8" aria-hidden="true">
                    <line
                      x1="0"
                      y1="4"
                      x2="32"
                      y2="4"
                      stroke={set.lineColor}
                      strokeWidth="2.5"
                      strokeDasharray={set.dash.join(" ")}
                    />
                  </svg>{" "}
                  {measureT(`fit.legend.${set.id}`, { amplitude: set.amplitudeDeg })}
                </li>
              ))}
            </ul>
          </>
        ))}

      <div className={styles.row}>
        <button type="button" disabled={!estimate} onClick={onRepeat}>
          {measureT("fit.repeat")}
        </button>
      </div>

      {revealed ? (
        reveal()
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
