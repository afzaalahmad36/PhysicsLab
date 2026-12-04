"""Builds the three design proposals as static HTML files (open them on a phone) and a contrast table.

Run: python -I docs/design/proposals/build-proposals.py
Writes slate.html, bright.html, midnight.html and contrast.md next to this file. Each file is
self-contained: no network, no script except a tiny one that lets `?theme=light` or `?theme=dark`
force a theme for review. The real site has no such script and follows prefers-color-scheme only.
The markup is the same in all three, so the comparison is fair; each direction differs in palette,
type, radius, elevation and component styling.
"""
import re
from pathlib import Path

HERE = Path(__file__).parent


def lum(h):
    h = h.lstrip("#")
    r, g, b = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)


def ratio(a, b):
    la, lb = lum(a), lum(b)
    if la < lb:
        la, lb = lb, la
    return (la + 0.05) / (lb + 0.05)


# ---------------------------------------------------------------- palettes
# bg page, surface cards, soft tint, text, muted, border (control edge, 3:1), line (decorative hairline),
# accent, on (text on accent), s2 (second series / warm accent), good, bad
PAL = {
    "slate": {
        "light": dict(bg="#f6f7f9", surface="#ffffff", surface2="#f1f3f7", soft="#eceeff", text="#0f172a", muted="#475569", border="#7d8799", line="#e3e6ec", accent="#4338ca", on="#ffffff", s2="#b45309", good="#166534", bad="#b42318", grid="#e6e9ef"),
        "dark": dict(bg="#0b0d12", surface="#12151c", surface2="#181c25", soft="#1e2140", text="#e8eaf0", muted="#9aa3b2", border="#6b7588", line="#232834", accent="#9a9cff", on="#0b0d12", s2="#f5a35c", good="#5fd38d", bad="#ff8a80", grid="#1c212b"),
    },
    "bright": {
        "light": dict(bg="#f1f7f4", surface="#ffffff", surface2="#e9f3ee", soft="#e3f6ee", text="#10241d", muted="#3f5a50", border="#6f8f82", line="#d3e4dc", accent="#06775a", on="#ffffff", s2="#a64b00", good="#166534", bad="#b42318", grid="#dbe9e2"),
        "dark": dict(bg="#0d1c17", surface="#14271f", surface2="#1a3027", soft="#1b3a2e", text="#e8f5ef", muted="#9dc0b2", border="#5f8a79", line="#24382f", accent="#4fd1a5", on="#06180f", s2="#ffd166", good="#6ee7a8", bad="#ff9a8f", grid="#21372d"),
    },
    "midnight": {
        "light": dict(bg="#eef3fb", surface="#ffffff", surface2="#e6edf8", soft="#dcecfb", text="#0c1730", muted="#415077", border="#7584a6", line="#d5deee", accent="#0369a1", on="#ffffff", s2="#a84b07", good="#166534", bad="#b42318", grid="#dde5f2"),
        "dark": dict(bg="#080e1c", surface="#101a30", surface2="#16223d", soft="#16335a", text="#e6edf8", muted="#9fb0cc", border="#5f7096", line="#1f2c49", accent="#38bdf8", on="#04121f", s2="#fbbf24", good="#6ee7a8", bad="#ff9a8f", grid="#1a2742"),
    },
}

TITLES = {
    "slate": ("Slate", "Quiet, precise, one electric accent. Closest to Linear or Vercel in feel."),
    "bright": ("Bright Lab", "Friendly and confident: chunky controls, a teal-green accent, a warm yellow highlight. Closest to Brilliant."),
    "midnight": ("Midnight", "Dark-first science instrument: deep navy, cyan and amber glow in the scene. Closest to Desmos at night."),
}

