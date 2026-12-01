// Copies KaTeX's CSS and the woff2 fonts the theory pages use into public/katex/.
// No woff or ttf fallbacks and no KaTeX JavaScript. Runs before `next build` and `next dev`.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";

/**
 * Faces shipped. If content needs another, the font test in e2e/theory.spec.ts fails; add it here.
 */
const FONTS: readonly string[] = ["KaTeX_Main-Regular", "KaTeX_Math-Italic"];

const dist = dirname(createRequire(import.meta.url).resolve("katex/dist/katex.min.css"));
const target = resolve(import.meta.dirname, "../public/katex");
rmSync(target, { recursive: true, force: true });
mkdirSync(join(target, "fonts"), { recursive: true });

const css = readFileSync(join(dist, "katex.min.css"), "utf8").replace(
  /@font-face\{[^}]*\}/g,
  (face) => {
    const name = /url\(fonts\/(KaTeX_[A-Za-z0-9_-]+)\.woff2\)/.exec(face)?.[1];
    if (!name) throw new Error(`Unexpected @font-face in KaTeX CSS: ${face}`);
    if (!FONTS.includes(name)) return "";
    copyFileSync(join(dist, "fonts", `${name}.woff2`), join(target, "fonts", `${name}.woff2`));
    return face.replace(/src:[^;}]*/, `src:url(fonts/${name}.woff2) format("woff2")`);
  },
);

writeFileSync(join(target, "katex.css"), css);
// Third-party license, kept with the files it covers (PLAN §8).
copyFileSync(join(dist, "../LICENSE"), join(target, "LICENSE"));
