// Every computed number on the pendulum theory page comes from here.
import { pendulumExactPeriodS, pendulumSmallAnglePeriodS } from "@physicslab/physics-engine";
import { formatNumber } from "../../lib/format";

const RAD_PER_DEG = Math.PI / 180;

/** Chosen so that it does not give away the answer to a prediction. */
export const WORKED_EXAMPLE = { lengthM: 0.75, amplitudeDeg: 45, gravityMps2: 9.81 };
export const TABLE_AMPLITUDES_DEG = [5, 10, 20, 30, 45, 60, 90];

/** How much longer the exact period is than the small-angle one, as a fraction. */
function periodExcess(amplitudeDeg: number): number {
  return (
    pendulumExactPeriodS(1, 1, amplitudeDeg * RAD_PER_DEG) / pendulumSmallAnglePeriodS(1, 1) - 1
  );
}

export function smallAngleTable() {
  return TABLE_AMPLITUDES_DEG.map((degrees) => {
    const radians = degrees * RAD_PER_DEG;
    return {
      degrees,
      radians,
      sine: Math.sin(radians),
      /** θ over sin θ, less one: how much the approximation overstates the force. */
      forceExcess: radians / Math.sin(radians) - 1,
      periodExcess: periodExcess(degrees),
    };
  });
}

/** Unrounded values, in the units shown on the page. */
export function workedExampleNumbers() {
  const { lengthM, amplitudeDeg, gravityMps2 } = WORKED_EXAMPLE;
  const radians = amplitudeDeg * RAD_PER_DEG;
  const smallPeriod = pendulumSmallAnglePeriodS(lengthM, gravityMps2);
  const exactPeriod = pendulumExactPeriodS(lengthM, gravityMps2, radians);
  const gFound = (4 * Math.PI ** 2 * lengthM) / exactPeriod ** 2;
  return {
    radians,
    k: Math.sin(radians / 2),
    smallPeriod,
    exactPeriod,
    ratio: exactPeriod / smallPeriod,
    series: 1 + radians ** 2 / 16 + (11 * radians ** 4) / 3072,
    longer: (exactPeriod / smallPeriod - 1) * 100,
    tenSmall: 10 * smallPeriod,
    tenExact: 10 * exactPeriod,
    gFound,
    gLow: (1 - gFound / gravityMps2) * 100,
  };
}

const DECIMALS: Record<keyof ReturnType<typeof workedExampleNumbers>, number> = {
  radians: 4,
  k: 4,
  smallPeriod: 3,
  exactPeriod: 3,
  ratio: 5,
  series: 5,
  longer: 2,
  tenSmall: 2,
  tenExact: 2,
  gFound: 2,
  gLow: 1,
};

/** The `{{name}}` placeholders of the page. */
export function theoryValues(): Record<string, string> {
  const { lengthM, amplitudeDeg, gravityMps2 } = WORKED_EXAMPLE;
  const longerAtSixty = periodExcess(60);
  return {
    length: String(lengthM),
    amplitude: String(amplitudeDeg),
    gravity: String(gravityMps2),
    longerAtSixty: formatNumber(longerAtSixty * 100, 1),
    lowAtSixty: formatNumber((1 - 1 / (1 + longerAtSixty) ** 2) * 100, 1),
    ...Object.fromEntries(
      Object.entries(workedExampleNumbers()).map(([name, value]) => [
        name,
        formatNumber(value, DECIMALS[name as keyof typeof DECIMALS]),
      ]),
    ),
  };
}