# --------------------------------------------------------------- direction CSS
DIRECTION_CSS = {
    "slate": """
:root{--r:8px;--r-lg:12px;--wt:600;--track:6px;--thumb:26px;--lift:0 1px 2px rgb(15 23 42 / .06);--head-track:-.02em}
.card{box-shadow:var(--lift)}
.btn{border-radius:var(--r)}
.btn.primary{box-shadow:inset 0 -1px 0 rgb(0 0 0 / .18)}
.tabs{border-bottom:1px solid var(--line)}
.tab[aria-selected=true]{color:var(--text);box-shadow:inset 0 -3px 0 var(--accent)}
.seg{background:var(--surface2);border:1px solid var(--line);padding:3px;border-radius:calc(var(--r) + 3px)}
.seg label span{border-radius:var(--r)}
.seg input:checked+span{background:var(--surface);color:var(--text);box-shadow:0 0 0 1px var(--border),var(--lift);font-weight:var(--wt)}
.hero{display:grid;gap:var(--s5);align-items:center;background-image:radial-gradient(var(--line) 1px,transparent 1px);background-size:18px 18px}
.hero h1{font-size:clamp(2rem,6vw,3.25rem)}
.labcard .ic{border-radius:var(--r);background:var(--soft)}
.stat b{font-size:1.75rem;letter-spacing:-.02em}
.result{border-radius:var(--r);background:var(--soft)}
.callout{border-radius:var(--r)}
.chip{border-radius:6px}
""",
    "bright": """
:root{--r:14px;--r-lg:22px;--wt:700;--track:10px;--thumb:32px;--lift:0 3px 0 var(--line);--head-track:-.01em}
.card{box-shadow:var(--lift)}
.btn{border-radius:999px;font-weight:700;min-height:48px;padding-inline:1.5rem}
.btn.primary{box-shadow:0 3px 0 var(--accent-edge)}
.btn.secondary{box-shadow:0 3px 0 var(--line)}
.tabs{gap:var(--s2);padding-block:var(--s2)}
.tab{border-radius:999px;background:var(--surface2)}
.tab[aria-selected=true]{background:var(--accent);color:var(--on)}
.seg{background:var(--surface2);padding:4px;border-radius:999px}
.seg label span{border-radius:999px;min-height:44px}
.seg input:checked+span{background:var(--accent);color:var(--on);font-weight:var(--wt)}
.hero{display:grid;gap:var(--s5);text-align:center;justify-items:center}
.hero h1{font-size:clamp(2.1rem,7vw,3.5rem)}
.hero .art{max-inline-size:34rem}
.labcard .ic{border-radius:18px;background:var(--soft)}
.stat{background:var(--soft);border-color:transparent}
.stat b{font-size:2rem}
.result{border-radius:var(--r);background:var(--soft);border:2px solid var(--accent)}
.callout{border-radius:var(--r-lg)}
.chip{border-radius:999px}
.hl{background:linear-gradient(transparent 62%,var(--s2-soft) 62%)}
""",
    "midnight": """
:root{--r:10px;--r-lg:16px;--wt:650;--track:6px;--thumb:26px;--lift:inset 0 1px 0 rgb(255 255 255 / .05);--head-track:-.015em}
.card{box-shadow:var(--lift)}
.btn{border-radius:var(--r)}
.btn.primary{box-shadow:0 0 0 1px var(--accent)}
.tabs{border-bottom:1px solid var(--line)}
.tab[aria-selected=true]{color:var(--accent);box-shadow:inset 0 -3px 0 var(--accent)}
.seg{background:var(--surface2);border:1px solid var(--line);padding:3px;border-radius:calc(var(--r) + 3px)}
.seg label span{border-radius:var(--r)}
.seg input:checked+span{background:var(--soft);color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);font-weight:var(--wt)}
.hero{display:grid;gap:var(--s5);align-items:center}
.hero h1{font-size:clamp(2rem,6vw,3.25rem)}
.labcard .ic{border-radius:var(--r);background:var(--soft)}
.stat b{font-size:1.9rem;color:var(--accent);font-variant-numeric:tabular-nums}
.result{border-radius:var(--r);background:var(--soft)}
.callout{border-radius:var(--r)}
.chip{border-radius:6px}
""",
}

