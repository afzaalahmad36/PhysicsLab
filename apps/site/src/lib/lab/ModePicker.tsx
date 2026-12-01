import { commonT as t } from "../i18n/common";
import styles from "./lab.module.css";

interface Props<Mode extends string> {
  modes: readonly Mode[];
  selected: Mode;
  label(mode: Mode): string;
  onSelect(mode: Mode): void;
}

export function ModePicker<Mode extends string>({ modes, selected, label, onSelect }: Props<Mode>) {
  return (
    <fieldset className={styles.modes}>
      <legend>{t("mode.legend")}</legend>
      {modes.map((mode) => (
        <label key={mode}>
          <input
            type="radio"
            name="mode"
            value={mode}
            checked={selected === mode}
            onChange={() => onSelect(mode)}
          />
          {label(mode)}
        </label>
      ))}
    </fieldset>
  );
}
