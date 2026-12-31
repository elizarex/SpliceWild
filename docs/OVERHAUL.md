# The animation and gameplay overhaul: the job for Codex
Asked for by the Boss on 30 December, 16:18: "send what you have to Codex for animation/gameplay overhaul using Urban Reign and MVC2 footage". Written up by Claude. Owner: **Codex**. Start from `claude/studio-live`: that is the live game. `main` is behind it.

## The footage
The Boss has it. **Claude has not seen it**, so what follows is what those two games are known for, and not notes on his clips. When you have the clips, watch them first, and let them overrule this page.
Use footage to study **timing, distance and rhythm**: how long the wind-up is, how many frames the hit stands still, how far a body travels, when the camera moves. Write those numbers down. Do not trace a whole move, a costume, a character, a super or a screen layout from them. Our poses, our creatures, our names. Reference clips are never committed.

## What to take from each
**Street brawler (Brawl, and the floor work of Deathblow)**
1. Hits that go somewhere: high, middle and low leave a different reaction, and the same place hit three times gives way (a limp, a dropped guard).
2. Grabs with a direction. Four throws from one grab, and a thrown body is a thing that hits other bodies.
3. The late dodge: let go of the stick, press at the last moment, and you slip past with your back to theirs. Reward it with one free hit, not with slow motion.
4. Two against one without waiting in a queue: the second one circles, and comes in when you are busy.
5. The floor: hits on a body that lies there, a fast and a slow way to get up, walls that you can be put into.
**Three-a-side arcade fighter (teams, and everything in the air)**
1. A partner jumps in for one move, on one button, and leaves. Being hit while doing it costs them.
2. A launcher, a chase, five hits in the air, and one that sends them down. The chase is in `brawlflow.js` already: it wants its own poses.
3. Finishers that hand over: the first one ends, the next one of the team starts its own out of it. Three meters, one long breath.
4. Forcing a change: one move throws the active one out and drags another in.
5. Weight in the picture: big flat shapes behind the hit, the screen stands still for both for 6 to 12 frames, and then everything at once.

## GO. The Boss, 18:07: the battle system is yours, start now
His words, tidied: refine and improve the battle system. Go all in. The animators **slow down** and improve the **natural flow of the animation and the inputs, and the hitstop and hitstun** as well. Moment to moment it should feel and flow **like the Urban Reign clips**, and keep and add more mechanics **from MVC2 as seen in the footage**. Find the balance between **juggles and combos** on one side and **technical moment to moment play** on the other, in Brawl. Movement and feeling should be as immersive as **the movie scene** that he gave.

What that means at the desk:
- **Slower means readable, not sluggish.** Give the wind-up and the follow-through more frames and let the weight move through hips, chest, shoulder, hand, in that order. The game must still answer the button on the very next frame: the first frames move at once, the weight comes after.
- **Hitstop** by weight: light about 4 frames, middle 7, heavy 10 to 12, for both bodies, with a small shake in the one that is hit. No hitstop on a miss.
- **Hitstun** is always long enough for the next hit of the same string, and gets shorter with every hit of a combo. That is what keeps juggles honest.
- **Inputs:** keep an early press for about 8 frames, cancel only from contact, and never lose a press during hitstop.
- **Flow:** no pose ever snaps. Every move ends in a stance that another move can start from.
- **The movie scene** is the target for camera, breath and distance between blows: measure how long they circle before somebody goes in.
- Clips go through the Animation studio: it now reads GIF, MP4, WebM, MOV, MKV, AVI, WebP, APNG, AVIF, rows of pictures and sprite sheets, finds the moves in a long clip by itself, and reads people with depth, so the camera may stand anywhere. Use it to **measure**, and make our own poses from that.
- **Claude is away until Monday.** Merge your own branches into `claude/studio-live` through pull requests after the full test suite. The page on claude.ai stays as it is until Claude is back.

## BRAWL first (added by the Boss, 17:25)
"I also want a full BRAWL combat overhaul, the goal is to focus on **balance, juggles, combos, follow ups, and cinematics that don't disrupt game flow**."
1. **Balance:** measure before you change. `brawlbalance.cjs` and `brawlbot.py` for every body and size, then set targets: no pairing worse than 60 to 40 at equal level, no string above about 45 per cent of a full bar without a meter, a comeback possible until the last quarter.
2. **Juggles:** one rule that everybody can feel. Every hit in the air makes the next one lighter and the fall faster, and the third bounce ends it. Big bodies fly lower. The one in the air always gets one chance to recover, at a moment that can be learned (`brawlcombo.js`: bounces, recover).
3. **Combos:** short strings that branch, and that work on every body. An input that is pressed early is kept for about 8 frames. A string that connects never drops because of distance: step in, do not slide (`brawlflow.js`, reaching blows).
4. **Follow ups:** after a throw, a wall, a bounce and a guard break there is always one clear thing to do next, and one risky thing. Show it with the body and not with words.
5. **Cinematics that do not stop the fight:** nothing takes the controls away for longer than 0.4 seconds outside a finisher. The camera leans, it does not cut. A finisher is 2.5 seconds at the most, can be skipped, and hands you back in the same place with the same facing. No menus, no black bars, no text over the bodies.
Numbers above are Claude's proposal: change them if the measurements say so, and tell the Boss which.

