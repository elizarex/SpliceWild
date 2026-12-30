"""The painted face of Cassius Vane, cut into flat plates for his 3D head: python tools/vane_mesh.py  -> js/vaneface.js"""
import re,os,json,sys,xml.etree.ElementTree as ET
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vane_face as V,numpy as np,mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.affinity import scale
num=r'-?\d+\.?\d*'
def path(d):
    T=re.findall(r'[A-Za-z]|'+num,d);R=[];c=[];x=y=0;i=0;k='M'
    while i<len(T):
        if T[i].isalpha():k=T[i];i+=1
        if k in'Zz':R.append(c);c=[];continue
        if k=='M':
            if c:R.append(c)
            x,y=float(T[i]),float(T[i+1]);c=[(x,y)];i+=2;k='L'
        elif k=='L':x,y=float(T[i]),float(T[i+1]);c.append((x,y));i+=2
        elif k=='H':x=float(T[i]);c.append((x,y));i+=1
        elif k=='v':y+=float(T[i]);c.append((x,y));i+=1
        elif k=='Q':
            a,b,e,f=map(float,T[i:i+4]);i+=4;x0,y0=x,y
            for q in(.33,.66,1):c.append(((1-q)**2*x0+2*q*(1-q)*a+q*q*e,(1-q)**2*y0+2*q*(1-q)*b+q*q*f))
            x,y=e,f
        elif k=='C':
            p=list(map(float,T[i:i+6]));i+=6;x0,y0=x,y
            for q in(.25,.5,.75,1):c.append(tuple((1-q)**3*s+3*q*(1-q)**2*a+3*q*q*(1-q)*b+q**3*e for s,a,b,e in((x0,p[0],p[2],p[4]),(y0,p[1],p[3],p[5]))))
            x,y=p[4],p[5]
        else:raise SystemExit(k)
    if c:R.append(c)
    return R
def plates(svg):
    root=ET.fromstring('<g>'+svg+'</g>');clips={};out=[]
    def walk(e,cl):
        t=e.tag
        if t=='clipPath':clips[e.get('id')]=Polygon(path(e[0].get('d'))[0]).buffer(0);return
        if t=='g':
            m=re.search(r'#(\w+)',e.get('clip-path') or '')
            for k in e:walk(k,clips[m[1]] if m else cl)
            return
        o=float(e.get('opacity') or 1)
        if o<.5:return
        if t=='circle':g=Point(float(e.get('cx')),float(e.get('cy'))).buffer(float(e.get('r')),3)
        elif t=='rect':x,y,w,h=(float(e.get(k)) for k in('x','y','width','height'));g=box(x,y,x+w,y+h)
        elif e.get('fill')=='none':g=None;[g:=(LineString(q).buffer(float(e.get('stroke-width'))/2,cap_style=2,join_style=2) if g is None else g.union(LineString(q).buffer(float(e.get('stroke-width'))/2,cap_style=2,join_style=2))) for q in path(e.get('d')) if len(q)>1]
        else:g=Polygon(path(e.get('d'))[0]).buffer(0)
        if g is None:return
        out.append((e.get('stroke') if e.get('fill')=='none' else e.get('fill'),g.intersection(cl) if cl is not None else g))
    for e in root:walk(e,None)
    return out
