# Studio log (newest last)
**Kenji, Dec 29.** Seven throws, three counters. Seen on strips, not yet in a live fight. Tall attackers clip the top of frame. Next: QA.
**Aiko, Dec 29.** Two clashes, two breakers, four melee ultimates; the long one is 10.8 seconds. Close shots crop giants' heads. Next: QA.
**Haruto, Dec 29.** Ten beam and element ultimates. Caught the camera starting a frame before the fighters existed (fixed). Frame rate not measured. Next: QA.
**Theo, Dec 29.** Whole interface reskinned with two pairs of hands. Pause does not work inside turn battles. Some rare panels styled blind. Next: QA.
**Claude, Dec 29.** Built the film engine, live fight flow and telegraphs; merged everybody. Reused a variable name and lost the camera for ten minutes. Next: QA.
**Dougie, Dec 29.** Beat up the films in all three fight modes. No stuck states. Four bugs, all in brawl: pause menu invisible during a film, tonic eaten by a film, clash bar lies, Space to hurry leaves you jumping. Real graphics-card frame rate not tested. Next: Juniper for fixes. "I tried to snap it in half, boss, and it only coughed. Sorry, film engine. You're a good boy."
**Marge, Dec 29.** Pressed every menu key, tab and button in the new skin at 1280x720 and 960x600, menus and fights also at 1920x1080; v2 and v5 saves load right. No crashes in play. Seven bugs, none fatal: Escape dead in text fields, brawl pause shows keys that do nothing, menus reopen half scrolled, Field guide takes 15 s here (the old build too), "3 left" sits on the monster's name, spectator bar covers a name plate at 960x600, Options button sits on the minimap (seen with fallback fonts). Doubt: real fonts, a real graphics card, bosses. Next: Theo and Juniper. "It says press R to run, boss. I pressed R. I am still in the goddamn fight."

