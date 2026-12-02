// A non-English page holds the lab back until its locale is loaded (LocaleGate); English renders it at once.
import type { ReactNode } from "react";
import { LocaleGate } from "../lib/i18n/LocaleGate";
import type { Locale } from "../lib/locale";

export const gated = (locale: Locale, lab: ReactNode) =>
  locale === "en" ? lab : <LocaleGate locale={locale}>{lab}</LocaleGate>;