BASE_CSS = """
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:400 1rem/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;font-variant-numeric:tabular-nums}
:root{--s1:.25rem;--s2:.5rem;--s3:.75rem;--s4:1rem;--s5:1.5rem;--s6:2rem;--s7:3rem;--s8:4rem}
h1,h2,h3{line-height:1.2;letter-spacing:var(--head-track);font-weight:var(--wt);margin:0}
h2{font-size:1.5rem;margin-block:var(--s7) var(--s4)}
h3{font-size:1.125rem;margin-block:var(--s5) var(--s2)}
p{margin:0 0 var(--s3)}
a{color:var(--accent)}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.wrap{max-inline-size:72rem;margin-inline:auto;padding-inline:var(--s4)}
.muted{color:var(--muted)}
.small{font-size:.875rem}
/* header */
.top{background:var(--bg);border-bottom:1px solid var(--line)}
.top .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2) var(--s4);padding-block:var(--s2)}
.word{font-weight:800;letter-spacing:-.02em;font-size:1.25rem;color:var(--text);text-decoration:none;margin-inline-end:auto}
.top nav{display:flex;gap:var(--s1) var(--s3);overflow-x:auto;max-inline-size:100%;scrollbar-width:thin}
.top nav a{white-space:nowrap;color:var(--muted);text-decoration:none;padding:var(--s2) 0;min-block-size:44px;display:inline-flex;align-items:center}
.theme{display:flex;gap:var(--s1);font-size:.8125rem}
.theme a{padding:var(--s2) var(--s3);border:1px solid var(--line);border-radius:999px;text-decoration:none;color:var(--muted);min-block-size:44px;display:inline-flex;align-items:center}
.note{background:var(--soft);border-radius:var(--r);padding:var(--s3) var(--s4);margin-block:var(--s4);font-size:.9375rem}
/* cards */
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);padding:var(--s4)}
.card>h3:first-child{margin-block-start:0}
.grid{display:grid;gap:var(--s4)}
@media(min-width:48rem){.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.labgrid{grid-template-columns:minmax(0,3fr) minmax(16rem,2fr)}}
/* buttons */
.btn{font:inherit;font-weight:600;min-block-size:44px;min-inline-size:44px;padding-inline:var(--s4);border:2px solid var(--border);background:var(--surface);color:var(--text);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--on)}
.btn.secondary{background:var(--surface)}
.btn.ghost{border-color:transparent;background:transparent;color:var(--accent)}
.btn[disabled]{opacity:1;color:var(--muted);border-style:dashed;cursor:not-allowed}
.row{display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center}
/* tabs, segmented */
.tabs{display:flex}
.tab{flex:1;font:inherit;font-weight:600;min-block-size:44px;border:0;background:transparent;color:var(--muted);cursor:pointer;padding-inline:var(--s2)}
.seg{display:inline-flex;flex-wrap:wrap;gap:2px}
.seg label{cursor:pointer}
.seg input{position:absolute;opacity:0;pointer-events:none}
.seg label span{display:inline-flex;align-items:center;justify-content:center;min-block-size:40px;min-inline-size:44px;padding-inline:var(--s3);color:var(--muted)}
@media(min-width:40rem){.seg label span{padding-inline:var(--s4)}}
.seg input:focus-visible+span{outline:3px solid var(--accent);outline-offset:2px}
/* form controls */
.field{display:grid;grid-template-columns:minmax(0,1fr) 6.5rem;gap:var(--s2) var(--s3);align-items:center;margin-block-end:var(--s4)}
.field label{font-weight:500}
.field input[type=number],.input{font:inherit;min-block-size:44px;padding-inline:var(--s3);border:2px solid var(--border);border-radius:var(--r);background:var(--surface);color:var(--text);inline-size:100%}
.field input[type=range]{grid-column:1/-1}
input[type=range]{-webkit-appearance:none;appearance:none;block-size:var(--thumb);background:transparent;margin:0;inline-size:100%;--p:50%;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{block-size:var(--track);border-radius:99px;background:linear-gradient(to right,var(--accent) var(--p),var(--line2) var(--p))}
input[type=range]::-moz-range-track{block-size:var(--track);border-radius:99px;background:var(--line2)}
input[type=range]::-moz-range-progress{block-size:var(--track);border-radius:99px;background:var(--accent)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;inline-size:var(--thumb);block-size:var(--thumb);margin-block-start:calc((var(--track) - var(--thumb))/2);border-radius:50%;background:var(--surface);border:4px solid var(--accent)}
input[type=range]::-moz-range-thumb{inline-size:calc(var(--thumb) - 8px);block-size:calc(var(--thumb) - 8px);border-radius:50%;background:var(--surface);border:4px solid var(--accent)}
.check{display:flex;gap:var(--s3);align-items:center;min-block-size:44px}
.check input{inline-size:1.375rem;block-size:1.375rem;accent-color:var(--accent)}
/* hero and lab cards */
.hero{padding-block:var(--s7)}
.hero h1{max-inline-size:18ch;margin-block-end:var(--s3)}
@media(min-width:48rem){.hero.cols{grid-template-columns:1fr 1fr}}
.hero p.lead{font-size:1.1875rem;color:var(--muted);max-inline-size:34rem}
.art{inline-size:100%;block-size:auto;color:var(--text)}
.labcard{display:grid;gap:var(--s2);align-content:start}
.labcard .ic{inline-size:3.5rem;block-size:3.5rem;display:grid;place-items:center}
.labcard h3{margin-block:var(--s2) 0}
/* lab */
.scene{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);overflow:hidden}
.scene svg{display:block;inline-size:100%;block-size:auto}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:var(--s2)}
.stat{background:var(--surface);border:1px solid var(--line);border-radius:var(--r);padding:var(--s3)}
.stat b{display:block;font-size:1.5rem;line-height:1.2}
.stat span{font-size:.8125rem;color:var(--muted)}
.result{padding:var(--s3) var(--s4);margin-block:var(--s3);font-weight:600;border-inline-start:4px solid var(--accent)}
.playbar{display:flex;flex-wrap:wrap;gap:var(--s2);align-items:center;margin-block:var(--s3)}
.playbar input[type=range]{flex:1;min-inline-size:8rem;--p:32%}
/* prediction, challenge */
.opts{display:grid;gap:var(--s2);margin-block:var(--s3);padding:0;list-style:none}
.opt{display:flex;gap:var(--s3);align-items:center;min-block-size:48px;padding:var(--s2) var(--s3);border:2px solid var(--border);border-radius:var(--r);background:var(--surface);cursor:pointer}
.opt input{inline-size:1.25rem;block-size:1.25rem;accent-color:var(--accent)}
.opt.sel{border-color:var(--accent);background:var(--soft)}
.chip{justify-self:start;display:inline-flex;align-items:center;gap:var(--s1);padding:2px var(--s2);font-size:.8125rem;font-weight:600;background:var(--soft);color:var(--text);border:1px solid var(--accent)}
.chip.ok{border-color:var(--good)}
.callout{padding:var(--s3) var(--s4);margin-block:var(--s4);border:1px solid var(--line);border-inline-start:5px solid var(--accent);background:var(--surface)}
.callout.warn{border-inline-start-color:var(--s2c)}
.callout b.t{display:block;margin-block-end:var(--s1)}
/* table */
.tablewrap{overflow-x:auto;border:1px solid var(--line);border-radius:var(--r)}
table{border-collapse:collapse;inline-size:100%;min-inline-size:28rem}
th,td{padding:var(--s2) var(--s3);text-align:end;border-block-end:1px solid var(--line)}
th{font-size:.8125rem;color:var(--muted);font-weight:600;background:var(--surface2);text-align:end}
th:first-child,td:first-child{text-align:start}
tbody tr:last-child td{border-block-end:0}
tbody tr:nth-child(even) td{background:var(--surface2)}
/* projector */
.proj{background:var(--bg);border:2px solid var(--line);border-radius:var(--r-lg);padding:var(--s5);font-size:clamp(1.25rem,2.6vw,2rem)}
.proj .scene svg{max-block-size:22rem}
.proj .big{font-size:1.15em;font-weight:700;margin-block:var(--s3)}
.proj .keys{display:flex;flex-wrap:wrap;gap:var(--s2) var(--s4);font-size:.75em;color:var(--muted)}
kbd{font:inherit;font-weight:700;border:2px solid var(--border);border-radius:6px;padding:0 .4em;color:var(--text);background:var(--surface)}
/* theory */
.theory{max-inline-size:44rem;margin-inline:auto;font-size:1.0625rem;line-height:1.65}
.theory h3{font-size:1.25rem}
.formula{background:var(--surface2);border:1px solid var(--line);border-radius:var(--r);padding:var(--s4);margin-block:var(--s4);font-family:"Cambria Math","STIX Two Math",Georgia,serif;font-size:1.375rem;text-align:center;overflow-x:auto;direction:ltr}
.formula i{font-style:italic}
.theory .meta{font-size:.875rem;color:var(--muted)}
/* teacher */
.teacher .field{grid-template-columns:1fr}
.copy{display:grid;gap:var(--s2)}
@media(min-width:40rem){.copy{grid-template-columns:1fr auto}}
.preview{border:2px dashed var(--border);border-radius:var(--r);min-block-size:7rem;display:grid;place-items:center;color:var(--muted)}
footer{margin-block:var(--s8) var(--s6);color:var(--muted);font-size:.875rem}
@media(prefers-reduced-motion:no-preference){.btn,.tab,.opt,.seg span{transition:background-color .15s,border-color .15s,color .15s}}
"""

