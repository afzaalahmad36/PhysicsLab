"""Phase 5G Stage 0: builds two design proposals as static HTML (open them on a phone) and a contrast table.

Run: python -I docs/design/proposals-5g/build.py
Writes notebook.html, observatory.html and contrast.md next to this file. Each file is self-contained:
no network, no script except a tiny one that lets `?theme=light` or `?theme=dark` force a theme for review
(the real site has no such script and follows prefers-color-scheme only). The markup is identical in both,
so the comparison is fair; the directions differ in tokens and a few component rules. The scenes are SVG
stand-ins for the real Canvas 2D drawing. Fonts: system stacks only (owner decision, 5G).
"""
import gzip
import math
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
# Every key becomes a CSS custom property of the same name (with dashes).
PAL = {
    "notebook": {
        "light": dict(
            bg="#f6f4ee", bg_2="#eeebe2", surface="#ffffff", surface_2="#faf8f3", line="#e3ded2", control="#7e796b",
            text="#16191c", text_2="#3f464d", muted="#5c636a",
            primary="#0b5d52", primary_hover="#084a41", on_primary="#ffffff", tint="#dcebe7",
            accent="#b93a16", accent_tint="#fbe9e2",
            success="#1e7b4a", success_tint="#e3f2ea", warning="#8a5100", warning_tint="#fbf0dc", error="#b3261e", error_tint="#fbe6e4",
            focus="#2b6cde",
            plot_a="#9a5b00", plot_b="#0f7a68", plot_cursor="#b93a16",
            screen="#0c1512", screen_2="#0c1512", screen_grid="#1f2e28", screen_label="#c9d6cf", trace_a="#ffb347", trace_b="#7fe3cb", bob="#ff7a4d", ground="#8fa39a",
        ),
        "dark": dict(
            bg="#0e1412", bg_2="#0a0f0d", surface="#161f1b", surface_2="#1b2621", line="#26332d", control="#6f8179",
            text="#edf1ee", text_2="#c3cdc7", muted="#93a09a",
            primary="#4fd1b0", primary_hover="#7be0c6", on_primary="#06231d", tint="#1b3b34",
            accent="#ff9a75", accent_tint="#3a2219",
            success="#4cc38a", success_tint="#16301f", warning="#f2b24a", warning_tint="#33270f", error="#ff6b63", error_tint="#3a1a18",
            focus="#7fb0ff",
            plot_a="#ffb347", plot_b="#7fe3cb", plot_cursor="#ff9a75",
            screen="#050a08", screen_2="#050a08", screen_grid="#1a2823", screen_label="#c9d6cf", trace_a="#ffb347", trace_b="#7fe3cb", bob="#ff7a4d", ground="#8fa39a",
        ),
    },
    "observatory": {
        "light": dict(
            bg="#f3f5fa", bg_2="#e8ecf4", surface="#ffffff", surface_2="#f7f9fc", line="#dde2ee", control="#7480a0",
            text="#0b1530", text_2="#36415f", muted="#525d7a",
            primary="#0e7490", primary_hover="#155e75", on_primary="#ffffff", tint="#e1f3f8",
            accent="#6d28d9", accent_tint="#f0eafd",
            success="#166534", success_tint="#e6f4ea", warning="#8f5200", warning_tint="#fdf3e1", error="#b42318", error_tint="#fde8e6",
            focus="#4f46e5",
            plot_a="#0e7490", plot_b="#a15c07", plot_cursor="#6d28d9",
            screen="#0a1328", screen_2="#132246", screen_grid="#1a2747", screen_label="#c7d2e6", trace_a="#22d3ee", trace_b="#fbbf24", bob="#fb923c", ground="#8090b0",
        ),
        "dark": dict(
            bg="#0a1020", bg_2="#070c18", surface="#101a2e", surface_2="#142038", line="#1f2b45", control="#66779c",
            text="#e6ebf5", text_2="#bac4d9", muted="#94a1bd",
            primary="#22d3ee", primary_hover="#67e8f9", on_primary="#052430", tint="#0e2f3e",
            accent="#b9a3ff", accent_tint="#241c45",
            success="#4ade80", success_tint="#0f2a1c", warning="#fbbf24", warning_tint="#2e2410", error="#ff8a80", error_tint="#3a1a1d",
            focus="#a5b4fc",
            plot_a="#22d3ee", plot_b="#fbbf24", plot_cursor="#b9a3ff",
            screen="#050a16", screen_2="#0d1a38", screen_grid="#17223d", screen_label="#c7d2e6", trace_a="#22d3ee", trace_b="#fbbf24", bob="#fb923c", ground="#8090b0",
        ),
    },
}

TITLES = {
    "notebook": (
        "A. Notebook, refined",
        "Today's warm paper, teal and vermilion, kept; the serif goes, the controls get lighter, the lab gets panels and the header gets navigation.",
    ),
    "observatory": (
        "B. Observatory",
        "Cool off-white and deep navy, cyan for everything you can touch, violet only for theory and Advanced. A midnight instrument screen in both themes.",
    ),
}

# ------------------------------------------------------------ direction CSS
DIRECTION_CSS = {
    "notebook": """
:root{--r:10px;--r-lg:14px;--lift:0 1px 2px rgb(22 25 28 / .06)}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--lift:none}}
:root[data-theme=dark]{--lift:none}
.seg input:checked+span{background:var(--surface);color:var(--text);box-shadow:0 0 0 1px var(--control),var(--lift)}
.step b{color:var(--accent)}
.stat:first-child b{color:var(--primary)}
.formula{border-inline-start:3px solid var(--primary)}
""",
    "observatory": """
:root{--r:10px;--r-lg:16px;--lift:0 1px 2px rgb(11 21 48 / .05),0 6px 20px -8px rgb(11 21 48 / .10)}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){--lift:inset 0 1px 0 rgb(255 255 255 / .04)}}
:root[data-theme=dark]{--lift:inset 0 1px 0 rgb(255 255 255 / .04)}
.seg input:checked+span{background:var(--surface);color:var(--primary);box-shadow:0 0 0 1px var(--primary),var(--lift)}
.screen{background:radial-gradient(130% 100% at 20% 0%,var(--screen-2) 0%,var(--screen) 62%)}
.step b{color:var(--primary)}
.stat:first-child b{color:var(--primary)}
.formula{border-inline-start:3px solid var(--accent)}
.toc a[aria-current=true]{box-shadow:inset 2px 0 0 var(--accent)}
""",
}

