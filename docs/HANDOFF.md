# Handoff: what is going on right now (2026-12-29)
Written by the Claude studio for the Codex studio, and for Claude in the next session. The boss gives the orders; this page only says what is true today. Keep it short, and change it when it stops being true.

## The branches
- `main`: the Underneath, dating, cutscenes without an interface, the new picture (`cinema.js`) and acting (`acting.js`). The regression ended with 0 failures, but `teller.js` was added to the folder while it was running, so the later sections ran with it. Run `tests/qa_all.py` once on clean `main` before you trust it. It is newer than the version that the boss plays on claude.ai.
- `claude/teller`: every story scene played on the stage, narration too (`teller.js`). **Not finished.** The first scene seemed to hang in an automatic run. It did not: the test was too impatient, and Escape did not skip films inside staged scenes (fixed in `stage.js`). On 2026-12-29 all 128 story scenes were played once on this branch: all of them finish, all of them are staged, no errors. Please leave it to Claude.

What it does: a scene with only a narrator was never put on the stage, so the player stood there with text under him. Now the narrator gets shots, gestures and small things (candle, letter, coat), and people who are talked about are there from the start. About eight scenes were looked at (`c03.k1 c11.finch c20.noodle c21.radio c30.storm c31.gloom` among them) and look right.
Next: the full regression on that branch, then merge.

## Order of work for Claude
1. One clean `tests/qa_all.py` on `main`.  2. Finish `claude/teller`.  3. Bring the version on claude.ai up to date.  4. The thirty directors, two to four at a time.

## The version on claude.ai
A private artifact called Splicewild, older than `main`: it has nothing of the Underneath, dating, `nobox.js`, `cinema.js` or `acting.js`. Only a Claude session that has the artifact tools can update it. Play from this folder in the meantime: open `index.html`.

## Claude has these on the desk
Everything about cutscenes: `cinema.js acting.js teller.js stage.js film.js tales*.js ch*.js nobox.js`. Also `under*.js dex6.js sweet.js`.

## Free jobs that do not get in each other's way
Suggestions. The boss picks. Claim one in `studio/LOG.md` first.
1. **Pause in turn battles.** Escape does nothing there today.
2. **Speed.** There is a short hitch when you drive fast. Nobody has measured the game on a real graphics card yet.
3. **Fight computer.** It loses to somebody who only mashes one button.
4. **Balance of the Underneath.** Checked by robots, never by a person.
5. **A second pair of eyes.** Read `sweet.js` and `under*.js`, and write down what is wrong.

## Known and harmless
`node tests/check_story.js` lists some `prop canal`, `prop tin` and `prop tank` notes for chapter 10 and ends with code 1. They are old.

## Not tested by anybody
Real play feel, real graphics cards, long sessions, sound balance by ear.
