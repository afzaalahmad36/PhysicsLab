"""Builds directions.html: three visual directions, light and dark, as static mock-ups.

Run: python -I docs/design/mocks/make-mock.py  (then open directions.html, or see directions.png).
The mock is for choosing a direction only. It is not part of the site.
"""
from pathlib import Path

PALETTES = {
    "d1": {  # clean and academic
        "light": dict(bg="#ffffff", surface="#f4f6f9", text="#1b1f27", muted="#4b5563", border="#7d8798", accent="#0b57a4", on="#ffffff", s2="#9a4400", tint="#f4f6f9"),
        "dark": dict(bg="#0f1419", surface="#19202a", text="#e6eaf0", muted="#a3adbb", border="#6b7789", accent="#7ab8f5", on="#0f1419", s2="#f2a65a", tint="#19202a"),
    },
    "d2": {  # friendly and colourful
        "light": dict(bg="#fff8ec", surface="#ffffff", text="#20182f", muted="#524a68", border="#8678b0", accent="#5a3fd1", on="#ffffff", s2="#b93c0a", tint="#efeaff"),
        "dark": dict(bg="#17122a", surface="#221b3c", text="#f1ecff", muted="#b8aee0", border="#7d70b0", accent="#a99bff", on="#17122a", s2="#ffa86b", tint="#2c2350"),
    },
    "d3": {  # hybrid
        "light": dict(bg="#ffffff", surface="#f1f5fa", text="#17202e", muted="#445064", border="#7a8aa3", accent="#0a5cc2", on="#ffffff", s2="#b3420a", tint="#e6effb"),
        "dark": dict(bg="#0e141b", surface="#18212c", text="#e9eef5", muted="#a6b2c3", border="#6f7f95", accent="#6cb2ff", on="#0e141b", s2="#ffa05c", tint="#1b2a3d"),
    },
}
NAMES = {"d1": "1. Clean and academic", "d2": "2. Friendly and colourful", "d3": "3. Hybrid (recommended)"}

CSS = """
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Helvetica Neue",Arial,sans-serif;background:#888;padding:12px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.panel{padding:14px;border-radius:6px;color:var(--text);background:var(--bg);font-size:15px;line-height:1.45}
.panel h2{margin:0 0 .5rem;font-size:13px;font-weight:600;color:var(--muted);letter-spacing:.02em}
.title{font-size:22px;font-weight:700;margin:.25rem 0 .5rem}
.modes{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}
.mode{padding:8px 14px;border:2px solid var(--border);color:var(--text);background:var(--bg);font-size:14px;border-radius:var(--r)}
.mode.on{background:var(--accent);border-color:var(--accent);color:var(--on);font-weight:700}
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:10px;margin-bottom:10px}
.scene{height:130px;background:var(--surface);border:1px solid var(--border);border-radius:var(--r);margin-bottom:10px}
.btn{display:inline-block;padding:11px 16px;min-height:44px;border-radius:var(--r);font-size:15px;border:2px solid var(--border);background:var(--bg);color:var(--text);margin-right:6px}
.btn.p{background:var(--accent);border-color:var(--accent);color:var(--on);font-weight:700}
.row{display:grid;grid-template-columns:1fr 64px;gap:6px;align-items:center;margin-bottom:6px}
.num{border:2px solid var(--border);border-radius:var(--r);padding:8px;background:var(--bg);color:var(--text);min-height:44px}
.track{grid-column:1/-1;height:8px;border-radius:4px;background:var(--border);position:relative;opacity:.8}
.track i{position:absolute;inset:0 55% 0 0;background:var(--accent);border-radius:4px}
.track b{position:absolute;left:44%;top:-8px;width:24px;height:24px;border-radius:50%;background:var(--accent);border:3px solid var(--bg)}
.tabs{display:flex;margin:10px 0}
.tab{flex:1;text-align:center;padding:10px 4px;color:var(--muted)}
.result{font-weight:600;margin:8px 0}
.legend{font-size:13px;color:var(--muted)}
.d1{--r:4px}.d2{--r:14px}.d3{--r:8px}
/* direction 1: flat, hairlines, underline tabs, outlined secondary buttons */
.d1 .tab.on{border-bottom:3px solid var(--accent);color:var(--text);font-weight:700}
.d1 .tabs{border-bottom:1px solid var(--border)}
/* direction 2: soft tints, pill tabs, chunky buttons */
.d2 .card{background:var(--tint);border-color:transparent}
.d2 .scene{background:var(--surface);border:2px solid var(--tint)}
.d2 .tabs{gap:6px}
.d2 .tab{border-radius:999px;background:var(--tint);color:var(--text)}
.d2 .tab.on{background:var(--accent);color:var(--on);font-weight:700}
.d2 .btn.p{border-bottom-width:5px}
.d2 .mode{border-radius:999px}
/* direction 3: academic structure, one lively accent, top-bar cards */
.d3 .card{border-top:4px solid var(--accent)}
.d3 .tab.on{border-bottom:4px solid var(--accent);color:var(--text);font-weight:700}
.d3 .tabs{border-bottom:1px solid var(--border)}
.d3 .result{background:var(--tint);border-inline-start:5px solid var(--accent);padding:8px 10px;border-radius:var(--r)}
.d3 .mode{border-radius:999px}
"""