BASE_CSS = """
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
:root{--sans:system-ui,-apple-system,"Segoe UI Variable Text","Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;
--mono:ui-monospace,"SF Mono","Cascadia Mono",Menlo,Consolas,"Liberation Mono",monospace;
--math:"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif;
--s1:.25rem;--s2:.5rem;--s3:.75rem;--s4:1rem;--s5:1.5rem;--s6:2rem;--s7:3rem;--s8:4.5rem;--thumb:24px;--bar:6px}
body{margin:0;background:var(--bg);color:var(--text);font:400 1rem/1.55 var(--sans)}
h1,h2,h3{margin:0;font-weight:700;letter-spacing:-.022em;line-height:1.15;text-wrap:balance}
h1{font-size:clamp(1.75rem,2.4vw + 1rem,2.5rem)}
h2{font-size:1.375rem;letter-spacing:-.015em}
h3{font-size:1rem;font-weight:650;letter-spacing:-.005em}
p{margin:0 0 var(--s3)}
a{color:var(--primary);text-underline-offset:.2em;text-decoration-thickness:1px}
a:hover{text-decoration-thickness:2px}
:focus-visible{outline:2px solid var(--focus);outline-offset:2px}
.mono,code,kbd{font-family:var(--mono);font-variant-numeric:tabular-nums}
.wrap{max-inline-size:76rem;margin-inline:auto;padding-inline:var(--s4)}
@media(min-width:48rem){.wrap{padding-inline:var(--s5)}}
.muted{color:var(--muted)}
.small{font-size:.875rem}
.eyebrow{display:block;margin-block-end:var(--s2);color:var(--accent);font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.section{padding-block:var(--s7) 0}
.section-h{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:var(--s2) var(--s4);margin-block-end:var(--s4)}
.section-h p{margin:var(--s1) 0 0;color:var(--text-2);max-inline-size:40rem}
.divider{margin-block:var(--s8) var(--s5);padding-block-start:var(--s5);border-block-start:1px dashed var(--control)}
.divider span{font:600 .75rem var(--mono);color:var(--muted);letter-spacing:.06em;text-transform:uppercase}
/* ------------------------------------------------ header */
.top{border-block-end:1px solid var(--line);background:var(--bg)}
.top .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:0 var(--s5);min-block-size:60px}
.brand{display:inline-flex;align-items:center;gap:.625rem;min-block-size:44px;color:var(--text);font-size:1.125rem;font-weight:750;letter-spacing:-.025em;text-decoration:none}
.brand svg{inline-size:28px;block-size:28px;flex:none}
.nav{display:flex;gap:2px;margin-inline-end:auto;overflow-x:auto;scrollbar-width:none}
.nav a{display:inline-flex;align-items:center;min-block-size:44px;padding-inline:var(--s3);border-radius:var(--r);color:var(--text-2);font-size:.9375rem;font-weight:550;text-decoration:none;white-space:nowrap}
.nav a:hover{background:var(--bg-2);color:var(--text)}
.nav a[aria-current=page]{color:var(--text);box-shadow:inset 0 -2px 0 var(--primary);border-radius:0}
.theme{display:flex;gap:var(--s1);font-size:.75rem}
.theme a{display:inline-flex;align-items:center;min-block-size:32px;padding-inline:var(--s2);border:1px dashed var(--control);border-radius:6px;color:var(--muted);text-decoration:none}
@media(max-width:47.99rem){.top .wrap{padding-block-start:var(--s1)}.nav{order:3;flex-basis:calc(100% + 2rem);margin-inline:calc(var(--s4) * -1);padding-inline:var(--s2);border-block-start:1px solid var(--line)}}
.note{margin-block:var(--s4) 0;padding:var(--s3) var(--s4);border:1px dashed var(--control);border-radius:var(--r);color:var(--text-2);font-size:.875rem}
/* ------------------------------------------------ buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-block-size:44px;min-inline-size:44px;padding-inline:var(--s4);border:1px solid var(--control);border-radius:var(--r);background:var(--surface);color:var(--text);font:inherit;font-size:.9375rem;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap}
.btn:hover{border-color:var(--text-2);background:var(--surface-2)}
.btn.primary{border-color:var(--primary);background:var(--primary);color:var(--on-primary)}
.btn.primary:hover{border-color:var(--primary-hover);background:var(--primary-hover)}
.btn.quiet{border-color:transparent;background:transparent;color:var(--primary)}
.btn.quiet:hover{background:var(--tint)}
.btn[disabled]{border-style:dashed;background:transparent;color:var(--muted);cursor:not-allowed}
.btn.lg{min-block-size:48px;padding-inline:var(--s5);font-size:1rem}
.btn svg{inline-size:1rem;block-size:1rem;flex:none}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2)}
/* ------------------------------------------------ segmented, tabs, chips */
.seg{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border:1px solid var(--line);border-radius:calc(var(--r) + 3px);background:var(--bg-2)}
.seg label{position:relative;display:flex}
.seg input{position:absolute;inset:0;margin:0;opacity:0;cursor:pointer}
.seg span{display:inline-flex;align-items:center;gap:.375rem;min-block-size:38px;padding-inline:.875rem;border-radius:var(--r);color:var(--text-2);font-size:.9375rem;font-weight:550}
.seg input:checked+span{font-weight:650}
.seg input:focus-visible+span{outline:2px solid var(--focus);outline-offset:2px}
.seg .adv{inline-size:.5rem;block-size:.5rem;border-radius:2px;background:var(--accent)}
.tabs{display:flex;border-block-end:1px solid var(--line)}
.tab{flex:1;min-block-size:44px;border:0;background:none;color:var(--muted);font:inherit;font-size:.9375rem;font-weight:600;cursor:pointer;box-shadow:inset 0 -2px 0 transparent}
.tab[aria-selected=true]{color:var(--text);box-shadow:inset 0 -2px 0 var(--primary)}
.chips{display:flex;flex-wrap:wrap;gap:var(--s2);margin:0;padding:0;list-style:none}
.chip{display:inline-flex;align-items:center;gap:.375rem;min-block-size:26px;padding-inline:.625rem;border:1px solid var(--line);border-radius:999px;background:var(--surface-2);color:var(--text-2);font-size:.8125rem;font-weight:550;white-space:nowrap}
.chip i{inline-size:6px;block-size:6px;border-radius:50%;background:var(--primary)}
.chip.accent i{background:var(--accent)}
/* ------------------------------------------------ fields and sliders */
.field{display:grid;grid-template-columns:minmax(0,1fr) 6rem;gap:var(--s2) var(--s3);align-items:center;margin-block-end:var(--s4)}
.field label{font-size:.9375rem;font-weight:550}
.field label .u{color:var(--muted);font-weight:450}
.field input[type=range]{grid-column:1/-1}
.field .lock{grid-column:1/-1;display:flex;align-items:center;gap:.375rem;margin:-.25rem 0 0;color:var(--muted);font-size:.8125rem}
.field .lock svg{inline-size:.875rem;block-size:.875rem}
.input,input[type=number]{inline-size:100%;min-block-size:44px;padding-inline:var(--s3);border:1px solid var(--control);border-radius:var(--r);background:var(--surface);color:var(--text);font:500 1rem var(--mono);font-variant-numeric:tabular-nums}
input[readonly]{background:var(--bg-2);border-style:dashed}
select{min-block-size:44px;padding-inline:var(--s3) var(--s2);border:1px solid var(--control);border-radius:var(--r);background:var(--surface);color:var(--text);font:inherit;font-size:.9375rem}
input[type=range]{-webkit-appearance:none;appearance:none;inline-size:100%;block-size:var(--thumb);margin:0;background:transparent;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{block-size:var(--bar);border-radius:99px;background:linear-gradient(to right,var(--primary) var(--p),var(--control) var(--p))}
input[type=range]::-moz-range-track{block-size:var(--bar);border-radius:99px;background:var(--control)}
input[type=range]::-moz-range-progress{block-size:var(--bar);border-radius:99px;background:var(--primary)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;inline-size:var(--thumb);block-size:var(--thumb);margin-block-start:calc((var(--bar) - var(--thumb)) / 2);border:2px solid var(--primary);border-radius:50%;background:var(--surface);box-shadow:0 1px 3px rgb(0 0 0 / .25)}
input[type=range]::-moz-range-thumb{box-sizing:border-box;inline-size:var(--thumb);block-size:var(--thumb);border:2px solid var(--primary);border-radius:50%;background:var(--surface)}
input[type=range]:disabled{cursor:not-allowed;opacity:.55}
.check{display:flex;align-items:center;gap:var(--s3);min-block-size:44px;font-size:.9375rem}
.check input{inline-size:1.25rem;block-size:1.25rem;accent-color:var(--primary)}
/* ------------------------------------------------ panels and the instrument screen */
.panel{border:1px solid var(--line);border-radius:var(--r-lg);background:var(--surface);box-shadow:var(--lift)}
.panel-h{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--s2) var(--s3);min-block-size:52px;padding:var(--s2) var(--s4);border-block-end:1px solid var(--line)}
.panel-h h2,.panel-h h3{font-size:.9375rem;font-weight:650;letter-spacing:0}
.panel-b{padding:var(--s4)}
.screen{position:relative;overflow:hidden;background:var(--screen);border-radius:var(--r)}
.screen svg{display:block;inline-size:100%;block-size:auto}
.hud{position:absolute;inset-block-start:var(--s2);color:var(--screen-label);font:500 .75rem var(--mono);font-variant-numeric:tabular-nums}
.hud.s{inset-inline-start:var(--s3)}.hud.e{inset-inline-end:var(--s3)}
.scene .screen{border-radius:calc(var(--r-lg) - 1px) calc(var(--r-lg) - 1px) 0 0}
.playbar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s2) var(--s3);padding:var(--s3) var(--s4)}
.playbar .time{display:flex;flex:1 1 14rem;align-items:center;gap:var(--s3)}
.playbar .time input{--p:31%}
.readout{color:var(--text-2);font:500 .8125rem var(--mono);font-variant-numeric:tabular-nums;white-space:nowrap}
/* ------------------------------------------------ results */
.stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;overflow:hidden;border:1px solid var(--line);border-radius:var(--r);background:var(--line)}
.stat{padding:var(--s3);background:var(--surface-2)}
.stat span{display:block;color:var(--muted);font-size:.75rem;font-weight:600}
.stat b{display:block;margin-block-start:.125rem;color:var(--text);font:650 clamp(1.125rem,1.2vw + .6rem,1.5rem)/1.2 var(--mono);letter-spacing:-.03em}
.stat b small{margin-inline-start:.125rem;color:var(--muted);font-size:.65em;font-weight:500;letter-spacing:0}
.sentence{margin:var(--s3) 0 var(--s2);color:var(--text-2);font-size:.9375rem}
/* ------------------------------------------------ callouts */
.callout{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--s3);margin-block:var(--s4);padding:var(--s3) var(--s4);border:1px solid var(--line);border-radius:var(--r);background:var(--surface)}
.callout svg{inline-size:1.25rem;block-size:1.25rem;margin-block-start:.125rem;color:var(--primary)}
.callout b.t{display:block;margin-block-end:.125rem;font-weight:650}
.callout p{margin:0}
.callout.info{background:var(--tint);border-color:transparent}
.callout.success{background:var(--success-tint);border-color:transparent}.callout.success svg{color:var(--success)}
.callout.warning{background:var(--warning-tint);border-color:transparent}.callout.warning svg,.callout.warning b.t{color:var(--warning)}
.callout.error{background:var(--error-tint);border-color:transparent}.callout.error svg,.callout.error b.t{color:var(--error)}
.callout.theory svg{color:var(--accent)}
/* ------------------------------------------------ home */
.hero{display:grid;gap:var(--s6);align-items:center;padding-block:var(--s7) var(--s4)}
.hero h1{font-size:clamp(2.25rem,3.6vw + .5rem,3.5rem);letter-spacing:-.035em;line-height:1.06}
.hero .lead{max-inline-size:34rem;margin-block:var(--s4) var(--s5);color:var(--text-2);font-size:1.125rem}
.hero .facts{display:flex;flex-wrap:wrap;gap:var(--s2) var(--s4);margin:var(--s5) 0 0;padding:0;list-style:none;color:var(--muted);font-size:.875rem}
.hero .facts li{display:inline-flex;align-items:center;gap:.375rem}
.hero .facts svg{inline-size:1rem;block-size:1rem;color:var(--primary)}
.hero .screen{border:1px solid var(--line);border-radius:var(--r-lg);box-shadow:var(--lift)}
@media(min-width:56rem){.hero{grid-template-columns:1.05fr 1fr}}
.steps{display:grid;gap:1px;margin:0;padding:0;overflow:hidden;border:1px solid var(--line);border-radius:var(--r-lg);background:var(--line);list-style:none}
.step{display:grid;grid-template-columns:auto 1fr;gap:var(--s1) var(--s3);padding:var(--s4);background:var(--surface)}
.step b{grid-row:span 2;font:650 .8125rem var(--mono);padding-block-start:.2rem}
.step strong{font-size:1rem;font-weight:650}
.step span{color:var(--text-2);font-size:.875rem}
@media(min-width:40rem){.steps{grid-template-columns:repeat(2,1fr)}}
@media(min-width:64rem){.steps{grid-template-columns:repeat(4,1fr)}}
.labs{display:grid;gap:var(--s4);margin:0;padding:0;list-style:none}
@media(min-width:48rem){.labs{grid-template-columns:1fr 1fr}}
.labcard{position:relative;display:grid;grid-template-rows:auto 1fr;overflow:hidden;border:1px solid var(--line);border-radius:var(--r-lg);background:var(--surface);box-shadow:var(--lift)}
.labcard .screen{border-radius:0}
.labcard .body{display:grid;gap:var(--s2);align-content:start;padding:var(--s4) var(--s5) var(--s5)}
.labcard h3{font-size:1.375rem;letter-spacing:-.02em}
.labcard h3 a{color:var(--text);text-decoration:none}
.labcard h3 a::after{content:"";position:absolute;inset:0;z-index:1}
.labcard p{margin:0;color:var(--text-2)}
.labcard .foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--s2);margin-block-start:var(--s2)}
.labcard .foot a.theory{position:relative;z-index:2;display:inline-flex;align-items:center;min-block-size:44px;font-size:.9375rem;font-weight:600}
.labcard .go{display:inline-flex;align-items:center;gap:.375rem;color:var(--primary);font-weight:650;white-space:nowrap}
.labcard:hover{border-color:var(--control)}
.labcard:focus-within{outline:2px solid var(--focus);outline-offset:2px}
.labcard h3 a:focus-visible{outline:none}
.teach{display:grid;gap:var(--s4);align-items:center;padding:var(--s5);border:1px solid var(--line);border-radius:var(--r-lg);background:var(--bg-2)}
.teach p{margin:0;color:var(--text-2)}
.teach ul{display:flex;flex-wrap:wrap;gap:var(--s2) var(--s4);margin:var(--s3) 0 0;padding:0;list-style:none;font-size:.9375rem}
.teach li{display:inline-flex;align-items:center;gap:.375rem}
.teach li svg{inline-size:1rem;block-size:1rem;color:var(--primary)}
@media(min-width:48rem){.teach{grid-template-columns:1fr auto}}
/* ------------------------------------------------ lab workspace */
.crumbs{display:flex;flex-wrap:wrap;gap:var(--s2);margin:0 0 var(--s1);padding:0;list-style:none;color:var(--muted);font-size:.8125rem}
.crumbs li+li::before{content:"/";margin-inline-end:var(--s2);color:var(--control)}
.crumbs a{color:var(--muted)}
.labbar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s3) var(--s4);padding-block:var(--s4)}
.labbar .title{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--s1) var(--s3);margin-inline-end:auto}
.labbar h1{font-size:1.625rem}
.labgrid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s4)}
p.readout{white-space:normal}
.labgrid>div{display:grid;gap:var(--s4);align-content:start;min-inline-size:0}
@media(min-width:60rem){.labgrid{grid-template-columns:minmax(0,1.6fr) minmax(20rem,1fr)}}
.phone-tabs{display:block}
@media(min-width:60rem){.phone-tabs{display:none}}
/* On a phone the real lab shows scene, results, then tabs; the graph is behind its tab. */
@media(max-width:59.99rem){.labgrid>div{display:contents}.labgrid .scene{order:1}.labgrid .res{order:2}.labgrid .phone-tabs{order:3}.labgrid .ctl{order:4}.labgrid .plot{order:5}}
.legend{display:flex;flex-wrap:wrap;gap:var(--s1) var(--s4);margin:var(--s2) 0 0;color:var(--text-2);font-size:.8125rem}
.legend span{display:inline-flex;align-items:center;gap:.375rem}
.legend svg{inline-size:1.5rem;block-size:.5rem}
.meta{display:flex;flex-wrap:wrap;gap:var(--s1) var(--s3);margin:0;color:var(--muted);font-size:.875rem}
.plot .panel-b>svg{display:block;inline-size:100%;block-size:auto}
.wide-scene{max-inline-size:52rem}
/* ------------------------------------------------ prediction, challenge, measure */
.grid2{display:grid;gap:var(--s4)}
@media(min-width:48rem){.grid2{grid-template-columns:1fr 1fr}}
.opts{display:grid;gap:var(--s2);margin:var(--s3) 0;padding:0;list-style:none}
.opt{display:flex;align-items:center;gap:var(--s3);min-block-size:48px;padding:var(--s2) var(--s3);border:1px solid var(--control);border-radius:var(--r);background:var(--surface);cursor:pointer}
.opt input{inline-size:1.125rem;block-size:1.125rem;margin:0;accent-color:var(--primary)}
.opt.sel{border-color:var(--primary);background:var(--tint);box-shadow:inset 0 0 0 1px var(--primary);font-weight:600}
.tablewrap{overflow-x:auto;border:1px solid var(--line);border-radius:var(--r)}
table{inline-size:100%;min-inline-size:26rem;border-collapse:collapse;font-variant-numeric:tabular-nums}
th,td{padding:var(--s2) var(--s3);border-block-end:1px solid var(--line);text-align:end}
th{background:var(--surface-2);color:var(--muted);font-size:.75rem;font-weight:650;letter-spacing:.02em}
td{font:400 .9375rem var(--mono)}
th:first-child,td:first-child{text-align:start}
tbody tr:last-child td{border-block-end:0}
/* ------------------------------------------------ theory */
.doc{display:grid;gap:var(--s6)}
@media(min-width:64rem){.doc{grid-template-columns:13rem minmax(0,42rem);justify-content:center}}
.toc{align-self:start;font-size:.875rem}
.toc ol{margin:var(--s2) 0 0;padding:0;list-style:none;border-inline-start:1px solid var(--line)}
.toc a{display:flex;align-items:center;min-block-size:36px;padding-inline:var(--s3);color:var(--text-2);text-decoration:none}
.toc a[aria-current=true]{color:var(--text);font-weight:600;box-shadow:inset 2px 0 0 var(--primary)}
@media(max-width:63.99rem){.toc{display:none}}
.article{font-size:1.0625rem;line-height:1.7}
.article h1{font-size:clamp(2rem,3vw + 1rem,2.75rem);letter-spacing:-.03em;margin-block-end:var(--s3)}
.article .lead{color:var(--text-2);font-size:1.1875rem;line-height:1.55}
.article h2{margin-block:var(--s7) var(--s3);padding-block-start:var(--s5);border-block-start:1px solid var(--line);font-size:1.5rem}
.article h3{margin-block:var(--s5) var(--s2);font-size:1.125rem}
.article ul{padding-inline-start:1.25rem}
.article li{margin-block-end:var(--s1)}
.article .byline{display:flex;flex-wrap:wrap;gap:var(--s2);margin-block:var(--s4) var(--s5)}
.v{font-family:var(--math);font-style:italic;font-size:1.08em}
.formula{position:relative;overflow-x:auto;margin-block:var(--s4);padding:var(--s4) var(--s5);border:1px solid var(--line);border-radius:var(--r);background:var(--surface-2);font:400 1.5rem/1.3 var(--math);text-align:center;direction:ltr}
.formula .n{position:absolute;inset-inline-end:var(--s4);inset-block-start:50%;transform:translateY(-50%);color:var(--muted);font:400 .875rem var(--mono)}
.frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.85em;line-height:1.15}
.frac>span+span{border-block-start:1px solid currentColor}
.sqrt{border-block-start:1px solid currentColor;padding-inline:.15em}
.next{display:grid;gap:var(--s3);margin-block-start:var(--s7);padding:var(--s5);border:1px solid var(--line);border-radius:var(--r-lg);background:var(--surface)}
@media(min-width:40rem){.next{grid-template-columns:1fr auto;align-items:center}}
.next p{margin:0}
/* ------------------------------------------------ teacher */
.builder{display:grid;gap:var(--s4)}
@media(min-width:60rem){.builder{grid-template-columns:minmax(0,1fr) minmax(0,1.2fr)}}
.copy{display:grid;gap:var(--s2)}
@media(min-width:40rem){.copy{grid-template-columns:1fr auto}}
.preview{display:grid;place-items:center;min-block-size:10rem;border:1px dashed var(--control);border-radius:var(--r);color:var(--muted)}
/* ------------------------------------------------ projector */
.proj{padding:var(--s5);border:1px solid var(--line);border-radius:var(--r-lg);background:var(--bg);font-size:clamp(1.125rem,1.8vw + .5rem,1.75rem)}
.proj .big{margin-block:var(--s4);font-weight:650;letter-spacing:-.01em}
.proj .keys{display:flex;flex-wrap:wrap;gap:var(--s2) var(--s5);margin:0;color:var(--text-2);font-size:.6em}
kbd{padding:0 .4em;border:1px solid var(--control);border-block-end-width:2px;border-radius:6px;background:var(--surface);color:var(--text);font-size:.9em;font-weight:600}
/* ------------------------------------------------ footer */
.foot-site{margin-block-start:var(--s8);border-block-start:1px solid var(--line);background:var(--bg-2)}
.foot-site .wrap{display:grid;gap:var(--s4);padding-block:var(--s5)}
@media(min-width:48rem){.foot-site .wrap{grid-template-columns:1fr auto;align-items:start}}
.foot-site p{margin:0;color:var(--text-2);font-size:.875rem}
.foot-site ul{display:flex;flex-wrap:wrap;gap:0 var(--s4);margin:0;padding:0;list-style:none;font-size:.875rem}
.foot-site a{display:inline-flex;align-items:center;min-block-size:36px}
.foot-site .draft{display:inline-flex;align-items:center;gap:.375rem;margin-block-start:var(--s2);color:var(--warning);font-weight:600}
@media(prefers-reduced-motion:no-preference){.btn,.nav a,.tab,.opt,.labcard,.seg span{transition:border-color .15s,box-shadow .15s}}
"""