# ---------------------------------------------------------------- inline SVG
HERO_SVG = (
    '<svg class="art" viewBox="0 0 320 180" role="img" aria-label="A ball flying in an arc beside a swinging pendulum">'
    '<g stroke="var(--grid)" stroke-width="1"><path d="M0 150H320M0 110H320M0 70H320M0 30H320M40 0V180M120 0V180M200 0V180M280 0V180"/></g>'
    '<path d="M20 150Q110 -10 200 150" fill="none" stroke="var(--accent)" stroke-opacity=".14" stroke-width="12" stroke-linecap="round"/>'
    '<path d="M20 150Q110 -10 200 150" fill="none" stroke="var(--accent)" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>'
    '<path d="M20 150Q110 -10 200 150" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 0"/>'
    '<circle cx="146" cy="32" r="9" fill="var(--accent)"/><circle cx="146" cy="32" r="14" fill="none" stroke="var(--s2c)" stroke-width="2"/>'
    '<path d="M255 20V26" stroke="var(--muted)" stroke-width="4" stroke-linecap="round"/>'
    '<path d="M240 28H270" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/>'
    '<path d="M255 28L230 118" stroke="var(--text)" stroke-width="2.5" stroke-linecap="round"/>'
    '<path d="M255 28L280 118" stroke="var(--muted)" stroke-width="2" stroke-dasharray="4 4" stroke-linecap="round"/>'
    '<path d="M255 118Q242 116 236 106" fill="none" stroke="var(--muted)" stroke-width="1.5"/>'
    '<circle cx="230" cy="118" r="11" fill="var(--s2c)"/><circle cx="280" cy="118" r="11" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="3 3"/>'
    '<path d="M14 150H306" stroke="var(--border)" stroke-width="2" stroke-linecap="round"/>'
    "</svg>"
)
ICON_PROJECTILE = '<svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true"><path d="M4 32Q16 2 36 32" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/><circle cx="20" cy="9" r="4.5" fill="var(--s2c)"/></svg>'
ICON_PENDULUM = '<svg viewBox="0 0 40 40" width="32" height="32" aria-hidden="true"><path d="M20 4V8" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/><path d="M20 8L11 30" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="31" r="5" fill="var(--s2c)"/><path d="M20 8L29 30" stroke="var(--muted)" stroke-width="2" stroke-dasharray="3 3"/></svg>'

