import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { active } from "../src/lib/i18n/active";
import { createT } from "../src/lib/i18n/create";
import { pseudoTemplate } from "../src/lib/i18n/pseudo";
import { forLocale, serverMessages } from "../src/lib/i18n/server";
import { LOCALES, localePath, nonEnglishLocales } from "../src/lib/locale";
import { t as english } from "../src/lib/i18n";
import { measureT as projectileMeasureT } from "../src/lib/i18n/measure";
import { pendulumT } from "../src/lib/i18n/pendulum";
import { measureT as pendulumMeasureT } from "../src/lib/i18n/pendulum-measure";

const t = createT("sample", { "a.hello": "Hello {name}, you have {n} readings", "a.plain": "Range" });

afterEach(() => {
  delete active.messages;
  delete active.transform;
  delete serverMessages["xx-rtl"];
});

describe("one key in two catalogs", () => {
  // Both Measure catalogs have "table.title", with different text.
  const messages = { measure: { "table.title": "first" }, "pendulum-measure": { "table.title": "second" } };

  it("gives each lab its own text in the browser", () => {
    active.messages = messages;
    expect(projectileMeasureT("table.title")).toBe("first");
    expect(pendulumMeasureT("table.title")).toBe("second");
  });

  it("falls back to that lab's English, never to the other lab's translation", () => {
    active.messages = { measure: messages.measure };
    expect(pendulumMeasureT("table.title", { amplitude: 5 })).toBe("Readings at θ₀ = 5°");
  });

  it("gives each lab its own text on pages built on the server", () => {
    serverMessages["xx-rtl"] = messages;
    expect(forLocale(projectileMeasureT, "xx-rtl")("table.title")).toBe("first");
    expect(forLocale(pendulumMeasureT, "xx-rtl")("table.title")).toBe("second");
  });

  it("every catalog is named after its file, so no two share a name", () => {
    const dir = resolve(import.meta.dirname, "../src/lib/i18n");
    const named = readdirSync(dir).flatMap((file) =>
      [...readFileSync(join(dir, file), "utf8").matchAll(/= createT\((?:"([\w-]+)")?/g)].map((m) => [file, m[1]]),
    );
    expect(named.length).toBeGreaterThan(20);
    // The projectile lab's catalog is en.ts; its lookup is made in index.ts.
    for (const [file, name] of named) expect(name, file).toBe(file === "index.ts" ? "en" : file?.replace(".ts", ""));
  });
});

describe("createT", () => {
  it("fills placeholders and leaves unknown ones", () => {
    expect(t("a.hello", { name: "Sam", n: 3 })).toBe("Hello Sam, you have 3 readings");
    expect(t("a.hello", { name: "Sam" })).toBe("Hello Sam, you have {n} readings");
  });

  it("uses a locale's catalog first, then English for a missing key", () => {
    active.messages = { sample: { "a.hello": "{name}: {n}" } };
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