# ------------------------------------------------------------------ icons (stroke icons, 24 grid)
def icon(d, cls=""):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"{cls}>{d}</svg>'


I_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg>'
I_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z" fill="currentColor"/></svg>'
I_RESET = icon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>')
I_PROJ = icon('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>')
I_BOOK = icon('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>')
I_ARROW = icon('<path d="M5 12h14M13 6l6 6-6 6"/>')
I_CHECK = icon('<path d="M20 6 9 17l-5-5"/>')
I_INFO = icon('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>')
I_WARN = icon('<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>')
I_X = icon('<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>')
I_LOCK = icon('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')
I_LINK = icon('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')
I_OFFLINE = icon('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>')
I_PHONE = icon('<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>')
I_OPEN = icon('<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/><path d="M3 12h18M12 3c2.5 2.7 2.5 15.3 0 18M12 3c-2.5 2.7-2.5 15.3 0 18"/>')
I_FLAG = icon('<path d="M5 21V4h11l-1.5 4L16 12H5"/>')

BRAND = (
    '<svg viewBox="0 0 28 28" aria-hidden="true"><rect width="28" height="28" rx="7" fill="var(--primary)"/>'
    '<path d="M5.5 21Q12 2 21.5 21" fill="none" stroke="var(--on-primary)" stroke-width="2.2" stroke-linecap="round"/>'
    '<circle cx="16.6" cy="10.4" r="2.6" fill="var(--on-primary)"/></svg>'
)


