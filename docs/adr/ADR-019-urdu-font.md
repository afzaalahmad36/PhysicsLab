# ADR-019: The Urdu font

Status: accepted (product owner decision, Phase 7A Stage B): the phone's own font. Limits come from
[ADR-018](ADR-018-urdu-offline-storage.md): the Urdu group may hold 150 KB, and its text is estimated at 80.6 KB, so a
font has about 69 KB.

## Measured

Each font was cut to the Urdu letters, vowel marks and digits (WOFF2, 1 KB = 1000 bytes). All five are under the SIL
Open Font License 1.1. Group size is the 80.6 KB estimate plus one weight.

| Font | Style | Regular | Bold | Group with regular only |
|---|---|---|---|---|
| The phone's own | Naskh on standard Android | 0 | 0 | 80.6 KB |
| Noto Naskh Arabic | Naskh | 14.0 KB | 14.1 KB | 94.6 KB |
| Noto Sans Arabic | Naskh, plain strokes | 11.7 KB | 12.1 KB | 92.3 KB |
| Vazirmatn | Naskh, plain strokes | 13.5 KB | 14.0 KB | 94.1 KB |
| Noto Nastaliq Urdu | Nastaliq | 117.0 KB | 115.6 KB | **197.6 KB, over the cap** |
| Gulzar | Nastaliq | 197.8 KB | none | **278.4 KB, over the cap** |

Without vowel marks and digits Noto Nastaliq Urdu is 103.4 KB, which is still over (184.0 KB).

Android's own font list (`frameworks/base/data/fonts/fonts.xml`) names only Noto Naskh Arabic for this script, in
Android 10 to 14 and in the current source. It has no Nastaliq. Phone makers may add their own fonts; not checked.

## On the real pages at 360 px

Chrome on Windows, test build, with sample Urdu typed in for judging type only. **The sample is not a translation and
no fluent speaker has checked it.** Noto Naskh Arabic stands in for the phone's own font. No font made a page scroll
sideways.

| | Naskh fonts | Noto Nastaliq Urdu | Gulzar |
|---|---|---|---|
| Line height tried | 1.75 | 2.2 | 2.1 |
| Projectile lab page height | 1669 px | 1747 px | 1653 px |
| Theory page height (only its start was in Urdu) | 7853 px | 9022 px | 8584 px |
| Lab text taller than its line, with today's styles | 0 of 33 | 25 of 33 | not measured |

- [Lab](../design/urdu-fonts/lab-360.png), [theory](../design/urdu-fonts/theory-360.png),
  [lab with today's styles](../design/urdu-fonts/lab-360-current-css.png).

## Decision

1. **Use the phone's own font.** Nothing to download, nothing to save, and it is the style standard Android already
   shows. Nastaliq is what printed Urdu uses, so ask students and teachers in the pilot whether Naskh is acceptable.
2. **Whatever the font, for Urdu:** no letter-spacing (today's headings and cards use it, and it pulls joined letters
   apart) and a line height of about 1.75 (about 2.2 for Nastaliq).

## Options not chosen

| Choice | Cost |
|---|---|
| Download Noto Sans Arabic or Vazirmatn | About 12 to 28 KB. The same look on every phone, still not Nastaliq |
| Download Noto Nastaliq Urdu and save it offline | The Urdu group's cap must rise from 150 to about 200 KB, one weight only |
| Download Nastaliq but do not save it | Within the cap, but the page looks different and changes length offline |

## As built

- One block in `globals.css` for `dir="rtl"`: no letter-spacing, and a line height of 1.75 for headings, paragraphs,
  lists, labels and small text. No font is named or downloaded: the browser falls back to the phone's. English is
  unchanged.
- Core precache 488.3 KB, unchanged. The projectile lab is 1669 px tall at 360 px wide, with no sideways scroll.
- Test: `e2e/pseudo-rtl.spec.ts` (spacing and line height in the pseudo-locale; English keeps its own).
- Not checked on a real phone, and no fluent reader has seen it.

## Found on the way, for Stage C

In right-to-left sentences a value and its unit swap: "15.9 m" shows as "m 15.9", and "25.0 m/s" as "m/s 25.0".
