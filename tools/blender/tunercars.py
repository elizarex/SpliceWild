"""Run Blender --background --factory-startup --python-exit-code 1 --python tools/blender/tunercars.py"""
import bpy, math, struct, base64, json
from pathlib import Path
from mathutils import Vector
from math import sin, cos, tau

out = Path(__file__).resolve().parents[3] / 'SW-renders'
out.mkdir(exist_ok=True)
js = Path(__file__).resolve().parents[2] / 'js/tunercars.js'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
cars, data = [], {}
palette = ['#ffffff','#151922','#344254','#95c8db','#e0eaf1','#ff352d','#ffbc42','#fffacb','#c49452']
# Half shell in game coordinates. X out, Y up, Z forward.
def face(m, direction, *points):
    p = [Vector(a) for a in points]
    if (p[1]-p[0]).cross(p[2]-p[0]).dot(Vector(direction)) < 0:
        p.reverse()
    faces.append((m, p))

def box(m,x,X,y,Y,z,Z):
    for i,(a,b) in enumerate(((x,X),(y,Y),(z,Z))):
        for d,t in ((-1,a),(1,b)):
            if i==0 and t==0: continue
            axis=[0,0,0]
            axis[i]=d
            pts=[]
            for j,k in ((0,0),(1,0),(1,1),(0,1)):
                v=[x,y,z]
                v[i]=t
                for l,u in zip(((i+1)%3,(i+2)%3),(j,k)):
                    if u: v[l]=[X,Y,Z][l]
                pts.append(v)
            face(m,axis,*pts)

def wheel(z):
    def ring(x,r):
        return [(W+x,R+r*cos(i*tau/16),z+r*sin(i*tau/16)) for i in range(16)]
    last=None
    for x,r,m in [(-.25,1,1),(-.02,1,1),(.01,.91,1),(.01,.72,1),(.016,.67,4),(.016,.59,rim),(.009,.57,4)]:
        row=ring(x,r*R)
        for i,a in enumerate(row):
            if last:
                face(m,(1,cos((i-.5)*tau/16),sin((i-.5)*tau/16)),last[i-1],last[i],a,row[i-1])
            if last is None or r==.57:
                face(m,(-1 if last is None else 1,0,0),(W+x,R,z),row[i-1],a)
        last=row
    for i in range(spokes):
        t=tau*i/spokes
        face(rim,right,*[(W+.021,R+R*r*cos(t+b),z+R*r*sin(t+b))
                         for r,b in [(0,0),(.24,-.36),(.64,-.02),(.64,.23),(.24,.36)]])
    box(6,W+.022,W+.03,R-.045,R+.045,z-.045,z+.045)

