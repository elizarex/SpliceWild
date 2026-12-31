"""The furniture of the book shops: display case, reading table, lamp, chair, and a book lying open.
   python3 tools/blender/library.py  (needs bpy)  ->  tools/blender/library.blend and js/library_mesh.js
   Game space: x right, y up, z towards you, one unit is one tile. In Blender that is x, -z, y."""
import bpy,math,json,os
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;D={};HERE=os.path.dirname(os.path.abspath(__file__));part=''
COL={'wood':(.36,.17,.08),'dark':(.2,.09,.05),'gold':(1,.74,.3),'felt':(.12,.36,.24),'page':(.98,.93,.8),'edge':(.84,.76,.6),'shade':(.16,.5,.32),'glow':(1.5,1.2,.7),'seat':(.56,.16,.16),'ink':(.08,.08,.14),'cover':(.42,.2,.14)}
M={k:bpy.data.materials.new(k) for k in COL}
for k,m in M.items():m.diffuse_color=(*[min(1,c) for c in COL[k]],1)
def begin(n):
    global part;part=n;D[n]=[]
def done(o,c,smooth=30):
    """modifiers in, triangles out, with the normals that Blender shows"""
    o.data.materials.append(M[c]);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh();me.calc_loop_triangles();mw=o.matrix_world;nm=mw.to_3x3().inverted().transposed();V=[];N=[];I=[];seen={}
    nn=me.corner_normals
    for t in me.loop_triangles:
        for l in t.loops:
            p=mw@me.vertices[me.loops[l].vertex_index].co;n=(nm@nn[l].vector).normalized();q=(round(p.x*5000),round(p.z*5000),round(-p.y*5000),round(n.x*100),round(n.z*100),round(-n.y*100))
            if q not in seen:seen[q]=len(V)//3;V+=q[:3];N+=q[3:]
            I.append(seen[q])
    D[part].append([c,V,N,I]);e.to_mesh_clear();o.name=part+'_'+c;return o
def box(c,x0,y0,z0,x1,y1,z1,b=.02,rot=None):
    me=bpy.data.meshes.new('b');cx,cy,cz=(x0+x1)/2,(y0+y1)/2,(z0+z1)/2;h=[(x1-x0)/2,(z1-z0)/2,(y1-y0)/2];v=[(sx*h[0],sy*h[1],sz*h[2]) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]);o=bpy.data.objects.new('b',me);S.collection.objects.link(o);o.location=(cx,-cz,cy)
    if rot:o.rotation_euler=rot
    if b:
        m=o.modifiers.new('b','BEVEL');m.width=b;m.segments=1;m.harden_normals=True
    for p in me.polygons:p.use_smooth=bool(b)
    return done(o,c)