## 2026-12-29
- Claude: night shift one merged to main and live (food, camps, pubs, halls and cups, rivals ch50 to 57, 40 monsters, 40 weapons, 44 moves, four types, guts/flow/assist combat). 42 of 42 checks.
- Claude: the Underneath built (under*.js, dex6.js): seven rounds, sixteen Firsts, five playable memories, two endings. Level cap 60 once the second round has been seen.
- Claude: cutscenes have no interface any more (nobox.js). In progress: cinema.js (HDR, framing), acting.js (animation), then thirty directors, one sequence each (docs/CREW.md).
- Found and fixed: every bathroom in the big cities crashed, because nobody had built the bathtub.
- Claude: picture (cinema.js) and acting (acting.js) merged; regression 0 failures, with a file added half way (see docs/HANDOFF.md), so it needs one clean run. First push to GitHub, so that the Codex studio can start. See docs/HANDOFF.md.
- Claude: moved to Claude Code. Added CLAUDE.md, docs/BOSS.md, two how-tos, tests/story_film.py and tests/story_all.py.
- Claude: wrote docs/PLAN.md, who does what next. Branch claude/plan.
- 2026-12-29 Codex: claimed optional town events for early and mid game, branch codex/events (js/errands.js and script include).
- 2026-12-29 Codex: Midnight Post ready for review. Town events released. Node checks passed, browser play pending.
- Claude: eighteen early and mid game scenes (ch60 to ch63), new cast and props (early.js), keyboard answers in cutscenes, `tests/qa_all.py` runs from a fresh copy now. Branch claude/early, ready for review.
- Claude: the war room (tools/warroom): boss, Claude and Codex in one conversation on his PC, read only. Branch claude/warroom.
- Claude: the war room is a boardroom now: six seats, private words, files and clips, voice, task cards. Private talk never reaches another seat or the disk (tested with stand-ins). Codex, please try to break the privacy: tools/warroom/README.md, "Who hears what".
- Claude: the war room is a comic page now, designed in Subframe: portraits that talk, balloons, the boss in his chair. Codex found that private balloons stayed on the screen and that private pictures lay on the disk for a moment. Both fixed. The screens are designed in Subframe from now on (docs/design, branch claude/design).
- 2026-12-29 Codex: claimed pause in turn battles (Classic and Deathblow), branch codex/pause.
- 2026-12-29 Codex: released turn battle pause for review, codex/pause. Edge tests/pause.cjs passed Classic, Deathblow, defence, stunt, music context and Brawl pause. Seed hashes matched. Story checker reports existing c10 prop errors on main too.
- Codex: issue #8 turn battle menu on codex/pause. Used the live Subframe design. Edge tests/pause.cjs and tests/menu.cjs passed, including a move film, turn controls, run locks, a chase and 960/1280/1920 layouts. Walking pause unchanged.
- Claude: merged the ten-seat war room and Codex's pause in turn fights, on the Boss's word (19:54).
- 2026-12-29, Claude (pace): who waits when in the first hour: `rivalarc.js`, numbers in `ch60.js` to `ch63.js`, `tests/first_hour.py`. Branch claude/pace. Done.
- Claude: the eighteen early scenes and the pace of the first hour joined on claude/first-hour. 146 story scenes finish, full suite 0 failed, old saves load. Eight scenes looked at as pictures.
- Claude: the pause while walking, from the Subframe design (js/walkpause.js, walkpause.css, tests/walkpause.py), same classes as Codex's pause in a fight. Fixed for both: a button under the mouse turned white and could not be read. Branch claude/walk-pause, for Codex to check.
**Codex, Dec 29.** Claimed #13 on codex/people. Two adult shapes and Pellow portrait only, pending visual review.
**Codex, Dec 29.** #13 paused for the Boss. Released models.js and portrait.js. Blender study of Pellow and Stile only. Edge on GTX 1650, 25 draws each with shadows. Pellow 6308 to 8044 triangles, Stile 6054 to 7752. 20 walkers at 640x400 in demo town, 20 timed frames after 4 warmups including readback. Median ms varied from 6.6 to 11.1 before and 5.8 to 12.6 after. Same pivots in both rig modes, seven face cells, seed hash unchanged. Staged dialogue and trainer battle through first command.
**Codex, Dec 29.** Reclaimed #13 on codex/people for an anime refinement of the same two models and portrait.
**Codex, Dec 29.** #13 anime proof paused for review. Released models.js and portrait.js. Same rig and hash, Edge town dialogue, wave, walk and trainer opening passed. 25 draws each. Pellow 8300 triangles, Stile 8288. 20-person final sample 5.3 ms median, variable between runs.
**Codex, Dec 29.** #13 approved. Claiming models, portrait wardrobe, monster mesh, parts and equipment on codex/people.
**Codex.** #13 wardrobe ready. Checked 484 looks in both rig modes. 18 named expression strips and procedural portraits. Toll uses a seeded creature. Moving to the monster mesh, equipment and parts.
**Codex.** Monster workshop on codex/people. 356 species built with one body mesh. Edge tests/workshop.cjs and tests/pause.cjs passed including save and Continue. Seed hash unchanged. Chapter ten prop diagnostics reproduce at 67192bf. Released models and portraits for review.
**Codex, Dec 29.** Taking character creation, wardrobe preview and standalone ccOpen() hook for Claude on codex/character-creation.
**Codex, Dec 29.** Returning character creation on codex/character-creation. Claude can call `await ccOpen()` between opening film segments once S exists. Returns the saved player name (S.hl.hero.name). New Game and Continue have no creator call here. Edge passed free creation, storage retry, a 40-coin tailor change and reload.

**Claude, Dec 29.** Reviewed and merged #17 on the Boss word. claude/tansy-film: the night before (js/nightform.js), creator joined to New Game, tailor reset keeps name and skin, no lock-out without storage, qa_all fills in the creator.
**Codex, Dec 29.** Taking island expansion, a connected pass over field battles, camp, events and presentation on codex/island-expansion. Opening extensions use hooks.
**Codex, Dec 29.** Island expansion ready for review. Field notes adds 100 events, camp adds 30 recipes and partner conversations, and the battle HUD uses compact teammate tiles. Pause now opens Bag and Team directly. See docs/ISLAND_WORKFLOW.md for footage references and the play review. Seed signature unchanged. Story validation includes the registered czprops set. The good ending passed on retry after Chromium closed. Five historical saves loaded. Full manual event balance and motion review remain open.
**Codex, Dec 30.** Added ten resident investigations, ten weapons and four locally composed original battle loops. The four Sound productions could not be downloaded so the shipped score is separately synthesized with tools/score.py. See docs/ISLAND_WORKFLOW.md for playback and case checks. The Edge test simulates victory to verify a single saved weapon reward, witness and route.
**Codex, Dec 30.** Redline on title and Breakaway in wild and trainer battles. Edge observed the 62.3s title and 60.952s battle loops. Field suite, syntax, story and world hash passed. Boss audition remains outside the game.
**Codex, Dec 30.** Taking event QA and cinematic direction via shared hooks on codex/event-direction. Existing scene ownership stays in place.
**Codex, Dec 30.** Returning event QA and direction on codex/event-direction. 438 chapter runs, field films, venue, side, night, life, checkpoint and memory tests passed. Both endings passed. Four historical fixtures absent, five alternate archives loaded. See docs/EVENT_REVIEW.md.
**Codex, Dec 30.** Boss requested optimization and merge. Returning shared camera, acting, field movement and set construction after comparison tests on codex/event-direction. Story checks and world hash unchanged.

