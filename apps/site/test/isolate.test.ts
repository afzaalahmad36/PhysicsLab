// Values, units and formulas inside right-to-left text (ADR-020). The Urdu here is sample text for the test,
// not a translation. In the expected strings [ and ] stand for the two invisible marks.
import { afterEach, describe, expect, it } from "vitest";
import { renderMarkdown } from "../src/lib/content/render";
import { active } from "../src/lib/i18n/active";
import { createT } from "../src/lib/i18n/create";
import { isolateLtr } from "../src/lib/i18n/isolate";
import { forLocale } from "../src/lib/i18n/server";
import { csvText } from "../src/lib/measurement/csv-table";

const show = (text: string) => text.replace(/\u2066/g, "[").replace(/\u2069/g, "]");

afterEach(() => {
  delete active.messages;
  delete active.finish;
});

describe("isolateLtr", () => {
  it.each([
    ["a value and its unit", "اونچائی 15.9 m، رفتار 25.0 m/s۔", "اونچائی [15.9 m]، رفتار [25.0 m/s]۔"],
    ["a value with no words round it", "63.7 m", "[63.7 m]"],
    ["an equation with an uncertainty", "ڈھلوان سے g = 9.81 ± 0.02 m/s²۔", "ڈھلوان سے [g = 9.81 ± 0.02 m/s²]۔"],
    ["a sign, a percent, a degree", "تبدیلی −0.5%، زاویہ -45.0° ہے", "تبدیلی [−0.5%]، زاویہ [-45.0°] ہے"],
    ["a plus-or-minus sign with a space", "± 0.10 m", "[± 0.10 m]"],
    ["a unit in brackets", "رفتار (m/s)", "رفتار ([m/s])"],
    ["brackets inside a formula", "دورانیہ 2π√(L/g) ہے", "دورانیہ [2π√(L/g)] ہے"],
    ["a bracket the sentence opens", "فاصلہ (4 m پر)", "فاصلہ ([4 m] پر)"],
    ["an operator beside a word", "ڈھلوان = 4.02 s²/m", "ڈھلوان = [4.02 s²/m]"],
    ["an operator before a word", "g = 4π² / ڈھلوان", "[g = 4π²] / ڈھلوان"],
    ["the sentence's own punctuation", "وقت: 3.6 s.", "وقت: [3.6 s]."],
    ["one number or one word", "تجربہ 3 اور PhysicsLab", "تجربہ 3 اور PhysicsLab"],
    ["no quantity", "افقی فاصلہ", "افقی فاصلہ"],
    ["nothing", "", ""],
    ["only punctuation", " - ", " - "],
  ])("%s", (_name, text, expected) => {
    expect(show(isolateLtr(text))).toBe(expected);
  });

  it("joins a value that was isolated before with the text round it, and can run twice", () => {
    const once = isolateLtr(`کرنٹ I = V/R = ${isolateLtr("50 mA")} ہے`);
    expect(show(once)).toBe("کرنٹ [I = V/R = 50 mA] ہے");
    expect(isolateLtr(once)).toBe(once);
  });
});

describe("where it applies", () => {
  const t = createT("sample", { "a.range": "Range: {rangeM} m" });

  it("the browser lookup isolates a finished message, and leaves English alone", () => {
    expect(t("a.range", { rangeM: "63.7" })).toBe("Range: 63.7 m");
    active.messages = { sample: { "a.range": "فاصلہ: {rangeM} m" } };
    active.finish = isolateLtr;
    expect(show(t("a.range", { rangeM: "63.7" }))).toBe("فاصلہ: [63.7 m]");
  });

  it("the build-time lookup isolates for a right-to-left locale only", () => {
    expect(forLocale(t, "en")("a.range", { rangeM: "63.7" })).toBe("Range: 63.7 m");
    expect(show(forLocale(t, "xx-rtl")("a.range", { rangeM: "63.7" }))).toMatch(/\[.*63\.7 m.*\]/);
  });

  it("a CSV file holds no marks", () => {
    expect(csvText([isolateLtr("بیج: 4.2 s")], [isolateLtr("وقت (m/s)")], [["1"]])).toBe("# بیج: 4.2 s\nوقت (m/s)\n1\n");
  });

  const page = (body: string) =>
    `---\ntitle: a\nauthor: a\nreviewer: a\nlastReviewed: a\nreviewStatus: a\nsyllabus: []\nreferences: []\n---\n\n${body}\n`;

  it("theory text in a right-to-left script is isolated, its formulas are not, and English is unchanged", async () => {
    const urdu = show((await renderMarkdown(page("رفتار {{u}} m/s ہے، $v = 2 u$۔"), { u: "25.0" })).html);
    expect(urdu).toContain("رفتار [25.0 m/s] ہے");
    expect(urdu.match(/\[/g)).toHaveLength(1);
    expect((await renderMarkdown(page("The speed is 25.0 m/s, $v = 2 u$."))).html).not.toMatch(/[\u2066\u2069]/);
  });
});
