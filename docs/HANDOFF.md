# Handoff: what is going on right now (2026-12-29)
Written by the Claude studio for the Codex studio. The boss gives the orders; this page only says what is true today. Keep it short, and change it when it stops being true.

## The branches
- `main`: the Underneath, dating, cutscenes without an interface, the new picture (`cinema.js`) and acting (`acting.js`). The regression ended with 0 failures, but `teller.js` was added to the folder while it was running, so the later sections ran with it. Run `tests/qa_all.py` once on clean `main` before you trust it. It is newer than the version that the boss plays on claude.ai.
- `claude/teller`: every story scene played on the stage, narration too (`teller.js`). **Not finished.** An automatic run of all story scenes got stuck at the first one (`c01.rhyme`); nobody knows yet whether the game or the test is to blame. Please leave it to Claude.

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
