# Handoff, 31 December, 02:55

## Later the same evening: sound (Claude, branch `claude/sound-names`)
PR 42 is merged. `js/sfx2.js`: one table `SF2_CUE` (which sound), `SF2_ON` (which `snd()` name), `SF2_SAY` (which call-out). All 75 of the Boss's sounds keep his names in `CLIPS2_AT`; `tools/pack_sounds.py` made the strip. **Dialogue is silent, by order: never add a tick or a tap to it.** Old recordings that were replaced are gone from `js/clips.js`. Book art (`js/library_covers.js`) loads with the first shelf, not at the start. Nobody but the Boss can hear: ask him before changing levels.

## 31 December 2026, evening (Claude, branch `claude/swarm`, live version 1798758771-e464)
The Boss's plan is `docs/OVERDRIVE.md`. Done from it, and live:
- `js/eventdirector.js`: one gate for automatic story scenes, rest between them, invitations, Bridget's toll gate. List of every scene: `docs/EVENTS.md`.
- `js/brawlfeel.js`: camera guard, honest reach, throws, air grab, Chalk Debt, shorter K.O. `js/superside.js`: side view super duel, rush mix-up, partner jobs, soul ring (`SZ.use.*` = 0 switches a part off).
- `js/traffic.js` highway cars and drivers. `js/scenefix.js` Postage Due and story framing. `js/hudtidy.js`, 17 outfits (59). `js/clips2.js`, `js/sfx2.js` the Boss's sounds. The Loose Thread works with a pad.

Not tested: `qa_all.py`, a real pad, real speed, sound by ear, a successful catch with the new ring, the toll in Brawl and Deathblow, outfits in motion.
Known: the under-ground camera and the "kaleidoscope" were never reproduced, only their likely causes are fixed. `tests/brawlcombo.py` has two old FAILs. `tests/scenefix.py` can time out on a fast machine (the test line ends before six seconds). The old throw-read panel only takes keys 1 to 3. A van may float by a bridge.
Open from the plan, P0 and P1: settings registry, Classic commands, Deathblow discovery, the train film (six passengers), NPC memory and routines, qa_all.
- **The live game on claude.ai is `claude/slots`** (version 1798701900-5fe8), a pull request into `claude/studio-live`. To go back: 1798697853-10c0 (before the slots).
- **Six save slots:** `js/slots.js`, loaded before `game.js`. Slot 1 is the old save, same key and same document. `KEY` moves with `sltUse(n)`: never write a save key yourself. Test: `slots.py`.
- **Bag:** `js/usebag.js`. A new item that can be used is one entry in `UB`.
- **Brawl pause:** `js/brawlpause.js` presses the buttons that `bwPause` in `brawl.js` still makes. Change the rules there.
- **K.O.:** `vqHold` in `plates.js` freezes the fight for three seconds (`VQ_HOLD`), then the word. Tests skip it unless `VQ_TEST` is set.
- **Windows program 0.3.0:** `claude/desktop`, PR #36. Six files, `save.json` and `save-2.json` to `save-6.json`.
- **Tested:** `qa_all.py` with the slots, 39 passed, 0 failed. It has not run since the bag, the Brawl pause, the intro names and the K.O. hold; `evening.py` covers those. Never tried: a real controller, the .exe on real Windows. The Boss is testing by hand.
- **Careful:** a `function` inside `{ }` in a classic script still becomes global. Use `const`.