# ------------------------------------------------------------------ scenes (SVG stand-ins for the canvas)
def glow(d, color, width=3, extra=""):
    return (
        f'<path d="{d}" fill="none" stroke="var({color})" stroke-opacity=".12" stroke-width="{width * 4.5}" stroke-linecap="round"/>'
        f'<path d="{d}" fill="none" stroke="var({color})" stroke-opacity=".28" stroke-width="{width * 2.2}" stroke-linecap="round"/>'
        f'<path d="{d}" fill="none" stroke="var({color})" stroke-width="{width}" stroke-linecap="round"{extra}/>'
    )


def grid(x0, x1, y0, y1, step):
    xs = "".join(f"M{x} {y0}V{y1}" for x in range(x0, x1 + 1, step))
    ys = "".join(f"M{x0} {y}H{x1}" for y in range(y0, y1 + 1, step))
    return f'<path d="{xs}{ys}" stroke="var(--screen-grid)" stroke-width="1"/>'


HERO_SVG = (
    '<svg viewBox="0 0 480 280" role="img" aria-label="A ball flying in an arc beside a swinging pendulum">'
    + grid(0, 480, 0, 280, 40)
    + '<path d="M24 230H456" stroke="var(--ground)" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M40 230Q180 -10 320 230" fill="none" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/>'
    + glow("M40 230Q110 110 138 121", "--trace-a", 3)
    + '<path d="M138 121L172 103" stroke="var(--trace-b)" stroke-width="3" stroke-linecap="round"/><path d="M164 98L173 103L167 111" fill="none" stroke="var(--trace-b)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<circle cx="138" cy="121" r="9" fill="var(--bob)"/><circle cx="138" cy="121" r="14" fill="none" stroke="var(--trace-a)" stroke-width="2"/>'
    + '<path d="M400 40V214" stroke="var(--screen-label)" stroke-width="1.5" stroke-dasharray="2 5" opacity=".6"/>'
    + '<path d="M343.8 179A150 150 0 0 0 456.2 179" fill="none" stroke="var(--trace-a)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" opacity=".55"/>'
    + '<path d="M400 40L353.6 182.7" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="5 5" stroke-linecap="round"/>'
    + '<circle cx="353.6" cy="182.7" r="12" fill="none" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="3 3"/>'
    + '<path d="M400 40L343.8 179" stroke="var(--trace-a)" stroke-width="3" stroke-linecap="round"/>'
    + '<path d="M400 90A50 50 0 0 1 381.3 86.4" fill="none" stroke="var(--screen-label)" stroke-width="1.5"/>'
    + '<text x="385" y="110" fill="var(--screen-label)" font-size="13" font-family="Georgia,serif" font-style="italic">θ</text>'
    + '<circle cx="400" cy="40" r="5" fill="var(--screen-label)"/><circle cx="343.8" cy="179" r="13" fill="var(--bob)"/>'
    + "</svg>"
)

