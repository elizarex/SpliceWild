"""Bake a Blender armature into Splicewild v1. See README.md."""
import argparse
import json
import math
import re
import sys
from pathlib import Path

import bpy
from mathutils import Quaternion, Vector

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
RIG = None  # the studio fills this in when it saves the script by itself

parser.add_argument("--armature", help="Armature object name")
parser.add_argument("--map", type=Path, help="JSON slot to bone overrides")
parser.add_argument("--source", type=Path, help="SMD or DMX via Blender Source Tools")
parser.add_argument("--fps", type=int, default=30, choices=range(1, 121), metavar="1..120")
parser.add_argument("--start", type=int)
parser.add_argument("--end", type=int)
# From Blender's own Text editor (Scripting, Run Script) there are no arguments: the file lands beside the .blend.
argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [
    str(Path(bpy.data.filepath).with_suffix(".anim.json")) if bpy.data.filepath else str(Path.home()/"take.anim.json")]
args = parser.parse_args(argv)
if args.source:
    if args.source.suffix.lower() not in (".smd", ".dmx"):
        parser.error("Export the session as skeletal SMD or DMX first.")
    try:
        result = bpy.ops.import_scene.smd(filepath=str(args.source.resolve()))
    except (AttributeError, RuntimeError) as err:
        parser.error(f"Enable Blender Source Tools or import and save a .blend first. {err}")
    if "FINISHED" not in result:
        parser.error("Source import cancelled.")

scene = bpy.context.scene
arms = [o for o in scene.objects if o.type == "ARMATURE" and
        (not args.armature or o.name == args.armature)]
if len(arms) > 1 and not args.armature:  # the one you have selected, or else the ones that move
    active = bpy.context.view_layer.objects.active
    arms = [active] if active in arms else [a for a in arms if a.animation_data and a.animation_data.action] or arms
if len(arms) != 1:
    parser.error("Specify one --armature. Found: " + ", ".join(o.name for o in arms))
arm = arms[0]
# Share the browser's declarative aliases and signed channels without executing JS.
if RIG:
    rig = RIG
else:
    source = (Path(__file__).resolve().parents[2]/"js"/"animimport.js").read_text("utf8")
    rig = json.loads(re.search(r"const rig=(\[.*?\]);", source, re.S)[1])
names = {}
for bone in arm.data.bones:
    key = re.sub("[^a-z0-9]", "", bone.name.lower().split("|")[-1])
    names.setdefault(re.sub("^(mixamorig[0-9]*|valvebipedbip0*1|bip0*1|def|org)", "", key), bone.name)
custom = json.loads(args.map.read_text("utf8")) if args.map else {}
if set(custom) - {r[0] for r in rig}:
    parser.error("Unknown slot in map")
slots = {}
for slot, aliases, keys in rig:
    name = custom.get(slot, next((names[a] for a in aliases.split() if a in names), ""))
    if name:
        if name not in arm.data.bones:
            parser.error(f"Missing bone for {slot}: {name}")
        slots[slot] = name
if not slots:
    parser.error("No matching bones. Supply --map.")
print("Bone map:", json.dumps(slots))
first = args.start if args.start is not None else scene.frame_start
last = args.end if args.end is not None else scene.frame_end
duration = (last-first)*scene.render.fps_base/scene.render.fps
if not .001 <= duration <= 600 or duration*args.fps >= 30000:
    parser.error("Choose a positive range up to ten minutes and fewer than 30000 samples.")
count = math.ceil(duration*args.fps)
clip = dict(v=1, name=args.output.name.split(".")[0][:180] or "Import",
            len=round(duration*1000), loop=False, tags=[], bodies=["any"],
            hit=[], tracks={}, root=[], cues=[], roles={})
basis = Quaternion((1, 0, 0), -math.pi/2)
root = slots.get("root") or slots.get("hips")
previous = {}
memory = {}
YUP = lambda v: Vector((v.x, v.z, -v.y))
JOINTS = ("root", "hips", "armL", "armR", "legL", "legR", "elbowL", "elbowR", "kneeL", "kneeR",
          "handL", "handR", "footL", "footR")
ENDS = {"handL": "elbowL", "handR": "elbowR", "footL": "kneeL", "footR": "kneeR",
        "elbowL": "armL", "elbowR": "armR", "kneeL": "legL", "kneeR": "legR"}
BY_PLACE = {"rx", "ry", "rz", "aL", "aR", "oL", "oR", "eL", "eR", "eW", "lA", "lB", "oA", "oB", "kA", "kB", "kW"}


def near(value, last):
    """The same angle, on the side of the last one."""
    return value if last is None else value+round((last-value)/math.tau)*math.tau