SCENE_PROJECTILE = (
    '<svg viewBox="0 0 480 240" role="img" aria-label="Projectile path, 25 metres per second at 45 degrees">'
    '<g stroke="var(--grid)" stroke-width="1"><path d="M40 200H460M40 150H460M40 100H460M40 50H460M40 20V200M140 20V200M240 20V200M340 20V200M440 20V200"/></g>'
    '<g fill="var(--muted)" font-size="11" font-family="system-ui,sans-serif"><text x="36" y="216" text-anchor="middle">0 m</text><text x="140" y="216" text-anchor="middle">20 m</text><text x="240" y="216" text-anchor="middle">40 m</text><text x="340" y="216" text-anchor="middle">60 m</text><text x="34" y="204" text-anchor="end">0</text><text x="34" y="154" text-anchor="end">10</text><text x="34" y="104" text-anchor="end">20</text></g>'
    '<path d="M40 200L240 200" stroke="var(--text)" stroke-width="3"/>'
    '<path d="M40 200Q140 -10 240 200" fill="none" stroke="var(--accent)" stroke-opacity=".12" stroke-width="14" stroke-linecap="round"/>'
    '<path d="M40 200Q140 -10 240 200" fill="none" stroke="var(--accent)" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>'
    '<path d="M40 200Q140 -10 240 200" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>'
    '<path d="M40 200Q90 100 140 98" fill="none" stroke="var(--s2c)" stroke-width="2.5" stroke-dasharray="6 5"/>'
    '<circle cx="140" cy="98" r="8" fill="var(--accent)"/><circle cx="140" cy="98" r="12.5" fill="none" stroke="var(--s2c)" stroke-width="2"/>'
    '<path d="M140 98L168 96" stroke="var(--s2c)" stroke-width="3" stroke-linecap="round"/><path d="M162 90L169 96L162 102" fill="none" stroke="var(--s2c)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
    '<text x="456" y="24" fill="var(--muted)" font-size="12" text-anchor="end" font-family="system-ui,sans-serif">v = 25.0 m/s</text>'
    "</svg>"
)
SCENE_PENDULUM = (
    '<svg viewBox="0 0 480 240" role="img" aria-label="Pendulum of length 1 metre, released at 30 degrees">'
    '<g stroke="var(--grid)" stroke-width="1"><path d="M40 60H440M40 110H440M40 160H440M40 210H440M120 20V230M240 20V230M360 20V230"/></g>'
    '<path d="M240 20V210" stroke="var(--border)" stroke-width="1.5" stroke-dasharray="3 5"/>'
    '<path d="M150 118A120 120 0 0 0 330 118" fill="none" stroke="var(--accent)" stroke-opacity=".12" stroke-width="14" stroke-linecap="round"/>'
    '<path d="M150 118A120 120 0 0 0 330 118" fill="none" stroke="var(--accent)" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>'
    '<path d="M150 118A120 120 0 0 0 330 118" fill="none" stroke="var(--accent)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>'
    '<path d="M240 20L328 168" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>'
    '<circle cx="240" cy="20" r="5" fill="var(--text)"/><circle cx="328" cy="168" r="14" fill="var(--accent)"/><circle cx="328" cy="168" r="19" fill="none" stroke="var(--s2c)" stroke-width="2.5"/>'
    '<path d="M240 70A50 50 0 0 1 266 60" fill="none" stroke="var(--muted)" stroke-width="1.5"/><text x="272" y="72" fill="var(--muted)" font-size="13" font-family="system-ui,sans-serif">θ</text>'
    '<text x="456" y="24" fill="var(--muted)" font-size="12" text-anchor="end" font-family="system-ui,sans-serif">L = 1.00 m</text>'
    "</svg>"
)
GRAPH = (
    '<svg viewBox="0 0 480 170" role="img" aria-label="Angle against time: exact solid, small angle dashed">'
    '<g stroke="var(--grid)" stroke-width="1"><path d="M44 20H470M44 60H470M44 100H470M44 140H470"/></g>'
    '<path d="M44 80H470" stroke="var(--border)" stroke-width="1.5"/>'
    '<path d="M44 20C80 20 90 140 120 140S160 20 200 20 240 140 280 140 320 20 360 20 400 140 440 140 460 60 470 40" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>'
    '<path d="M44 20C76 20 88 140 118 140S158 20 194 20 236 140 272 140 314 20 350 20 392 140 426 140 456 70 470 56" fill="none" stroke="var(--s2c)" stroke-width="3" stroke-dasharray="8 6" stroke-linecap="round"/>'
    '<g fill="var(--muted)" font-size="11" font-family="system-ui,sans-serif"><text x="38" y="24" text-anchor="end">30</text><text x="38" y="84" text-anchor="end">0</text><text x="38" y="144" text-anchor="end">-30</text><text x="44" y="162">0</text><text x="200" y="162">4</text><text x="360" y="162">8</text><text x="470" y="162" text-anchor="end">t (s)</text></g>'
    "</svg>"
)

