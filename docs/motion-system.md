# Motion system for the three explainers

All three explainers (`political-health-personas.html`, `belief-based-communication.html` and `faster-than-the-rumour.html`) now move the same way, and the landing page shares the CSS part of it. The JavaScript lives in a block marked "motion core" that's pasted, word for word, into each of the three pages. The CSS lives in a block marked "MOTION LAYER" at the bottom of each page's style sheet. If you change one, change all of them: `node motion-lint.js` will fail the moment the copies stop matching.

This takes over from `skill-max/06-motion-system.md`, which only ever covered the rumour piece. I kept its durations, its staggers and its rule that no entrance runs past 1200ms. What's new is the curves, the way reduced motion works, and the fact that the other two pieces use the same numbers now.

## What was wrong

I went through every transition in the three files in December 2026. The CSS around the chart (the hero, the prose, the hover states, the tooltip) eased on `cubic-bezier(.16,1,.3,1)`, but the d3 drawing used d3's own cubic curves, so the page and the chart never quite moved together. The personas piece had an elastic spring on its stage card, the only thing in any of the three that overshot. Its `show()` helper didn't set a curve at all, which meant every fade ran on d3's default in-out and started slowly, and things took just as long to leave as to arrive. The belief piece had the same helper with the same problem.

A few bugs were hiding in there too. In personas, the demographic settle and the split both wrote the bubbles' opacity under one transition name while `render()` wrote it under another, so the two tweens kept starting from wherever the other had left off and the bubbles flickered. All three pieces swapped titles by fading the old one out and only then writing the new text, which meant that scrolling A, B, A quickly could leave B's title sitting on scene A. The personas bars and their numbers ran on different curves, so the numbers finished first. And in the rumour piece, the eight phone scenes and five desk scenes each cleared their shared group and redrew it in one frame, which is a hard cut.

Smaller things: personas and belief had about 25 hand-typed durations between them (1000, 950, 900, 700, 640, 620, 560 and on down). Hover effects ran on touchscreens, where `:hover` sticks after a tap, so the wordmark stayed tilted. The hero portraits lifted themselves under the pointer, which makes them slide away from it near the edge. The portraits and the scroll cue looped forever next to text you were trying to read. And with reduced motion on, every duration dropped to 1ms, so anyone who'd asked for less motion got hard cuts between dense graphics instead.

## The numbers

Curves, as d3 functions in the core and as CSS variables in the layer:

```
E_ENTER   cubic-bezier(.16, 1, .3, 1)    arriving; same curve as the CSS
E_EXIT    cubic-bezier(.33, 1, .68, 1)   leaving; an ease-out too, never ease-in
E_MOVE    cubic-bezier(.77, 0, .175, 1)  moving between two held positions
E_CAMERA  cubic-bezier(.4, 0, .2, 1)     the viewBox and whatever travels with it
E_VALUE   cubic-bezier(.33, 1, .68, 1)   a mark that is a number, and its count-up
E_DRAW    cubic-bezier(.45, 0, .2, 1)    a line drawing itself
```

Nothing overshoots, and the lint rejects elastic, back and bounce curves outright. The exit curve is an ease-out on purpose: an ease-in keeps the old state on screen at exactly the moment you're watching it go. The camera curve gets moving within about 150ms of the scroll, so it never feels like the page is lagging behind you, and then takes its time landing.

Durations in milliseconds:

```
T_TAP 140   T_EXIT 220   T_QUICK 240   T_BASE 400   T_ENTER 620
CAMERA 900  T_SWEEP 1400   HANDOFF 40
S_TIGHT 14  S_ROW 55  S_BEAT 80   (staggers)
```

T_SWEEP is for the few moves where the travel is the point, like the tipping beam and the turning key. HANDOFF is a short wait before an entrance so the new scene comes up while the old one is still leaving. Every entrance still fits inside 1200ms counting its delay and stagger. The two exceptions are the sweeps and the loop-closing sequence at the end of the belief piece.

## Three helpers

`fadeTo()` looks at which way a fade is going. Coming in, it waits HANDOFF and runs T_ENTER on E_ENTER. Going to zero, it runs T_EXIT on E_EXIT straight away. Every page's `show()` now just calls it.

`swapTitle()` writes the new title immediately, which is what fixes the race. A throwaway copy of the old title drifts up 6px and fades while the real one rises 8px into place.

`clearForHandoff()` is for scene changes inside a group that stays on screen, like the phone. It moves the old drawing into a sibling group that fades out and lets the new drawing fade up in its place. If the redraw comes from the reader clicking something, it stays instant, because that kind of feedback has to feel direct.

## Reduced motion

Anything that moves, grows, draws or counts snaps straight to where it ends up, and so does the camera. Fades, title swaps and the in-group scene changes still dissolve, over 160ms with a linear curve, so you can follow what changed. The CSS loops, hover movement and prose rise stay off as they were before. `node motion.js` checks that every scene ends up in the same place with reduced motion on or off.

## Per piece

In personas the tree now draws out from the trunk, centre arm first and the pairs either side 80ms apart. Icons swap with the old one leaving fast and the new one growing from 0.94, one row beat apart. Bars and their numbers share a curve and a length and go left to right. In the split, the anchor bubbles travel with the camera, and their siblings set off 120ms later and land on the same frame.

In belief the fragments, pillars and tiers rise 12px instead of 24 to 26. The case card goes out and up and then comes in from below, because two cards of text on top of each other can't be read. The loop-closing sequence is timed off its arcs: each arc starts when its station has lit, and the mark only forms once the last arc closes.

The rumour piece kept its existing tokens and picked up the new curves. Scene changes inside the phone, desk, room, ledger, crowd, facets, quadrants, lanes and machine now crossfade. The child in the room fades in and out instead of blinking. The 340 degree key and the tipping beam use E_VALUE, so you actually see them turn instead of the whole move happening in the first half second.

## Left alone on purpose

The provenance stamp, the progress line and the grain don't animate when the scene changes. The drifting fragments and marching dashes in the belief piece's noise scenes stay, because the drift is what those scenes are about, and both stop when you scroll on. Hover feedback stays at T_TAP, and nothing staggers on hover or keyboard focus.

## Other checks

The Impeccable detector (`npx impeccable detect`) now comes back clean on all four pages. To get there the hero deck's line height went from 1.16 to 1.3, and the small capitals label above each headline became a sentence-case breadcrumb with the same words in the same spot. The page colour, `#F8F6F1`, is the Coethia paper colour from `docs/coethia-brand-palette.md`, so each page carries an `impeccable-disable cream-palette` note saying so rather than changing it.

I also read the taste skill's motion notes. It puts reveals at 600 to 900ms with 14 to 16px of travel and says nothing should lift on hover, so the hero and prose rises stayed at 14 and 16px and the portraits don't lift anymore. Its single expo-out curve and its 0.97 press were already what we had.