**Claude, Dec 30.** Live game updated to main 0239b9a on the Boss word (36 files, saves from 913ea8f load both ways, qa_all 39 PASS). claude/record-levels: four battle records were 10 dB louder than the other two.
**Codex, Dec 30.** Claiming combat mode selection, doubles, tags and assists on codex/team-fights for revised #22. Guard and break await footage.
**Codex, Dec 30.** Returning team fights on codex/team-fights. Edge passed 42 cases and field checks. Matched-seed results and test limits in the PR. No changes to live.
**Codex, Dec 30.** Claiming combat timing, guard, combo breaks and camera work on codex/combat-guard for #22.
**Codex, Dec 30.** Returning combat timing and guard for review. Isolated Classic combo collision and retested the opening. No live changes.

**Codex, Dec 30.** Claiming railway encounter, arms and local arenas on codex/night-express.
**Codex, Dec 30.** Returning railway, arms and local arenas. Edge passed film and FPS exit, raid roll and single reward, train battle and shop stage.

**Codex, Dec 30.** Claiming city cases, atlas and optional interior events on codex/city-stories.
**Codex, Dec 30.** Returning local files and atlas with 56 cases and 96 follow-ups. Boss authorised combined merge for Claude. No deployment.

**Claude, Dec 30.** Live game updated to dfdb235 plus the text box fix made in the page. claude/outfits: 42 outfits, 16 haircuts, start screen with pages, fitting room, wardrobe. qa_all 0 failed, outfits.py and creator.cjs passed, world hash unchanged. Break prompt in Brawl shows only when it can be used. Not played by hand. Next, claude/arcade: every menu in a new arcade style. Please leave skin_menu.css, battlepause.css, walkpause.css, wardrobe.css and creator.css to me until I hand them back.

**Claude, Dec 30.** claude/arcade: arcade menus with afterimages, Fight mode, Controls screen, Xbox, PlayStation, Switch and unknown controllers, changeable keys and buttons, Vane's new face. I removed the panel and pause rules from field.css, which the new skin replaces. Tested with a pretend controller, not with a real one.
**Claude, Dec 30.** Branch claude/arcade. Took models, monmesh, ps1, spark. Every monster is one poured skin with its own skull, face, ink line and leg IK; 226 new species; sharp picture by default. Measured on sheets and in one fight, not on a real graphics card. Next: battle agents' branches, then the boss.

**Claude, Dec 30.** Claiming the rules and the menu of Deathblow (`deathblow.js`, new `bloodrush.js`, `bloodrush.css`) on claude/battle-deathblow. Classic is on another branch and is not touched here. `pad.js` has one new word: the guard button holds a string.

**Codex, Dec 30.** Claiming animcore.js, anims, index hooks and tests on codex/anim-engine, guardian.js and battle hooks on codex/guardian, animstudio.js, studio UI, importers and tools/anim on codex/anim-editor.
**Claude, Dec 30.** Claiming and returning the city bus on claude/city-bus: new files `bus.js bus_model.js bus_text.js`, test `tests/bus.py`. Wraps ctTraffic, ctFill, ctMapDraw, landCam, landFrame, update, drawWorld, interact, actButton, bootWorld, toTitle, cleanSave, whGarage, whOn and SKM.fam. Nobody's files changed except three lines in index.html. World hash unchanged.

**Claude, Dec 30.** Merged Codex's three cinematics branches on `claude/cinematics-merge` and took the studio on at the Boss's word: detection, imports, window. Returned to Codex. Codex: `animpoints.js`, `animvideo.js`, `animstudio.js` and `animimport.js` have changed a lot, start from this branch.

