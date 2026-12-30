"""The modular monster kit. Run with Blender's python: python monkit.py outdir
Every part ends in a plug and every body has sockets, both the same eight-sided ring, so any part fits any body.
Writes kit.json (for the game and the bench) and monster-kit.blend (whole, taken apart, and swapped)."""
import bpy,bmesh,math,random,json,sys,os
from mathutils import Vector,Matrix,Euler
OUT=sys.argv[-1] if len(sys.argv)>1 else '.'
bpy.ops.wm.read_factory_settings(use_empty=True)
N=8
RING={'neck':.27,'arm':.125,'leg':.165,'back':.24,'tail':.10,'horn':.085,'ear':.10,'nose':.17,'crest':.13}
DEEP=.07
KIT={};SOCK={}
def ringpts(r,z,n=N,ph=math.pi/8):return [Vector((r*math.cos(ph+2*math.pi*i/n),r*math.sin(ph+2*math.pi*i/n),z)) for i in range(n)]
def obj(name,bm):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def modi(o,kind,**k):
    m=o.modifiers.new('m',kind)
    for a,v in k.items():setattr(m,a,v)
    bpy.context.view_layer.objects.active=o;dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();old=o.data;o.data=me;bpy.data.meshes.remove(old)
def blob(name,f,tris,seed=1,jit=.012,sub=4):
    """a smooth form, thinned until only honest facets are left. Left and right match."""
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1);
    for v in bm.verts:v.co=Vector(f(*v.co))
    o=obj(name,bm);modi(o,'DECIMATE',ratio=tris/(20*4**(sub-1)),use_symmetry=True,symmetry_axis='X')
    rnd=random.Random(seed);d={}
    for v in o.data.vertices:
        k=(round(abs(v.co.x),3),round(v.co.y,3),round(v.co.z,3))
        if k not in d:d[k]=(rnd.uniform(-jit,jit),rnd.uniform(-jit,jit),rnd.uniform(-jit,jit))
        j=d[k];s=1 if v.co.x>=0 else -1
        if abs(v.co.x)>.01:v.co.x+=s*j[0]
        v.co.y+=j[1];v.co.z+=j[2]
    return o
def frame(p,d,roll=0):
    z=Vector(d).normalized();y=Vector((0,0,1)) if abs(z.z)<.95 else Vector((0,-1,0));x=y.cross(z).normalized();y=z.cross(x)
    return Matrix.Translation(Vector(p))@Matrix((x,y,z)).transposed().to_4x4()@Matrix.Rotation(roll,4,'Z')
def surface(o,origin,d):
    ok,loc,n,i=o.ray_cast(Vector(origin)+Vector(d).normalized()*3,-Vector(d).normalized());return loc if ok else Vector(origin)
def socket(o,kind,origin,d,sink=.0,face=None):
    """cut one clean eight-sided pocket; what plugs in sits on its floor"""
    p=surface(o,origin,d)-Vector(d).normalized()*sink;M=frame(p,face or d);r=RING[kind];bm=bmesh.new();a=[bm.verts.new(M@q) for q in ringpts(r,-DEEP)];b=[bm.verts.new(M@q) for q in ringpts(r,.5)]
    bm.faces.new(a[::-1]);bm.faces.new(b);[bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i])) for i in range(N)]
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);c=obj('cut',bm);modi(o,'BOOLEAN',operation='DIFFERENCE',object=c,solver='EXACT');bpy.data.objects.remove(c)
    return [round(v,4) for row in M for v in row]
def tube(name,pts,rad,ph=math.pi/8,tip=True,seed=2,jit=.006,flat=None):
    """a limb: starts as the plug, ends in a point or a cap"""
    rnd=random.Random(seed);bm=bmesh.new();R=[];P=[Vector(p) for p in pts]
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized() if i else Vector((0,0,1))
        q=Vector((0,0,1)).rotation_difference(t);s=flat[i] if flat else 1
        R.append([bm.verts.new(p+q@Vector((v.x,v.y*s,0))+(Vector((rnd.uniform(-jit,jit),rnd.uniform(-jit,jit),rnd.uniform(-jit,jit))) if i>1 else Vector())) for v in ringpts(rad[i],0,ph=ph+(i-1)*math.pi/N*(i>1))])
    bm.faces.new(R[0][::-1])
    for a,b in zip(R,R[1:]):
        for i in range(N):
            j=(i+1)%N;bm.faces.new((a[i],a[j],b[i]));bm.faces.new((a[j],b[j],b[i]))
    if tip:
        e=P[-1]+(P[-1]-P[-2]).normalized()*rad[-1]*(tip if tip is not True else 1.0);v=bm.verts.new(e);[bm.faces.new((R[-1][i],R[-1][(i+1)%N],v)) for i in range(N)]
    else:bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return obj(name,bm)
