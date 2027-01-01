// Keeps values, units and formulas in order inside right-to-left text (ADR-020). Without this the browser
// shows "15.9 m" as "m 15.9" in an Urdu sentence. Each left-to-right run is put between two invisible Unicode
// marks (LRI and PDI), so a translator writes the unit after the number, as in English, and adds no marks.
// Loaded only for right-to-left locales.

const LRI = "\u2066";
const PDI = "\u2069";
const RTL = "\u0590-\u08FF\u200F\uFB1D-\uFDFF\uFE70-\uFEFC";
const RUN = new RegExp(`[^${RTL}\\n]+`, "g");

export const hasRtlText = (text: string): boolean => /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFC]/.test(text);

/** The marks are for the screen; a downloaded file must not hold them. */
export const withoutMarks = (text: string): string => text.replace(/[\u2066\u2069]/g, "");

/** Brackets opened but not closed (positive), or closed but not opened (negative). */
const unclosed = (run: string): number => run.split("(").length - run.split(")").length;

/** Where the quantity starts and ends in a run: punctuation that belongs to the sentence stays outside. */
function trim(run: string): string {
  for (;;) {
    let next = run
      .replace(/^(?:[\s.,:;!?"'|)]+|[-–—=×/<>+−](?=\s|$)|[±≈]$)+/, "")
      .replace(/(?:[\s.,:;!?"'|(]|(?:^|\s)[-–—=×/<>+−±≈])+$/, "");
    if (next.startsWith("(") && (unclosed(next) > 0 || next.indexOf(")") === next.length - 1)) next = next.slice(1);
    else if (next.endsWith(")") && unclosed(next) < 0) next = next.slice(0, -1);
    if (next === run) return run;
    run = next;
  }
}

/** Isolates each left-to-right run of a finished message. Doing it twice changes nothing. */
export function isolateLtr(text: string): string {
  return withoutMarks(text).replace(RUN, (run) => {
    const quantity = trim(run);
    // One word or one plain number has nothing inside it to reorder.
    if (/^(?:\p{L}*|\d+(?:\.\d+)?)$/u.test(quantity)) return run;
    return run.replace(quantity, () => LRI + quantity + PDI);
  });
}
