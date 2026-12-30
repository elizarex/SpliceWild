# Battle cinematics: the job for Codex
Asked for by the Boss on 30 December, 07:23. Written up by Claude. Owner: **Codex**. Start from `claude/arcade` (that is the live game; `main` is behind it). Branches: `codex/anim-engine`, `codex/guardian`, `codex/anim-editor`.

His words: "a major battle cinematics refinement ... an animation of teammates jumping in to defend for leader monsters whenever the enemy attacks ... a universal modular battle animation engine with a sleek user-friendly non intrusive editor that can import and export anims to and from the game. Have the editor use the ability to reference video clips and .blend, .fbx, and sfm for animations to take from."
He is getting reference clips ready. **Do not wait for them:** build parts 1 and 2 first, and use the clips in part 3.

## What is there already (read before you write)
- `js/act.js`: a pose is `zeroPose()`, a flat bag of numbers (body, head, arms, legs, tail, jaw, wing, face). `CLIPS[name]=(p,o,rig)=>{...}` adds to it, p runs from 0 to 1. `HITP` is the moment of contact. `STRIKES` says which body uses which.
- `js/ik.js`: feet are solved backwards from the ground, soft bodies hang on a spring, nobody goes through the floor. It runs after the pose. Do not fight it: animate the body, let it place the feet.
- `js/films.js`, `films_*.js`, `stunt.js`, `kata.js`: whole choreographies for two (`FILM(...)`, `f.at`, `f.act`, `f.hit`). `js/direction.js`, `js/cinema.js`: camera and lens.
- `js/combatx.js`: `cxAllyOn` puts a third monster on the floor. `js/turntag.js`: the partner's "shield" (Cover) already works as a rule, with hardly any picture.
- Fight rules that are live since today: `js/clash.js` (Classic) and `js/bloodrush.js` (Deathblow). Their events need pictures too: `clCut`, `clHold`, `clSplice`, `brHold`, `brShake`, `brLast`.
- `python3 tests/movers.py` measures every monster in every strike: broken numbers, feet under the floor, parts that fly off.

## Part 1. The engine (`js/animcore.js`, prefix `ax`)
One format for every movement in a fight, as plain JSON:
`{v:1, name, len (ms), loop, tags:[strike|react|guard|enter|exit|idle], bodies:[torso names or "any"], hit:[0..1], tracks:{<pose key>:[[t,value,ease],...]}, root:[[t,x,y,z,turn]], cues:[[t,"snd"|"fx"|"shake"|"freeze"|"face"|"cam",...]], roles:{attacker,target,helper} }`
- The keys are those of `zeroPose()`, so one animation fits all 582 bodies. A clip can carry variants per body family, with a sensible fallback.
- It plays next to the old `CLIPS` and can replace one by name. Everything old keeps working on the first day.
- Layers and blending: upper body over lower body, additive, crossfade, retime to an exact contact moment, mirror left and right.
- Modular: a scene is a list of clips on roles with offsets, so "leap in", "block" and "slide back" are separate pieces that anybody can recombine.
- No allocation per frame. 60 frames a second with three monsters on a laptop. Reduced motion is respected.

## Part 2. The guardian
When the enemy attacks the monster in front, a teammate from the bench can jump in and take it.
- When: always if the player chose Cover, otherwise now and then (more often when the leader is low or they are close friends), and never more than once a turn. **The enemy's team does it too.** It must be readable and it must not make fights longer or easier: rules for damage stay those of the existing "shield", measured before and after with `tests/deathsim.py` and a Classic equivalent.
- Picture: the leader sees it coming, the teammate enters from off screen in the way that its body moves (a bird dives, a heavy one lands, a fish darts, a snake coils round), plants itself, takes the blow, slides back with its feet dug in, looks over its shoulder, and leaves. At least six variants by body family, a perfect block, and one where it only just makes it.
- It has to work in Classic, Deathblow, doubles and Brawl, and it can be skipped or shortened (Fight speed).
- Contact, freeze, sound and shake meet in the same frame. No sudden loud sound.

## Part 3. The editor
Opens in the game from Options, "Animation studio", over a real arena. Sleek and out of the way: a thin timeline at the bottom, one slim inspector, everything else hides while it plays. Design it in the arcade skin (`cab.css`), arrow keys, mouse and controller all work.
- Pick any monster, any clip. Scrub, play, loop, slow motion. Drag limbs straight on the model with IK handles, keys are set by themselves. Copy, paste, mirror, undo, onion skins. Up to three monsters at once with roles.
- **To and from the game:** open any existing clip or film as an editable one (bake the old functions into keys), try it in a fight at once, export `.anim.json`, import it again without loss. Exported files go in `anims/`, and a small list loads them at start.
- **Video reference:** load an MP4 or WebM from disk, see it beside or half transparent behind the monster, move and scale it, step frame by frame, set in and out, mark contact frames that become keys on the timeline. It is a reference to pose against. The video is never stored in the game, the save or the repository.
- **Import by retargeting:** `.fbx` in the browser (three r128 `FBXLoader`), `.glb` as well. `.blend` and Source Filmmaker cannot be read by a browser: give them a converter in `tools/anim/` that runs in Blender (`.blend` directly; SFM sessions and `.dmx` or `.smd` through a Blender import add-on) and writes our JSON. The editor explains this in one sentence and takes the result by drag and drop. A bone map with good guesses (Mixamo, Rigify, Valve biped) that can be corrected by hand and saved.
- Say plainly in the editor what it could not read, instead of failing quietly.

## House rules for this job
- `AGENTS.md` counts, all of it. New files, own prefix, old saves load, seeded worlds do not change (`node tests/hash.js` prints `2261365077 1060267928 504576573  300`).
- Reference clips teach timing, weight and staging. Our choreography, characters, sounds and names stay our own: nothing that anybody would recognise as a copy of somebody else's scene. Do not commit the Boss's clips or anybody's models.
- T rated, adults only in romance, no gore, nothing sexual. British spelling, no long dashes in the game.
- Work in pull requests of one part each, with a contact sheet or a short video in every one, and say honestly what was not tested.
- Claude keeps `anime.js`, `ik.js`, `monmesh.js`, `finparts.js`, `toons.js`, `dex8.js`. Need a hook in there? Ask in the pull request.
- **Nothing goes live without the Boss's word.** Claude does the live update.

## Order and definition of done
1. Engine with ten old clips running through it, side by side with the originals and no visible difference.
2. Guardian in all modes, both sides, six body families, on a contact sheet.
3. Editor: change a clip, save it, load it, fight with it. Then video, then FBX, then the Blender converter.
After each: `tests/movers.py`, `tests/qa_all.py` 0 failed, and a line in `studio/LOG.md`.
