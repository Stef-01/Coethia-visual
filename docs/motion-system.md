# Motion system for the three explainers

`political-health-personas.html`, `belief-based-communication.html` and
`faster-than-the-rumour.html` share one motion system, and the landing page shares its CSS half.
The JavaScript half is the **motion core** block, identical in all three pages. The CSS half is the
**MOTION LAYER** at the end of each page's `<style>`. `node motion-lint.js` fails if any copy drifts.

This replaces the token block in `skill-max/06-motion-system.md`, which covered the rumour piece
only. Its durations, staggers and 1200ms entrance budget are kept. The curves changed, reduced
motion changed, and all three pieces now use the same values.

## What the audit found (December 2026)

| Finding | Where | Effect |
|---|---|---|
| Two easing families on one screen | all three | The CSS (hero, prose reveal, hover, tooltip) used `cubic-bezier(.16,1,.3,1)`. The SVG graphic used d3's cubic curves. Page and chart moved differently. |
| Elastic spring on the stage card | personas | `easeElastic` overshoots. It was the only overshooting curve in the three pieces. |
| `show()` had no curve | personas, belief | Group fades ran on d3's default cubic in-out, so entrances started slowly. Exits took the same 500ms as entrances. |
| Two transitions writing one attribute | personas | The demographic settle and the split set bubble `opacity` under the name `scene` while `render()` set it under `op`. Each started from wherever the other had left it, so the bubbles flickered. |
| Title swap race | all three | The new title was written at the end of the old one's fade-out. Scrolling A, B, A inside that fade left B's title on scene A. |
| Numbers landing before their bars | personas | Bars used cubic in-out and their count-ups used cubic out, so the digits finished first. |
| Hard cuts inside shared groups | rumour | Eight phone scenes share one phone and five share one desk. Each change cleared the group and repainted it in the same frame. |
| About 25 literal timings | personas, belief | 1000, 950, 900, 700, 640, 620, 560, 540, 520, 480, 420, 380, 320, 280, 260 and more, each picked locally. |
| Hover motion on touch | personas, belief, index; partly rumour | `:hover` sticks after a tap, so the wordmark stayed tilted. |
| Portraits lifting on hover | personas, rumour | An element that moves under the pointer slides away from it near the edge and flickers, and the portraits link nowhere. The lift is gone. |
| Loops that never stop | all three | The hero portraits and the scroll cue moved forever next to the text. |
| Reduced motion was a hard cut | all three | Every duration went to 1ms, so readers who asked for less motion got abrupt swaps between dense graphics. |

## Curves

| Token | Curve | Use |
|---|---|---|
| `E_ENTER` | `cubic-bezier(.16, 1, .3, 1)` | Anything arriving. Same curve as the CSS. |
| `E_EXIT` | `cubic-bezier(.33, 1, .68, 1)` | Anything leaving. Also an ease-out, and shorter. An ease-in would hold the old state on screen while the reader watches it go. |
| `E_MOVE` | `cubic-bezier(.77, 0, .175, 1)` | Travel between two held positions. Stronger than the built-in cubic. |
| `E_CAMERA` | `cubic-bezier(.4, 0, .2, 1)` | The viewBox and anything that moves with it. It is already moving 150ms after the scroll trigger, then lands slowly. |
| `E_VALUE` | `cubic-bezier(.33, 1, .68, 1)` | A mark that encodes a number, and its count-up. No overshoot. |
| `E_DRAW` | `cubic-bezier(.45, 0, .2, 1)` | A line drawing itself. |

The lint rejects elastic, back and bounce curves.

## Durations and staggers

| Token | ms | Use |
|---|---|---|
| `T_TAP` | 140 | Response to a pointer or key |
| `T_EXIT` | 220 | Anything leaving |
| `T_QUICK` | 240 | One small object, or a value stepping |
| `T_BASE` | 400 | One object doing one thing |
| `T_ENTER` | 620 | A group arriving |
| `CAMERA` | 900 | The viewBox |
| `T_SWEEP` | 1400 | Travel that is itself the content: the beam, the key, long curves |
| `HANDOFF` | 40 | Delay on an entrance, so a crossfade overlaps the outgoing scene |
| `S_TIGHT`, `S_ROW`, `S_BEAT` | 14, 55, 80 | Dense grid, rows, a few major objects |

The budget is unchanged: `delay + (n-1) * stagger + duration <= 1200ms` for every entrance. Sweeps
and the belief piece's loop-closing sequence are the two exceptions.

## Helpers

- `fadeTo(sel, v, dur, name)` picks the curve and length from the direction. An arrival waits
  `HANDOFF` and runs `T_ENTER` on `E_ENTER`. A fade to exactly 0 runs `T_EXIT` on `E_EXIT` with no
  delay. Every page's `show()` calls it.
- `swapTitle(text, txt)` writes the new title at once, which removes the race. A throwaway copy of
  the old title rises 6px and fades while the new one rises 8px into its place.
- `clearForHandoff(g, fresh)` handles a scene change inside a shared group. The old drawing moves
  into a sibling group that fades out while the new drawing fades up in place. A redraw caused by
  the reader's own click stays instant.

## Reduced motion

Positions, sizes, line draws, count-ups and the camera snap. Group fades, title swaps and scene
changes inside shared groups still dissolve, over 160ms with a linear curve. CSS loops, hover travel
and the prose rise are off, as before. `node motion.js` checks that every scene reaches the same
settled state with and without reduced motion.

## Choreography in each piece

- **Personas.** The tree draws from the trunk outward: the centre arm first, then each pair beside
  it 80ms later. Icons swap with the old one leaving fast and the new one growing from 0.94, one
  row beat apart. Bars and their numbers share a curve and a length, left to right. In the split,
  the anchor bubbles travel with the camera, and their siblings leave 120ms later and land on the
  same frame.
- **Belief.** Fragments, pillars and tiers rise 12px instead of 24 to 26px. The case card swaps out
  and up, then in from below, because two cards of text cannot be read while they overlap. The
  loop-closing sequence is timed from its arcs: each arc starts when its station finishes
  lighting, and the mark forms after the last arc.
- **Rumour.** Same tokens as before with the new curves. Scene changes inside the phone, the desk,
  the room, the ledger, the crowd, the facets, the quadrants, the lanes and the machine now
  crossfade. The child in the room fades instead of blinking. The 340 degree key and the tipping
  beam use `E_VALUE`, so the turn is visible rather than spent in the first half second.

## Left still on purpose

- The provenance stamp, the progress line and the grain do not animate on scene change.
- In the belief piece, the noise fragments keep drifting and the megaphone's dashes keep marching
  while those scenes are on screen. The drift is the point of those scenes, and both stop when the
  scene changes.
- Hover feedback stays at `T_TAP`. Nothing staggers on hover or keyboard focus.

## Impeccable detector results

`npx impeccable detect` reports two findings on every page, neither of them about motion. Both
are left for a design decision:

- `hero-eyebrow-chip`: the tracked-caps kicker above each h1.
- `cream-palette`: the `#F8F6F1` page ground, which is the Coethia paper colour in
  `docs/coethia-brand-palette.md`.

It also flagged the hero deck's 1.16 line height, now 1.3.

## Taste skill check

Read against `taste-skill`'s motion reference (its browser checker needs Chromium, which this
machine can't download yet). Reveals there sit at 600 to 900ms, 14 to 16px of travel and 60 to
90ms apart, so the hero's 14px and the prose's 16px rise are kept as they were. It also says
nothing should lift on hover and the press should be .97, which is where the portraits and the
button now are. One curve per page (`cubic-bezier(.16,1,.3,1)`) and no bounce match the core.
