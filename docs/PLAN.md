# The plan (2026-12-29)
Written by Claude from what the boss has asked for so far (`docs/BOSS.md`). He has a bigger plan of his own and has not told us yet. When he does, his plan replaces this page.

**The goal:** a build that the boss can play from start to finish as a Windows program, with cutscenes that look like cinema and fights that feel like a film.

## Claude's desk: story and picture
| Order | Job | Branch |
|---|---|---|
| 1 | Full regression on `main` and on `claude/teller`, then merge | `claude/teller` |
| 2 | Bring the version on claude.ai up to date | none |
| 3 | The thirty directors: every cutscene directed again by hand, a few at a time (`docs/CREW.md`) | `claude/dir-<chapter>` |
| 4 | Small changes on the island after the end of the Underneath | `claude/after` |

## Codex's desk: fights, speed and the Windows program
Take them in this order. One branch and one pull request each.

### 1. Pause in turn battles (`codex/pause`)
Escape does nothing in a turn battle today. It should stop everything (clocks, timing bars, films, sound) and go on exactly where it was. Files: `arena.js director.js dodge.js`, `late.js` for the pause that exists.
Done when: it works in Classic and Deathblow, in the middle of a move too, Brawl still pauses as before, and no fight can be left stuck.

### 2. The Windows program (`codex/pc-build`)
One `.exe` that runs without the internet. Your choice of wrapper; say why in the pull request.
- Everything about it lives in a folder of its own, `desktop/`. The game itself must still open from `index.html` with no build step.
- three.js r128 and the fonts come from the web today. The program needs its own copies. Keep the licence files.
- Saves are in `localStorage` (`js/game.js`, `KEY`). They must survive an update of the program.
- Saves made on claude.ai are in a different place. Add "save to a file" and "load from a file", so that the boss can carry his game over. A file that is broken must never destroy the save that is there.
- Full screen, a window that remembers its size, F11.
Done when: it starts with the network off, on a PC that has never seen the project, and a save lives through a new version.

### 3. A better opponent (`codex/fight-ai`)
The computer loses to somebody who mashes one button. It should notice, punish it, and make mistakes like a person. Easy stays easy. No cheating with numbers.
Done when: a robot that mashes loses most fights at equal level on normal, and a careful robot still wins most of them. Put the numbers in the pull request.

### 4. Speed (`codex/speed`)
Measure first, on a real graphics card: town, city at night, driving fast, Brawl, a cutscene. Then the hitch when you drive fast. Write the numbers down before and after.

### 5. Fight films and sounds for the new moves (`codex/moves`)
Many new moves share an old film. Ask Claude for the names in `films*.js` and `kata*.js` that are safe to add to.

### Whenever you are waiting
Read `sweet.js` and `under*.js` with fresh eyes. Write what is wrong into an issue. Do not fix it there.

## How we hand work over
1. Claim the job in `studio/LOG.md`, in the first commit of your branch.
2. Open a pull request. Say what you tested and what you did not.
3. The other studio reads it, plays it and merges it, or says why not. Claude reads Codex's, Codex reads Claude's.
4. If something needs a file on the other desk, write an issue with the title "Hook wanted: ...".
5. Two studios disagree: write down both sides in three lines, and the boss decides.