PENDULUM = (
    '<svg viewBox="0 0 300 130" width="100%" height="130" role="img" aria-label="pendulum">'
    '<line x1="120" y1="12" x2="120" y2="118" stroke="var(--border)" stroke-dasharray="2 4"/>'
    '<line x1="120" y1="12" x2="190" y2="96" stroke="var(--accent)" stroke-width="3"/>'
    '<circle cx="190" cy="96" r="11" fill="var(--accent)"/>'
    '<circle cx="190" cy="96" r="15" fill="none" stroke="var(--s2)" stroke-width="2"/>'
    '<path d="M120 62 Q135 66 142 74" fill="none" stroke="var(--muted)"/>'
    '<text x="148" y="66" fill="var(--muted)" font-size="12">θ</text>'
    '<polyline points="0,128 40,100 80,128" fill="none" stroke="none"/>'
    '</svg>'
)
GRAPH = (
    '<svg viewBox="0 0 300 70" width="100%" height="70" role="img" aria-label="graph">'
    '<path d="M0 35 C25 -5 45 75 75 35 S125 -5 150 35 S200 75 225 35 S275 -5 300 35" fill="none" stroke="var(--accent)" stroke-width="3"/>'
    '<path d="M0 35 C28 -5 50 75 80 35 S135 -5 160 35 S215 75 240 35 S290 -5 300 30" fill="none" stroke="var(--s2)" stroke-width="3" stroke-dasharray="7 5"/>'
    '</svg>'
)


def panel(direction: str, theme: str) -> str:
    p = PALETTES[direction][theme]
    var = ";".join(f"--{k}:{v}" for k, v in p.items())
    return f"""<section class="panel {direction}" style="{var}">
<h2>{NAMES[direction]}: {theme}</h2>
<div class="title">Simple pendulum</div>
<div class="modes"><span class="mode">Guided</span><span class="mode on">Free</span><span class="mode">Advanced</span><span class="mode">Measure</span></div>
<div class="scene">{PENDULUM}</div>
<div><span class="btn p">Play</span><span class="btn">Reset</span></div>
<div class="tabs"><span class="tab on">Controls</span><span class="tab">Graph</span><span class="tab">Data</span></div>
<div class="card">
<div class="row"><span>Length (m)</span><span class="num">1</span><div class="track"><i></i><b></b></div></div>
<div class="row"><span>Amplitude (degrees)</span><span class="num">30</span><div class="track"><i></i><b></b></div></div>
</div>
<div class="result">Exact period 2.041 s, small-angle period 2.006 s: the exact period is 1.74% longer.</div>
<div class="card">{GRAPH}<div class="legend">Solid: exact. Dashed: small angle.</div></div>
</section>"""


html = f"<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width'><title>Design directions</title><style>{CSS}</style><div class=grid>"
for theme in ("light", "dark"):
    for direction in ("d1", "d2", "d3"):
        html += panel(direction, theme)
html += "</div>"
Path(__file__).with_name("directions.html").write_text(html, encoding="utf-8")
print("written")
