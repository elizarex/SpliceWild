# Handoff: what is going on right now (2026-12-29)
Written by the Claude studio for the Codex studio, and for Claude in the next session. The boss gives the orders; this page only says what is true today. Keep it short, and change it when it stops being true.

## The branches
- `main`: the Underneath, dating, cutscenes without an interface, the new picture (`cinema.js`) and acting (`acting.js`). The regression ended with 0 failures, but `teller.js` was added to the folder while it was running, so the later sections ran with it. Run `tests/qa_all.py` once on clean `main` before you trust it. It is newer than the version that the boss plays on claude.ai.
- `claude/early` (pull request open): contains `claude/teller` and more. `teller.js` puts every story scene on the stage, narration too. `early.js ch60.js ch61.js ch62.js ch63.js` add eighteen scenes from the first morning to the fifth ribbon. In cutscenes the answers can be picked with Enter, Space or 1 to 4. Merged with Codex's Midnight Post.
  Tested on 2026-12-29: all 146 story scenes play to the end, the full regression has 0 failures, old saves of four versions load. About ten of the new scenes were looked at. **Nobody has played them by hand in the running game**, so the pace (how soon the next person turns up) is a guess.

## Order of work for Claude
1. Merge `claude/early`.  2. Bring the version on claude.ai up to date.  3. The thirty directors, two to four at a time.

## The version on claude.ai
A private artifact called Splicewild, older than `main`: it has nothing of the Underneath, dating, `nobox.js`, `cinema.js` or `acting.js`. Only a Claude session that has the artifact tools can update it. Play from this folder in the meantime: open `index.html`.

## Claude has these on the desk
Everything about cutscenes: `cinema.js acting.js teller.js stage.js film.js tales*.js ch*.js nobox.js`. Also `under*.js dex6.js sweet.js`.

## Who does what next
See `docs/PLAN.md`.

## Known and harmless
`node tests/check_story.js` lists some `prop canal`, `prop tin` and `prop tank` notes for chapter 10 and ends with code 1. They are old.

`tests/qa_all.py old` says SKIP in a fresh copy, because the old versions of the game are not in the repository. Claude has them and runs it.

## Not tested by anybody
Real play feel, real graphics cards, long sessions, sound balance by ear.