LAB_BODY = """
<h3>Pendulum</h3>
<div class="row" style="margin-block:var(--s3)">
 <div class="seg" role="radiogroup" aria-label="Mode">
  <label><input type="radio" name="m__ID__" ><span>Guided</span></label>
  <label><input type="radio" name="m__ID__" checked><span>Free</span></label>
  <label><input type="radio" name="m__ID__"><span>Advanced</span></label>
  <label><input type="radio" name="m__ID__"><span>Measure</span></label>
 </div>
 <a class="btn secondary" href="#projector">Projector view</a>
</div>
<div class="grid labgrid">
 <div>
  <div class="scene">__SCENE__</div>
  <div class="playbar"><button class="btn primary" type="button">Play</button><button class="btn secondary" type="button">Reset</button><input type="range" aria-label="Time" style="--p:32%"></div>
  <div class="stats" aria-label="Results">
   <div class="stat"><b>2.041 s</b><span>Exact period</span></div>
   <div class="stat"><b>2.006 s</b><span>Small-angle period</span></div>
   <div class="stat"><b>1.74 %</b><span>Exact is longer</span></div>
  </div>
  <p class="result">Exact period 2.041 s, small-angle period 2.006 s: the exact period is 1.74% longer (ratio 1.0174).</p>
 </div>
 <div class="card">
  <h3>Controls</h3>
  <div class="field"><label for="l__ID__">Length (m)</label><input id="l__ID__" type="number" value="1"><input type="range" aria-label="Length slider" style="--p:30%"></div>
  <div class="field"><label for="a__ID__">Amplitude (degrees)</label><input id="a__ID__" type="number" value="30"><input type="range" aria-label="Amplitude slider" style="--p:33%"></div>
  <div class="field"><label for="g__ID__">Gravity (m/s²)</label><input id="g__ID__" type="number" value="9.81"><input type="range" aria-label="Gravity slider" style="--p:36%"></div>
  <label class="check"><input type="checkbox" checked> Show the small-angle line (dashed)</label>
 </div>
</div>
<div class="card" style="margin-block-start:var(--s4)"><h3>Angle against time</h3>__GRAPH__<p class="small muted" style="margin:var(--s2) 0 0">Solid: exact. Dashed: small angle. <a href="#lab">View as table</a></p></div>
"""

