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

/** The main results as a few large values with small labels. The full sentence follows it, so a screen
 *  reader is given that and not these. */
export function ResultTiles({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <div className={styles.tiles} aria-hidden="true">
      {items.map(([label, value]) => (
        <div key={label}>
          <small>{label}</small>
          <b>{value}</b>
        </div>
      ))}
    </div>
  );
}

// Which graph to show when the page has room for one at a time (see lab.module.css; with more room
// than that, or on a phone, every graph is shown and this is hidden). The buttons are the graphs' titles.
export function GraphSwitch({
  graphs,
  selected,
  onSelect,
}: {
  graphs: readonly { id: string; title: string }[];
  selected: string;
  onSelect(id: string): void;
}) {
  return (
    <div role="group" aria-label={t("section.graphs")}>
      {graphs.map(({ id, title }) => (
        <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
          {title}
        </button>
      ))}
    </div>
  );
}
