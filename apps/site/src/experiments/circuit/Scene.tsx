// The circuit as a diagram: SVG, drawn from the run. Static, with the current's direction as one arrow.
import { circuitT as t } from "../../lib/i18n/circuit";
import styles from "../../lib/lab/lab.module.css";
import { amperes, ohms, volts, watts } from "./results";
import type { CircuitRun } from "./run";

// A 340 x 180 drawing: a loop with the source on its left side.
const LEFT = 40;
const RIGHT = 310;
const TOP = 30;
const BOTTOM = 150;
/** A zigzag resistor of length 80 along its own x axis, from (0, 0). */
const ZIGZAG = "M0 0H10L15 -9L25 9L35 -9L45 9L55 -9L65 9L70 0H80";

function Wire({ d }: { d: string }) {
  return <path d={d} fill="none" stroke="var(--screen-label)" strokeWidth="2" strokeLinecap="round" />;
}

/** One resistor: the symbol, and its name, voltage and current. */
function Resistor({
  index,
  run,
  cx,
  vertical,
  locked,
}: {
  index: number;
  run: CircuitRun;
  /** An unanswered question: only the name and the resistance. */
  locked: boolean;
  /** Horizontal: the middle on the top wire. Vertical: the x of its branch. */
  cx: number;
  vertical: boolean;
}) {
  const r = run.solution.resistors[index];
  if (!r) return null;
  const name = t("scene.resistor", { n: index + 1, value: ohms(r.resistanceOhm) });
  const lines = locked ? [name] : [name, volts(r.voltageV), amperes(r.currentA), watts(r.powerW)];
  const symbol = (
    <path
      d={ZIGZAG}
      fill="none"
      stroke="var(--screen-trace)"
      strokeWidth="2.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      transform={vertical ? `translate(${cx} 50) rotate(90)` : `translate(${cx - 40} ${TOP})`}
    />
  );
  return (
    <g>
      {symbol}
      {lines.map((line, i) => (
        <text
          key={i}
          x={vertical ? cx + 12 : cx}
          y={vertical ? 68 + i * 16 : i === 0 ? 14 : 56 + (i - 1) * 16}
          textAnchor={vertical ? "start" : "middle"}
          fontWeight={i === 0 ? 700 : 400}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

export function Scene({ run, locked = false }: { run: CircuitRun; locked?: boolean }) {
  const { layout, sourceVoltageV } = run.circuit;
  const [a, b] = run.solution.resistors;
  const label = t(
    locked
      ? layout === "single"
        ? "scene.lockedSingle"
        : layout === "series"
          ? "scene.lockedSeries"
          : "scene.lockedParallel"
      : layout === "single"
        ? "scene.labelSingle"
        : layout === "series"
          ? "scene.labelSeries"
          : "scene.labelParallel",
    {
      voltage: volts(sourceVoltageV),
      r1: ohms(run.circuit.resistor1Ohm),
      r2: ohms(run.circuit.resistor2Ohm ?? 0),
      current: amperes(run.solution.totalCurrentA),
      i1: amperes(a?.currentA ?? 0),
      i2: amperes(b?.currentA ?? 0),
    },
  );
  return (
    <div className={`${styles.scene} ${styles.circuitScene}`} dir="ltr">
      <svg viewBox="0 0 340 180" role="img" aria-label={label}>
        {/* The loop. The top wire is broken where a resistor sits in it. */}
        {layout === "single" && <Wire d={`M${LEFT} ${TOP}H135M215 ${TOP}H${RIGHT}`} />}
        {layout === "series" && <Wire d={`M${LEFT} ${TOP}H90M170 ${TOP}H195M275 ${TOP}H${RIGHT}`} />}
        {layout === "parallel" && <Wire d={`M${LEFT} ${TOP}H${RIGHT}M140 ${TOP}V50M140 130V${BOTTOM}M225 ${TOP}V50M225 130V${BOTTOM}`} />}
        <Wire d={`M${RIGHT} ${TOP}V${BOTTOM}H${LEFT}V98M${LEFT} 82V${TOP}`} />
        {/* The source: the long plate is positive. */}
        <path d={`M${LEFT - 14} 82H${LEFT + 14}`} stroke="var(--screen-alt)" strokeWidth="2.5" />
        <path d={`M${LEFT - 7} 98H${LEFT + 7}`} stroke="var(--screen-alt)" strokeWidth="5" />
        <text x="14" y="80" textAnchor="middle">+</text>
        <text x="14" y="108" textAnchor="middle">−</text>
        <text x={LEFT + 22} y="94" fontWeight="700">
          {t("scene.source", { value: volts(sourceVoltageV) })}
        </text>
        {/* The conventional current leaves the + side and goes round the top. */}
        {!locked && run.solution.totalCurrentA > 0 && (
          <path d={`M${LEFT + 22} ${TOP - 6}L${LEFT + 34} ${TOP}L${LEFT + 22} ${TOP + 6}Z`} fill="var(--screen-bob)" />
        )}
        {layout === "single" && <Resistor index={0} run={run} cx={175} vertical={false} locked={locked} />}
        {layout === "series" && (
          <>
            <Resistor index={0} run={run} cx={130} vertical={false} locked={locked} />
            <Resistor index={1} run={run} cx={235} vertical={false} locked={locked} />
          </>
        )}
        {layout === "parallel" && (
          <>
            <Resistor index={0} run={run} cx={140} vertical locked={locked} />
            <Resistor index={1} run={run} cx={225} vertical locked={locked} />
          </>
        )}
      </svg>
    </div>
  );
}