right,up,front=(1,0,0),(0,1,0),(0,0,1)
def shell():
    def row(z,y,w,b=.16):
        return [(w-.02,b,z),(w,y-.065,z),(.85*w,y,z),(0,y,z)]
    rows=[row(-H,rear,W*.87)]
    for centre in (-ax,ax):
        wheel(centre)
        rows.append(row(centre-R-.11,belt,W))
        for i in range(9):
            a=i*tau/16
            z=centre-(R+.055)*cos(a)
            low=R+(R+.055)*sin(a)
            rows.append(row(z,max(low+.115,belt+.035*sin(a)),W+.035,low))
        rows.append(row(centre+R+.11,belt,W))
    rows.append(row(H,nose,W*.84))
    for a,b in zip(rows,rows[1:]):
        for i in range(3):
            face(0,right if i==0 else up,a[i],a[i+1],b[i+1],b[i])
        face(1,(0,-1,0),a[0],b[0],(0,.16,b[0][2]),(0,.16,a[0][2]))
    for r,s in [(rows[0],-1),(rows[-1],1)]:
        face(0,(0,0,s),(0,.16,s*H),*r)
    box(1,0,W*.86,.105,.175,H-.28,H+.065)
    box(1,0,W*.81,.12,.24,-H-.035,-H+.24)
    box(1,W-.13,W+.03,.1,.17,-ax+R+.07,ax-R-.07)
    box(0,W-.09,W+.015,.165,.235,-ax+R+.08,ax-R-.08)
    # Greenhouse with inset side glazing and painted pillars.
    a,b,c,d,h=cab
    base=belt-.05
    x=W*.84
    u=W*.65
    def pane(z,t,p,q):
        return [(x,base,z),(x,base,t),(u,h,q),(u,h,p)]
    def mix(p,f,g):
        return Vector(p[0]).lerp(Vector(p[1]),f).lerp(Vector(p[3]).lerp(Vector(p[2]),f),g)
    def framed(p,n,m):
        inner=[mix(p,f,g) for f,g in [(.06,.16),(.95,.16),(.95,.92),(.06,.92)]]
        for i in range(4):
            face(0,n,p[i-1],p[i],inner[i],inner[i-1])
        face(m,n,*inner)
    p=pane(a,d,b,c)
    framed(p,right,2)
    f=[.47,.28,.43,.21][idx]
    face(1,right,*[mix(p,k,l)+Vector((.012,0,0)) for k,l in [(f,.15),(f+.038,.15),(f+.038,.94),(f,.94)]])
    for z,t,s in [(a,b,-1),(d,c,1)]:
        face(3,(0,1,s),(0,base,z),(x,base,z),(u,h,t),(0,h,t))
    face(0,up,(0,h,b),(u,h,b),(u,h,c),(0,h,c))
    box(1,x-.14,W+.045,belt+.05,belt+.09,d-.33,d-.24)
    box(0,W-.04,W+.135,belt+.065,belt+.16,d-.35,d-.21)
    # Nose, lamps, diffuser and tail.
    g=[.39,.54,.3,.44][idx]
    box(1,0,g,.21,nose-.23,H-.01,H+.02)
    box(2,0,g-.03,.27,.302,H+.02,H+.026)
    box(1,g+.044,W*.79,.22,.37,H-.01,H+.024)
    box(1,.31,W*.8,nose-.212,nose-.025,H-.01,H+.025)
    face(7,front,(.35,nose-.16,H+.03),(W*.77,nose-.18,H+.03),
         (W*.77,nose-.045,H+.03),(.35,nose-[.055,.115,.07,.125][idx],H+.03))
    box(6,W*.76,W*.8,nose-.165,nose-.075,H+.026,H+.034)
    box(1,0,W*.81,rear-.26,rear-.045,-H-.02,-H+.01)
    box(7,0,.18,.32,.445,-H-.03,-H)
    for j in range([1,2,3,2][idx]):
        step=.49/[1,2,3,2][idx]
        box(5,.24+j*step,.22+(j+1)*step,rear-.21,rear-.09,-H-.032,-H-.02)
    box(4,.48,.64,.15,.255,-H-.103,-H+.03)
    box(1,.5,.62,.16,.245,-H-.11,-H-.103)
    if idx==0:
        box(0,0,.78,h-.055,h+.026,a-.12,b+.06)
        box(7,.59,.71,.245,.34,H+.025,H+.04)
    else:
        height=rear+[0,.135,.47,.32][idx]
        box(1,.5,.56,rear-.09,height,-H+.1,-H+.22)
        box(0 if idx==1 else 1,0,W,height,height+.052,-H-.04,-H+.255)
        if idx>=2: box(0,W-.035,W+.01,height-.08,height+.122,-H-.06,-H+.27)
    if idx==2:
        box(0,0,.33,belt-.04,belt+.133,.89,1.44)
        box(1,0,.285,belt+.04,belt+.115,1.44,1.45)
    if idx==1:
        for j in range(3):
            box(1,.24,.5,belt+.036,belt+.055,1.12+j*.11,1.18+j*.11)
    if idx==3:
        face(1,right,(W+.01,.26,-.78),(W+.01,.67,-.78),(W+.01,.64,-.12))
        for j in range(4):
            box(1,0,.5,belt+.038,belt+.065,-1.66+j*.13,-1.59+j*.13)

def material(name,col):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(col[1:])]+[1]
    mat.roughness=.35
    mat.use_nodes=True
    bsdf=mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=mat.diffuse_color
    bsdf.inputs['Roughness'].default_value=.36
    return mat

def build():
    # Store the positive half, millimetre positions and indexed triangles.
    verts={}
    tris=[]
    def index(p):
        v=tuple(round(k*1000) for k in p)
        return verts.setdefault(v,len(verts))
    for m,p in faces:
        ids=list(map(index,p))
        for j in range(2,len(ids)):
            tris.append((m,ids[0],ids[j-1],ids[j]))
    raw=struct.pack('<H',len(verts))
    raw+=b''.join(struct.pack('<hhh',*v) for v in verts)
    raw+=b''.join(struct.pack('<BHHH',*t) for t in tris)
    data[key]=base64.b64encode(raw).decode()
    mesh=bpy.data.meshes.new(key)
    mesh.from_pydata([(x/1000,-z/1000,y/1000) for x,y,z in verts],[],[t[1:] for t in tris])
    assert not mesh.validate()
    for i,col in enumerate([cols[0]]+palette[1:]):
        mesh.materials.append(material(key+str(i),col))
    for poly,t in zip(mesh.polygons,tris): poly.material_index=t[0]
    obj=bpy.data.objects.new(name,mesh)
    scene.collection.objects.link(obj)
    obj.modifiers.new('Centreline','MIRROR')
    obj.location=Vector((.8,.6,0))*(2.42 if idx%2 else -2.42)+Vector((-.6,.8,0))*(2.95 if idx<2 else -2.95)
    print(key,len(verts),len(tris)*2)