## Order
1. **Watch and measure.** One table in this file: move, wind-up, contact, hold, recovery, travel, camera. Ten to fifteen rows from each game.
2. **Reactions before attacks.** The three heights, three strengths, air, wall, floor. Our attacks look thin because what they hit does not answer. Show the Boss this first, on two monsters and one person.
3. **Brawl**: the section above, with grabs in directions, late dodge and floor.
4. **Teams**: assist, hand-over finisher, forced change. Hooks: `turntag.js`, `teamfight.js`, `brawlflow.js`, `combatx.js`.
5. Then the big shapes behind the hits.
Stop after 2 and show him. He likes to see it move before he reads about it.

## The tool is ready for you
Options, Animation studio. New since your version (`js/animuse.js`, panel "In fights"):
- a clip can belong to **one monster, one body, or everybody**
- a clip can be a **new attack** with its own type, power, accuracy and look, and "Get it as a move chip" puts it in your bag
- a **whole existing scene** can be changed and played in real fights
- the clip carries `use:{kind:'move'|'scene'|'attack',...}`; `tools/anim/pack.cjs` writes it into the game as `auPut(...)`
- videos: any common format, three steps, people and creatures, `tests/studioformats.py` and `tests/animbody.cjs`. `.fbx`, `.glb`, `.bvh` and Blender come in through the same window
Please **test it as a user before you build on it**. Not tested by Claude: a real graphics card, a file made by somebody else's `.fbx` exporter, the studio inside the live page for longer than a few minutes.

## Also yours to check, all live since today
| What | Files | Test |
|---|---|---|
| Studio, fights | `animuse.js animcore.js animstudio.js` | `studio.py studiomore.py studioimport.py` |
| Controllers that lock up | `pad.js` | `padstuck.py pad.py padcursor.py` |
| Toll's gate and his end | `tollgate.js ik.js scene.js` | `tollgate.py` |
| Ribbons page (J) | `progress.js` | `progress.py` |
| Photos, MP4, GIF (P, then R; F9 anywhere) | `movie.js` | `movie.py` |
| Night Line buses | `nightline.js nightline_text.js` | `nightline.py` |
| Book shop | `library*.js`, `tools/blender/library.py` | `library.py` |

## Rules that will bite you here
- Fair play first: `brawlbalance.cjs`, `brawlbot.py`, `deathsim.py`, `balance.cjs` before and after, with the numbers in the pull request.
- `js/ik.js` runs after the pose and owns the feet. Animate the body. The tail is no longer part of the ground hull.
- `padframe.py` "hits land" is flaky: it depends on the computer dodging.
- Names taken today: `au tg pg mv bu lb` and the globals `TG LBR MV`.
- Nothing goes live from a branch. Open a pull request, Claude merges and updates the page when the Boss says so.
## Reaction study · first review

Source seconds from the supplied edits. Each row spans −250 to +350 ms around a motion peak. I checked the poses at −250, −100, 0, +70, +180 and +350 ms. Contact is a visual estimate relative to the peak. Wind-up and recovery are visible windows, not input or frame advantage data. A plus means the action runs outside the window. Hold means the pose still reads, even through moving effects. Travel and camera are approximate pixels on a 160×90 analysis frame from peak to next lull (360 ms cap). Travel uses the 75th percentile central feature displacement after subtracting the median outer displacement. Effects, pans and cuts contaminate this estimate, especially in the super. Do not tune gameplay from these numbers alone.

|Clip / move|Peak s|Wind-up ms|Contact ms|Pose hold ms|Recovery seen by ms|Travel px|Camera px|
|---|---:|---|---|---|---|---:|---:|
|Grimm step in|38.600|100+|0–70|<70|350+|34|0|
|Grimm rising kick|40.183|150|−100|70|350|24|8|
|Jake floor roll|40.100|250+|already down|<70|350|45|8|
|Jake close throw|41.300|150+|0|<70|350+|13|8|
|Paul clinch release|39.500|250+|already held|100+|350|42|23|
|Paul counter|40.117|100|0–70|~70|350+|14|13|
|Steve air pickup|8.800|100|70|~70|350+|9|13|
|Steve knee follow-up|11.100|100|0|70|350+|10|11|
|Law knockback|20.467|before sample|−100|<70|350+|5|1|
|Law wall exchange|22.900|150|0–70|70|350+|7|0|
|FT10 shield|15.501|before sample|−100|170+|350+|12|0|
|FT10 air string|17.636|100|0|70|350+|41|0|
|FT10 assist entry|19.805|150|0–70|70|350|26|0|
|FT10 block|20.506|100|0|70|180|46|3|
|FT10 projectile|22.441|before sample|−100|170|350+|13|0|
|Online advancing strike|42.517|150|0–70|70|350|31|0|
|Online fireball release|45.020|100|release only|70|180|1|0|
|Online super flash|46.721|100|flash only|~180|350+|76|3|
|Online super wave|47.689|before sample|0|180+|350+|45|0|
|Online screen cross|49.774|100+|0–70|<70|350|44|11|
|Tekken crouch approach|41.901|250+|no hit|—|350|8|0|
|Tekken low press|44.136|150|0–70|<70|350|19|0|

Movie at 23.976 fps, sampled at half-second intervals. Opening wide holds the circle from 0 to about 5 s, then closer faces and hands through 12.5 s. The cut around 3 s of the wide changes spacing without a blow. Borrow the held distance before commitment, keep control throughout. Prototype holds of 4/7/11 frames at 60 Hz are the brief's trial values. Preview at 24 fps only. No combat rule changes.

