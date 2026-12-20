# Motion system for the three explainers

I rebuilt how the three explainers move in December 2026. Before that, each one had grown its own timings. Personas, belief and rumour now share one set of curves and one set of durations, and the landing page shares the CSS half.

There are two places to look. In the JavaScript, each page has a block marked "motion core". It's the same text in all three files. In the CSS, the bottom of each page's style sheet has a block marked "MOTION LAYER", and index.html has it too. If you edit one copy, edit every copy. `node motion-lint.js` checks that they still match and fails if they don't.

The rumour piece already had a token system, written up in `skill-max/06-motion-system.md`. I kept its durations and staggers, and its rule that an entrance has to finish inside 1200ms. I changed its curves and how it handles reduced motion. Then I put the other two pieces on it.

## Why

The chart and the page around it didn't agree. Hover states, the hero and the prose used one curve in CSS. The d3 drawing used d3's cubic curves. You notice it when a scene changes and the text slides in one way while the chart eases another.

Personas was worse off than the other two. Its stage card bounced on an elastic spring. Its bubbles flickered while settling, and it took me a while to see why: two transitions with different names were both writing opacity on the same circles, each starting from wherever the other had just left off. Its bar numbers finished counting before the bars finished growing. And its fade helper set no curve, so every fade used d3's default ease-in-out, which starts slowly. Belief had that same helper.

There was also a bug in all three. When the title changed, the old title faded out first and the new text was only written at the end. If you scrolled past a scene and straight back, the wrong title stayed up.

In rumour, eight scenes share one phone drawing and five share one desk. Moving between them wiped the group and drew it again in one frame. That's a hard cut in a piece that otherwise dissolves.

Some smaller things. Personas and belief had something like 25 different hand-typed durations. Hover effects fired on phones, where a tap leaves `:hover` stuck. The hero portraits lifted under the mouse and slid out from under it. Two loops, the portraits and the scroll cue, never stopped. With reduced motion on, every duration went to 1ms, which turned every change into a cut.

## Curves

E_ENTER is `cubic-bezier(.16, 1, .3, 1)`, the same curve the CSS uses, and it's for anything arriving. E_EXIT is `(.33, 1, .68, 1)` and handles anything leaving. E_MOVE, `(.77, 0, .175, 1)`, is for something travelling between two places it holds. E_CAMERA, `(.4, 0, .2, 1)`, drives the viewBox and anything riding along with it. E_VALUE shares E_EXIT's numbers and is for a mark that stands for a number, plus its count-up. E_DRAW, `(.45, 0, .2, 1)`, is for a line drawing itself on.

None of them overshoot. The lint blocks elastic, back and bounce. Exits use an ease-out as well, because an ease-in holds the old picture still right when you're watching it go. I gave the camera its own curve so it's already moving about 150ms after a scroll. With a symmetric in-out it barely moved for the first fifth, and that read as lag.

## Timings

T_TAP is 140ms, T_EXIT 220, T_QUICK 240, T_BASE 400 and T_ENTER 620. The camera takes 900, and T_SWEEP 1400. HANDOFF is 40. The three staggers are S_TIGHT at 14, S_ROW at 55 and S_BEAT at 80.

T_SWEEP is only for moves you're meant to watch, like the beam tipping and the key turning. HANDOFF is a 40ms wait so the next scene starts coming up while the last one is still leaving. Entrances, counting delay and stagger, still finish under 1200ms. The sweeps and the closing sequence in belief are the only exceptions, and both are deliberate.

## Helpers

`fadeTo()` checks the direction. Fading in, it waits HANDOFF and runs T_ENTER on E_ENTER. Fading to zero, it runs T_EXIT on E_EXIT with no wait. All three `show()` functions call it now.

`swapTitle()` fixes the title bug by writing the new text straight away. A copy of the old title floats up 6px and fades. The new one rises 8px into place.

`clearForHandoff()` deals with the shared phone, desk and similar groups. The old drawing moves into a sibling that fades out while the new one fades up in the group itself. If the redraw comes from a click, it skips all of that and stays instant. Clicks should feel direct.

## Reduced motion

Movement snaps. That covers positions, sizes, line draws, counts and the camera. Change still dissolves: fades, title swaps and the shared-group swaps take 160ms on a straight line, so you can still tell something changed. The CSS loops, hover movement and prose rise stay off. `node motion.js` checks that every scene settles in the same place with reduced motion on and off.

## What each piece does

Personas. The tree draws from the trunk out, centre first, then each pair 80ms later. When the icons swap, the old one leaves quickly and the new one grows in from 0.94, a row beat apart. Bars and their numbers run on the same curve for the same length, left to right. During the split the anchor bubbles move with the camera and their siblings follow 120ms behind, landing on the same frame.

Belief. Fragments, pillars and tiers rise 12px. They used to rise 24 to 26. The case card leaves upward and comes back from below, since two cards of text overlapping can't be read. The closing loop is timed from its arcs. Each arc starts once its station is lit, and the mark only forms after the last arc closes.

Rumour. Its tokens stayed and its curves changed. The phone, desk, room, ledger, crowd, facets, quadrants, lanes and machine now crossfade between scenes. The child in the room fades rather than blinking. The key and the beam use E_VALUE, so the turn is spread out and you can see it.

## Things I left still

The provenance stamp, the progress line and the grain stay put when the scene changes. In belief, the noise fragments keep drifting and the megaphone's dashes keep moving, because that motion is what those two scenes are saying. Both stop when you scroll on. Hover stays at T_TAP. Nothing staggers on hover or on keyboard focus.

## Other checks

`npx impeccable detect` passes on all four pages. I raised the hero subtitle's line height from 1.16 to 1.3. I also turned the small-caps label above each headline into a breadcrumb in sentence case. The words and position are the same. The page colour, `#F8F6F1`, is Coethia's paper colour from `docs/coethia-brand-palette.md`. Rather than change it, each page has an `impeccable-disable cream-palette` comment that says why.

I read the taste skill's motion notes too. They put reveals at 600 to 900ms with 14 to 16px of travel, and say nothing should lift on hover. So the hero and prose rises are 14 and 16px, and the portraits no longer lift. The skill's single expo-out curve and its 0.97 button press already matched.