THUMB_PROJ = (
    '<svg viewBox="0 0 320 150" aria-hidden="true">' + grid(0, 320, 0, 150, 32)
    + '<path d="M16 128H304" stroke="var(--ground)" stroke-width="3" stroke-linecap="round"/>'
    + glow("M36 128Q150 -40 264 128", "--trace-a", 3)
    + '<circle cx="207" cy="64" r="8" fill="var(--bob)"/></svg>'
)
THUMB_PEND = (
    '<svg viewBox="0 0 320 150" aria-hidden="true">' + grid(0, 320, 0, 150, 32)
    + '<path d="M160 14V140" stroke="var(--screen-label)" stroke-width="1.2" stroke-dasharray="2 5" opacity=".6"/>'
    + '<path d="M160 14L196 116" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="5 5"/><circle cx="196" cy="116" r="10" fill="none" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="3 3"/>'
    + '<path d="M160 14L118 113" stroke="var(--trace-a)" stroke-width="3" stroke-linecap="round"/>'
    + '<circle cx="160" cy="14" r="4" fill="var(--screen-label)"/><circle cx="118" cy="113" r="11" fill="var(--bob)"/></svg>'
)

SCENE_PEND = (
    '<svg viewBox="0 0 640 250" role="img" aria-label="Pendulum, length 1 metre, at minus 29.5 degrees">'
    + grid(0, 640, 10, 250, 40)
    + '<path d="M320 24V232" stroke="var(--screen-label)" stroke-width="1.2" stroke-dasharray="2 5" opacity=".6"/>'
    + '<path d="M220 197.2A200 200 0 0 0 420 197.2" fill="none" stroke="var(--trace-a)" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round" opacity=".55"/>'
    + '<path d="M320 24L225.5 200.3" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="6 5"/>'
    + '<circle cx="225.5" cy="200.3" r="15" fill="none" stroke="var(--trace-b)" stroke-width="2" stroke-dasharray="3 3"/>'
    + '<path d="M320 24L221.5 198.1" stroke="var(--trace-a)" stroke-width="3.5" stroke-linecap="round"/>'
    + '<path d="M320 64A40 40 0 0 1 300.3 58.8" fill="none" stroke="var(--screen-label)" stroke-width="1.5"/>'
    + '<text x="296" y="84" fill="var(--screen-label)" font-size="14" font-family="Georgia,serif" font-style="italic">θ</text>'
    + '<circle cx="320" cy="24" r="5" fill="var(--screen-label)"/><circle cx="221.5" cy="198.1" r="13" fill="var(--bob)"/>'
    + "</svg>"
)


def projectile_scene(big=False):
    xt = "".join(
        f'<text x="{56 + 70 * i}" y="228" text-anchor="middle">{10 * i}</text>' for i in range(8)
    )
    yt = "".join(f'<text x="46" y="{214 - 35 * i}" text-anchor="end">{5 * i}</text>' for i in range(1, 5))
    gx = "".join(f"M{56 + 70 * i} 40V210" for i in range(8))
    gy = "".join(f"M56 {210 - 35 * i}H606" for i in range(1, 5))
    return (
        '<svg viewBox="0 0 640 250" role="img" aria-label="Projectile at 54 metres of 63.7, still in the air">'
        f'<path d="{gx}{gy}" stroke="var(--screen-grid)" stroke-width="1"/>'
        f'<g fill="var(--screen-label)" font-size="11" font-family="ui-monospace,Consolas,monospace" opacity=".85">{xt}{yt}<text x="606" y="242" text-anchor="end">x (m)</text></g>'
        '<path d="M56 210H606" stroke="var(--ground)" stroke-width="3" stroke-linecap="round"/>'
        '<path d="M435.1 153.4Q470 177 502 210" fill="none" stroke="var(--trace-a)" stroke-width="2" stroke-dasharray="2 6" stroke-linecap="round" opacity=".55"/>'
        + glow("M56 210Q245.6 21.3 435.1 153.4", "--trace-a", 3)
        + '<path d="M279 99V210" stroke="var(--screen-label)" stroke-width="1" stroke-dasharray="3 4" opacity=".5"/>'
        '<text x="285" y="94" fill="var(--screen-label)" font-size="11" font-family="ui-monospace,Consolas,monospace">15.9 m</text>'
        '<path d="M435.1 153.4L471 178.6" stroke="var(--trace-b)" stroke-width="3" stroke-linecap="round"/><path d="M461.5 180L471.5 179L468 169.5" fill="none" stroke="var(--trace-b)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
        '<circle cx="435.1" cy="153.4" r="9" fill="var(--bob)"/><circle cx="435.1" cy="153.4" r="14" fill="none" stroke="var(--trace-a)" stroke-width="2"/>'
        "</svg>"
    )


def plot():
    x0, x1, y0, ymid = 52, 620, 20, 100
    pxs = (x1 - x0) / 10.0
    amp = 75

    def wave(period, phase_amp=1.0):
        pts = []
        for i in range(0, 285):
            t = i * 10 / 284
            pts.append(f"{x0 + t * pxs:.1f} {ymid - amp * math.cos(2 * math.pi * t / period):.1f}")
        return "M" + "L".join(pts)

    gy = "".join(f"M{x0} {y}H{x1}" for y in (25, 62.5, 100, 137.5, 175))
    gx = "".join(f"M{x0 + i * 2 * pxs:.1f} 20V180" for i in range(6))
    xl = "".join(f'<text x="{x0 + i * 2 * pxs:.1f}" y="198" text-anchor="middle">{2 * i}</text>' for i in range(6))
    cx = x0 + 3.12 * pxs
    return (
        '<svg viewBox="0 0 640 214" role="img" aria-label="Angle against time for 10 seconds: exact solid, small angle dashed, slowly drifting apart">'
        f'<path d="{gx}{gy}" stroke="var(--line)" stroke-width="1"/>'
        f'<path d="M{x0} 100H{x1}" stroke="var(--control)" stroke-width="1"/>'
        f'<g fill="var(--muted)" font-size="11" font-family="ui-monospace,Consolas,monospace"><text x="44" y="29" text-anchor="end">30</text><text x="44" y="104" text-anchor="end">0</text><text x="44" y="179" text-anchor="end">−30</text>{xl}<text x="{x1}" y="212" text-anchor="end">t (s)</text><text x="8" y="14">θ (°)</text></g>'
        f'<path d="{wave(2.006)}" fill="none" stroke="var(--plot-b)" stroke-width="2" stroke-dasharray="7 5"/>'
        f'<path d="{wave(2.041)}" fill="none" stroke="var(--plot-a)" stroke-width="2.5" stroke-linejoin="round"/>'
        f'<path d="M{cx:.1f} 20V180" stroke="var(--plot-cursor)" stroke-width="1.5"/>'
        "</svg>"
    )