def spike(bm,p,d,l,w,rnd,sides=5,bend=None):
    M=frame(p,d,rnd.uniform(0,6));b=[bm.verts.new(M@Vector((w*math.cos(2*math.pi*i/sides),w*.8*math.sin(2*math.pi*i/sides),-.03))) for i in range(sides)];m=[bm.verts.new(M@Vector((w*.72*math.cos(2*math.pi*(i+.5)/sides),w*.6*math.sin(2*math.pi*(i+.5)/sides),l*.42))+(Vector(bend)*.25 if bend else Vector())) for i in range(sides)];t=bm.verts.new(M@Vector((0,0,l))+(Vector(bend) if bend else Vector()))
    F=[bm.faces.new(b[::-1])]
    for i in range(sides):
        j=(i+1)%sides;F+=[bm.faces.new((b[i],b[j],m[i])),bm.faces.new((b[j],m[j],m[i])),bm.faces.new((m[i],m[j],t))]
    return F
def join(*L):
    """bodies that touch become one skin where asked, otherwise they stay separate shells in one mesh"""
    bm=bmesh.new()
    for o in L:
        bm.from_mesh(o.data);me=o.data;bpy.data.objects.remove(o)
    return bm
def union(a,b):modi(a,'BOOLEAN',operation='UNION',object=b,solver='EXACT');bpy.data.objects.remove(b);return a
def save(kind,name,o,slot,sock=None,eyes=None):
    """slot(centre, normal) says which colour a facet has: a main, b belly, c accent, d dark, e ivory, w white, k black, i iris"""
    me=o.data;bm=bmesh.new();bm.from_mesh(me);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=.0008);bmesh.ops.triangulate(bm,faces=bm.faces);bm.verts.ensure_lookup_table();bm.verts.index_update()
    V=[[round(c,3) for c in v.co] for v in bm.verts];F=[[*[v.index for v in f.verts],slot(f.calc_center_median(),f.normal)] for f in bm.faces];bm.to_mesh(me);bm.free();o.name=f'{kind} {name}'
    KIT.setdefault(kind,{})[name]={'v':V,'f':F,'s':sock or {}};o['kind']=kind;o['part']=name;SOCK[(kind,name)]=(o,sock or {});print(kind,name,len(F))
def mir(s,k,o,kind,org,d,**q):
    s[k+'L']=socket(o,kind,(org[0],org[1],org[2]),d,**q);s[k+'R']=socket(o,kind,(-org[0],org[1],org[2]),(-d[0],d[1],d[2]),**({**q,'face':(-q['face'][0],*q['face'][1:])} if q.get('face') else q))
# ---------------------------------------------------------------- bodies: the origin is the ground under the hips
def body(name,f,tris,neck,arm,leg,back,tail,slot,seed):
    o=blob('b',f,tris,seed);s={};c=(0,0,neck[2]*.6)
    s['neck']=socket(o,'neck',(0,neck[0],0),(0,neck[1],1),sink=neck[3],face=(0,neck[1],1));mir(s,'arm',o,'arm',(0,arm[1],arm[2]),(1,arm[0],arm[3]));mir(s,'leg',o,'leg',(leg[0],leg[1],leg[2]),(leg[3],-.12,-1),sink=.02,face=(leg[3]*.4,0,-1));s['back']=socket(o,'back',(0,0,back[0]),(0,1,back[1]),sink=.02);s['tail']=socket(o,'tail',(0,0,tail[0]),(0,1,tail[1]),sink=.01)
    save('body',name,o,slot,s)
