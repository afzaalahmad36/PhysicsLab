import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildPacket, catalogEntries, cell } from "../scripts/review-packet-build";

const REPO = resolve(import.meta.dirname, "../../..");
const PACKET = join(REPO, "docs/REVIEW_PACKET.md");
const normal = (text: string) => text.replace(/\r\n/g, "\n");

// `pnpm review-packet` runs this file with REVIEW_PACKET_WRITE=1 to write the packet.
if (process.env.REVIEW_PACKET_WRITE === "1") {
  describe("review packet (writing)", () => {
    it("is written to docs/REVIEW_PACKET.md", () => {
      writeFileSync(PACKET, buildPacket());
    });
  });
}

describe("docs/REVIEW_PACKET.md", () => {
  const packet = buildPacket();

  it("is up to date: run `pnpm review-packet` after changing a text, a question or a theory page", () => {
    expect(normal(readFileSync(PACKET, "utf8"))).toBe(packet);
  });

  it("has every message of every catalog, so no student-facing text is left out", () => {
    const dir = join(REPO, "apps/site/src/lib/i18n");
    // The machinery and the test pseudo-locale hold no messages of their own.
    const machinery = ["create.ts", "server.ts", "pseudo.ts", "load.ts", "active.ts", "index.ts"];
    const catalogs = readdirSync(dir)
      .filter((name) => name.endsWith(".ts") && !machinery.includes(name))
      .filter((name) => /createT\(|export const common\b|export const en\b/.test(readFileSync(join(dir, name), "utf8")));
    expect(catalogs.length).toBeGreaterThan(8);
    for (const name of catalogs) {
      const entries = catalogEntries(`apps/site/src/lib/i18n/${name}`);
      expect(entries.length, name).toBeGreaterThan(0);
      expect(packet, name).toContain(`apps/site/src/lib/i18n/${name}`);
      for (const [key, text] of entries) {
        expect(packet, `${name}: ${key}`).toContain(`| \`${key}\` | ${cell(text)} |`);
      }
    }
  });

  it("has every prediction question with its correct answer, and every theory page", () => {
    expect(packet.match(/^#### Question \d+ /gm)).toHaveLength(24);
    expect(packet).toContain("**Correct:**");
    expect(packet).toContain("apps/site/src/content/en/theory/projectile.md");
    expect(packet).toContain("apps/site/src/content/en/theory/pendulum.md");
    expect(packet).toContain("apps/site/src/content/en/theory/spring-mass.md");
    expect(packet).toContain("apps/site/src/content/en/theory/waves.md");
    expect(packet).toContain("apps/site/src/content/en/theory/ripple.md");
    expect(packet).toContain("apps/site/src/content/en/theory/circuit.md");
    // Filled in: no placeholder is left in the theory text.
    expect(packet).not.toMatch(/\{\{[A-Za-z]+\}\}/);
  });
});
