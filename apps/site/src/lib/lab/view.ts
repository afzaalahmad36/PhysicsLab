// The projector view's URL key, shared by both labs: ?view=projector. Anything else is the standard
// view, and the key is written only for the projector, so existing links are unchanged.
export type View = "standard" | "projector";

export const VIEW_KEY = "view";

export const parseView = (query: URLSearchParams): View =>
  query.get(VIEW_KEY) === "projector" ? "projector" : "standard";

export const writeView = (query: URLSearchParams, view: View): void => {
  if (view === "projector") query.set(VIEW_KEY, view);
};

/**
 * Puts the view in the address bar without touching anything else in it. Used for entering and leaving
 * the view: a setup that came with a question must not be written to the link just because the view
 * changed. (Once the user edits something, the lab's own writer includes the view.)
 */
export function writeViewToUrl(view: View): void {
  const query = new URLSearchParams(window.location.search);
  if (view === "projector") query.set(VIEW_KEY, view);
  else query.delete(VIEW_KEY);
  const search = query.toString();
  window.history.replaceState(null, "", search ? `?${search}` : window.location.pathname);
}