belly=lambda y0,z0,z1,w:lambda c,n:'b' if c.y<y0 and z0<c.z<z1 and abs(c.x)<w*(1-.55*abs((c.z-(z0+z1)/2)/((z1-z0)/2))**2) else 'a'
body('round',lambda x,y,z:(x*.60*(1-.16*z),y*.54*(1-.12*z),.80+z*.56),230,(0,-.02,1.2,.10),(-.30,-.02,.98,.10),(.27,-.02,.7,.16),(.88,.22),(.52,-.25),belly(-.20,.34,1.22,.40),3)
body('tall',lambda x,y,z:(x*.42*(1+.10*z),y*.40*(1+.14*z)-.05*z*z,1.02+z*.66),210,(-.03,-.10,1.5,.08),(-.18,-.04,1.34,.16),(.19,.0,.9,.12),(1.18,.15),(.62,-.12),belly(-.14,.50,1.50,.28),5)
body('long',lambda x,y,z:(x*.40*(1+.16*math.cos(y*3)),y*.80,.80+z*.40+.10*y*-1),230,(-.50,-.62,1.0,.06),(-1.2,-.30,.80,-.35),(.17,.36,.75,.18),(.95,1.6),(.92,.10),belly(9,.2,.62,.30),6)
# ---------------------------------------------------------------- heads: the origin is the neck plug, looking to -y
def neckplug(o,r=.27,up=.16):
    bm=bmesh.new();a=[bm.verts.new(v) for v in ringpts(r*.985,-DEEP)];b=[bm.verts.new(v) for v in ringpts(r*.985,up)];bm.faces.new(a[::-1]);bm.faces.new(b);[bm.faces.new((a[i],a[(i+1)%N],b[(i+1)%N],b[i])) for i in range(N)];bmesh.ops.recalc_face_normals(bm,faces=bm.faces);return union(o,obj('p',bm))
def head(name,f,tris,horn,ear,nose,crest,eye,slot,seed):
    o=neckplug(blob('h',f,tris,seed));s={}
    mir(s,'horn',o,'horn',(0,horn[3],horn[4]),(horn[0],horn[1],horn[2]),sink=.012);mir(s,'ear',o,'ear',(0,ear[3],ear[4]),(ear[0],ear[1],ear[2]),sink=.012);s['nose']=socket(o,'nose',(0,0,nose[0]),(0,-1,nose[1]),sink=.02);s['crest']=socket(o,'crest',(0,.05,.35),(0,crest[0],crest[1]),sink=.02)
    for k,x in (('eyeL',1),('eyeR',-1)):
        d=Vector((x*eye[0],-1,eye[1]));p=surface(o,(0,0,eye[2]),d);n=Vector((x*eye[3],-1,eye[4]));s[k]=[round(v,4) for row in frame(p,n) for v in row]
    save('head',name,o,slot,s)
mask=lambda c,n:'b' if c.y<-.30 and c.z<.36 and abs(c.x)<.34 else 'a'
head('hog',lambda x,y,z:(x*.56*(1-.10*z),y*.49-(.06 if y<0 else 0)*(1-z*z),.36+z*.42),240,(.52,-.30,1,-.02,.36),(1,-.08,.62,.02,.38),(.22,-.05),(.62,1),(.44,.10,.36,.34,.10),lambda c,n:'b' if c.y<-.22 and c.z<.26 and abs(c.x)<.40 else 'a',11)
head('fowl',lambda x,y,z:(x*.37*(1-.06*z),y*.40,.36+z*.38),190,(.55,.10,1,.02,.38),(1,.1,.45,.05,.36),(.26,-.04),(.35,1),(.62,.16,.36,.62,.10),lambda c,n:'b' if c.y<-.20 and c.z<.24 else 'a',12)
head('drake',lambda x,y,z:(x*.44*(1+.10*(y<0)*-y),y*.50-.06,.30+z*.33*(1+.10*(y>0)*y)),210,(.50,.25,1,.10,.36),(1,.25,.45,.10,.32),(.20,-.02),(.75,1),(.52,.26,.30,.40,.22),lambda c,n:'b' if c.z<.14 and c.y<.1 else 'a',13)
# ---------------------------------------------------------------- noses
def nose(name,pts,rad,extra,slot,flat=None,tip=.6):
    o=tube('n',pts,rad,tip=tip,seed=4,flat=flat);bm=join(o)
    if extra:extra(bm)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);save('nose',name,obj('n',bm),slot)
def ball(bm,c,r,sq=(1,1,1),sub=1):
    q=bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for v in q['verts']:v.co=Vector(c)+Vector((v.co.x*r*sq[0],v.co.y*r*sq[1],v.co.z*r*sq[2]))
