// Phase 4B, Stage A: the pseudo-locale (xx-rtl) in the test build, out-test/. It is mirrored, accented
// and at least 30% longer, so these specs find text that skips the catalog, layouts that break on
// long words, and anything that assumes left to right. No real language is involved.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { isolateLtr } from "../src/lib/i18n/isolate";
import { expect, test } from "./helpers";

const PAGES = [
  "/xx-rtl/",
  "/xx-rtl/offline/",
  "/xx-rtl/about/",
  "/xx-rtl/theory/projectile/",
  "/xx-rtl/theory/pendulum/",
  "/xx-rtl/theory/spring-mass/",
  "/xx-rtl/lab/spring-mass/?mode=measure",
  "/xx-rtl/theory/waves/",
  "/xx-rtl/lab/waves/?mode=measure",
  "/xx-rtl/theory/ripple/",
  "/xx-rtl/lab/ripple/?mode=measure",
  "/xx-rtl/theory/circuit/",
  "/xx-rtl/lab/circuit/?mode=measure",
];
const LABS = [
  "/xx-rtl/lab/projectile/?mode=guided",
  "/xx-rtl/lab/pendulum/?mode=guided",
  "/xx-rtl/lab/projectile/?mode=measure&seed=4242",
  "/xx-rtl/lab/pendulum/?mode=measure&seed=11",
  "/xx-rtl/lab/projectile/?mode=free&view=projector",
  "/xx-rtl/lab/pendulum/?mode=free&view=projector",
  "/xx-rtl/lab/spring-mass/?mode=guided",
  "/xx-rtl/lab/spring-mass/?mode=advanced",
  "/xx-rtl/lab/waves/?mode=travelling",
  "/xx-rtl/lab/waves/?mode=standing&components=1",
  "/xx-rtl/lab/ripple/?mode=ripples",
  "/xx-rtl/lab/ripple/?mode=pattern",
  "/xx-rtl/lab/circuit/?mode=series",
  "/xx-rtl/lab/circuit/?mode=parallel",
];

async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("main")).toBeVisible();
  // A lab appears once the locale is loaded.
  if (path.includes("/lab/")) {
    await expect(page.locator("main [data-testid]").first()).toBeVisible();
    // The circuit lab on a phone has tabs, and no button until a graph is opened.
    await expect(page.getByRole("button").or(page.getByRole("tab")).first()).toBeVisible();
  }
}

async function checkLayout(page: Page, state: string) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
    state,
  ).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    `${state}: horizontal overflow`,
  ).toBeLessThanOrEqual(0);
  const heights = await page
    .locator(
      "main button, main select, main input[type=number], main input[type=range], main label:has(input[type=radio]), main label:has(input[type=checkbox])",
    )
    .evaluateAll((elements) =>
      elements.map((e) => e.getBoundingClientRect().height).filter((height) => height > 0),
    );
  if (heights.length > 0) {
    expect(Math.min(...heights), `${state}: smallest control`).toBeGreaterThanOrEqual(44);
  }
}

/**
 * Visible words of four letters or more that the pseudo-locale did not touch: a pseudo message has
 * doubled, accented vowels or ends in "~", so a word with plain vowels only never went through the
 * catalog. Text in a formula, a chart canvas and the picker are not messages.
 */
async function untouchedText(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found = new Set<string>();
    const walker = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      if (!parent || parent.closest(".katex, script, style, canvas, svg, [data-testid=language-picker], article")) continue;
      const style = getComputedStyle(parent);
      if (style.display === "none" || style.visibility === "hidden") continue;
      for (const word of (node.textContent ?? "").split(/\s+/)) {
        const letters = word.replace(/[^A-Za-z]/g, "");
        if (letters.length >= 4 && /^[A-Za-z.,:;!?()'"-]+$/.test(word) && !word.includes("~")) {
          found.add(word);
        }
      }
    }
    // Text that is not on screen but is read out or shown on hover.
    for (const element of document.querySelectorAll("main [aria-label], main [title], main [alt]")) {
      if (element.closest(".katex, canvas, [data-testid=language-picker]")) continue;
      for (const name of ["aria-label", "title", "alt"]) {
        for (const word of (element.getAttribute(name) ?? "").split(/\s+/)) {
          if (word.replace(/[^A-Za-z]/g, "").length >= 4 && /^[A-Za-z.,:;!?()'"-]+$/.test(word)) found.add(`[${name}] ${word}`);
        }
      }
    }
    return [...found];
  });
}