def lathe(c,x,z,prof,n=10,sx=1,sz=1):
    """a turned piece: prof is [(radius, height)]"""
    v=[];f=[]
    for r,y in prof:
        for i in range(n):a=i/n*2*math.pi;v.append((x+math.cos(a)*r*sx,-z+math.sin(a)*r*sz,y))
    for j in range(len(prof)-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    f.append(tuple(range((len(prof)-1)*n,len(prof)*n)));me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);o=bpy.data.objects.new('l',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=len(p.vertices)==4
    return done(o,c)
def sheet(c,pts,w0,w1):
    """a strip that follows pts (x,y), from z=w0 to z=w1"""
    v=[];f=[]
    for x,y in pts:v+=[(x,-w0,y),(x,-w1,y)]
    for i in range(len(pts)-1):f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('s');me.from_pydata(v,[],f);o=bpy.data.objects.new('s',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    if me.polygons[0].normal.z<0:me.flip_normals()
    return done(o,c)
# ---- the display case: two ledges that lean back, seven books on each, a cupboard below
begin('case')
box('dark',-.98,0,-.46,.98,.1,-.0,.02);box('wood',-.94,.1,-.44,.94,.78,-.04,.02);box('wood',-1,.76,-.47,1,.83,.03,.025)
for s in(-1,1):
    box('wood',s*.47-.41,.17,-.05,s*.47+.41,.7,-.015,.03);box('dark',s*.47-.33,.24,-.02,s*.47+.33,.63,-.005,.02);lathe('gold',s*.1,.0,[(.0,.42),(.028,.42),(.028,.46),(.0,.46)],8,1,1)
    box('wood',s*.955-.045,.8,-.44,s*.955+.045,2.06,-.02,.02);lathe('wood',s*.955,.0,[(.05,.83),(.05,.88),(.03,.92),(.045,1.2),(.045,1.7),(.03,1.95),(.05,1.99),(.05,2.06)],9)
box('dark',-.93,.8,-.45,.93,2.06,-.4,0)
for y in(.86,1.45):
    box('wood',-.92,y-.03,-.4,.92,y,-.03,.012);box('gold',-.91,y,-.05,.91,y+.025,-.03,.006)
box('wood',-1.02,2.04,-.48,1.02,2.12,.05,.02);box('wood',-1.07,2.12,-.5,1.07,2.17,.09,.02);box('dark',-1.0,2.0,-.02,1.0,2.04,.03,.01)
# the crest: an open book, and a corner of it is turned down
sheet('page',[(-.3,2.3),(-.2,2.36),(-.08,2.35),(0,2.27),(.08,2.35),(.2,2.36),(.3,2.3)],-.12,-.02);box('gold',-.34,2.17,-.14,.34,2.21,.04,.015)
for s in(-1,1):box('gold',s*.17-.15,2.2,-.1,s*.17+.15,2.33,-.06,.02,(0,-s*.18,0))
for s in(-1,1):lathe('gold',s*.98,-.2,[(.05,2.17),(.03,2.2),(.055,2.26),(.0,2.32)],8)
box('gold',-.16,.795,.03,.16,.825,.04,.004)
# ---- the table, with a green lamp on it
begin('table')
box('wood',-.92,.66,-.4,.92,.73,.4,.025);box('felt',-.78,.725,-.3,.78,.738,.3,.004);box('dark',-.84,.56,-.32,.84,.66,.32,.01)
for a in(-1,1):
    for b in(-1,1):lathe('wood',a*.8,b*.29,[(.05,.0),(.05,.05),(.03,.09),(.055,.16),(.04,.3),(.055,.46),(.035,.52),(.055,.58),(.055,.64)],9)
box('wood',-.78,.1,-.03,.78,.15,.03,.012)
lathe('gold',-.66,-.16,[(.11,.735),(.11,.755),(.03,.78),(.02,.9),(.03,.96),(.018,1.02),(.018,1.12)],10)
lathe('shade',-.66,-.16,[(.17,1.06),(.165,1.09),(.12,1.17),(.05,1.2),(.0,1.2)],12,1.25,.8);lathe('glow',-.66,-.16,[(.15,1.065),(.0,1.075)],10,1.25,.8)
lathe('ink',.66,-.2,[(.05,.735),(.055,.79),(.03,.8),(.03,.82),(.0,.82)],8)
# ---- the chair: its back is towards the shelves
begin('chair')
box('wood',-.24,.4,-.24,.24,.45,.24,.02);box('seat',-.2,.44,-.2,.2,.49,.21,.02)
for a in(-1,1):
    lathe('wood',a*.2,.2,[(.022,0),(.03,.2),(.024,.4)],7);lathe('wood',a*.2,-.21,[(.022,0),(.03,.2),(.028,.45),(.03,.7),(.022,.98),(.03,1.0),(.0,1.03)],7)
box('wood',-.22,.86,-.235,.22,.96,-.195,.015);box('wood',-.2,.66,-.23,.2,.71,-.2,.01)
for i in range(3):box('wood',-.11+i*.11-.012,.7,-.225,-.11+i*.11+.012,.88,-.205,.004)
# ---- a book that lies open
begin('open')
box('cover',-.31,0,-.215,.31,.012,.215,.004)
for s in(-1,1):
    P=[(s*.004,.03),(s*.03,.056),(s*.08,.066),(s*.15,.06),(s*.23,.044),(s*.293,.026)];sheet('page',P if s>0 else P[::-1],-.2,.2)
    v=[];
    box('edge',min(s*.02,s*.29),.012,-.198,max(s*.02,s*.29),.028,.198,0)
bpy.ops.wm.save_as_mainfile(filepath=HERE+'/library.blend')
out=json.dumps({'col':COL,'m':D},separators=(',',':'));open(HERE+'/../../js/library_mesh.js','w').write('/* Made in Blender by tools/blender/library.py. Do not edit by hand. [material, places x 5000, normals x 100, corners] */\nconst LB_MESH='+out+';\n')
print({k:sum(len(q[3])//3 for q in v) for k,v in D.items()},len(out))
