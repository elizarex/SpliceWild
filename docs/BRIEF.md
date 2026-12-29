# CUTSCENE OVERHAUL. Read all of this first
The boss, word for word: "overhaul the cutscenes, add in a bit more cinematic flair, overhaul the animation. I want Warner Brothers quality. I want that lively quality with a nice cinematic framing, golden ratio, Dutch angle, HDR."
He means the CRAFT of the great theatrical cartoon shorts and big-studio films: anticipation, squash and stretch, overlapping action, extreme poses held just long enough, takes, timing jokes, characters who act and listen; and pictures composed by somebody with an eye. **Never** copy or name a studio's characters, music, titles, logos or trademark gags (no known character shapes, no ringed end card, no known catchphrases). Our own creatures, our own jokes.

## The game
Splicewild: a browser game in plain classic scripts (no modules, no build), one global scope, three.js r128. Read `studio/TEAM.md` (house rules) and `studio/LESSONS.md`. Rules that bite: one global scope, so prefix every new top-level name; function DECLARATIONS may be wrapped by reassigning, `const` may not; names already taken: WH P S B BW X W K A el. A file that wraps a function must load after it.
The cutscene engines: `js/film.js` (rollFilm, drawFilm, endings, morning), `js/stage.js` (scenes staged in place, chapters ch50+), `js/tales.js` `stFilm` (story films, chapters 01 to 40 through saga.js, tales2, strings, redline, band, anvildell, league), `js/camp.js` (F.cut), `js/director.js` (battle cameras). Bodies: `personModel` and `monModel` in `js/models.js`; clips and acting in `js/act.js`; drawing in `js/ps1.js` (`draw`, sceneRT, bloomRT, POST, postMat, brightMat; low resolution render target; look: Saturn-era polygons, keep it).

## Limits
T-rated. People in kissing or romance scenes are adults; Pim, Nell, Wick and other kids are children. No gore. PC only. Respect reduced motion (`isStill.matches`: no shake, no roll changes, no flashes) and never flash brighter than about three times a second. A cutscene must never soft-lock: Escape still skips to the next choice, fight or end. Nothing may be reported done that you did not run.
Speed: the game must hold 60 fps on an ordinary laptop with an integrated GPU: no pass above half resolution except the final one, no more than 3 extra passes, nothing extra outside cutscenes and fight films unless it costs under half a millisecond.

## Contract between the two crews (names are fixed, so nobody waits for anybody)
`js/cinema.js` (PICTURE crew) global `CN`:
- `CN.set(o)` / `CN.off()`: what the picture does now: `{grade:'day|dusk|night|hell|dream|stage|noir|gold', expo, bloom, dof:{at:[x,y,z]|dist, f}, vig, grain, bars:0..1}`; eased over `o.ms`.
- `CN.frame({at:[x,y,z], h, on:'L'|'R'|'C'|'low', size:'wide|full|mid|close|eye', yaw, pitch, roll, f, look})` returns `{p,q,f,r}`: puts the subject's eyes on a golden-section line (0.382 / 0.618 of the visible picture between the bars and above the caption box), with looking room on the side they face.
- `CN.two(a,b,o)`, `CN.group(list,o)`: the same for two people and for a crowd, with a foreground shoulder when it helps.
- `CN.move(kind,from,to,o)` returns a function u -> {p,q,f,r}: push pull arc crane whip rack zolly hand settle (settle overshoots a little and comes back).
- `CN.dutch(k)`: a roll with a reason (threat, drink, dread, a lie), eased, 6 to 18 degrees.
- `CN.cut(kind)`: iris, whip, smash, flash, wipe, match, black. Iris closes on a point in the world.
`js/acting.js` (ACTING crew) global `ACT` (not AC: that is the AudioContext):
- `ACT.do(actor, clip, ms, o)` works on people and on monsters, where actor has `.g` and `.m` (see actorOf in film.js, and the bodies in stage.js). New clips on top of those in act.js, at least: take, doubletake, gulp, sneak, strut, slump, leapjoy, shrug, facepalm, bigpoint, laughfit, tremble, windup (legs go, body does not), skidstop, lean, peek, stomp, plead, swoon, sulk, brag, whisper, flinch, bow, faint, dustoff, eyeroll, count (on fingers), tiptoe.
- An automatic layer on every actor in every cutscene, with no change to the scene files: anticipation before a move and settle after it, squash and stretch on starts, stops, jumps and landings, overlap (hair, ears, tail, bag, cape drag behind), breathing, blinks, eye darts, a listener who reacts to the talker, head and hands that hit the stressed words, mouths that move with the text and stop when it stops.
- `ACT.tone(actor,'calm|cross|scared|proud|sad|drunk|sly|child|old')`: changes posture, tempo and size of gestures.

## How to work
- Your own clone and branch (given below). Commit often. Only your files, plus small marked hooks in the files named in your job; do not reformat anything.
- Checks: `cat $(grep -o 'js/[a-z0-9_]*\.js' index.html) > /tmp/<you>.js; node --check /tmp/<you>.js`, and `node ../test/check_story.js` when you touch a chapter.
- Browser: Python Playwright; `/home/claude/test/cbase.py` (`start(p,w,h)`, `shot(pg)`, `sheet(frames,cols,path,scale)`; set env ROOT to your clone), `/home/claude/test/film.py` (frame stepping), `/tmp/story/h.py` with `/tmp/story/t2.py PREFIX id,id 0 1` (film strips of story scenes; run with ROOT set). One browser at a time across the studio: `flock /tmp/browser.lock timeout 300 python3 ...`. Launch with the settings already in cbase.py. In a frame strip, step time instead of waiting.
- LOOK at your pictures with the Read tool, in strips, and judge them like a mean animator: silhouettes readable, no sliding feet, no head inside a tree, nobody cut by the caption box, nobody centred by accident.
- Usage is limited: be economical. No long reports: at the end give what is done, what is not, what you measured (milliseconds per pass), and the shortest possible how-to for the next crew, in your characters' voices if you like, honest about mistakes.
