# Animation import

Load `js/animimport.js` after Three.js r128 and before the studio. The first local import requests the classic GLTFLoader or FBXLoader and FBX's fflate from jsDelivr, pinned to three@0.128.0. The model stays local. For offline editing, preload the same files from that package's examples/js directory, with libs/fflate.min.js before loaders/FBXLoader.js.

## Studio API

```js
const {bones, map, clip, warnings} = await axReadModel(file);
const fixed = {...map, armL: bones[2], jaw: ''};
const preview = await axReadModel(file, fixed);
axSaveBoneMap(bones, fixed);
```

Use `axBoneSlots` as the target list and `bones` as the source dropdown, plus an empty option to disable a slot. Show warnings and caught error messages. `axGuessBones(bones)` recognises Mixamo, Rigify and Valve biped names. Explicit edits override saved corrections, which override guesses. `axLoadBoneMap(bones)` returns stored overrides or an empty object. Pass null to the save helper to clear them. Storage is local to this browser and keyed by the sorted bone names. A blocked or full store can reject a save.

## Blender

Run from the repository root. Keep the converter beside the checkout as it reads the shared mapping table from js/animimport.js. Use a separate output filename.

```sh
blender -b --disable-autoexec take.blend --python-exit-code 1 --python tools/anim/convert.py -- take.anim.json --armature Rig --start 1 --end 49 --fps 30
```

The active scene supplies the evaluated pose, action, constraints, frame rate and default frame range. Choose the armature if there are several. Optional `--map bones.json` takes the same slot dictionary, using exact Blender names such as `{"armL":"DEF-upper_arm.L"}`. The browser loader may sanitise punctuation.

For Source Filmmaker, export the skeletal animation from the session as SMD or DMX. Enable Blender Source Tools in a compatible Blender release. Import the matching skeleton first if the animation lacks one. Save the animated scene as a .blend and run the command above. For a self-contained skeletal export with the add-on enabled, try direct import into an empty scene.

```sh
blender -b --disable-autoexec --python-exit-code 1 --python tools/anim/convert.py -- take.anim.json --source take.smd --start 0 --end 60
```

## Sampling and checks

Use a self-contained GLB or an FBX with baked transforms. The browser samples the first take at 30 Hz including both endpoints, up to ten minutes. Export from frame zero to avoid extra leading time. Translation starts at zero and scales the root-to-head distance to 0.72 game units when available. Rotation is relative to the rig at rest, in Y-up game axes. Joint bends are approximate. Check facing, foot contact and the initial pose in the studio. Assign tags and contact times there. No meshes, textures or source clips go into JSON.

With three@0.128.0 under tests/node_modules, run `node tools/anim/test.cjs /path/to/blender`. It builds a temporary two-bone rig, converts its .blend, reads both exports through the real r128 loaders in Node, checks the v1 compiler and saved corrections, then removes the fixtures.

## MP4 to keyframes

Open Reference and choose a local clip. Set the trim and frame rate. Pause on a readable pose. Use Points and place Chest on the desired fighter before Detect. The optional detector downloads MediaPipe and a model on demand. Manual placement and Track +12 work offline. Select a joint and drag on the video to correct it. Set matching joints at two times for interpolation. Review short runs for drift, especially through cuts. Apply keys writes screen angles to the selected role. Undo reverses that edit. Export JSON to keep the result. This is a 2D estimate, with no depth recovery.