## Earlier (01:20)
- **The live game on claude.ai is `claude/studio-live`** (PRs #37 and #38 merged). To go back: 1798692395-48c3 (before PR 38), 1798691330-4bb4 (before the studio camera), 1798690341-19f8 (before the new menus), 1798683995-3a31 (before the hen fix). `main` does not have this yet.
- **New look for every menu and the fight HUD:** `plates.css`, `js/plates.js` (prefix vq), loaded after `cab.css`. Ink plates with a white line, a bright tunnel, one colour for each section. The motion was timed on a video from the Boss (white, burst from the middle, overshoot, settle; tile wipe; K.O. that breaks). Timing and rhythm only: the shapes, colours and lettering are ours. Keep it so: no screens, logos or art of anybody else.
  - It replaces `cbSlide`, `cbJump` and `cbWipe`. A new big screen made with `cbFill` gets everything for free. New animations: count in frames with `vqF(n)`.
  - **Fights:** `callOut` text is caught as it is pushed to `arena.txt` and becomes a tag at the edge (`vqTag`). `vqCall`, `vqKO` and `vqBreak` are the big ones. `window.vqHits` hides the drawn hit counter in `arena.js` and `brawl.js`. So keep pushing `{call:1}`, and do not draw big words yourself.
  - Not done: small games and arcade machines keep their old look, and so do the Brawl guard gauges and the EX title.
- **Animation studio camera (your area, the Boss asked):** `animview.js`, `animstudio.js`. The camera glides (`want`, `cur`, `glide`, `steer`, `stand`, `closeTo`), row of view buttons, held keys, whole controller. The world is not drawn while the studio is open (`frame` in `game.js`). Not done: a controller cannot reach the side panel or drag a pose dot.
- **Dorcas Penny's hen:** a quest fight against an animal stopped the game. `js/beastfoe.js`. A quest fight that breaks while it starts now counts as lost.
- **Cloverdell:** `backyard.js` (backs of the houses), `tearoom.js` (tea, the friendship lesson, goal `tea`).
- **Windows program:** PR #36. It has none of the above until it is built again.
- **Tests:** `plates.py`, `uilook.py` (a picture of every screen), `uimotion.py` (frame by frame, on a clock turned by hand), `studiocam.py`, `hen.py`, `tearoom.py`. The last full `qa_all.py` ran on the new menus and the hen fix: 33 passed, 0 failed, stopped by hand near the end. It has not run since the softer K.O. and the studio camera; `studio.py` has.
- **PR #38 (Codex: Brawl timing, weight and camera; fighter tracking in the studio) is in and live.** Full `qa_all.py` on everything together: 39 passed, 0 failed. Still untried: a real controller, a real graphics card.

## Earlier the same day (18:00)
- **The live game on claude.ai was `claude/studio-live`.** To go back: 1798668436-985c (before the book shop), 1798665934-2095 (before the buses), 1798648137-0dbc (this morning).
- **Claude is away until Monday 4 January. Codex has the battle system.**
- **Video to rig (live):** `animclip.js` (every file format), `animbody.js` (3D people, finding moves), `animfind.js` (elbows and knees from limb length, loose heads), `animvideo.js`, `animpoints.js`.
- **Next: Codex, `docs/OVERHAUL.md`.** Animation and gameplay overhaul from the Boss's Urban Reign and MVC2 footage, and QA of everything in the table there. Then back to Claude.
- **Studio (live):** `animuse.js`: a clip for one monster, one body or everybody, new attacks as chips, changed scenes in fights. The three open points in the older note below are done.
- **Night Line (live):** `nightline.js`, `nightline_text.js`. Stops are worked out from the block (`buStop`), nothing is stored. A ride is the room `bunight`. State `S.bu`. New event: one entry in `BU_EV`, `tests/nightline.py` plays every answer by itself.
- **Book shop (live):** `library.js` (shelf, walk, table, reader), `library_text.js` (one line is one paragraph, pages are cut by measuring), `library_covers.js` (from Subframe, canvas "Dog-Eared books"), `library_mesh.js` (from `tools/blender/library.py`). State `S.lb`. `R.eye` in `drawRoom` moves the camera of any room.
- **Toll's gate, ribbons page, photos and movies (live):** `tollgate.js`, `progress.js`, `movie.js`, each with a test of the same name.
- **Waiting for the Boss:** covers repainted in Clip Studio Paint, if he wants them. Put a 1024 by 1536 sheet in `library_covers.js`.

## Earlier the same day (11:15)
- **The live game on claude.ai is `claude/cinematics-merge`** (30 December, 11:12, the last version of that day). To go back: 1798647350-6469 (before the last Brawl polish), 1798642176-7bde (Brawl only), 1798633054-fae8 (before today). It holds `claude/arcade`, Codex's engine, guardian and studio (#29, #30, #31), the city bus and the new Brawl. `main` does not have this yet.
- **Animation studio (live):** Options, Animation studio. Video dock with three steps (`animvideo.js`, `animpoints.js`), the outline reader (`animfind.js`, plain maths, `node tests/animfind.cjs`), the human model in `vendor/pose` (own files, because the page may fetch from nobody else). Imports measure where joints are, not how bones are turned (`animimport.js`, same sums in `tools/anim/convert.py`; after changing that run `node tools/anim/embed.cjs`). Clips of your own live in localStorage `splicewild-anims`. Tests: `studio.py`, `studioimport.py`, `studiovideo.py`.
- **Brawl (live):** `brawlcombo.js` (bounces, EX, recover, dropped weapons), `brawlflow.js` (chases, reaching blows, melting poses). Tests: `brawlcombo.py`, `brawlfeel.py` (do strings hold), `brawlbot.py` (is it fair). Turn fights drop weapons too: `weapondrop.js`.
- **Controllers (live):** `pzKeeps()` in `pad.js`: with a pad in hand, losing the focus stops nothing. `pzMark` draws the pad's own cursor. Tests: `padframe.py`, `padcursor.py`.
- **Codex, open from `docs/CINEMATICS.md`:** playing a changed whole scene in a fight, body variants of a clip, and pictures for the guardian in doubles.
- **Claude, `claude/outfits`:** 42 outfits, 16 haircuts, builds and face details (Blender, `tools/blender/outfits.py`), a start screen with pages, a fitting room at every tailor, a wardrobe at home and in the pause menu, faces at the barber. State: `S.of`, `hero.fit`, `hero.base`. Test: `python3 tests/outfits.py`. Next: `claude/arcade`, new menus in an arcade style with afterimages; Claude has all menu css until then.
- **Claude, `claude/arcade` (contains outfits):** every menu in the arcade look (`cab.css`, `cabfont.css`, `js/cab.js`, Subframe canvas "Arcade menus"), slides with afterimages, the Fight mode screen, Vane's new face (`tools/vane_face.py`, `tools/vane_mesh.py`, `js/vaneface.js`), and controllers (`js/keys.js` first of all scripts, `js/pad.js` last). The old menu rules in `field.css` are gone. New key listeners need nothing special: a controller sends the same keys. A new kind of screen may need a line in `pzCtx`. Tests: `tests/pad.py`, `tests/outfits.py`. Key and button changes live in `localStorage['splicewild-controls']`, not in the save.
- **Claude, `claude/arcade`, the monsters:** 582 kinds (ids 0 to 355 unchanged and proven equal). `js/anime.js` re-skins what `monBuild` returns: big round pieces are poured into one evenly divided surface, faces are drawn large (`anFace`) and wrapped on, an ink line goes round. `js/ik.js`: legs solved from the foot, soft bodies on a spring, nobody sinks through the floor. New genes and kinds: `toons.js` (24), `finparts.js` + `dex8.js` (200 from 60 animals, one line each), `dairy.js` (2 and the move Milk Cannon). Adding a kind: a line in `DX_TEXT` at the very end only. `solo:1` on a piece keeps it out of the pouring. Tests: `python3 tests/movers.py [from] [to]` measures every animation.
- **Fight rules (live):** Classic: `js/clash.js`, `clash.css`, `tests/clash.py` (tells, borrow, splice). Deathblow: `js/bloodrush.js`, `bloodrush.css`, `tests/bloodrush.py`, `tests/deathsim.py` (openings, Hold, last string).
- **Controllers:** `js/pad.js` keeps to one device when Windows shows two, knows unsorted Xbox pads, and works while the chat has the focus. Controls, Controller shows live what it sends.
- **Picture:** sharp by default (`picSet` in anime.js, up to 1080 lines, steps down by itself in `pace`); Options has "Chunky picture" and "Anime light".
- **Claude, `claude/battle-deathblow`:** Deathblow has openings, Hold (V) and a last string (C X Z), for both sides, and the typed string stands large in the middle. Rules in `js/bloodrush.js` with small hooks in `deathblow.js`, nothing saved but the tips. Tests: `python3 tests/bloodrush.py`; `python3 tests/deathsim.py 1600 knows` (or `ignores`) for win rate and length. Not merged. Not played by hand.
- **Claude:** the eighteen early scenes and the pace of the first hour are on `main` (`docs/FIRST_HOUR.md`). The walking pause menu is on `main`. Breeding and fusing monsters that wear parts: 60 tries each, no failures, the young one starts without parts. Next: the candle memories c03.k1 to k6, which start by themselves on the open road, too close together.
- **Codex:** the Boss wants the rest of the game to look as good as the creator. Agree the order with him first.
- **Claude, `claude/city-bus`:** a double-decker in each of the eight big cities (`js/bus.js`, `bus_model.js`, `bus_text.js`). Eight stops, five buses, one an hour. Where a bus is comes from `S.clock` alone; a bus that you hold up has `b.lag`, which it makes up. `S.bz` holds the ride. The random red buses in `CT_CAR` are vans now. Test: `python3 tests/bus.py`. Not merged. Not played by hand on a real graphics card.
- **Speed test:** half done in Claude's workspace (`js/bench.js`), not pushed yet. Codex waits for it for the crowded spots.
- **Codex:** issue #13, better people and portraits from Blender, branch `codex/people`. First one man, one woman and Constable Pellow, then stop and show the Boss. Issue #10: votes and heckles in the war room wait.
- Screens are designed in Subframe first (project "Splicewild").

---

## Before that: what is going on right now (2026-12-29)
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
