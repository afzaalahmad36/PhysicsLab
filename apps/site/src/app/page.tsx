import { TrajectoryCanvas } from "../components/TrajectoryCanvas";
import { DEFAULTS, runDefaultProjectile } from "../lib/default-projectile";
import { t } from "../lib/i18n";

export default function Page() {
  // Runs at build time for the readout; the canvas receives the trace and draws it in the browser.
  const { xM, yM, rangeM, flightTimeS } = runDefaultProjectile();
  const range = rangeM.toFixed(2);
  const time = flightTimeS.toFixed(3);

  return (
    <main>
      <h1>{t("projectile.title")}</h1>
      <p>{t("projectile.setup", DEFAULTS)}</p>
      <TrajectoryCanvas
        xM={xM}
        yM={yM}
        label={t("projectile.canvasLabel", { rangeM: range, timeS: time })}
      />
      <dl>
        <dt>{t("projectile.range")}</dt>
        <dd data-testid="range">{t("unit.metres", { value: range })}</dd>
        <dt>{t("projectile.flightTime")}</dt>
        <dd data-testid="flight-time">{t("unit.seconds", { value: time })}</dd>
      </dl>
    </main>
  );
}