LEGEND = (
    '<p class="legend">'
    '<span><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4H24" stroke="var(--plot-a)" stroke-width="2.5"/></svg>Exact, RK4 (solid)</span>'
    '<span><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4H24" stroke="var(--plot-b)" stroke-width="2" stroke-dasharray="6 4"/></svg>Small angle (dashed)</span>'
    "</p>"
)


# ------------------------------------------------------------------ page
def seg(name, items, checked):
    out = []
    for i, label in enumerate(items):
        mark = '<i class="adv" aria-hidden="true"></i>' if label == "Advanced" else ""
        c = " checked" if i == checked else ""
        out.append(f'<label><input type="radio" name="{name}"{c}><span>{mark}{label}</span></label>')
    return "".join(out)


BODY = f"""
<header class="top"><div class="wrap">
 <a class="brand" href="#home">{BRAND}PhysicsLab</a>
 <nav class="nav" aria-label="Main"><a href="#home" aria-current="page">Home</a><a href="#lab">Projectile lab</a><a href="#lab">Pendulum lab</a><a href="#theory">Theory</a><a href="#teacher">For teachers</a><a href="#about">About</a></nav>
 <div class="theme" aria-label="Proposal only: force a theme"><a href="?theme=light">Light</a><a href="?theme=dark">Dark</a><a href="?">Device</a></div>
</div></header>

<main class="wrap">
<p class="note"><b>__NAME__</b>: __BLURB__ This is a design proposal, not the site. The dashed controls in the header (Light, Dark, Device) exist only here.</p>

<section id="home" class="hero" aria-labelledby="h-home">
 <div>
  <span class="eyebrow">Free · open source · works offline</span>
  <h1 id="h-home">Run it. Measure it.<br>Explain it.</h1>
  <p class="lead">A virtual physics lab for secondary school students: projectile motion and the simple pendulum, with predictions, measurement tasks and the theory behind them.</p>
  <div class="row"><a class="btn primary lg" href="#lab">Open projectile lab {I_ARROW}</a><a class="btn lg" href="#lab">Open pendulum lab</a></div>
  <ul class="facts"><li>{I_PHONE}Made for low-cost phones</li><li>{I_OFFLINE}Works without a connection</li><li>{I_OPEN}No account, no cookies</li></ul>
 </div>
 <div class="screen">{HERO_SVG}<span class="hud s">t = 1.24 s</span></div>
</section>

<section class="section" aria-labelledby="h-steps">
 <div class="section-h"><div><span class="eyebrow">How a lesson goes</span><h2 id="h-steps">Four steps, every experiment</h2></div></div>
 <ol class="steps">
  <li class="step"><b>01</b><strong>Predict</strong><span>Commit to an answer first.</span></li>
  <li class="step"><b>02</b><strong>Run</strong><span>Change a value and watch.</span></li>
  <li class="step"><b>03</b><strong>Measure</strong><span>Read it off, with noise.</span></li>
  <li class="step"><b>04</b><strong>Explain</strong><span>Match it to the theory.</span></li>
 </ol>
</section>

<section class="section" aria-labelledby="h-labs">
 <div class="section-h"><div><span class="eyebrow">Labs</span><h2 id="h-labs">Choose an experiment</h2><p>Each lab has guided, free and measure modes, and a theory page you can read offline.</p></div></div>
 <ul class="labs">
  <li class="labcard"><div class="screen">{THUMB_PROJ}</div><div class="body">
   <span class="eyebrow">Mechanics · motion in two dimensions</span>
   <h3><a href="#lab">Projectile motion</a></h3>
   <p>Launch from any height and find the range, the peak and the time of flight.</p>
   <ul class="chips"><li class="chip"><i></i>Guided</li><li class="chip"><i></i>Free</li><li class="chip"><i></i>Measure</li><li class="chip"><i></i>Challenges</li></ul>
   <div class="foot"><span class="go">Open lab {I_ARROW}</span><a class="theory" href="#theory">Theory</a></div>
  </div></li>
  <li class="labcard"><div class="screen">{THUMB_PEND}</div><div class="body">
   <span class="eyebrow">Mechanics · oscillations</span>
   <h3><a href="#lab">Simple pendulum</a></h3>
   <p>Time the swings, then test how the period depends on length and amplitude.</p>
   <ul class="chips"><li class="chip"><i></i>Guided</li><li class="chip"><i></i>Free</li><li class="chip accent"><i></i>Advanced</li><li class="chip"><i></i>Measure</li></ul>
   <div class="foot"><span class="go">Open lab {I_ARROW}</span><a class="theory" href="#theory">Theory</a></div>
  </div></li>
 </ul>
</section>

<section class="section"><div class="teach">
 <div><span class="eyebrow">For teachers</span><h2>Set up a lesson in a minute</h2>
 <ul><li>{I_LINK}Assignment links with locked values</li><li>{I_PROJ}Projector view with keyboard control</li><li>{I_BOOK}Embed a lab in your own page</li></ul></div>
 <a class="btn" href="#teacher">Make an assignment link {I_ARROW}</a>
</div></section>

<div class="divider" id="lab"><span>Lab page · pendulum, guided mode</span></div>

<div class="labbar">
 <div class="title"><div><ol class="crumbs"><li><a href="#home">Labs</a></li><li>Simple pendulum</li></ol><h1>Simple pendulum</h1></div></div>
 <div class="seg" role="radiogroup" aria-label="Mode">{seg("mode__ID__", ["Guided", "Free", "Advanced", "Measure"], 0)}</div>
 <div class="row"><a class="btn quiet" href="#theory">{I_BOOK}Theory</a><button class="btn" type="button">{I_PROJ}Projector</button></div>
</div>
<div class="labgrid">
 <div>
  <section class="panel scene" aria-label="Scene">
   <div class="screen">{SCENE_PEND}<span class="hud s">L = 1.00 m</span><span class="hud e">t = 3.12 s</span></div>
   <div class="playbar"><button class="btn primary" type="button">{I_PAUSE}Pause</button><button class="btn" type="button">{I_RESET}Reset</button>
    <span class="row"><label class="readout" for="sp__ID__">Speed</label><select id="sp__ID__"><option>1×</option></select></span>
    <div class="time"><input type="range" aria-label="Time" style="--p:31%"><span class="readout">3.12 / 10.20 s</span></div></div>
  </section>
  <section class="panel plot" aria-labelledby="g__ID__">
   <div class="panel-h"><h2 id="g__ID__">Angle against time</h2><button class="btn quiet" type="button">View as table</button></div>
   <div class="panel-b">{plot()}{LEGEND}</div>
  </section>
 </div>
 <div>
  <section class="panel res" aria-labelledby="r__ID__">
   <div class="panel-h"><h2 id="r__ID__">Results</h2><span class="readout">ratio 1.0174</span></div>
   <div class="panel-b">
    <div class="stats"><div class="stat"><span>Exact period</span><b>2.041<small>s</small></b></div><div class="stat"><span>Small-angle period</span><b>2.006<small>s</small></b></div><div class="stat"><span>Difference</span><b>1.74<small>%</small></b></div></div>
    <p class="sentence">The exact period is 1.74% longer than the small-angle formula gives.</p>
    <p class="readout" style="margin:0">t = 3.12 s · solid θ = −29.5° · dashed θ = −28.2°</p>
   </div>
  </section>
  <div class="phone-tabs"><div class="tabs" role="tablist" aria-label="Phone tabs"><button class="tab" role="tab" aria-selected="true">Controls</button><button class="tab" role="tab" aria-selected="false">Graph</button><button class="tab" role="tab" aria-selected="false">Data</button></div></div>
  <section class="panel ctl" aria-labelledby="c__ID__">
   <div class="panel-h"><h2 id="c__ID__">Controls</h2><span class="chip">Guided</span></div>
   <div class="panel-b">
    <div class="field"><label for="l__ID__">Length <span class="u">(m)</span></label><input id="l__ID__" type="number" value="1"><input type="range" aria-label="Length" style="--p:30%"></div>
    <div class="field"><label for="a__ID__">Amplitude <span class="u">(degrees)</span></label><input id="a__ID__" type="number" value="30"><input type="range" aria-label="Amplitude" style="--p:33%"></div>
    <p class="meta"><span>Gravity 9.81 m/s²</span><span>No damping</span><span>5 periods</span></p>
   </div>
   <div class="panel-h" style="border-block:1px solid var(--line);border-block-end:0"><span class="small muted">Guess first, then run it.</span><button class="btn primary" type="button">Start a prediction</button></div>
  </section>
 </div>
</div>

<div class="divider"><span>Projectile scene · its own colours stay; trajectory, peak and velocity lead</span></div>
<div class="wide-scene"><section class="panel scene" aria-label="Projectile scene">
 <div class="screen">{projectile_scene()}<span class="hud s">y (m)</span><span class="hud e">v = 21.8 m/s</span></div>
 <div class="playbar"><button class="btn primary" type="button">{I_PLAY}Launch</button><button class="btn" type="button">{I_RESET}Reset</button><button class="btn" type="button">{I_FLAG}Challenges</button>
  <div class="time"><input type="range" aria-label="Time" style="--p:85%"><span class="readout">3.06 / 3.60 s</span></div></div>
</section>
<div class="stats" style="margin-block-start:var(--s4)"><div class="stat"><span>Range</span><b>63.7<small>m</small></b></div><div class="stat"><span>Flight time</span><b>3.60<small>s</small></b></div><div class="stat"><span>Max height</span><b>15.9<small>m</small></b></div></div></div>

<div class="divider" id="parts"><span>Parts</span></div>
<div class="grid2">
 <section class="panel"><div class="panel-h"><h2>Buttons and switches</h2></div><div class="panel-b">
  <div class="row"><button class="btn primary" type="button">{I_PLAY}Play</button><button class="btn" type="button">{I_RESET}Reset</button><button class="btn quiet" type="button">View as table</button><button class="btn" type="button" disabled>Disabled</button></div>
  <h3 style="margin-block:var(--s5) var(--s2)">Mode switch</h3>
  <div class="seg" role="radiogroup" aria-label="Mode">{seg("m2__ID__", ["Guided", "Free", "Advanced", "Measure"], 2)}</div>
  <h3 style="margin-block:var(--s5) var(--s2)">Tabs (phone)</h3>
  <div class="tabs" role="tablist"><button class="tab" role="tab" aria-selected="false">Controls</button><button class="tab" role="tab" aria-selected="true">Graph</button><button class="tab" role="tab" aria-selected="false">Data</button></div>
 </div></section>
 <section class="panel"><div class="panel-h"><h2>Inputs</h2></div><div class="panel-b">
  <div class="field"><label for="s__ID__">Launch speed <span class="u">(m/s)</span></label><input id="s__ID__" type="number" value="25"><input type="range" aria-label="Launch speed" style="--p:45%"></div>
  <div class="field"><label for="k__ID__">Angle <span class="u">(degrees)</span></label><input id="k__ID__" type="number" value="45" readonly><input type="range" aria-label="Angle" style="--p:50%" disabled><p class="lock">{I_LOCK}Set by your teacher</p></div>
  <label class="check"><input type="checkbox" checked>Show the small-angle line (dashed)</label>
 </div></section>
</div>
<div class="grid2" style="margin-block-start:var(--s4)">
 <div>
  <div class="callout info">{I_INFO}<div><b class="t">Note</b><p>Locks are a convenience for setting up a class, not a test: a student can change the link.</p></div></div>
  <div class="callout success">{I_CHECK}<div><b class="t">Right</b><p>On level ground the range is largest at 45°.</p></div></div>
  <div class="callout warning">{I_WARN}<div><b class="t">Not yet</b><p>Your ball landed 36.4 m away. The target is 40 m.</p></div></div>
  <div class="callout error">{I_X}<div><b class="t">Could not copy</b><p>Select the link and copy it yourself.</p></div></div>
 </div>
 <section class="panel"><div class="panel-h"><h2>Prediction</h2><span class="chip">Question 2 of 4</span></div><div class="panel-b">
  <h3>Which launch angle gives the longest range?</h3>
  <p class="small muted">Launched from level ground at 25 m/s. Choose before you watch.</p>
  <ul class="opts"><li><label class="opt"><input type="radio" name="q__ID__">30°</label></li><li><label class="opt sel"><input type="radio" name="q__ID__" checked>45°</label></li><li><label class="opt"><input type="radio" name="q__ID__">60°</label></li></ul>
  <button class="btn primary" type="button">Lock in my answer</button>
 </div></section>
</div>
<section class="panel" style="margin-block-start:var(--s4)"><div class="panel-h"><h2>Measure: your readings</h2><div class="row"><button class="btn" type="button">Add reading</button><button class="btn primary" type="button">Fit a line</button></div></div><div class="panel-b">
 <div class="tablewrap"><table><thead><tr><th>#</th><th>L (m)</th><th>t, 10 swings (s)</th><th>T (s)</th><th>T² (s²)</th></tr></thead><tbody>
  <tr><td>1</td><td>0.300</td><td>11.04</td><td>1.104</td><td>1.219</td></tr>
  <tr><td>2</td><td>0.600</td><td>15.51</td><td>1.551</td><td>2.406</td></tr>
  <tr><td>3</td><td>1.000</td><td>20.09</td><td>2.009</td><td>4.036</td></tr>
  <tr><td>4</td><td>1.500</td><td>24.55</td><td>2.455</td><td>6.027</td></tr></tbody></table></div>
 <div class="callout info" style="margin-block-end:0">{I_INFO}<div><b class="t">Your fit</b><p class="mono">slope 4.02 s²/m · g = 4π² / slope = 9.82 m/s²</p></div></div>
</div></section>

<div class="divider" id="theory"><span>Theory page</span></div>
<div class="doc">
 <nav class="toc" aria-label="On this page"><span class="eyebrow" style="color:var(--muted)">On this page</span><ol>
  <li><a href="#theory">The question</a></li><li><a href="#theory">Assumptions</a></li><li><a href="#theory" aria-current="true">Derivation</a></li><li><a href="#theory">Worked example</a></li><li><a href="#theory">Common misconceptions</a></li><li><a href="#theory">Try it in the lab</a></li></ol></nav>
 <article class="article">
  <ol class="crumbs"><li><a href="#home">Labs</a></li><li><a href="#lab">Simple pendulum</a></li><li>Theory</li></ol>
  <span class="eyebrow">Theory</span>
  <h1>Simple pendulum: the theory</h1>
  <p class="lead">A weight swings on the end of a rod. How long does one swing take? What can change that time, and what cannot?</p>
  <div class="byline"><span class="chip"><i style="background:var(--warning)"></i>Draft, not independently reviewed</span></div>
  <div class="callout theory">{I_INFO}<div><b class="t">Assumptions</b><p>The bob is a point and the rod has no mass. It swings in one plane, is released from rest, and there is no friction and no air resistance.</p></div></div>
  <h2>Derivation</h2>
  <h3>4. The small-angle approximation</h3>
  <p>The equation above has no simple solution, because of the sine. For a small angle in radians, sin <span class="v">θ</span> is nearly equal to <span class="v">θ</span>:</p>
  <div class="formula" role="math" aria-label="theta double dot equals minus g over L times theta"><span class="v">θ̈</span> = −<span class="frac"><span class="v">g</span><span class="v">L</span></span> <span class="v">θ</span><span class="n">(4)</span></div>
  <h3>5. The period</h3>
  <p>One full swing, there and back, ends when the cosine has turned through a full circle. So the period of a small swing is:</p>
  <div class="formula" role="math" aria-label="T zero equals 2 pi root L over g"><span class="v">T</span>₀ = 2π √<span class="sqrt"><span class="frac"><span class="v">L</span><span class="v">g</span></span></span><span class="n">(5)</span></div>
  <p>A longer pendulum is slower. Four times the length gives twice the period.</p>
  <div class="callout warning">{I_WARN}<div><b class="t">Common misconception</b><p>A heavier bob does not swing faster. The mass cancels out of the equation of motion.</p></div></div>
  <div class="next"><div><span class="eyebrow">Try it in the lab</span><p>Set the amplitude to 60° and compare the two periods.</p></div><a class="btn primary" href="#lab">Open pendulum lab {I_ARROW}</a></div>
 </article>
</div>

<div class="divider" id="teacher"><span>Teacher page</span></div>
<div class="labbar" style="padding-block-start:0"><div class="title"><div><span class="eyebrow">For teachers</span><h1>Assignment links</h1></div></div></div>
<p class="muted" style="max-inline-size:44rem">Choose a lab and a starting setup, then copy a link or a piece of HTML for your students. Nothing is stored.</p>
<div class="builder">
 <section class="panel"><div class="panel-h"><h2>1. Set up</h2></div><div class="panel-b">
  <div class="seg" role="radiogroup" aria-label="Lab" style="margin-block-end:var(--s4)">{seg("t__ID__", ["Projectile motion", "Simple pendulum"], 0)}</div>
  <div class="field"><label for="tv__ID__">Launch speed <span class="u">(m/s)</span></label><input id="tv__ID__" type="number" value="25"></div>
  <label class="check"><input type="checkbox" checked>Lock this value</label>
  <div class="callout info" style="margin-block-end:0">{I_INFO}<div><p>Locks are for convenience, not assessment.</p></div></div>
 </div></section>
 <section class="panel"><div class="panel-h"><h2>2. Share</h2></div><div class="panel-b">
  <label class="small muted" for="lk__ID__">Link for students</label>
  <div class="copy" style="margin-block:var(--s1) var(--s4)"><input id="lk__ID__" class="input" readonly value="/lab/projectile/?mode=free&amp;speedMps=25&amp;lock=speedMps"><button class="btn primary" type="button">{I_LINK}Copy link</button></div>
  <div class="preview">Preview of the lab</div>
 </div></section>
</div>

<div class="divider"><span>Projector view</span></div>
<div class="proj">
 <div class="row" style="justify-content:space-between"><b>Simple pendulum</b><button class="btn" type="button">Exit projector view</button></div>
 <div class="screen" style="margin-block-start:var(--s4)">{SCENE_PEND}</div>
 <p class="big">Exact period 2.041 s, small-angle period 2.006 s: the exact period is 1.74% longer.</p>
 <p class="keys"><span><kbd>Space</kbd> Play or pause</span><span><kbd>R</kbd> Reset</span><span><kbd>←</kbd> <kbd>→</kbd> Change</span><span><kbd>↑</kbd> <kbd>↓</kbd> Choose</span><span><kbd>Esc</kbd> Exit</span></p>
</div>
</main>

<footer class="foot-site" id="about"><div class="wrap">
 <div><a class="brand" href="#home">{BRAND}PhysicsLab</a>
 <p>Code: MIT licence. Original content: CC BY 4.0. Third-party material keeps its own licence.</p>
 <p class="draft">{I_WARN}<span>Draft: the physics content has not yet had an outside review.</span></p></div>
 <ul><li><a href="#about">About</a></li><li><a href="#teacher">For teachers</a></li><li><a href="#about">Repository</a></li></ul>
</div></footer>
<script>/* proposal only: ?theme=light or ?theme=dark forces a theme */(function(){{var m=location.search.match(/theme=(light|dark)/);if(m)document.documentElement.setAttribute("data-theme",m[1])}})()</script>
"""


