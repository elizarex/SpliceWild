"""blender -b --factory-startup --python-exit-code 1 -P tools/blender/headdetail.py"""
import bpy
import json
import math
from pathlib import Path
from mathutils import Vector

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "Facial anatomy"
folder = Path(__file__).resolve().parent
bpy.context.preferences.filepaths.save_version = 0
materials = []
for name, rgb in zip("main lite pale acc accD far ink".split(),
                     [(0.13,.42,.39),(.26,.62,.51),(.9,.88,.63),(.97,.46,.09),
                      (.56,.16,.04),(.06,.23,.24),(.02,.03,.06)]):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb,1)
    materials.append(mat)

# Profile stations in frontal view: centre x,y,z, transverse and forward radii.
# Closed ends. The first and last station are points. One side is mirrored in game.
def relief(name, bands, *rows, sides=5):
    verts, faces, colours = [], [], []
    def point(x,y,z):
        verts.append((x/1000,-z/1000,y/1000))
    def face(indices, band):
        faces.append(indices)
        colours.append(int(bands[band]))
    point(*rows[0])
    for j, (x,y,z,w,d) in enumerate(rows[1:-1],1):
        tangent = Vector(rows[j+1][:2])-Vector(rows[j-1][:2])
        dx,dy = tangent.normalized()
        start = len(verts)
        for i in range(sides):
            a = math.tau*i/sides
            r = w*math.sin(a)
            point(x+dy*r,y-dx*r,z+d*math.cos(a))
        for i in range(sides):
            a,b = start+i,start+(i+1)%sides
            if j == 1:
                face((0,b,a),0)
            else:
                face((a-sides,b-sides,b,a),j-1)
    point(*rows[-1])
    for i in range(sides):
        face((start+i,start+(i+1)%sides,len(verts)-1),-1)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    assert not mesh.validate(), name
    for mat in materials:
        mesh.materials.append(mat)
    for poly, colour in zip(mesh.polygons,colours):
        poly.material_index = colour
    mesh.update()
    obj = bpy.data.objects.new(name,mesh)
    index = len(scene.objects)
    scene.collection.objects.link(obj)
    obj.location = (3.5*(index%5),0,-2.7*(index//5))
    obj.modifiers.new("Bilateral","MIRROR")

# Supraorbital arches, feather brows, bony bosses and visor surround.
relief("arc","511",(130,520,760),(315,578,762,68,99),(548,540,610,84,126),(759,342,421))
relief("ridge","5043",(121,439,813),(282,488,814,67,90),(542,556,624,111,151),(765,563,355,74,117),(989,721,43))
relief("quill","123",(148,480,790),(395,541,740,84,105),(692,632,401,135,140),(1080,914,-109),sides=4)
relief("bump","012",(275,410,699),(409,545,652,173,157),(538,667,484,139,169),(590,732,298),sides=7)
relief("visor","545",(10,530,671),(259,563,746,78,111),(694,502,536,95,123),(940,355,270),sides=4)
relief("shell","543",(200,545,608),(432,663,512,144,159),(687,624,293,199,186),(1046,433,-38),sides=4)

# Malar pads, freckles, suborbital streaks and folded jowls.
relief("apple","012",(382,-220,821),(545,-261,775,142,123),(756,-257,559,173,194),(942,-193,298),sides=7)
relief("seed","433",(522,-208,787),(578,-216,901,43,48),(620,-228,879,38,41),(668,-245,815),sides=4)
relief("tear","654",(603,-95,746),(631,-183,780,48,57),(675,-336,672,65,82),(701,-570,414),sides=4)
relief("fold","5012",(823,66,413),(859,-173,451,112,169),(788,-404,443,173,213),(646,-629,369,128,173),(443,-760,272))
relief("bone","521",(431,-213,804),(659,-267,691,98,111),(888,-184,405,134,157),(992,184,14),sides=4)
relief("pearl","432",(723,-72,583),(783,-106,592,88,102),(854,-131,517,79,97),(913,-165,337),sides=6)

# Swept cheek fur, vanes, leaf lamina and hanging locks.
relief("ruff","012",(607,-41,529),(810,-166,428,205,238),(997,-335,220,165,190),(1240,-595,-130))
relief("lock","512",(484,-349,565),(674,-491,407,145,215),(769,-677,224,99,140),(760,-980,25))
relief("flick","503",(651,-180,614),(862,-172,438,112,152),(1082,-101,224,79,109),(1354,93,54),sides=4)
relief("fan","134",(653,-76,475),(894,-164,321,179,177),(1124,-189,20,209,94),(1490,-75,-390),sides=4)
relief("leaf","031",(705,-72,515),(928,66,333,136,165),(1127,258,78,183,98),(1233,605,-223),sides=4)
relief("spur","542",(710,-98,391),(953,-10,215,155,171),(1116,143,-45,88,95),(1299,442,-437))
relief("scute","504",(723,309,414),(884,186,308,143,176),(1043,52,127,107,140),(1183,-110,-107),sides=4)
relief("hook","5422",(631,-210,534),(804,-320,501,114,117),(954,-468,566,90,114),(999,-641,688,61,75),(876,-790,841))
relief("feeler","5543",(779,147,322),(951,244,239,70,75),(1113,470,234,45,49),(1278,584,309,84,92),(1393,596,374))
relief("coil","01342",(736,-215,340),(921,-370,180,133,141),(1194,-369,49,101,121),(1319,-174,66,83,90),(1223,-32,138,59,65),(1107,-117,207))

for i in range(3):
    x,z = 726+86*i,632-125*i
    relief(f"gill{i}","565",(x-44,253,z-103),(x,101,z,45,103),
           (x+29,-141,z-10,52,104),(x-48,-390,z-97),sides=4)
    y = -147-139*i
    relief(f"vent{i}","643",(663,y,537),(766,y,598,41,112),
           (939,y+12,522,49,133),(1084,y+47,373),sides=4)

# Export evaluated source topology before the preview mirror.
lines = ["  const sculpts={"]
for obj in sorted(scene.objects,key=lambda o:o.name):
    mesh = obj.data
    mesh.calc_loop_triangles()
    points = [[round(t*1000) for t in (v.co.x,v.co.z,-v.co.y)] for v in mesh.vertices]
    faces = []
    for tri in mesh.loop_triangles:
        assert tri.area > 1e-8
        faces.extend([*tri.vertices,tri.material_index])
    data = json.dumps([points,faces],separators=(",",":"))
    lines.append(f"    {obj.name}:{data},")
lines.append("  };")
target = folder.parents[1]/"js/headdetail.js"
before, rest = target.read_text().split("  // BEGIN BLENDER\n")
_, after = rest.split("  // END BLENDER")
target.write_bytes((before+"  // BEGIN BLENDER\n"+"\n".join(lines)+"\n  // END BLENDER"+after).encode())
bpy.ops.wm.save_as_mainfile(filepath=str(folder/"headdetail.blend"),compress=True)
