"use client";

// Which graph to show when the page has room for one at a time (see lab.module.css; with more room
// than that, or on a phone, every graph is shown and this is hidden). The buttons are the graphs' titles.
import { commonT as t } from "../i18n/common";

interface Props {
  graphs: readonly { id: string; title: string }[];
  selected: string;
  onSelect(id: string): void;
}

export function GraphSwitch({ graphs, selected, onSelect }: Props) {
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
