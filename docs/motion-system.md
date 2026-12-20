# Motion system — all three explainers

One motion system for `political-health-personas.html`, `belief-based-communication.html`
and `faster-than-the-rumour.html`, plus the landing page's CSS. The JavaScript half lives in
the **motion core** block (identical in the three pages); the CSS half in the **MOTION LAYER**
at the end of each page's `<style>`. `node motion-lint.js` fails if any copy drifts.

This supersedes the per-piece token block described in `skill-max/06-motion-system.md`, which
covered `faster-than-the-rumour.html` only. Its durations, staggers and budget are kept as they
were; what changed is the curves, the reduced-motion behaviour, and that all three pieces now
use the same values.

## What was wrong (audit, December 2026)

| Finding | Where | Why it mattered |
|---|---|---|
| Two motion personalities on one screen | all three | The CSS chrome (hero, prose reveal, hover, tooltip) used `cubic-bezier(.16,1,.3,1)`; the SVG graphic used d3 cubic curves. Page and chart moved differently. |
| An elastic spring on the stage card | personas | `easeElastic` overshoots. It read as a toy in an argument about health, and it was the only overshooting curve in the three pieces. |
| `show()` had no curve | personas, belief | Every group fade ran on d3's default cubic in-out, so entrances hesitated before moving. Exits were the same 500ms as entrances. |
| Two transitions writing one attribute | personas | The demographic settle and the split both set bubble `opacity` under the `scene` name while `render()` set it under `op`. Each tween started from wherever the other left it, so bubbles flickered through the move. |
| Title swap race | all three | The new title was written at the END of the old one's fade-out. Scrolling A → B → A inside that fade left B's title on scene A. It was also a wait-then-enter rather than a crossfade. |
| Numbers finishing before their bars | personas | Bars ran on cubic in-out, their count-ups on cubic-out, so digits landed first and the bar crawled after. |
| Hard cuts inside persistent groups | rumour | Eight phone scenes share one phone, five share one desk; each scene change cleared the group and repainted it in one frame. |
| 25+ literal durations and staggers | personas, belief | 1000, 950, 900, 700, 640, 620, 560, 540, 520, 480, 420, 380, 320, 280, 260, 220, 200, 180, 160, 150… — local decisions, not a system. |
| Hover motion on touch | personas, belief, index; partly rumour | `:hover` sticks after a tap on a phone, so the wordmark stayed tilted and arrows stayed pushed out. |
| Endless ambient loops beside text | all three | The hero cast (personas, rumour) bobbed forever and the scroll cue nudged forever, next to paragraphs. |
| Reduced motion = hard cuts | all three | Every duration went to 1ms, so a reader who asked for less motion got abrupt swaps between dense graphics. Reduced motion is a request to remove movement, not change. |

## Curves

| Token | Curve | For |
|---|---|---|
| `E_ENTER` | `cubic-bezier(.16, 1, .3, 1)` | anything arriving. Same curve as the CSS. Fast, then a long quiet landing |
| `E_EXIT` | `cubic-bezier(.3, 0, .8, .15)` | anything leaving. Lets go, then accelerates away |
| `E_MOVE` | `cubic-bezier(.65, 0, .35, 1)` | travelling between two held positions |
| `E_CAMERA` | `cubic-bezier(.4, 0, .2, 1)` | the viewBox, and anything that travels with it. Under way by 150ms so a scroll never feels like lag; long soft landing |
| `E_VALUE` | `cubic-bezier(.33, 1, .68, 1)` | a mark that IS a number, and its count-up. Readable, never overshoots |
| `E_DRAW` | `cubic-bezier(.45, 0, .2, 1)` | a line drawing itself |

Nothing overshoots. Elastic, back and bounce curves are linted out.

## Durations and staggers

| Token | ms | For |
|---|---|---|
| `T_TAP` | 140 | answer to a pointer or key the reader just used |
| `T_EXIT` | 220 | anything leaving. Exits are always shorter than entrances |
| `T_QUICK` | 240 | one small object arriving, a value stepping |
| `T_BASE` | 400 | one object doing one thing |
| `T_ENTER` | 620 | a composed group arriving |
| `CAMERA` | 900 | the viewBox |
| `T_SWEEP` | 1400 | a traverse where the travel IS the content (beam, key, long curves) |
| `HANDOFF` | 90 | entrance delay, so a crossfade lands on an outgoing scene that is mostly gone |
| `S_TIGHT` / `S_ROW` / `S_BEAT` | 14 / 55 / 80 | dense grid wipe / rows the eye follows / a few major objects |

Budget, unchanged: `delay + (n−1)·stagger + duration ≤ 1200ms` for every entrance. Sweeps and
the belief piece's loop-closing reprise are the deliberate exceptions.

## Helpers in the core

- `fadeTo(sel, v, dur, name)` — direction-aware. Arriving: `HANDOFF` then `T_ENTER` on
  `E_ENTER`. Leaving (exactly 0): `T_EXIT` on `E_EXIT`, no delay. Every page's `show()` calls it.
- `swapTitle(text, txt)` — writes the new title immediately (fixing the race), lifts a
  throwaway copy of the old one away while the new one settles up 8px into its slot.
- `clearForHandoff(g, fresh)` — on a real scene change, moves the old drawing into a sibling
  that fades out while the new drawing comes up in the group. A redraw that answers the
  reader's own click stays instant.

## Reduced motion

Movement snaps: positions, sizes, line draws, count-ups, the camera. Change still dissolves,
over `T_DISSOLVE` = 160ms, linear: group fades, title swaps and within-group scene changes.
CSS loops, hover travel and the prose rise are off, as before. `node motion.js` checks that
every scene still reaches the same settled state.

## Choreography, per piece

- **Personas.** The tree fans open from the trunk outward (centre arm first, each pair a beat
  later). Icons swap old-out-fast then new-in from 0.94, a row beat apart. Bars and their
  numbers share curve and length and step left to right. The split: anchors travel with the
  camera; siblings leave 120ms later and land on the same frame.
- **Belief.** Fragments, pillars and tiers rise 12px instead of 24–26px. The case card swaps as
  a short sequence (out and up, in from below) because two cards of text cannot be read while
  overlapping. The reprise is timed from the arcs: each arc leaves its station as it finishes
  lighting, and the mark forms only once the last arc closes.
- **Rumour.** Same tokens as before; new curves; within-group scene changes now crossfade; the
  child in the room fades instead of blinking; the 340° key and the tipping beam use the
  readable `E_VALUE` rather than the entrance curve.

## Deliberately left still

- Chrome on scene change: the provenance stamp, progress hairline, grain.
- The noise fragments' drift and the megaphone's marching dashes in the belief piece stay as
  they were: the motion is the content there ("the feed never sits still").
- Hover feedback stays `T_TAP`; nothing staggers on hover or keyboard focus.
