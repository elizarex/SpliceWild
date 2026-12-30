"""Rebuild the embedded train equipment meshes with blender -b -t 1 -P tools/expressarms.py."""
from pathlib import Path
import json
import math
import bmesh

# Side elevation in integer art units. X points forwards, Y up, Z across.
# Palette slots: frame, enamel, brass, signal light, recess, polished edge.
def solid(col, points, faces):
    verts = [mesh.verts.new(p) for p in points]
    for face in faces:
        mesh.faces.new([verts[i] for i in face]).material_index = col


def join(col, a, b):
    n = len(a)
    sides = [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)]
    solid(col, a+b, [list(range(n)), list(range(n, 2*n))]+sides)


def panel(col, width, outline):
    join(col, *[[(x, y, z) for x, y in outline] for z in (-width, width)])


def block(col, x, y, end, top, width):
    panel(col, width, [(x,y), (end,y), (end,top), (x,top)])


def tube(col, x, end, y, radius):
    ring = [(round(y+radius*math.sin(i*math.pi/4)), round(radius*math.cos(i*math.pi/4))) for i in range(8)]
    join(col, *[[(a,b,c) for b,c in ring] for a in (x,end)])


def grip():
    panel(0, 31, [(-86,-16),(4,-26),(-51,-186),(-135,-174)])
    panel(1, 34, [(-80,-51),(-17,-54),(-56,-164),(-117,-154)])
    panel(2, 36, [(-81,-76),(-64,-90),(-81,-108),(-98,-90)])
    panel(4, 34, [(-136,-171),(-48,-183),(-51,-200),(-141,-188)])
    panel(2, 12, [(-19,-95),(72,-95),(72,-22),(60,-22),(60,-83),(-19,-83)])


def deagle():
    # A cream carriage roof, fluted gold nose and three diagonal ticket marks.
    grip()
    panel(0, 39, [(-119,6),(-99,-36),(269,-36),(311,-7),(311,19)])
    panel(1, 44, [(-118,3),(329,3),(329,42),(286,72),(-83,72),(-118,50)])
    block(5,-85,60,281,74,34)
    for x in (-87,-56,-25):
        panel(0,46,[(x,12),(x+13,12),(x+31,53),(x+18,53)])
    panel(2,47,[(205,3),(293,3),(258,71),(170,71)])
    block(0,15,21,145,44,46)
    block(3,33,27,123,37,48)
    block(0,272,71,295,92,10)
    tube(0,314,353,19,37)
    tube(2,344,373,19,40)
    tube(4,372,379,19,25)


def rifle():
    # Swept walnut silhouette and a long, blue station telescope.
    panel(1,32,[(-353,-147),(-319,4),(-180,16),(-82,-6),(37,-6),
                (5,-66),(-146,-74),(-293,-169)])
    panel(0,36,[(-368,-155),(-337,8),(-310,5),(-342,-168)])
    panel(2,34,[(-302,-94),(-282,-66),(-157,-24),(-195,-56)])
    grip()
    tube(0,-117,792,11,24)
    panel(1,38,[(-94,-40),(220,-54),(422,-19),(439,9),(-94,9)])
    block(0,-103,-19,202,40,36)
    for x in (37,166,352):
        block(2,x,-33,x+18,37,40)
    for x in (10,140):
        block(0,x,37,x+32,92,16)
    tube(0,-61,195,99,29)
    tube(2,-81,-42,99,37)
    tube(0,178,277,99,46)
    tube(2,260,282,99,49)
    tube(3,282,285,99,36)
    tube(2,739,762,11,32)
    tube(0,762,856,11,29)
    tube(4,856,861,11,18)


def assault():
    # Open triangular stock and signal-orange handguard.
    grip()
    block(0,-303,-5,-45,44,29)
    panel(0,22,[(-300,-92),(-274,-118),(-46,-6),(-63,21)])
    block(1,-321,-126,-281,48,36)
    panel(0,40,[(-106,-36),(216,-55),(271,43),(208,65),(-80,65)])
    panel(1,43,[(83,-44),(161,-46),(179,-123),(230,-195),(157,-223),(109,-145)])
    panel(4,45,[(146,-208),(219,-179),(238,-205),(161,-235)])
    tube(0,206,566,15,27)
    panel(1,45,[(201,-39),(398,-35),(472,11),(439,54),(218,54)])
    for x in (246,287,328,369):
        panel(4,47,[(x,-13),(x+20,-13),(x+38,32),(x+18,32)])
    block(2,-44,5,166,25,44)
    block(3,-33,9,15,21,46)
    block(0,-32,62,180,78,26)
    block(1,6,77,74,109,19)
    block(3,74,79,78,108,14)
    tube(2,514,541,15,35)
    tube(0,541,596,15,40)
    tube(4,596,601,15,24)


models = []
for make in (deagle, rifle, assault):
    mesh = bmesh.new()
    make()
    bmesh.ops.recalc_face_normals(mesh, faces=list(mesh.faces))
    bmesh.ops.triangulate(mesh, faces=list(mesh.faces))
    mesh.verts.index_update()
    assert all(e.is_manifold for e in mesh.edges)
    assert all(f.calc_area() > 0 for f in mesh.faces)
    points = [[round(c) for c in v.co] for v in mesh.verts]
    faces = [[f.material_index, *(v.index for v in f.verts)] for f in mesh.faces]
    models.append([points, faces])
    print(make.__name__, len(points), 'vertices', len(faces), 'triangles')
    mesh.free()

target = Path(__file__).resolve().parents[1] / 'js' / 'expressarms.js'
source = target.read_text(encoding='utf8')
start, stop = '// BEGIN BLENDER', '// END BLENDER'
prefix, tail = source.split(start)
_, suffix = tail.split(stop)
data = ',\n'.join(json.dumps(m, separators=(',', ':')) for m in models)
target.write_text(prefix+start+'\n'+data+'\n'+stop+suffix, encoding='utf8', newline='\n')