def vars_block(p):
    return ";".join(f"--{k.replace('_', '-')}:{v}" for k, v in p.items())


def build(key):
    name, blurb = TITLES[key]
    light, dark = PAL[key]["light"], PAL[key]["dark"]
    theme_css = (
        f":root{{{vars_block(light)};color-scheme:light}}"
        f"@media(prefers-color-scheme:dark){{:root:not([data-theme=light]){{{vars_block(dark)};color-scheme:dark}}}}"
        f":root[data-theme=dark]{{{vars_block(dark)};color-scheme:dark}}"
        f":root[data-theme=light]{{{vars_block(light)};color-scheme:light}}"
    )
    css = theme_css + BASE_CSS + DIRECTION_CSS[key]
    body = BODY.replace("__NAME__", name).replace("__BLURB__", blurb).replace("__ID__", key[:2])
    # The thumb sits where the fill ends: each mock slider's value is its --p.
    body = re.sub(r'<input type="range" ([^>]*?)style="--p:(\d+)%"', r'<input type="range" value="\2" \1style="--p:\2%"', body)
    html = (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        f"<title>PhysicsLab design proposal: {name}</title><style>{css}</style></head><body>{body}</body></html>"
    )
    (HERE / f"{key}.html").write_text(html, encoding="utf-8")
    return len(gzip.compress(css.encode(), 9))


