"use client";
// Holds back a lab on a non-English page until that locale's strings are loaded, so the first render
// is already in the right language (no flash, no hydration mismatch). English renders at once.
import { useEffect, useState, type ReactNode } from "react";
import type { Locale } from "../locale";
import { loadLocale } from "./load";

export function LocaleGate({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [ready, setReady] = useState(locale === "en");
  useEffect(() => {
    let current = true;
    void loadLocale(locale).then(() => current && setReady(true));
    return () => {
      current = false;
    };
  }, [locale]);
  return ready ? children : null;
}
