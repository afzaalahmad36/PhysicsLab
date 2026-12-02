import { afterEach, describe, expect, it } from "vitest";
import { active } from "../src/lib/i18n/active";
import { createT } from "../src/lib/i18n/create";
import { pseudoTemplate } from "../src/lib/i18n/pseudo";
import { forLocale } from "../src/lib/i18n/server";
import { LOCALES, localePath, nonEnglishLocales } from "../src/lib/locale";
import { t as english } from "../src/lib/i18n";
import { pendulumT } from "../src/lib/i18n/pendulum";

const t = createT({ "a.hello": "Hello {name}, you have {n} readings", "a.plain": "Range" });

afterEach(() => {
  delete active.messages;
  delete active.transform;
});

describe("createT", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(t("a.hello", { name: "Sam", n: 3 })).toBe("Hello Sam, you have 3 readings");
    expect(t("a.hello", { name: "Sam" })).toBe("Hello Sam, you have {n} readings");
  });

  it("uses a locale's catalog first, then English for a missing key", () => {
    active.messages = { "a.hello": "{name}: {n}" };
    expect(t("a.hello", { name: "Sam", n: 3 })).toBe("Sam: 3");
    expect(t("a.plain")).toBe("Range");
  });

  it("applies a transform to the template, before values go in", () => {
    active.transform = (template) => template.replace("Hello", "HELLO");
    expect(t("a.hello", { name: "Sam", n: 3.5 })).toBe("HELLO Sam, you have 3.5 readings");
  });
});

describe("the pseudo-locale", () => {
  const sample = "Exact period {exact} s, small-angle period {small} s: {percent}% longer";
  const letters = (text: string) => text.replace(/\{\w+\}|\u200F/g, "");

  it("is at least 30% longer, with accented vowels and a right-to-left mark", () => {
    const out = pseudoTemplate(sample);
    expect(letters(out).length).toBeGreaterThanOrEqual(Math.ceil(letters(sample).length * 1.3));
    expect(out.startsWith("\u200F")).toBe(true);
    expect(out).toContain("áá");
    expect(letters(out)).not.toMatch(/[aeiou]/);
  });

  it("keeps every placeholder, so numbers still go in with a dot and Latin digits", () => {
    const out = pseudoTemplate(sample);
    expect(out.match(/\{\w+\}/g)).toEqual(["{exact}", "{small}", "{percent}"]);
  });

  it("pads a word with no vowel, such as a unit", () => {
    expect(letters(pseudoTemplate("m/s")).length).toBeGreaterThanOrEqual(4);
  });

  it("changes every message of the pendulum catalog", () => {
    for (const key of ["pendulum.title", "results.periods", "scene.length"] as const) {
      expect(forLocale(pendulumT, "xx-rtl")(key, { exact: 1, small: 2, percent: 3, ratio: 4, lengthM: 5 })).not.toBe(pendulumT(key));
    }
  });
});

describe("forLocale", () => {
  it("is the English lookup itself for English", () => {
    expect(forLocale(english, "en")).toBe(english);
  });

  it("puts values in after the transform, so they are never accented, with a dot and Latin digits", () => {
    const out = forLocale(t, "xx-rtl")("a.hello", { name: "Sam", n: 3.5 });
    expect(out).toContain("Sam");
    expect(out).toContain("3.5");
    expect(out).toContain("áá");
  });
});

describe("locales", () => {
  it("keeps English at the current URLs and puts others under their segment", () => {
    expect(localePath("en", "/lab/pendulum/")).toBe("/lab/pendulum/");
    expect(localePath("xx-rtl", "/lab/pendulum/")).toBe("/xx-rtl/lab/pendulum/");
    expect(localePath("xx-rtl", "/")).toBe("/xx-rtl/");
  });

  it("emits no non-English locale in a production build", () => {
    expect(process.env.NEXT_PUBLIC_PHYSICSLAB_TEST_BUILD).not.toBe("1");
    expect(nonEnglishLocales()).toEqual([]);
  });

  it("uses a valid language tag and the right direction for the pseudo-locale", () => {
    expect(LOCALES["xx-rtl"]).toMatchObject({ htmlLang: "ar-XB", dir: "rtl" });
    expect(LOCALES.en).toMatchObject({ htmlLang: "en", dir: "ltr", segment: null });
  });
});
