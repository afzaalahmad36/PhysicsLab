# Projector view (Phase 4B, Stage B)

`?view=projector` on either lab, or the "Projector view" button (Guided, Free and Advanced). It is a
view, not a mode: the lab keeps its mode, and the key is written to the link only for the projector.

- **Shown:** the scene (1.6 times larger, labels too), its playback bar, the state now and the results in
  large type, the parameters the arrows can change (the chosen one has a marker and a thick border, not just
  a colour), a legend of the shortcuts, and an exit button.
- **Hidden (not rendered):** mode picker, controls, graphs, tabs, data tables, fixed-value notes.
- **Shortcuts:** Space play or pause, R reset, ← → change the chosen parameter (Shift: ten steps), ↑ ↓ choose
  the parameter, Esc leave. Keys typed into a field or select belong to the field. The legend lists only
  what currently works.
- **Locks:**
  - While a prediction is unanswered the projector shows the question, no readouts and no parameters, and
    Space, R and the arrows do nothing (the lab does not pass them); the question's setup is not written to
    the link.
  - While an answer is watched the parameters are fixed.
  - A challenge still constrains each parameter, and Space still launches it.
  - Measure mode has no projector view: `?mode=measure&view=projector` shows Measure unchanged, with no
    button.
- **Code:** `lib/lab/projector/Projector.tsx` (a lazy chunk, 1.3 KB gzip, shared by both labs, not in a
  normal visit), strings in `lib/i18n/projector.ts`; each lab decides what a shortcut may do. The URL key is
  `lib/lab/view.ts`.
- **Known limits:** the scene's canvas labels scale but were not reviewed on a real projector; arrow keys
  keep their literal direction (→ is "increase") in right-to-left locales; not tried on a real classroom
  screen or with a screen reader.
