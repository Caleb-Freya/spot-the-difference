# Spot the Difference — Cozy Scenes

A cozy spot-the-difference game in a single self-contained HTML file.
No build step, no network, no external assets — open `game/index.html`
in any modern browser (desktop or mobile) and play, fully offline.

## How to play

Two nearly identical pictures sit side by side (stacked on narrow
screens). Tap or click a difference on **either** picture:

- A correct tap rings the spot on both pictures and scores
  **100 points**, plus **+25 per combo step** for consecutive finds.
- A wrong tap costs **30 points**, breaks your combo, and shakes
  the picture.
- You get **3 hints** per game; a hint pulses a golden ring around
  one remaining difference (and resets your combo).
- Clearing a level quickly earns a **speed bonus** (par 90 seconds)
  and up to **3 stars**.
- Finish all five scenes for a final **S / A / B / C grade** based
  on score, misses and total time.

The HUD always shows the level name, found count (`3/5`), timer,
score, combo and remaining hints, so you can see at a glance how
many differences are still hiding.

## Levels

| # | Scene | Differences |
|---|-------|-------------|
| 1 | Little Cottage — sunny cottage, apple tree, cat | 5 |
| 2 | Garden Courtyard — arch, bench, flower pots | 6 |
| 3 | Seaside — sailboats, lighthouse, crab | 6 |
| 4 | Cozy Study — bookshelves, globe, desk lamp | 7 |
| 5 | Night Market — lantern stalls under the moon | 7 |

31 differences in total. Differences include recolors, resizes,
moved objects, objects missing from picture B, and objects that
only appear in picture B.

## How it works

Everything lives in `game/index.html` (~35 KB):

- **Scenes as data.** Each level is a list of elements; every element
  is a tiny function returning an SVG string (sun, tree, cat, boat…).
  A difference is an override patch applied to one element when
  rendering picture B, so both pictures come from a single source
  and can never drift apart accidentally.
- **Rendering.** `renderScene(level, isB)` builds a 400×300 SVG with
  a gradient sky and curved ground; found spots are marked with
  animated rings positioned by percentage over each panel.
- **Input.** Clicks/taps are mapped into viewBox coordinates; the
  nearest unfound difference within a 30px hit radius counts, which
  keeps the game forgiving on touch screens.
- **Feel.** Warm paper palette, rounded cards, pop-in rings,
  floating `+points` labels, shake on a miss, star/grade modals
  between levels. Bilingual English/Chinese labels throughout.

`main.ts` at the repository root is the review entry point and
exports the game's metadata (levels, scoring, controls).
`selftest.js` is a Node self-test that stubs the DOM and verifies
level data, rendering, hit detection and scoring
(`node selftest.js` → `ALL TESTS PASSED`).

## License

MIT — see `LICENSE`.