test("the pages are right to left, in the pseudo-locale's language tag", async ({ page }) => {
  for (const path of [...PAGES, LABS[0] ?? ""]) {
    await open(page, path);
    expect(await page.evaluate(() => document.documentElement.lang), path).toBe("ar-XB");
    expect(await page.evaluate(() => document.documentElement.dir), path).toBe("rtl");
  }
});

test("pages: no overflow at 360 px, axe clean", async ({ page }) => {
  for (const path of PAGES) {
    await open(page, path);
    await checkLayout(page, path);
  }
});

// ADR-019: joined letters must not be spaced, and marks above and below them need taller lines.
test("right-to-left text has no letter-spacing and tall lines; English keeps its own", async ({ page }) => {
  const type = () =>
    page.evaluate(() => {
      const text = [...document.querySelectorAll("h1, h2, h3, p, li, label, legend, small")]
        .filter((e) => e.getClientRects().length > 0 && !e.closest(".katex"))
        .map((e) => getComputedStyle(e));
      return {
        spaced: [...document.querySelectorAll("body *")].filter(
          (e) => !["normal", "0px"].includes(getComputedStyle(e).letterSpacing),
        ).length,
        tightest: Math.min(...text.map((s) => parseFloat(s.lineHeight) / parseFloat(s.fontSize))),
      };
    });
  for (const path of ["/", "/theory/projectile/", "/lab/projectile/?mode=guided", "/lab/pendulum/?mode=measure&seed=11"]) {
    await open(page, `/xx-rtl${path}`);
    const rtl = await type();
    expect(rtl.spaced, path).toBe(0);
    expect(rtl.tightest, path).toBeGreaterThan(1.74);
    await open(page, path);
    const english = await type();
    expect(english.spaced, path).toBeGreaterThan(0);
    expect(english.tightest, path).toBeLessThan(1.5);
  }
});

for (const path of LABS) {
  test(`${path}: no overflow, axe clean, controls at least 44 px`, async ({ page }) => {
    await open(page, path);
    await checkLayout(page, path);
  });
}

test("the labs run in the pseudo-locale: a parameter changes the results, play moves", async ({
  page,
}) => {
  for (const lab of [LABS[0], LABS[1], LABS[6]]) {
    await open(page, lab ?? "");
    const before = (await page.getByTestId("results").textContent()) ?? "";
    expect(before.length).toBeGreaterThan(0);
    await page.locator("input[type=number]").first().fill("2");
    await page.locator("input[type=number]").first().press("Enter");
    await expect.poll(async () => (await page.getByTestId("results").textContent()) ?? "").not.toBe(before);
    const timeline = page.getByTestId("timeline");
    const max = (await timeline.getAttribute("max")) ?? "0";
    await timeline.fill(max);
    expect(Number(await timeline.inputValue())).toBeCloseTo(Number(max), 6);
  }
});

test("lab text comes from the catalog: no plain English words are left", async ({ page }) => {
  const left: Record<string, string[]> = {};
  for (const path of [...LABS]) {
    await open(page, path);
    left[path] = await untouchedText(page);
  }
  expect(left).toEqual({
    [LABS[0] ?? ""]: [],
    [LABS[1] ?? ""]: [],
    [LABS[2] ?? ""]: [],
    [LABS[3] ?? ""]: [],
    [LABS[4] ?? ""]: [],
    [LABS[5] ?? ""]: [],
    [LABS[6] ?? ""]: [],
    [LABS[7] ?? ""]: [],
    [LABS[8] ?? ""]: [],
    [LABS[9] ?? ""]: [],
    [LABS[10] ?? ""]: [],
    [LABS[11] ?? ""]: [],
    [LABS[12] ?? ""]: [],
    [LABS[13] ?? ""]: [],
  });
});