# plug axis is +z of the socket frame, which points out of the face; +y is up
nose('snout',[(0,0,-DEEP),(0,0,.0),(0,-.005,.10),(0,.015,.20)],[.168,.17,.145,.095],lambda bm:ball(bm,(0,.055,.265),.062,(1.25,.85,.8)),lambda c,n:'d' if c.z>.215 and c.y>.0 else 'b')
nose('beak',[(0,0,-DEEP),(0,0,.0),(0,.02,.12),(0,.0,.26),(0,-.07,.37)],[.168,.17,.135,.085,.035],None,lambda c,n:'d' if c.y<-.035 and c.z<.28 else 'e',flat=[1,1,.95,.9,.9],tip=1.4)
def teeth(bm):
    r=random.Random(3)
    for i in range(4):
        for x in (-1,1):spike(bm,(x*(.115-.012*i),-.035,.10+.085*i),(x*.25,-1,.1),.085,.026,r,4)
nose('jaw',[(0,0,-DEEP),(0,0,.0),(0,.0,.16),(0,.01,.34)],[.168,.17,.165,.125],teeth,lambda c,n:'e' if c.y<-.075 and abs(c.x)>.045 and n.z<.9 and c.z>.07 else ('d' if c.z>.40 and c.y>.03 else 'a'),flat=[1,1,.72,.62],tip=.5)
# ---------------------------------------------------------------- horns and ears; +z out of the skull
def horn(name,pts,rad):save('horn',name,tube('h',pts,rad,tip=1.8,seed=8,jit=.004),lambda c,n:'e')
horn('short',[(0,0,-DEEP),(0,0,0),(.02,0,.12),(.015,.02,.25),(-.02,.06,.36)],[.083,.085,.074,.052,.026])
horn('ram',[(0,0,-DEEP),(0,0,0),(.05,.0,.13),(.17,-.05,.20),(.28,-.14,.17),(.31,-.24,.08)],[.083,.085,.082,.072,.054,.028])
horn('tall',[(0,0,-DEEP),(0,0,0),(.03,-.02,.18),(.02,-.07,.38),(-.02,-.08,.58)],[.083,.085,.066,.046,.022])
def ear(name,pts,rad,flat,inner):save('ear',name,tube('e',pts,rad,tip=.5,seed=9,flat=flat,jit=.004),inner)
ear('round',[(0,0,-DEEP),(0,0,0),(0,.0,.07),(0,.0,.17),(0,0,.24)],[.098,.10,.15,.145,.075],[1,1,.55,.42,.42],lambda c,n:'a')
ear('leaf',[(0,0,-DEEP),(0,0,0),(0,0,.12),(0,.0,.30),(0,0,.46)],[.098,.10,.125,.10,.045],[1,1,.42,.34,.34],lambda c,n:'a')
# ---------------------------------------------------------------- arms and legs
def paws(bm,p,r,n,l,d,seed,slotw=None):
    rn=random.Random(seed)
    for i in range(n):
        a=(i-(n-1)/2)*.55;spike(bm,Vector(p)+Vector((math.sin(a)*r,0,.0)),Vector(d)+Vector((math.sin(a)*.6,0,0)),l,.034,rn,4)
def limb(kind,name,pts,rad,fin,slot,flat=None,tip=.7,seed=5):
    bm=join(tube('l',pts,rad,tip=tip,seed=seed,flat=flat,jit=.008))
    if fin:fin(bm)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);save(kind,name,obj('l',bm),slot)
# arm frame: +z out of the shoulder, +y up. Arms hang forward.
limb('arm','paw',[(0,0,-DEEP),(0,0,0),(0,-.05,.10),(0,-.17,.16),(.0,-.29,.13),(0,-.36,.07)],[.123,.125,.125,.105,.10,.105],lambda bm:[ball(bm,(x*.062,-.43,.055+abs(x)*-.01),.052,(1,1,1.1)) for x in (-1,0,1)],lambda c,n:'a')
limb('arm','claw',[(0,0,-DEEP),(0,0,0),(0,-.08,.12),(0,-.30,.17),(.0,-.50,.12),(0,-.62,.06)],[.123,.125,.105,.075,.08,.095],lambda bm:[spike(bm,(x*.06,-.66,.05),(x*.35,-1,-.25),.20,.036,random.Random(2),4) for x in (-1,0,1)],lambda c,n:'e' if c.y<-.70 else 'a')
def featherwing(bm):
    r=random.Random(6)
    for i in range(6):
        a=-.15-i*.27;spike(bm,(0,-.02-i*.012,.08+i*.028),(-.05,math.sin(a)*1.0,math.cos(a)*1.0),.86-.085*i,.10-.006*i,r,4)
