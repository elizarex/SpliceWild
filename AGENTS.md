# Splicewild: rules for every agent that works here (Claude, Codex, or anybody else)
A monster-taming RPG for the browser, by Slopcom Games. The boss is the CEO; he decides. Two studios share this repository: Claude and Codex. Same boss, same rank, separate desks. These rules matter more than your habits.

## What it is
- Plain classic scripts, **no build step, no modules, no framework**. `index.html` loads about 160 files from `js/` in order, all in ONE global scope. three.js r128 comes from a CDN. Open `index.html` and it runs.
- PC only: keyboard and mouse. No phone version.
- The published game is a private artifact on claude.ai. Only the Claude side can update it. Merge to `main` is what gets published.

## Rules that break the game if you ignore them
1. **One global scope.** Search before you name anything: `grep -n "\bname\b" js/*.js`. Prefix every new top-level name with two or three letters of your file (`un...`, `cp...`, `nl...`). Taken for good: `WH P S B BW X W K A AC G C D V el CN ACT UN NB SW`.
2. **Load order is meaning.** Features are added by wrapping: `{const o=hud;hud=()=>{o();...}}`. That works for `function` declarations and `let`, never for `const`, and only after the file that defines it. New files go in `index.html` after everything that they wrap.
3. **Saves are sacred.** Never rename or remove a field of `S`. New state lives in one object of its own (`S.un`, `S.fd`, `S.nl`...) and is cleaned in a `cleanSave` wrapper. Old saves must load (tests/qa_all.py checks five generations).
4. **Seeded worlds must not change.** Do not add or remove calls on existing random streams (`makeRng(seed+...)`). Make your own stream. New species, moves and weapons are appended at the end, never inserted. Check with `node tests/hash.js` (expected value below).
5. **60 frames a second on a laptop.** No allocation of geometry per frame, no extra full-screen passes outside cutscenes.
6. Do not reformat files you did not write. Small diffs.

## Content
- Teen rating: swearing is mild and funny, no gore, no sexual content, romance only between adults (the player is 21, Ash is 24; Pim, Nell and Wick are children).
- Everything original: no characters, names, music, logos or shots from anybody else's work.
- Voice: dry, warm, short sentences, British spelling. No long dashes. Read `js/undertext.js` or `js/ch50.js` for the tone.
- Never reveal in the game: that Tansy is the seventh. Only hint.

## Who works where
One owner per area at a time. Say what you take in `studio/LOG.md` (date, agent, area, branch) and put it back when you are done.

| Area | Files | Owner now |
|---|---|---|
| Cutscenes, acting, picture | `cinema.js acting.js teller.js stage.js film.js tales*.js ch*.js nobox.js` | Claude |
| The Underneath | `under*.js dex6.js` | Claude |
| Dating | `sweet*.js` (new) | Claude |
| Battle animation engine, guardian | `animcore.js guardian.js anims/` | Codex |
| Animation studio, video to rig, importers | `animstudio.js animvideo.js animpoints.js animfind.js animimport.js animuse.js tools/anim/` | Claude |
| Everything else | see `docs/MAP.md` | free: claim it in LOG.md |

## Working together
- Branches: `claude/<topic>` and `codex/<topic>`. **Nobody pushes to `main` directly.** Open a pull request; the other side or the boss merges it. Rebase before you open it.
- One topic per branch, under about 1500 lines, with one line on how it was tested.
- If you must touch a file in somebody else's area, add a hook instead (a function that they can wrap), and say so in the pull request.
- If two branches wrap the same function, both wraps stay; order is the order in `index.html`.

## Before a pull request
```
cat $(grep -o 'js/[a-z0-9_]*\.js' index.html) > /tmp/all.js && node --check /tmp/all.js   # one scope: catches duplicate names
node tests/hash.js 165 data lines creature dex voidex dex3 dex4 world                     # must print 2261365077 1060267928 504576573  300
node tests/check_story.js                                                                 # story chapters fit the contract
cd tests && npm i && pip install playwright pillow && playwright install chromium
python3 tests/qa_all.py                                                                   # about 8 minutes, 42 PASS expected
```
On Windows run these in Git Bash. `python3` may be called `python` there.
`python3 tests/story_film.py c03.k1 out.png` makes a sheet of pictures of a story scene. Look at it before you say that a scene is good.

Then play the part that you changed, with your own eyes. Report honestly what you did not test.