// The prediction and challenge chunks load on demand, so they are checked in their open states too.
const QUESTIONS = [
  "/xx-rtl/lab/projectile/",
  "/xx-rtl/lab/pendulum/",
  "/xx-rtl/lab/projectile/?mode=guided&challenge=target-40",
  "/xx-rtl/lab/projectile/?mode=free&lock=speedMps",
  "/xx-rtl/lab/pendulum/?mode=guided&question=3",
];
for (const path of QUESTIONS) {
  test(`${path}: open question or challenge, locks: axe, width, no plain English`, async ({
    page,
  }) => {
    await open(page, path);
    // The question or challenge card has arrived (a radio group, or the challenge panel).
    await expect(
      page.locator("input[type=radio][value], [data-testid=challenge], input[readonly]").first(),
    ).toBeVisible();
    await checkLayout(page, path);
    expect(await untouchedText(page)).toEqual([]);
  });
}

test("the waves prediction card in the pseudo-locale: layout and no plain English", async ({ page }) => {
  await open(page, "/xx-rtl/lab/waves/");
  await page.getByTestId("ask").click();
  await expect(page.locator("input[type=radio][value]").first()).toBeVisible();
  await checkLayout(page, "waves question");
  expect(await untouchedText(page)).toEqual([]);
});

test("a locked value is labelled in the pseudo-locale", async ({ page }) => {
  await open(page, "/xx-rtl/lab/projectile/?mode=free&lock=speedMps");
  await expect(page.locator("input[readonly]")).toHaveCount(1);
  // "Set by your teacher", accented and longer: the catalog supplied it.
  await expect(page.locator("p", { hasText: /S.{1,3}t b.{1,3}y/ }).first()).toBeVisible();
});

test("the check for untranslated words does find them (on the English lab)", async ({ page }) => {
  await open(page, "/lab/pendulum/?mode=guided");
  expect((await untouchedText(page)).length).toBeGreaterThan(10);
});

test("numbers keep a decimal dot and Latin digits", async ({ page }) => {
  await open(page, LABS[0] ?? "");
  const text = (await page.getByTestId("results").textContent()) ?? "";
  expect(text).toMatch(/\d+\.\d/);
  expect(text).not.toMatch(/[٠-٩۰-۹٫]/);
});

/** The characters of an element in the order they are drawn, from the left. One line of text only. */
function drawnOrder(element: Element): string {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const drawn: { char: string; x: number }[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    [...(node.textContent ?? "")].forEach((char, i) => {
      const range = document.createRange();
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      if (box.width > 0) drawn.push({ char, x: box.left });
    });
  }
  return drawn.sort((a, b) => a.x - b.x).map(({ char }) => char).join("");
}

// ADR-020. Sample Urdu, to measure the drawing only; it is not a translation.
test("values, units and formulas are drawn in order inside right-to-left text", async ({ page }) => {
  await open(page, "/xx-rtl/about/");
  const draw = async (text: string) => {
    await page.evaluate((content) => {
      document.querySelector("#sample")?.remove();
      const p = document.createElement("p");
      p.id = "sample";
      p.style.cssText = "white-space:nowrap;font-size:12px";
      p.textContent = content;
      document.querySelector("main")?.prepend(p);
    }, text);
    return page.locator("#sample").evaluate(drawnOrder);
  };
  // The fault this guards against, so the check is known to see it.
  expect(await draw("اونچائی 15.9 m ہے")).toContain("m 15.9");
  for (const quantity of ["15.9 m", "25.0 m/s", "-45.0°", "−0.5%", "1×", "± 0.10 m", "g = 9.81 ± 0.02 m/s²", "2π√(L/g)"]) {
    expect(await draw(isolateLtr(`یہ ${quantity} ہے`)), quantity).toContain(quantity);
    expect(await draw(isolateLtr(quantity)), `${quantity}, alone`).toBe(quantity);
  }
});

test("negative numbers in a table keep their sign on the left, under a header on the same side", async ({ page }) => {
  await open(page, "/xx-rtl/lab/waves/?mode=travelling");
  await page.getByRole("tab").last().click();
  const cell = page.locator("main td", { hasText: /^[-−]\d/ }).first();
  await expect(cell).toBeVisible();
  const text = (await cell.textContent()) ?? "";
  expect(await cell.evaluate(drawnOrder)).toBe(text);
  const sides = await cell.evaluate((td) => {
    const th = td.closest("table")?.querySelector("th[scope=col]");
    const right = (e: Element) => getComputedStyle(e).direction === "rtl" ? getComputedStyle(e).textAlign === "start" : getComputedStyle(e).textAlign === "end";
    return [right(td), th ? right(th) : false];
  });
  expect(sides).toEqual([true, true]);
});