BODY = """
<header class="top"><div class="wrap">
 <a class="word" href="#home">PhysicsLab</a>
 <nav aria-label="Sections"><a href="#home">Home</a><a href="#lab">Lab</a><a href="#parts">Parts</a><a href="#cards">Questions</a><a href="#measure">Measure</a><a href="#projector">Projector</a><a href="#theory">Theory</a><a href="#teacher">Teacher</a></nav>
 <div class="theme" aria-label="Preview theme"><a href="?theme=light">Light</a><a href="?theme=dark">Dark</a><a href="?">Phone setting</a></div>
</div></header>
<main class="wrap">
<div class="note"><b>__NAME__</b>: __BLURB__ This is a design proposal, not the site. It follows your phone's light or dark setting; the links at the top force one. Colours here have passed the contrast checks listed in the brief.</div>

<section id="home" class="hero __COLS__">
 <div>
  <h1>Do the experiment. Then measure it.</h1>
  <p class="lead">A free, open-source virtual physics lab for secondary school students: projectile motion and the simple pendulum, with predictions, measurement and theory.</p>
  <div class="row"><a class="btn primary" href="#lab">Open a lab</a><a class="btn secondary" href="#theory">Read the theory</a></div>
 </div>
 __HERO__
</section>
<div class="grid g2">
 <a class="card labcard" href="#lab" style="text-decoration:none;color:inherit"><span class="ic">__IC1__</span><h3>Projectile motion</h3><p class="muted">Launch, predict, then find g from your own readings.</p><span class="chip">Guided · Free · Measure</span></a>
 <a class="card labcard" href="#lab" style="text-decoration:none;color:inherit"><span class="ic">__IC2__</span><h3>Simple pendulum</h3><p class="muted">See why a big swing takes longer, and what that does to g.</p><span class="chip">Guided · Free · Advanced · Measure</span></a>
</div>

<h2 id="lab">Lab layout</h2>
<p class="muted">Pendulum on the left of a wide screen, controls on the right; on a phone the scene stays on top and the controls move into tabs.</p>
__LAB__
<h3>Projectile scene</h3>
<div class="scene">__SCENE2__</div>

<h2 id="parts">Controls and parts</h2>
<div class="grid g2">
 <div class="card">
  <h3>Buttons</h3>
  <div class="row"><button class="btn primary" type="button">Play</button><button class="btn secondary" type="button">Reset</button><button class="btn ghost" type="button">View as table</button><button class="btn secondary" type="button" disabled>Disabled</button></div>
  <h3>Tabs (phone)</h3>
  <div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="true">Controls</button><button class="tab" role="tab" aria-selected="false">Graph</button><button class="tab" role="tab" aria-selected="false">Data</button></div>
 </div>
 <div class="card">
  <h3>Segmented mode switch</h3>
  <div class="seg" role="radiogroup" aria-label="View"><label><input type="radio" name="v__ID__" checked><span>Standard</span></label><label><input type="radio" name="v__ID__"><span>Projector</span></label></div>
  <h3>Slider with a number</h3>
  <div class="field" style="margin:0"><label for="s__ID__">Speed (m/s)</label><input id="s__ID__" type="number" value="25"><input type="range" aria-label="Speed slider" style="--p:24%"></div>
  <h3>Locked by a teacher</h3>
  <div class="field" style="margin:0"><label for="k__ID__">Angle (degrees)</label><input id="k__ID__" type="number" value="45" readonly><input type="range" aria-label="Angle slider" style="--p:50%" disabled></div>
  <p class="small muted" style="margin:0">Set by your teacher</p>
 </div>
</div>

<h2 id="cards">Prediction and challenge</h2>
<div class="grid g2">
 <div class="card">
  <span class="chip">Question 2 of 4</span>
  <h3>Which launch angle gives the longest range?</h3>
  <p class="muted small">A ball is launched from level ground at 25 m/s. Choose before you watch.</p>
  <ul class="opts"><li><label class="opt"><input type="radio" name="q__ID__"> 30°</label></li><li><label class="opt sel"><input type="radio" name="q__ID__" checked> 45°</label></li><li><label class="opt"><input type="radio" name="q__ID__"> 60°</label></li><li><label class="opt"><input type="radio" name="q__ID__"> 90°</label></li></ul>
  <button class="btn primary" type="button">Lock in my answer</button>
  <div class="callout"><b class="t">After you watch</b>On level ground the range is u² sin 2θ / g, largest at 45°.</div>
 </div>
 <div class="card">
  <span class="chip">Challenge</span>
  <h3>Hit the target</h3>
  <p>Land the ball 40 m away, within 1 m. You can change speed (10 to 30 m/s) and angle (5° to 85°).</p>
  <div class="row"><span class="chip ok">Speed 22 m/s</span><span class="chip ok">Angle 38°</span></div>
  <div class="callout warn"><b class="t">Not yet</b>Your ball landed 36.4 m away.</div>
  <div class="row"><button class="btn primary" type="button">Launch</button><button class="btn secondary" type="button">Other challenges</button></div>
 </div>
</div>

<h2 id="measure">Measure mode</h2>
<div class="card">
 <h3>Readings</h3>
 <div class="tablewrap"><table><thead><tr><th>#</th><th>L (m)</th><th>t, 10 swings (s)</th><th>T (s)</th><th>T² (s²)</th></tr></thead><tbody>
  <tr><td>1</td><td>0.300</td><td>10.98</td><td>1.098</td><td>1.206</td></tr>
  <tr><td>2</td><td>1.000</td><td>20.12</td><td>2.012</td><td>4.048</td></tr>
  <tr><td>3</td><td>2.000</td><td>28.47</td><td>2.847</td><td>8.105</td></tr>
  <tr><td>4</td><td>3.000</td><td>34.80</td><td>3.480</td><td>12.110</td></tr></tbody></table></div>
 <p class="result">Slope 4.03 ± 0.05 s²/m, so g = 4π² / slope = 9.80 ± 0.12 m/s².</p>
 <div class="row"><button class="btn primary" type="button">Fit a line</button><button class="btn secondary" type="button">Repeat at another amplitude</button><button class="btn ghost" type="button">Reveal true values</button></div>
</div>

<h2 id="projector">Projector view</h2>
<div class="proj">
 <div class="row" style="justify-content:flex-end"><button class="btn secondary" type="button">Exit projector view</button></div>
 <div class="scene">__SCENE_BIG__</div>
 <p class="big">Exact period 2.041 s, small-angle period 2.006 s: the exact period is 1.74% longer.</p>
 <div class="row"><span class="chip" style="font-size:.8em">▶ Length (m): <b>1</b></span><span class="chip" style="font-size:.8em">Amplitude (degrees): <b>30</b></span></div>
 <p class="keys" style="margin-block-start:var(--s3)"><span><kbd>Space</kbd> Play or pause</span><span><kbd>R</kbd> Reset</span><span><kbd>←</kbd> <kbd>→</kbd> Change</span><span><kbd>↑</kbd> <kbd>↓</kbd> Choose</span><span><kbd>Esc</kbd> Exit</span></p>
</div>

<h2 id="theory">Theory page</h2>
<article class="theory">
 <p class="meta">Draft: not independently reviewed</p>
 <h3 style="font-size:2rem;margin-block-start:0">Simple pendulum: the theory</h3>
 <p>A small weight on a light string swings back and forth. How long does one swing take, and what does it depend on?</p>
 <div class="callout"><b class="t">Assumptions</b>The string has no mass and does not stretch. The weight is a point. There is no friction and no air.</div>
 <h3>The period</h3>
 <p>For small angles the motion is simple harmonic, and the period depends on the length and on g, but not on the mass:</p>
 <div class="formula" role="math"><i>T</i> = 2π √( <i>L</i> / <i>g</i> )</div>
 <div class="callout warn"><b class="t">Common misconception</b>A heavier bob does not swing faster. The mass cancels out of the equation of motion.</div>
</article>

<h2 id="teacher">Teacher page</h2>
<div class="card teacher">
 <h3>Assignment links</h3>
 <p class="muted">Choose a lab and a starting setup, and copy a link or a piece of HTML for your students. Nothing is stored.</p>
 <div class="seg" role="radiogroup" aria-label="Lab"><label><input type="radio" name="t__ID__" checked><span>Projectile motion</span></label><label><input type="radio" name="t__ID__"><span>Simple pendulum</span></label></div>
 <div class="field" style="margin-block-start:var(--s4)"><label for="tv__ID__">Speed (m/s)</label><input id="tv__ID__" type="number" value="25"></div>
 <label class="check"><input type="checkbox" checked> Lock this value (students see it, read-only, as set by you)</label>
 <div class="callout"><b class="t">Not for assessment</b>Locked values are a convenience for setting a class up: a student can change the link.</div>
 <label class="muted small" for="lk__ID__">Link for students</label>
 <div class="copy"><input id="lk__ID__" class="input" readonly value="https://example.test/lab/projectile/?mode=free&amp;speedMps=25&amp;lock=speedMps"><button class="btn primary" type="button">Copy link</button></div>
 <div class="preview" style="margin-block-start:var(--s4)">Preview of the lab</div>
</div>
<footer>PhysicsLab: free and open source. Proposal page; wordmark text and icon are placeholders, a real logo is the owner's decision.</footer>
</main>
<script>/* proposal only: ?theme=light or ?theme=dark forces a theme */(function(){var m=location.search.match(/theme=(light|dark)/);if(m)document.documentElement.setAttribute("data-theme",m[1])})()</script>
"""


