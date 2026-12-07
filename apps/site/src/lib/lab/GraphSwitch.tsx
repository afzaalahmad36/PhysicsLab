"use client";

// Which graph to show when the page has room for one at a time (see lab.module.css; with more room
// than that, or on a phone, every graph is shown and this is hidden). The buttons are the graphs' titles.
import { commonT as t } from "../i18n/common";
import styles from "./lab.module.css";

interface Props<Id extends string> {
  graphs: readonly { id: Id; title: string }[];
  selected: Id;
  onSelect(id: Id): void;
}

export function GraphSwitch<Id extends string>({ graphs, selected, onSelect }: Props<Id>) {
  if (graphs.length < 2) return null;
  return (
    <div role="group" aria-label={t("section.graphs")} className={styles.graphSwitch}>
      {graphs.map(({ id, title }) => (
        <button key={id} type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
          {title}
        </button>
      ))}
    </div>
  );
}