// What is typed in a box cannot be measured, so this checks the style that keeps "-12.5" from showing as "12.5-".
test("number boxes are left to right, with the number on the right", async ({ page }) => {
  await open(page, "/xx-rtl/lab/projectile/?mode=free");
  const box = page.locator("main input[type=number]").first();
  await expect(box).toBeVisible();
  await expect(box).toHaveCSS("direction", "ltr");
  await expect(box).toHaveCSS("text-align", "end");
});

test("formulas stay left to right inside right-to-left pages", async ({ page }) => {
  await open(page, "/xx-rtl/theory/pendulum/");
  const direction = await page
    .locator(".katex")
    .first()
    .evaluate((element) => getComputedStyle(element).direction);
  expect(direction).toBe("ltr");
});

test("the language picker is shown in the test build and links to the same page", async ({ page }) => {
  await open(page, "/xx-rtl/lab/pendulum/?mode=guided");
  const links = await page.getByTestId("language-picker").getByRole("link").evaluateAll(
    (anchors) => anchors.map((a) => a.getAttribute("href")),
  );
  expect(links).toEqual(["/lab/pendulum/", "/xx-rtl/lab/pendulum/"]);
});

// The tank is a picture of real places, so it must not mirror with the page.
test("the ripple tank does not mirror right to left: the ring follows a tap", async ({ page }) => {
  await open(page, "/xx-rtl/lab/ripple/");
  const canvas = page.locator("main canvas[role=img]");
  // The canvas takes its size a moment after it appears: a tap measured before that can land outside it.
  const area = { x: 0, y: 0, width: 0, height: 0 };
  await expect
    .poll(async () => {
      const before = { ...area };
      Object.assign(area, await canvas.boundingBox());
      return area.height > 100 && (Object.keys(before) as (keyof typeof area)[]).every((key) => before[key] === area[key]);
    })
    .toBe(true);
  const tap = { x: area.width * 0.75, y: area.height * 0.4 };
  await canvas.click({ position: tap });
  await expect.poll(() => Number(new URL(page.url()).searchParams.get("probeXCm"))).toBeGreaterThan(5);
  await expect
    .poll(async () => {
      const ring = (await page.getByTestId("probe").boundingBox()) ?? { x: 0, width: 0 };
      return Math.abs(ring.x + ring.width / 2 - (area.x + tap.x));
    })
    .toBeLessThan(3);
});

// The diagram is a drawing of a real circuit, so it does not mirror with the page. In a right-to-left page SVG
// text that starts at a point runs leftwards from it, which would put each parallel branch's numbers on top of
// its own resistor. So: the source, R1 and R2 stay in that order from the left, and each label begins to the
// right of the resistor it names. The bold labels are, in order, the source, R1 and R2.
test("the circuit diagram does not mirror right to left", async ({ page }) => {
  await open(page, "/xx-rtl/lab/circuit/?mode=parallel");
  const labels = page.locator("main svg[role=img] text[font-weight='700']");
  const symbols = page.locator("main svg[role=img] path[stroke='var(--screen-trace)']");
  await expect(labels).toHaveCount(3);
  await expect(symbols).toHaveCount(2);
  const box = async (locator: ReturnType<Page["locator"]>) =>
    (await locator.boundingBox()) ?? { x: Number.NaN, width: Number.NaN, y: 0, height: 0 };
  const [source, r1, r2] = [await box(labels.nth(0)), await box(labels.nth(1)), await box(labels.nth(2))];
  expect(source.x).toBeLessThan(r1.x);
  expect(r1.x).toBeLessThan(r2.x);
  for (const [label, symbol] of [
    [r1, await box(symbols.nth(0))],
    [r2, await box(symbols.nth(1))],
  ] as const) {
    expect(label.x).toBeGreaterThanOrEqual(symbol.x + symbol.width - 1);
  }
});
