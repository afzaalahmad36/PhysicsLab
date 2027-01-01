// The test pseudo-locale "xx-rtl": every message stays readable but looks foreign, is at least 30%
// longer, and runs right to left. It finds text that was never put through the catalog, layouts that
// break on long words, and anything that assumes left to right. It is not a language; it is never
// shown to students. Loaded only on pages of that locale.

export { isolateLtr } from "./isolate";

const ACCENTED: Record<string, string> = {
  a: "áá",
  e: "éé",
  i: "íí",
  o: "óó",
  u: "úú",
  A: "ÁÁ",
  E: "ÉÉ",
  I: "ÍÍ",
  O: "ÓÓ",
  U: "ÚÚ",
};
const RLM = "‏";

/** Pseudo-translates one template; `{placeholders}` are left alone so values can still be filled in. */
export function pseudoTemplate(template: string): string {
  const out = template
    .split(/(\{\w+\})/)
    .map((part) =>
      /^\{\w+\}$/.test(part) ? part : part.replace(/[aeiouAEIOU]/g, (vowel) => ACCENTED[vowel] ?? vowel),
    )
    .join("");
  // Words with no vowel (units, symbols) and short strings are padded so the 30% always holds.
  const literal = template.replace(/\{\w+\}/g, "");
  const grown = out.replace(/\{\w+\}/g, "");
  const missing = Math.ceil(literal.length * 1.3) - grown.length;
  return RLM + out + (missing > 0 ? "~".repeat(missing) : "");
}