limb('arm','wing',[(0,0,-DEEP),(0,0,0),(0,.02,.12),(0,.0,.26)],[.123,.125,.10,.06],featherwing,lambda c,n:'c' if (c.y**2+c.z**2)**.5>.52 else 'a')
# leg frame: +z points down out of the hip, +y forwards or back; feet end on the ground when the body stands on them
limb('leg','stub',[(0,0,-DEEP),(0,0,0),(0,.01,.10),(0,.02,.20)],[.163,.165,.155,.15],lambda bm:[ball(bm,(0,.06,.235),.15,(1,1.25,.42),2)]+[ball(bm,(x*.09,.21,.25),.055,(1,1,.8)) for x in (-1,0,1)],lambda c,n:'a')
limb('leg','stalk',[(0,0,-DEEP),(0,0,0),(0,.02,.12),(0,-.07,.30),(0,-.03,.50),(0,.02,.66)],[.163,.165,.115,.058,.048,.055],lambda bm:[spike(bm,(0,.02,.69),(x*.62,1,.02),.30,.05,random.Random(4),5) for x in (-1,0,1)]+[spike(bm,(0,.0,.69),(0,-1,.02),.17,.045,random.Random(5),5)],lambda c,n:'a' if c.z<.15 else 'e')
limb('leg','hoof',[(0,0,-DEEP),(0,0,0),(0,.05,.16),(0,-.04,.32),(0,.02,.44),(0,.04,.54)],[.163,.165,.14,.088,.092,.13],None,lambda c,n:'d' if c.z>.45 else 'a',tip=False)
# ---------------------------------------------------------------- backs: +z out of the back, +y up
def quills(name,rx,ry,n,l,seed,rows=1):
    r=random.Random(seed);bm=join(tube('q',[(0,0,-DEEP),(0,0,.02)],[.236,.24],tip=.3,seed=1));P=[]
    for i in range(n):
        t=(i+.5)/n;a=i*2.39996;k=math.sqrt(t);P.append((k*rx*math.cos(a),k*ry*math.sin(a),k))
    for x,y,k in P:
        z=.05-.40*(x/rx)**2*.62-.36*(y/ry)**2*.7;d=Vector((x*1.5,y*.9+.34,.75));spike(bm,(x,y,z-.03),d,l*(1.12-.35*k)*r.uniform(.9,1.12),.105*(1.05-.2*k),r,5,bend=(0,.05,.0))
    save('back',name,obj('q',bm),lambda c,n:'c')
quills('quills',.52,.56,46,.40,21)
def fan(bm):
    r=random.Random(7)
    for i in range(5):spike(bm,(0,.30-.16*i,.05-.02*abs(i-1)),(0,.55-.12*i,1),.36-.045*i,.10,r,4)
def dorsal():
    bm=join(tube('q',[(0,0,-DEEP),(0,0,.02)],[.236,.24],tip=.3,seed=1));fan(bm);save('back','fins',obj('q',bm),lambda c,n:'c' if c.z>.12 else 'a')
dorsal()
def wings():
    bm=join(tube('q',[(0,0,-DEEP),(0,0,.04)],[.236,.24],tip=.3,seed=1));r=random.Random(9)
    for x in (-1,1):
        for i in range(6):
            a=1.12-i*.36;spike(bm,(x*.12,.08-i*.03,.05),(x*math.cos(a)*1.25,math.sin(a),.30),.98-.09*i,.115-.008*i,r,4)
    save('back','wings',obj('q',bm),lambda c,n:'c' if math.hypot(c.x,c.y)>.55 else 'a')
wings()
save('back','bare',tube('q',[(0,0,-DEEP),(0,0,.012)],[.236,.24],tip=.25,seed=1),lambda c,n:'a')
# ---------------------------------------------------------------- tails: +z backwards, +y up
def tail(name,pts,rad,extra,slot,tip=1.2,flat=None):
    bm=join(tube('t',pts,rad,tip=tip,seed=3,flat=flat))
    if extra:extra(bm)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);save('tail',name,obj('t',bm),slot)