PAIRS = [
    ("text / page", "text", "bg", 4.5), ("text / card", "text", "surface", 4.5), ("text / sunken", "text", "bg_2", 4.5),
    ("secondary text / card", "text_2", "surface", 4.5), ("secondary text / sunken", "text_2", "bg_2", 4.5),
    ("muted / page", "muted", "bg", 4.5), ("muted / card", "muted", "surface", 4.5), ("muted / raised card", "muted", "surface_2", 4.5),
    ("muted / sunken", "muted", "bg_2", 4.5),
    ("primary / page", "primary", "bg", 4.5), ("primary / card", "primary", "surface", 4.5), ("primary / tint", "primary", "tint", 4.5),
    ("text / tint", "text", "tint", 4.5), ("text on primary", "on_primary", "primary", 4.5), ("text on primary hover", "on_primary", "primary_hover", 4.5),
    ("accent / page", "accent", "bg", 4.5), ("accent / card", "accent", "surface", 4.5),
    ("control edge / page", "control", "bg", 3.0), ("control edge / card", "control", "surface", 3.0), ("control edge / sunken", "control", "bg_2", 3.0),
    ("focus ring / page", "focus", "bg", 3.0), ("focus ring / card", "focus", "surface", 3.0),
    ("success / its tint", "success", "success_tint", 4.5), ("warning / its tint", "warning", "warning_tint", 4.5),
    ("error / its tint", "error", "error_tint", 4.5), ("warning / page", "warning", "bg_2", 4.5),
    ("graph line A / card", "plot_a", "surface", 3.0), ("graph line B / card", "plot_b", "surface", 3.0), ("graph cursor / card", "plot_cursor", "surface", 3.0),
    ("screen label / screen", "screen_label", "screen", 4.5), ("screen label / screen glow", "screen_label", "screen_2", 4.5),
    ("trace A / screen", "trace_a", "screen", 3.0), ("trace B / screen", "trace_b", "screen", 3.0), ("bob / screen", "bob", "screen", 3.0),
    ("ground / screen", "ground", "screen", 3.0),
]


def contrast_table():
    lines = [
        "# Contrast, Phase 5G proposals (computed, WCAG formula)", "",
        "Needs: text 4.5, control edges, focus ring and graph marks 3. Every cell passes or `build.py` fails.", "",
    ]
    failures = []
    for key in PAL:
        lines += [f"## {TITLES[key][0]}", "", "| Pair | Needs | Light | Dark |", "|---|---|---|---|"]
        for label, a, b, need in PAIRS:
            r = []
            for theme in ("light", "dark"):
                v = ratio(PAL[key][theme][a], PAL[key][theme][b])
                if v < need:
                    failures.append(f"{key} {theme} {label}: {v:.2f} < {need}")
                r.append(f"{v:.1f}")
            lines.append(f"| {label} | {need} | {r[0]} | {r[1]} |")
        lines.append("")
    if failures:
        raise SystemExit("Contrast failures:\n" + "\n".join(failures))
    (HERE / "contrast.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    contrast_table()
    for key in PAL:
        print(f"{key}.html: proposal CSS {build(key)} bytes gzip")
