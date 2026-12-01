# ADR-005: Phase 2 split, Markdown content and lab budgets

Status: accepted (product owner decision). Supersedes the lab-page budget definition in ADR-004.

## Phase 2 split

PLAN §11 gives Phase 2 as one block. It is split:

- **2A:** theory page, prediction flow (Predict → Observe → Explain), challenges.
- **2B:** measurement mode (stopwatch, ruler, trials, uncertainty, linear fit, CSV).

## Markdown, not MDX

PLAN §5.1 and §7.2 say MDX. Theory pages are plain Markdown with YAML frontmatter, rendered to HTML
at build time. This is a deliberate deviation: worked-example numbers are computed by the engine and
substituted as `{{name}}` placeholders, including inside formulas, which MDX expressions cannot do.
Content still lives per locale in `src/content/<locale>/`. No client JavaScript either way.

KaTeX renders at build time. Only its CSS and the `woff2` fonts in use are shipped.

## Budgets (gzip, 1 KB = 1000 bytes)

| Page | What is counted | Limit |
|---|---|---|
| Theory page | JavaScript downloaded | < 150 KB |
| Theory page | HTML document | 100 KB soft target |
| Lab page | **Normal visit**: default Guided URL with the graph chunk loaded | 200 KB hard, 190 KB soft |
| Lab page | **All chunks** the page can load | 230 KB |

Only the challenges chunk may be left out of the normal-visit total. CI reports both lab numbers.

The JavaScript budgets count downloaded script files. Next.js also embeds page data in the HTML as
inline scripts; the theory page's HTML size target covers that.
