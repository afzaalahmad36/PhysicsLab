import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { checkPlaceholders, findPlaceholders, PLACEHOLDER, UNVERIFIED } from "../scripts/check-placeholders";
import { aboutT } from "../src/lib/i18n/about";

function fixture(pageText: string, securityText = "contact us") {
  const root = mkdtempSync(join(tmpdir(), "launch-"));
  const out = join(root, "out");
  mkdirSync(join(out, "about"), { recursive: true });
  writeFileSync(join(out, "about", "index.html"), pageText);
  writeFileSync(join(root, "SECURITY.md"), securityText);
  return { root, out };
}

describe("launch placeholders", () => {
  const real = "https://physics.example.org";
  const placeholder = "https://physicslab-domain-not-decided.invalid";

  it("passes a real address with nothing left over", () => {
    const { root, out } = fixture("<p>Contact: team@example.org</p>");
    expect(checkPlaceholders(real, out, root)).toEqual({ skipped: false, found: [] });
  });

  it("fails a real address when the export still has a placeholder", () => {
    const { root, out } = fixture(`<p>Contact: ${PLACEHOLDER} (contact address)</p>`);
    expect(checkPlaceholders(real, out, root)).toEqual({ skipped: false, found: ["out/about/index.html"] });
  });

  it("fails a real address when a syllabus code is still unverified", () => {
    const { root, out } = fixture(`<li>Punjab Board, class ${UNVERIFIED}</li>`);
    expect(checkPlaceholders(real, out, root)).toEqual({ skipped: false, found: ["out/about/index.html"] });
  });

  it("fails a real address when a community file still has one", () => {
    const { root, out } = fixture("<p>ok</p>", `Report to ${PLACEHOLDER}`);
    expect(findPlaceholders(out, root)).toEqual(["SECURITY.md"]);
  });

  it("does not check while the site address is still the placeholder", () => {
    const { root, out } = fixture(`${PLACEHOLDER}`);
    expect(checkPlaceholders(placeholder, out, root)).toEqual({ skipped: true });
  });

  it("is wired into the build, last", () => {
    const pkg = resolve(import.meta.dirname, "../package.json");
    expect(readPackage(pkg)).toMatch(/precache\.ts && node scripts\/check-placeholders\.ts$/);
  });

  it("still has a contact placeholder in the catalog, so the check has something to find", () => {
    expect(aboutT("footer.contact")).toContain(PLACEHOLDER);
    expect(aboutT("about.contribute.contact")).toContain(PLACEHOLDER);
  });
});

function readPackage(path: string): string {
  const scripts = (JSON.parse(readFileSync(path, "utf8")) as { scripts: Record<string, string> }).scripts;
  return scripts["build"] ?? "";
}
