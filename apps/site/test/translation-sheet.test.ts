import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { catalogEntries } from "../scripts/review-packet-build";
import {
  AFTER_REVIEW,
  GLOSSARY,
  KEEP,
  NOW,
  OWNER,
  PARTS,
  buildGlossary,
  buildSheet,
  isSymbolsOnly,
  sheetRows,
} from "../scripts/translation-sheet-build";

const DIR = resolve(import.meta.dirname, "../../../docs/translation");
const SHEET = join(DIR, "urdu-text.csv");
const TERMS = join(DIR, "urdu-glossary.csv");
const read = (file: string) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

// `pnpm translation-sheet` runs this file with TRANSLATION_SHEET_WRITE=1 to write the files.
if (process.env.TRANSLATION_SHEET_WRITE === "1") {
  describe("translation sheet (writing)", () => {
    it("is written to docs/translation/", () => {
      mkdirSync(DIR, { recursive: true });
      writeFileSync(SHEET, buildSheet());
      writeFileSync(TERMS, buildGlossary());
    });
  });
}

describe("docs/translation", () => {
  const rows = sheetRows();

  it("is up to date: run `pnpm translation-sheet` after changing a text", () => {
    expect(read(SHEET)).toBe(buildSheet());
    expect(read(TERMS)).toBe(buildGlossary());
  });

  it("has one row for each message of a catalog, except those its part leaves out", () => {
    for (const { catalog, only, skip } of PARTS) {
      const keys = catalogEntries(`apps/site/src/lib/i18n/${catalog}.ts`).map(([key]) => key);
      const wanted = keys.filter((key) => (!only || only.test(key)) && !skip?.test(key));
      expect(wanted.length, catalog).toBeGreaterThan(0);
      expect(rows.filter((row) => row.id.startsWith(`${catalog}:`)).map((row) => row.id)).toEqual(
        wanted.map((key) => `${catalog}:${key}`),
      );
    }
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length);
  });

  it("covers every catalog the home page takes text from", () => {
    const home = readFileSync(resolve(import.meta.dirname, "../src/views/HomeView.tsx"), "utf8");
    const used = [...home.matchAll(/from "\.\.\/lib\/i18n\/([\w-]+)"/g)].map((m) => m[1]).filter((name) => name !== "server");
    expect(used.length).toBeGreaterThan(5);
    for (const name of used) expect(PARTS.map((part) => part.catalog)).toContain(name);
  });

  it("shows an example without placeholders for every message that has them", () => {
    for (const row of rows) {
      expect(row.example !== "", row.id).toBe(/\{\w+\}/.test(row.english));
      expect(row.example, row.id).not.toMatch(/[{}]/);
    }
  });

  it("holds back what a review or the owner may still change, and what needs no translation", () => {
    const status = (id: string) => rows.find((row) => row.id === id)?.status;
    expect(status("common:playback.play")).toBe(NOW);
    expect(status("prediction:speed.explanation")).toBe(AFTER_REVIEW);
    expect(status("pendulum-prediction:length.double")).toBe(AFTER_REVIEW);
    expect(status("pendulum-prediction:prediction.commit")).toBe(NOW);
    expect(status("about:footer.contact")).toBe(OWNER);
    expect(status("common:unit.metres")).toBe(KEEP);
    expect(status("en:param.speedMps")).toBe(NOW);
  });

  it("calls a message symbols only when no word is left", () => {
    for (const text of ["{value} m", "x (m)", "t² (s²)", "45°", "v = {speedMps} m/s", "sin θ"]) expect(isSymbolsOnly(text), text).toBe(true);
    for (const text of ["speed (m/s)", "θ (degrees)", "t² against h", "true R (m)", "Play"]) expect(isSymbolsOnly(text), text).toBe(false);
  });

  it("has instructions whose counts are right", () => {
    const text = read(join(DIR, "README.md"));
    const count = (status: string) => rows.filter((row) => row.status === status).length;
    expect(text).toContain(`one in each row: ${rows.length} rows`);
    expect(text).toContain(`${GLOSSARY.length} words that must`);
    for (const status of [NOW, AFTER_REVIEW, OWNER, KEEP]) expect(text).toContain(`| ${status} | ${count(status)} rows`);
  });

  it("has no cell that a spreadsheet would run as a formula", () => {
    for (const row of rows) for (const text of Object.values(row)) expect(text, row.id).not.toMatch(/^[=+\-@]/);
  });

  it("has no Urdu translation in it: that is a fluent speaker's work", () => {
    for (const line of buildGlossary().trim().split("\n").slice(1)) expect(line).toMatch(/,"",""$/);
    expect(GLOSSARY.length).toBeGreaterThan(20);
    expect(new Set(GLOSSARY.map(([term]) => term)).size).toBe(GLOSSARY.length);
  });
});