tail('nub',[(0,0,-DEEP),(0,0,0),(0,.03,.09),(0,.08,.16)],[.098,.10,.085,.05],None,lambda c,n:'a')
tail('plume',[(0,0,-DEEP),(0,0,0),(0,.04,.12)],[.098,.10,.07],lambda bm:[spike(bm,(0,.05,.10),(x*.42,.55+.25*(1-abs(x)),1),.66-.13*abs(x),.085,random.Random(8+x),4) for x in (-2,-1,0,1,2)],lambda c,n:'c' if c.z>.38 else 'a')
tail('whip',[(0,0,-DEEP),(0,0,0),(0,-.05,.18),(0,-.10,.42),(0,-.02,.66),(0,.16,.82)],[.098,.10,.088,.07,.05,.03],lambda bm:[spike(bm,(0,.17,.82),(x*.8,.9,.4),.22,.05,random.Random(4),4) for x in (-1,1)],lambda c,n:'c' if c.y>.10 else 'a')
# ---------------------------------------------------------------- crests: +z out of the top of the skull, +y backwards or forwards
def crest(name,L):
    bm=join(tube('c',[(0,0,-DEEP),(0,0,.01)],[.128,.13],tip=.25,seed=1));r=random.Random(12)
    for p,d,l,w in L:spike(bm,p,d,l,w,r,5)
    save('crest',name,obj('c',bm),lambda c,n:'c' if c.z>.03 else 'a')
crest('quills',[((x*.17,-.10+.17*j,.0-.10*abs(x)-.05*abs(j-1)),(x*.62,.30-.52*j+.2,1),.34-.03*abs(x),.095) for j in range(4) for x in (-2,-1,0,1,2)])
crest('mohawk',[((0,.16-.12*i,.0-.03*abs(i-1)),(.0,.42-.36*i,1),.42-.05*i,.075) for i in range(4)])
save('crest','bare',tube('c',[(0,0,-DEEP),(0,0,.008)],[.128,.13],tip=.2,seed=1),lambda c,n:'a')
# ---------------------------------------------------------------- eyes: laid on the face, +z outwards, +y up. x is mirrored for the other one
def eye(name,w,h,tilt,ir,lid,iy=0):
    bm=bmesh.new();L=[]
    def disc(rx,ry,z,cx,cy,s,dome=.0,cut=None):
        n=18;c=bm.verts.new((cx,cy,z+dome));R=[]
        for i in range(n):
            a=2*math.pi*i/n;x,y=cx+rx*math.cos(a),cy+ry*math.sin(a)
            if cut is not None:y=min(y,cut(x))
            R.append(bm.verts.new((x,y,z-.03 if s in 'k' and dome==0 and rx>w else z)))
        for i in range(n):f=bm.faces.new((R[i],R[(i+1)%n],c));L.append((f,s))
    line=lambda x:h*lid-tilt*x
    disc(w*1.16,h*1.14,.012,0,0,'k',.012,lambda x:line(x)+.028);disc(w,h,.028,0,0,'w',.022,line);disc(ir,ir*1.12,.052,-.03*w/.15,iy,'i',.004,lambda x:line(x)-.004);disc(ir*.62,ir*.74,.060,-.03*w/.15,iy,'k',.002,lambda x:line(x)-.008);disc(ir*.26,ir*.26,.066,-.03*w/.15+ir*.36,iy+ir*.26,'w',.001)
    bm.faces.index_update();S={f.index:s for f,s in L};me=bpy.data.meshes.new('e');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('eye '+name,me);bpy.context.scene.collection.objects.link(o)
    KIT.setdefault('eye',{})[name]={'v':[[round(c,3) for c in v.co] for v in me.vertices],'f':[[*p.vertices,S[p.index]] for p in me.polygons],'s':{}};SOCK[('eye',name)]=(o,{});o['kind']='eye'
eye('cross',.155,.165,-.62,.098,.30,-.012);eye('keen',.115,.12,-.38,.078,.42,0);eye('wide',.15,.165,.0,.092,1.2,0);eye('slit',.15,.10,-.45,.066,.45,0)
json.dump(KIT,open(os.path.join(OUT,'kit.json'),'w'),separators=(',',':'))
print('tris',sum(len(p['f']) for k in KIT.values() for p in k.values()),'bytes',os.path.getsize(os.path.join(OUT,'kit.json')))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'monkit_scene.py')).read()) if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)),'monkit_scene.py')) else None
