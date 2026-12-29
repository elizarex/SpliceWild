# DIRECTING BRIEF. One sequence, yours, to film quality
The boss, word for word: "go over every cutscene ... reanimate these cutscenes to cinematic movie quality. Because they feel a little disconnected especially the ones with just black text at the bottom. No UI. I want the characters to actually act, not just stand around." He has the pre-rendered and in-engine cutscenes of big Japanese role-playing games in mind: weight, silence, wind in cloth, a hand that closes, a look that is held too long, scale, light, a camera with an opinion. Take the craft, never a character, shot or design.
Read first: BRIEF.md (limits, tools, contract) and the two how-tos: HOWTO_PICTURE.md (`CN`) and HOWTO_ACTING.md (`ACT`).

## What must be true when you are done
1. **It plays without any interface.** js/nobox.js already hides boxes and shows a line as a subtitle that goes by itself. Space moves on, Esc skips. Do not add panels, hints, name plates.
2. **Nothing is told that can be shown.** Go through every narrator line (say with ''). Turn it into something that somebody DOES, then delete the line. Keep at most one narrator line in a scene, and only if it is better than the picture. Keep the plot facts, choices, flags, `rel`, gifts and fights exactly as they are.
3. **Dialogue: a third shorter.** One thought per subtitle, under 70 characters where you can. People interrupt, do not answer, answer with their hands. Keep the best jokes and the voices (Rocky's words are good; do not flatten them).
4. **Everybody acts all the time.** Each person has a want in the scene and a piece of business (a strap, a pie, a match that will not light). Listeners react. The monster next to you is a character: it does something in every scene, and it means it. Enter with a purpose, leave with one.
5. **A cut has a reason.** Write the shot list first, as comments: size, angle, move, what changes in it. Establish, go closer as it gets personal, one image that somebody would put on a poster, an ending that lands. Golden section framing by CN; Dutch angles only when something is wrong; hold the important shot longer than is comfortable. No two scenes start the same way.
6. **Light and weather tell it too.** Time of day, one strong source, dust, rain, breath in the cold.
7. **It connects.** Start from where the player really is and what is really there, and end with the player standing where the scene left them.
8. Sound: footsteps, cloth, a door, silence before the important line. Use existing `snd` keys. Never louder than the game.

## Which engine
Scenes in ch50 to ch57 already run in place on js/stage.js with bodies. Older ones (ch01 to ch40) use `sgFilm`/`stFilm` picture cards and talking boxes: rebuild them on stage.js in place, or on a stFilm set with proper actors when the place does not exist on the map. If a tool you need is missing, write it as a small helper in your own file, prefixed with your initials.

## Working rules
Own clone and branch; only your files. Test by playing the scene for real with both answers (see /tmp/story/h.py, t2.py), look at the film strip at 2 to 3 frames a second, and fix what a mean director would send back. No soft-locks: play it, skip it with Esc at three different moments, and play it with reduced motion. Keep it short: 30 to 75 seconds for most scenes, up to two minutes for a turning point. Commit. Report in under 150 words: what changed, what you are not happy with, strips' paths.
