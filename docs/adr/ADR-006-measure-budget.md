# ADR-006: Measurement-mode budget

Status: accepted (product owner decision). Extends ADR-005.

## Decision

- Measure mode is a third lab mode (`mode=measure`). Its code is a separate chunk, loaded only when
  the user enters Measure mode.
- The Measure chunk is **excluded from the normal-visit total** and **counted in the all-chunks
  ceiling** (230 KB).
- The Measure chunk is capped at **25 KB gzip** (1 KB = 1000 bytes).
- The only code it may add to a normal visit is the mode switch.
- The normal-visit limits are unchanged: 200 KB hard, 190 KB soft. If a normal visit would pass
  190 KB, report it and ask the owner; do not change limits.

The challenges chunk stays excluded from the normal-visit total, as in ADR-005.

## Consequences

- Normal visit before measurement mode: 186.0 KB.
- Measure mode must not make the existing modes import anything new.
- Task B ("find the launch speed") is built only if the chunk stays under its cap.