def pose(at):
    """Where the joints are, not how the bones were turned. The same sums are in js/animimport.js."""
    left_arm, right_arm, hip = at.get("armL"), at.get("armR"), at.get("hips") or at.get("root")
    if not (left_arm and right_arm and hip):
        return None
    left, up = left_arm-right_arm, (left_arm+right_arm)/2-hip
    if at.get("legL") and at.get("legR") and (at["legL"]-at["legR"]).length > 1e-4:
        left = left.normalized()/2+(at["legL"]-at["legR"]).normalized()/2
    left.y = 0
    if left.length < 1e-4 or up.length < 1e-4:
        return None
    yaw = near(math.atan2(-left.z, left.x), memory.get("yaw"))
    memory["yaw"] = yaw
    memory.setdefault("first", yaw)
    u = Quaternion((0, 1, 0), -yaw) @ up.normalized()
    o = {"rx": math.atan2(u.z, u.y), "rz": math.atan2(-u.x, math.hypot(u.y, u.z)), "ry": yaw-memory["first"]}
    # Three's intrinsic YXZ, one turn at a time.
    turn = Quaternion((0, 1, 0), yaw) @ Quaternion((1, 0, 0), o["rx"]) @ Quaternion((0, 0, 1), o["rz"])
    inv = turn.inverted()
    for a, b, c, swing, out, bend, side, on in (
            ("armL", "elbowL", "handL", "aL", "oL", "eL", 1, "eW"), ("armR", "elbowR", "handR", "aR", "oR", "eR", -1, "eW"),
            ("legL", "kneeL", "footL", "lB", "oB", "kB", 1, "kW"), ("legR", "kneeR", "footR", "lA", "oA", "kA", -1, "kW")):
        if not (at.get(a) and at.get(b)) or (at[b]-at[a]).length < 1e-5:
            continue
        d = inv @ (at[b]-at[a]).normalized()
        o[out] = math.asin(max(-1, min(1, d.x*side)))
        s = memory.get(swing, 0) if math.hypot(d.y, d.z) < .2 else math.atan2(-d.z, -d.y)
        o[swing] = memory[swing] = near(s, memory.get(swing))
        if at.get(c) and (at[c]-at[b]).length > 1e-5:
            o[bend] = math.acos(max(-1, min(1, (inv @ (at[c]-at[b]).normalized()).dot(d))))
            o[on] = 1
    return o


def thin(rows, tolerance=.02):
    """Only the keys that the movement needs."""
    keep, stack = {0, len(rows)-1}, [(0, len(rows)-1)]
    while stack:
        a, b = stack.pop()
        worst, at = tolerance, None
        for q in range(a+1, b):
            u = (rows[q][0]-rows[a][0])/(rows[b][0]-rows[a][0])
            d = abs(rows[q][1]-rows[a][1]-(rows[b][1]-rows[a][1])*u)
            if d > worst:
                worst, at = d, q
        if at is not None:
            keep.add(at)
            stack += [(a, at), (at, b)]
    return [r for n, r in enumerate(rows) if n in keep]


for i in range(count+1):
    frame = first+(last-first)*i/count
    scene.frame_set(math.floor(frame), subframe=frame % 1)
    obj = arm.evaluated_get(bpy.context.evaluated_depsgraph_get())
    world = {k: obj.matrix_world @ obj.pose.bones[n].matrix for k, n in slots.items()}
    if not i:
        rest = {k: (basis @ (obj.matrix_world @ arm.data.bones[n].matrix_local).to_quaternion()).inverted()
                for k, n in slots.items()}
        parents = {k: next((j for p in arm.data.bones[n].parent_recursive
                            for j, b in slots.items() if p.name == b), None) for k, n in slots.items()}
        if root:
            start = (obj.matrix_world @ obj.pose.bones[root].matrix).translation
            height = (start-world["head"].translation).length if "head" in world else 0
            scale = .72/height if height > .001 else 1
    delta = {k: basis @ m.to_quaternion() @ rest[k] for k, m in world.items()}
    values = {}
    for k, _, keys in rig:
        if k not in slots:
            continue
        q = delta[k]
        if parents[k]:
            q = delta[parents[k]].inverted() @ q
        # Blender's extrinsic ZXY corresponds to Three's intrinsic YXZ.
        xyz = list(q.to_euler("ZXY"))
        if k == "root":
            keys = "rx turn rz"
        elif k.startswith(("elbow", "knee")):
            xyz[0] = 2*math.acos(min(1, abs(q.w)))
        elif k == "jaw":
            xyz[0] = max(0, min(1, xyz[0]/.62))
        for key, v in zip(keys.split(), xyz):
            if key != ".":
                channel = key.lstrip("-")
                values[channel] = values.get(channel, 0)+(-v if key.startswith("-") else v)
    spots = {k: YUP((obj.matrix_world @ obj.pose.bones[slots[k]].matrix).translation) for k in JOINTS if k in slots}
    for end, before in ENDS.items():  # an arm without a hand ends where its last bone points
        if end not in spots and before in slots:
            spots[end] = YUP(obj.matrix_world @ obj.pose.bones[slots[before]].tail)
    placed = pose(spots)
    if placed:
        values = {k: v for k, v in values.items() if k not in BY_PLACE}
        values.update(placed)
        values["turn"] = 0
    t = round(i/count, 6)
    for key, v in values.items():
        v += round((previous.get(key, v)-v)/math.tau)*math.tau
        previous[key] = v
        if key != "turn":
            clip["tracks"].setdefault(key, []).append([t, round(v, 6), "linear"])
    if root:
        pos = basis @ ((obj.matrix_world @ obj.pose.bones[root].matrix).translation-start)*scale
        if memory.get("first"):
            pos = Quaternion((0, 1, 0), -memory["first"]) @ pos
        clip["root"].append([t, *[round(v, 6) for v in pos], round(previous.get("turn", 0), 6)])
clip["tracks"] = {k: thin(v) for k, v in clip["tracks"].items()}
args.output.write_text(json.dumps(clip, allow_nan=False, separators=(",", ":"))+"\n", encoding="utf8")
print(f"Wrote {count+1} samples to {args.output}")