def vars_block(p):
    d = dict(p)
    d["line2"] = p["border"]  # slider track: the control edge colour at 3:1
    names = {
        "bg": "bg", "surface": "surface", "surface2": "surface2", "soft": "soft", "text": "text", "muted": "muted",
        "border": "border", "line": "line", "accent": "accent", "on": "on", "s2": "s2c", "good": "good", "bad": "bad", "grid": "grid",
    }
    css = ";".join(f"--{names[k]}:{p[k]}" for k in names)
    # a track that is lighter than the control edge but still 3:1 against the surface
    css += f";--line2:{p['border']}"
    css += f";--accent-edge:color-mix(in srgb,{p['accent']} 70%,#000)"
    css += f";--s2-soft:color-mix(in srgb,{p['s2']} 28%,transparent)"
    return css


def build(key):
    name, blurb = TITLES[key]
    light, dark = PAL[key]["light"], PAL[key]["dark"]
    theme_css = (
        f":root{{{vars_block(light)};color-scheme:light}}"
        f"@media(prefers-color-scheme:dark){{:root:not([data-theme=light]){{{vars_block(dark)};color-scheme:dark}}}}"
        f":root[data-theme=dark]{{{vars_block(dark)};color-scheme:dark}}"
        f":root[data-theme=light]{{{vars_block(light)};color-scheme:light}}"
    )
    body = BODY
    lab = LAB_BODY.replace("__SCENE__", SCENE_PENDULUM).replace("__GRAPH__", GRAPH)
    body = (
        body.replace("__LAB__", lab)
        .replace("__HERO__", f'<div class="art">{HERO_SVG}</div>')
        .replace("__IC1__", ICON_PROJECTILE)
        .replace("__IC2__", ICON_PENDULUM)
        .replace("__SCENE2__", SCENE_PROJECTILE)
        .replace("__SCENE_BIG__", SCENE_PENDULUM)
        .replace("__COLS__", "cols" if key != "bright" else "")
        .replace("__NAME__", name)
        .replace("__BLURB__", blurb)
        .replace("__ID__", key[:2])
    )
    html = (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"<title>Design proposal: {name}</title><style>{theme_css}{DIRECTION_CSS[key]}{BASE_CSS}</style></head><body>{body}</body></html>"
    )
    (HERE / f"{key}.html").write_text(html, encoding="utf-8")
    hero_bytes = len(HERO_SVG.encode())
    return len(html.encode()), hero_bytes


def contrast_table():
    pairs = [
        ("text / page", "text", "bg", 4.5), ("text / card", "text", "surface", 4.5), ("muted / page", "muted", "bg", 4.5),
        ("muted / card", "muted", "surface", 4.5), ("accent / page", "accent", "bg", 4.5), ("accent / card", "accent", "surface", 4.5),
        ("text on accent", "on", "accent", 4.5), ("text / soft tint", "text", "soft", 4.5), ("accent / soft tint", "accent", "soft", 4.5),
        ("control edge / page", "border", "bg", 3.0), ("control edge / card", "border", "surface", 3.0),
        ("warm series / page", "s2", "bg", 4.5), ("warm series / card", "s2", "surface", 4.5),
    ]
    lines = ["# Contrast (computed, WCAG formula)", "", "Needs: text 4.5, control edges 3. Every cell passes or the script fails.", ""]
    for key in PAL:
        lines += [f"## {TITLES[key][0]}", "", "| Pair | Needs | Light | Dark |", "|---|---|---|---|"]
        for label, a, b, need in pairs:
            r = []
            for theme in ("light", "dark"):
                v = ratio(PAL[key][theme][a], PAL[key][theme][b])
                assert v >= need, f"{key} {theme} {label}: {v:.2f} < {need}"
                r.append(f"{v:.1f}")
            lines.append(f"| {label} | {need} | {r[0]} | {r[1]} |")
        lines.append("")
    (HERE / "contrast.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    contrast_table()
    for key in PAL:
        total, hero = build(key)
        print(f"{key}.html {total} bytes (hero svg {hero} bytes)")
