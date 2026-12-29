# SpliceWild direction studies

Original shot plans for a first animation pass. Timing is proposed at 60 fps. No footage has been timed or imported. Treat the links as study material for movement, staging and editing. Use island characters, original poses and sounds.

## Study reel

| Watch | Question for the animator | Island exercise |
|---|---|---|
| [Alan Becker, The Showdown](https://www.youtube.com/watch?v=0a1r0JaONS4) | Can a silhouette tell us who is winning? | Disable particles. Sketch the line of force from the planted foot to the contact point. |
| [Alvin-Earthworm, SMBZ 6](https://www.newgrounds.com/portal/view/380713) | How does the eye find the next fighter after a burst? | Keep a landmark visible across the launch. Leave the destination empty before the landing. |
| [Dragon Ball Z, Goku and Cell animation notes](https://dbanimators.altervista.org/dbrewatch-13/) | Where does stillness make the next burst feel faster? | Hold the gaze before a dash. Let just the tail finish moving. |
| [Naruto Shippuden, Kakashi and Obito](https://www.youtube.com/watch?v=r2vDD9FFCVE) | Can a repeated movement carry history? | Teach a rival a shoulder feint early. Later have the player recognise it and stand still. |
| [Jet Li, Fist of Legend](https://www.youtube.com/watch?v=6abecTih3Xw) and [Once Upon a Time in China](https://production-gcp.moma.org/calendar/events/11659) | How do footing and obstacles change the answer to a strike? | Keep both sets of feet visible on a pivot. Give the defender a reason to step sideways. |
| [The Coens, shot and reverse shot](https://www.youtube.com/watch?v=5UE3jz_O_EM) | Whose face gives away the meaning of a line? | Stay with a listener across the punchline. |
| [The Spielberg oner](https://www.youtube.com/watch?v=8q4X2vDRfRk) and [crossing the line](https://www.studiobinder.com/videos/breaking-the-180-degree-rule/) | Can the blocking change the composition without a cut? | Move a character into the foreground. If sides change, show the crossing. |

## Fight study | Chalk debt

A heavy challenger keeps pushing a smaller creature towards the chalk. The smaller one learns the rhythm. On the third push the challenger finds empty air.

Use as a 3-second replay or a resolved special only. In live Brawl, js/brawl.js owns contact, damage, recovery and input. Follow confirmed events in js/brawlfu.js. For turn battles check js/director.js and js/films_fists.js. Never make a camera cut tell the player they landed a hit before the simulation agrees.

| Frames | Frame and action | Sound and continuity |
|---|---|---|
| 0–29 | Wide, low enough to see the looming shoulders, high enough to see the chalk. Challenger left. Defender gives ground twice. | Two scuffs, the second shorter. Keep the chalk on the right. |
| 30–53 | Stay wide. A third shoulder dip. The defender looks down at the chalk and stops backing up. | Cut the scuff short. The crowd stays audible. |
| 54–71 | Track sideways with the lunge. Defender pivots into the foreground. Show both bodies exchanging sides. | Air swish travels past the defender. No hit sound. |
| 72–89 | Defender braces against the ground, turns and checks the exposed flank. Keep the contact point clear. | One low thump on confirmed contact. If the simulation already holds the impact, add no second freeze. |
| 90–131 | Pull back as the challenger skids through the chalk. Dust trails the feet. | Grit after the thump. On a miss let the attacker stumble instead, leave the target standing. |
| 132–179 | Challenger checks the chalk on its own heel. Defender takes one deliberate step back into the ring. | One quiet footfall. Restore the normal view before control returns. |

For a low or limbless body, compress the torso and roll the leading edge into the check. For a flyer, bank down and brake with the near wing. Use the body outline to judge clearance. With reduced motion lock the wide frame, remove shake and keep the pivot.

## Dialogue study | Postage due

Optional visual bridge for Linus and the player after the painted stamp choice. The comedy depends on Linus pretending the canvas is perfectly ordinary. Use the existing story team's staging hooks. No dialogue panel, portrait or choice controls during the shot. Finish or skip before the next interactive prompt.

| Beat | Direction |
|---|---|
| 0–2 s | CN.two in a medium two-shot. Linus left, visitor right, canvas between. Both study a tiny wet footprint on the frame. Leave space above the canvas. |
| 2–4 s | Linus says “It was dry when I sold it.” Hold on the visitor looking up. Eyes lead, chin follows. Linus keeps polishing his brush. |
| 4–6 s | A second footprint appears above the first. Follow the visitor one step closer, letting their shoulder frame the picture. A small squeak of wet leather. |
| 6–8 s | Cut once, to Linus. His brush stops. He quietly opens an umbrella indoors. Hold past the click. |
| 8–10 s | Back to the original two-shot. A single drop lands on the visitor. Linus shifts the umbrella just far enough to share. End on the gesture. |

Use CN.frame and CN.move from js/cinema.js and existing listener behaviour from js/acting.js. Confirm prop availability before production. If no umbrella rig exists, have Linus shield them both with the painting. Keep left and right stable. Never grant the letter reward from animation callbacks.

## Review before integration

1. Play muted at normal speed. Ask a viewer who attacked, who dodged and where the hit landed. Revise the pose if they guess.
2. Compare a short creature, a long one and a flyer from both directions. Check the frame immediately before contact and the foot or body plant after it.
3. Compare normal, fast and reduced motion. Confirm no additional input lock, damage, hit stop or displaced timing bar.
4. Skip each dialogue beat and re-enter. Restore the camera, controls and props. Confirm exactly one reward after saving and loading.
5. For incoming clips log timestamps, shot size, screen direction, support foot, contact, reaction and sound offset. Replace proposed timings only after a side-by-side playback test.