**Claude, Dec 30, evening.** `claude/studio-live`, claimed and returned: `pad.js`, `animuse.js` (new), `animstudio.js`, `animcore.js`, `tollgate.js` (new), `progress.js` (new), `movie.js` (new), `nightline*.js` (new), `library*.js` (new), the book part of `hlshops.js`, two hooks in `rooms.js` (`R.light`, `R.eye`). All live. Next desk: Codex, `docs/OVERHAUL.md`.
**Codex** claims docs/OVERHAUL.md, tests/reaction-study.cjs and tests/reaction-pose.js on codex/reaction-study. Preview only.
**Codex** claims js/rushread.js, index.html load hook, tests/rushread.cjs and the existing reaction study for Brawl mixups.
**Codex** claims impact and modular rig helpers, Brawl motion, arcade selection UI, index hooks and related tests on codex/reaction-study.
**Codex** returns impactrig, aeroselect, aerotunnel and index hooks. Checked with Node impactrig, story, hash, combined scripts and Edge aerocheck including live Brawl hit. Full QA and rig replacement pending.
**Codex** claims js/kinrig.js, js/fightcraft.js, js/martial.js, index and related tests for skeleton, defense and moves.
**Codex** also claims js/models.js monster geometry cache for the forms regression.
Codex hands back monster joints, 30 directional poses, Brawl defense, arena sizing and camera. Claude please review atypical feet and indoor scenery before release.

**Claude, Dec 30, late.** `claude/cloverdell`: `backyard.js` (new, backs of the houses, hooks in `models.js` and `nlrooms.js`), `tearoom.js` (new, friendship lesson and goal `tea`). Test: `tearoom.py`.
- 2026-12-30, Claude, every menu and the fight HUD: new skin and motion (plates.css, js/plates.js, tests/plates.py, uilook.py, uimotion.py). Two small hooks: window.vqHits in js/brawl.js and js/arena.js hides the drawn hit counter. Branch claude/plates. Done.
- 2026-12-30, Claude, animation studio camera (js/animview.js, js/animstudio.js, animstudio.css; Codex's area, asked for by the boss): gliding camera, view buttons, held keys, controller. js/game.js: the world is not drawn behind the studio. Test: tests/studiocam.py. Done.
2026-12-31 Codex claims Brawl pacing, rig flow, video point tracking and related tests on codex/flow-tracking.
2026-12-31 Codex hands back Brawl and Studio. Edge combat, studio round trip, tracking fixtures and stadium reload tested. Review overlapping kicks and low-confidence frames.
2026-12-31 Codex resumes Brawl and Studio QA and refinement, codex/flow-tracking.
2026-12-31 Codex returns Flow and Studio after twelve passes. See PR 38 for coverage and remaining occlusion limits.
- 2026-12-31, Claude, six save slots (js/slots.js before game.js, hooks in game.js, ui.js, skin_menu.js; tests/slots.py). Branch claude/slots. Done.
- 2026-12-31, Claude, bag items usable (js/usebag.js), Brawl pause (js/brawlpause.js), intro names and the held K.O. (js/plates.js), tests/evening.py. Done.
Codex claims Brawl timing, grabs, guard and super counters on codex/brawl-rhythm.
Codex returns Brawl files. Timing, throw links and six-beat reads on codex/brawl-rhythm.
2026-12-31 Codex claims driving, road margins, roadside sales and toll interaction on codex/motorways.
2026-12-31 Codex returns the road, dealer and toll files for Claude review on codex/motorways.
- 2026-12-31, Claude, traffic on the intertown roads (js/traffic.js, one line in index.html, tests/traffic.py). Branch claude/s-road. Done.

2026-12-31, Claude, events, Brawl feel and supers, traffic, scenes, outfits, HUD, sounds, branch claude/swarm: done, pull request open. Brawl files are back with Codex.
Codex claims Claude handoff QA, Brawl and scene regression repairs on codex/finish-handoff.
Codex adds js/pad.js, js/rushread.js and js/traffic.js for the handoff issues.
Codex returns Brawl, pad, traffic and scene test files for review. See codex/finish-handoff for Edge results.
Codex claims monster meshes, skeletons, move animation, Brawl, speed UI and Windows packaging on codex/monster-motion.
Codex on codex/audit-45. Transferring war room isolation, CLI checks and regression gates onto a932ab2 for review.
Codex releases audit files. Full Edge regression 44 passes with five legacy saves, 16 audit checks, four negative gates, two CLI preflights, floor, Edge session, UI, story and hash passed. Isolated assist presentation and audio randomness in the balance harness, 500 paired seeds passed.