def mirror(g):return scale(g,-1,1,origin=(384,0))
def tris(g):
    r=[]
    for p in(g.geoms if hasattr(g,'geoms') else [g]):
        if p.geom_type!='Polygon' or p.area<3:continue
        p=p.simplify(.6);R=[list(p.exterior.coords)[:-1]]+[list(h.coords)[:-1] for h in p.interiors];v=np.array([q for a in R for q in a],dtype=np.float32);n=np.cumsum([len(a) for a in R]).astype(np.uint32);ix=ec.triangulate_float32(v,n).reshape(-1,3)
        st=[[tuple(v[j]) for j in t] for t in ix]
        while st:
            a,b,c=st.pop();L=[((a[0]-b[0])**2+(a[1]-b[1])**2,a,b,c),((b[0]-c[0])**2+(b[1]-c[1])**2,b,c,a),((c[0]-a[0])**2+(c[1]-a[1])**2,c,a,b)];m=max(L,key=lambda q:q[0])
            if m[0]>42**2:e=((m[1][0]+m[2][0])/2,(m[1][1]+m[2][1])/2);st+=[[m[1],e,m[3]],[e,m[2],m[3]]]
            else:
                if (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0:b,c=c,b
                r.append([round(float(q)) for p_ in(a,b,c) for q in p_])
    return [q for t in r for q in t]
SCAR={'#f7ded0','#9c3a44','#7a2030'};half=box(-50,-50,384,800);full=Polygon(path(V.HEAD)[0]).buffer(-3);half_ok=lambda g:g.intersection(half)
def base():
    o=[]
    for c,g in plates(V.head('calm'))[4:]:
        if c==V.HOT:continue
        if c in SCAR:o.append((c,g));continue
        g=half_ok(g).intersection(full)
        if g.area>4:o.append((c,g.union(mirror(g)).buffer(0)))
    return o
def eyes(s):
    o=[]
    for c,g in plates(V.eyes(s)):
        if g.is_empty or g.centroid.x>384:continue
        g=scale(g,1.04,1.45,origin=(302,372));o.append((c,g.union(mirror(g))))
    return o
SH=[(V.INK,LineString([(258,372),(290,384),(330,384),(352,374)]).buffer(6,cap_style=2))];SH=[(c,g.union(mirror(g))) for c,g in SH]
mouth=lambda s:[(c,scale(g,1.05,1.15,origin=(384,540))) for c,g in plates(V.mouth(s))]
D={'base':base(),'eye':{**{k:eyes(k) for k in('calm','happy','upset')},'shut':SH+[q for q in eyes('calm')[-2:]]},'mou':{k:mouth(k) for k in('calm','talk','happy','upset')}}
SKIN={V.L0:'#e6c8b4',V.L1:'#d3ad98',V.L2:'#9a6a60',V.L3:'#5c3843',V.L4:'#2e1822'}
enc=lambda L:[[SKIN.get(c,c),tris(g)] for c,g in L]
J={'base':enc(D['base']),'eye':{k:enc(v) for k,v in D['eye'].items()},'mou':{k:enc(v) for k,v in D['mou'].items()}}
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','vaneface.js'),'w').write("""/* Cassius Vane, drawn in hard planes and cut into plates for his 3D head. Made by tools/vane_mesh.py from tools/vane_face.py; do not edit
   by hand. [colour, x,y of each corner...] on a 768 square. Prefix vf. */
const VF_FACE="""+json.dumps(J,separators=(',',':'))+""";
let vfGeo=null;
/* where a point of the drawing lies on the head */
function vfAt(x,y,k){const Y=1.123-(y-374)*.00043,a=(x-384)/166*1.06,t=clamp((Y-1.135)/.15,-1.1,1.1),q=Math.sqrt(Math.max(.2,1-t*t*.72)),low=Math.max(0,1.086-Y)*.16,R=.1535*q+low+.0012+k*.00035;return[Math.sin(a)*R,Y,-.002+Math.cos(a)*R+low]}
function vfBuild(L,C,k0){const g=new Geo();g.exact=1;g.at(-C[0],-C[1],-C[2]);g.style('fur',{});const uv=g.map('fur',.5,.5);L.forEach(([c,p],k)=>{const q=hex(c);for(let i=0;i<p.length;i+=2){const P=vfAt(p[i],p[i+1],k0+k),a=(p[i]-384)/166*1.06;g.v(P,[Math.sin(a)*.8,.25,Math.cos(a)*.9],uv,q)}});return g.build()}
function vfPaint(){if(vfGeo)return vfGeo;const E={},M={},b=vfBuild(VF_FACE.base,[0,.95,0],0),e={},m={};for(const k in VF_FACE.eye)e[k]=vfBuild(VF_FACE.eye[k],AK_CE,40);for(const k in VF_FACE.mou)m[k]=vfBuild(VF_FACE.mou[k],AK_CM,40);
  for(const k in AK_EYES)E[k]=/shut|low|squeeze/.test(k)?e.shut:/angry|sad|tear|brow/.test(k)?e.upset:/arc|sly|half/.test(k)?e.happy:e.calm;
  for(const k in AK_MOU)M[k]=/^[AOUE]$|gasp|tongue/.test(k)?m.talk:/grin|laugh/.test(k)?m.happy:/frown|wobble/.test(k)?m.upset:m.calm;
  const f=[['calm','calm'],['shut','calm'],['happy','happy'],['upset','talk'],['upset','upset'],['calm','talk'],['upset','calm']].map(([p,q])=>vfBuild([...VF_FACE.eye[p],...VF_FACE.mou[q]],[0,.95,0],40));
  return vfGeo={b,e:E,m:M,f}}
{const o=personModel;personModel=function(l,seed){const g=o(l,seed);if(l!==LOOKS.vane&&!(l&&l.p&&l.p.vf))return g;const R=g.userData.rig,G=vfPaint();R.akG=G;R.head.add(new THREE.Mesh(G.b,plainMat));
  /* the seven simple faces, for the places where nobody acts */
  R.faces.forEach((f,i)=>{f.geometry=G.f[i]});if(R.ac){R.ac.E.geometry=G.e[R.ac.eye]||G.e.open;R.ac.M.geometry=G.m[R.ac.mou]||G.m.smile}return g}}
/* hair swept up and back, and his painted faces stay his */
LOOKS.vane.fit={fem:0,soft:0,big:0,build:'lean',cut:'spikes'};PT_NAMES[JSON.stringify(LOOKS.vane)]='vane';
""")
print(os.path.getsize(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','js','vaneface.js')))
