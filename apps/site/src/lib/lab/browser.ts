"use client";

import { useEffect } from "react";

/** Portrait phones get tabs under a sticky scene (PLAN §9.3). Mirrors lab.module.css. */
export const TABBED_QUERY = "(orientation: portrait) and (max-width: 51.99rem)";

/** Wait before writing the URL: browsers throttle rapid history.replaceState calls. */
const URL_WRITE_DELAY_MS = 250;

/** Puts `query` in the address bar once it stops changing. Null leaves the URL alone. */
export function useUrlWriter(query: string | null): void {
  useEffect(() => {
    if (query === null) return;
    const timer = window.setTimeout(() => {
      window.history.replaceState(null, "", query);
    }, URL_WRITE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [query]);
}