for idx,(key,name,kind,stats,paint,say,dims,cab,spokes,rim) in enumerate([
    ('kairo','Kairo 16R','Hot hatch',[3150,26,18,7.9,2.95],'ff6031 e0ebed 57be86',
     'The back seats fold flat. So does the shopping.',(1.74,.85,.33,1.1,.86,.91,.68),(-1.55,-1.27,.16,.89,1.5),6,4),
    ('mizuchi','Mizuchi 28S','Drift coupe',[5500,32,22,3.6,2.7],'a559df 15bfc5 f3ce46',
     'Lovely view out of the side window. Handy, that.',(2.15,.94,.36,1.34,.81,.85,.61),(-1.56,-.79,-.08,.66,1.29),5,4),
    ('raika','Raika R4','Turbo saloon',[7900,32.5,25,8.1,2.45],'3462ed f4f3e8 e4454b',
     'Four doors. Four driven wheels. Four people late for work.',(2.11,.93,.36,1.32,.89,.94,.76),(-1.58,-.94,.25,1.01,1.46),9,8),
    ('sazan','Sazan V6X','Mid-engined coupe',[11800,35,24,6.7,2.55],'ffb51b d52c54 36bca7',
     'The boot holds one overnight bag. Pack a toothbrush and choose a sock.',(2.07,.99,.35,1.31,.81,.85,.56),(-1.05,-.49,.24,1.21,1.19),7,2)
]):
    H,W,R,ax,belt,rear,nose=dims
    cols=['#'+c for c in paint.split()]
    price,top,acc,grip,turn=stats
    cars.append(dict(id=key,n=name,t=kind,price=price,top=top,acc=acc,grip=grip,turn=turn,cols=cols,
                     b=dict(L=2*H,W=W,wr=R,wb=round((H-ax)/(2*H*.64),3),
                            prof=[[0,rear,.87],[.2,belt,1],[.8,belt,1],[1,nose,.84]],
                            cab=[round((z+H)/(2*H),3) for z in cab[:4]]+[cab[4],.25]),say=say))
    faces=[]
    shell()
    build()

js.write_text("""/* Generated by tools/blender/tunercars.py. Load after wheels.js. */
function tunerGeo(w,ci){
  const key=w.id+ci;
  if(whGeos[key])return whGeos[key];
  const raw=atob(tuMeshes[w.id]),u=i=>raw.charCodeAt(i)|(raw.charCodeAt(i+1)<<8);
  const coord=i=>((u(i)<<16)>>16)/1000,points=[],g=new Geo();
  g.at(0,0,0);
  const colors=[w.cols[ci]||w.cols[0],...PALETTE].map(hex);
  let i=2;
  for(let j=0;j<u(0);j++,i+=6)points.push([coord(i),coord(i+2),coord(i+4)]);
  const mirror=points.map(([x,y,z])=>[-x,y,z]);
  for(;i<raw.length;i+=7){
    const m=raw.charCodeAt(i),a=u(i+1),b=u(i+3),c=u(i+5);
    const cell=m===0?'plate':m===1?'fur':m===3?'window':m===4||m===8?'metal':'white';
    const opt={hard:m!==0,s:m>=5&&m<=7?-1:0};
    g.tri(points[a],points[b],points[c],cell,colors[m],opt);
    g.tri(mirror[c],mirror[b],mirror[a],cell,colors[m],opt);
  }
  return whGeos[key]=g.build();
}
const tuMeshes=MESHES;
WHEELS.push(...CARS);
{
  const original=whGeo;
  whGeo=(w,ci)=>tuMeshes[w.id]?tunerGeo(w,ci):original(w,ci);
}
""".replace('PALETTE',json.dumps(palette[1:])).replace('MESHES',json.dumps(data,indent=2))
   .replace('CARS',json.dumps(cars,separators=(',',':')).replace('},{','},\n{')),encoding='utf8')

bpy.ops.mesh.primitive_plane_add(size=100)
bpy.context.object.data.materials.append(material('Slate','#555f71'))
scene.world=bpy.data.worlds.new('Studio')
scene.world.color=(.64,.71,.85)
for pos,power in [((4,-4,8),1250),((-4,4,6),900)]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    lamp=bpy.context.object
    lamp.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
    lamp.data.energy=power
    lamp.data.shape='DISK'
    lamp.data.size=5
bpy.ops.object.camera_add(location=(9,-12,9))
cam=scene.camera=bpy.context.object
cam.rotation_euler=(Vector((0,0,.6))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
cam.data.ortho_scale=10.6
scene.render.engine='CYCLES'
scene.cycles.samples=5
scene.cycles.use_denoising=True
scene.render.resolution_x=1200
scene.render.resolution_y=960
scene.render.resolution_percentage=100
scene.render.filepath=str(out/'tunercars.png')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'tunercars.blend'))
bpy.ops.render.render(write_still=True)
