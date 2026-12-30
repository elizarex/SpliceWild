"""All outfits on figures, on a stage, with lights and a camera: a scene to look at and to work in.
blender -b --factory-startup -P tools/blender/wardrobe_scene.py      writes tools/blender/wardrobe-scene.blend
One collection per category, one empty per figure (move that and everything follows), clean names, colours as plain materials."""
import bpy,json,re,sys
from math import sin,cos,pi,radians
from pathlib import Path
root=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.name='Splicewild wardrobe'
def js(f,name):
 t=(root/'js'/f).read_text('utf8');i=t.index('const '+name+'=')+len('const '+name+'=');return json.JSONDecoder().raw_decode(t[i:])[0]
PE,OU,LIST=js('peoplemesh.js','PEOPLE_MESH'),js('outfitmesh.js','OUTFIT_MESH'),js('outfitmesh.js','OF_LIST')
lin=lambda h:[(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)]
MATS={}
def mat(name,rgb,rough=.62,metal=0,emit=0):
 k=name+str([round(v,3) for v in rgb])
 if k not in MATS:
  m=bpy.data.materials.new(name);m.diffuse_color=[*rgb,1];m.roughness=rough;m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=[*rgb,1];b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
  if emit:b.inputs['Emission Color'].default_value=[*rgb,1];b.inputs['Emission Strength'].default_value=emit
  MATS[k]=m
 return MATS[k]
mul=lambda c,k:[v*k for v in c];mix=lambda a,b,t:[x+(y-x)*t for x,y in zip(a,b)]
def coll(n,par=None):
 c=bpy.data.collections.new(n);(par or sc.collection).children.link(c);return c
def figure(o,way,skin,hair,cut,at,C,yaw):
 a,b,c=[lin(h) for h in o['ways'][way]];sk,hr=lin(skin),lin(hair)
 K=dict(a=a,b=b,c=c,da=mul(a,.5),la=mix(a,[1]*3,.25),db=mul(b,.48),skin=sk,shade=mul(sk,.6),hair=hr,lock=mul(hr,.45),shine=mix(hr,lin('#ffb86c'),.3),ink=lin('#1b1724'),ivory=lin('#f4ead2'),gold=lin('#f6ba50'),steel=lin('#c4ccd8'),glass=lin('#6fd0e6'),mint=lin('#40e9cf'),bag=lin('#1f9a90'),packshade=lin('#146660'))
 e=bpy.data.objects.new(o['n'],None);e.empty_display_type='CIRCLE';e.empty_display_size=.22;e.location=at;e.rotation_euler=(0,0,yaw);C.objects.link(e)
 hat=o['k'] if o['k'] and o['k']!='none' else None
 heads=['soft']+([] if hat in('swimcap','hood','helm') else [cut])+(['k_'+hat] if hat else [])
 L=[(n,0,1) for n in heads]+[('t_'+o['t'],0,1)]+([('pack',0,1),('straps',0,1)] if o.get('pack') else [])+([('stilehair',0,1)] if cut=='fringe' else [])
 for s in(-1,1):L+=[('a_'+o['a'],s*.12288,s),('f_'+o['f'],s*.12288,s),('h_'+o['h'],s*.062,s),('s_'+o['s'],s*.06696,s),('b_'+o['b'],s*.06696,s)]
 V,F,I,S=[],[],[],[]
 for n,dx,m in L:
  own=n in OU;U=5000 if own else 10000
  for slot,p,nn,ix in (OU if own else PE)[n]:
   k=len(V);V+=[(p[i]/U*m+dx,-p[i+2]/U,p[i+1]/U) for i in range(0,len(p),3)]
   if slot not in S:S.append(slot)
   F+=[tuple(k+q for q in ((ix[t],ix[t+1],ix[t+2]) if m>0 else (ix[t],ix[t+2],ix[t+1]))) for t in range(0,len(ix),3)];I+=[S.index(slot)]*(len(ix)//3)
 me=bpy.data.meshes.new(o['id']);me.from_pydata(V,[],F);me.polygons.foreach_set('material_index',I);me.polygons.foreach_set('use_smooth',[True]*len(F));me.update()
 for q in S:me.materials.append(mat(q,K.get(q,[.8]*3),.3 if q in('gold','steel','glass') else .62,.7 if q in('gold','steel') else 0))
 ob=bpy.data.objects.new(o['id'],me);ob.parent=e;C.objects.link(ob)
 # eyes, so that they look back at you
 V=[];F=[];I=[]
 for s in(-1,1):
  for j,(w,h,y,dx,dz) in enumerate([(.034,.03,.1335,0,0),(.02,.026,.1385,-s*.004,0),(.0075,.0075,.1425,-s*.01,.011)]):
   k=len(V);V+=[(s*.056+dx+w*sin(i*pi/8),-(y-abs(s*.056+dx+w*sin(i*pi/8))**2*1.3),1.12+dz+h*cos(i*pi/8)) for i in range(16)];F.append(tuple(range(k+15,k-1,-1)));I.append([0,1,0][j])
 k=len(V);V+=[(x,-.146+abs(x)*.12,1.047+abs(x)*.22+t) for t in(.003,-.003) for x in(-.03,-.015,0,.015,.03)];F+=[(k+i,k+i+5,k+i+6,k+i+1) for i in range(4)];I+=[2]*4
 fm=bpy.data.meshes.new(o['id']+' face');fm.from_pydata(V,[],F);fm.polygons.foreach_set('material_index',I);fm.update()
 for n,c_ in(('eye white',[.95]*3),('iris',lin('#3a2a30')),('mouth',lin('#8a3a34'))):fm.materials.append(mat(n,c_))
 fo=bpy.data.objects.new(o['id']+' face',fm);fo.parent=e;C.objects.link(fo)
 return e
def text(s,at,size,C,col=(.95,.92,.85),rot=(pi/2,0,0),al='CENTER'):
 cu=bpy.data.curves.new(s[:20],'FONT');cu.body=s;cu.size=size;cu.align_x=al;cu.extrude=.004;cu.materials.append(mat('letters',col,.5));o=bpy.data.objects.new('label '+s[:24],cu);o.location=at;o.rotation_euler=rot;C.objects.link(o)
CATS=[('road','On the road'),('street','Street'),('sport','Sport'),('swim','Swim'),('work','Uniforms'),('fancy','Dressed up')]
SK=['#efbe96','#c38459','#ffe0c2','#75412f','#e0a478','#9e6042'];HA=['#5a3a24','#c0622c','#dcb45c','#2a1a26','#a8322a'];CU=['fringe','c_bob','c_curls','c_pony','c_undercut','c_twin','c_spikes','c_waves','c_fluff','c_braid','crop']
# rows of a grandstand: the star in front, then the rest by category
order=[o for k,_ in CATS for o in LIST if o['cat']==k and o['id']!='ringfarer'];star=next(o for o in LIST if o['id']=='ringfarer')
CC={k:coll(n) for k,n in CATS};ST=coll('Stage');NW=11;SP=.86;DY=1.15;DZ=.6;n=0
ROWS=[order[i:i+NW] for i in range(0,len(order),NW)]
for r,row in enumerate(ROWS):
 y=1.5+r*DY;z=.18+r*DZ
 for i,o in enumerate(row):
  x=(i-(len(row)-1)/2)*SP;figure(o,n%4 if n%3==0 else 0,SK[n%6],HA[n%5],CU[n%11],(x,y,z),CC[o['cat']],-x*.035);text(o['n'],(x,y-.47,z-.12),.066,ST);n+=1
 bpy.ops.mesh.primitive_cube_add(size=1,location=(0,y+.12+(3-r)*0,z/2-.0));b=bpy.context.object;b.name=f'step {r+1}';b.scale=(NW*SP+.7,DY,z);b.data.materials.append(mat('stage',lin('#2f6f73'),.7));[c.objects.unlink(b) for c in list(b.users_collection)];ST.objects.link(b)
figure(star,0,'#e0a478','#5a3a24','c_waves',(0,.1,.1),CC['road'],0)
bpy.ops.mesh.primitive_cylinder_add(radius=.62,depth=.1,location=(0,.1,.05),vertices=48);b=bpy.context.object;b.name='star podium';b.data.materials.append(mat('gold paint',lin('#e8a83a'),.4));[c.objects.unlink(b) for c in list(b.users_collection)];ST.objects.link(b);text('RINGFARER',(0,-.56,.025),.09,ST)
bpy.ops.mesh.primitive_plane_add(size=60);b=bpy.context.object;b.name='floor';b.data.materials.append(mat('floor',lin('#17494f'),.8));[c.objects.unlink(b) for c in list(b.users_collection)];ST.objects.link(b)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,8.5,0),rotation=(pi/2,0,0));b=bpy.context.object;b.name='wall';b.data.materials.append(mat('wall',lin('#1d5a60'),.9));[c.objects.unlink(b) for c in list(b.users_collection)];ST.objects.link(b)
text('SPLICEWILD WARDROBE',(0,6.4,4.55),.62,ST,lin('#ffcb57'))
LI=coll('Lights')
def light(n,k,at,to,e,size,col):
 from mathutils import Vector
 d=bpy.data.lights.new(n,k);d.energy=e;d.color=col
 if k=='AREA':d.size=size
 o=bpy.data.objects.new(n,d);o.location=at;o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();LI.objects.link(o)
light('key','AREA',(-6,-6,7),(0,2.5,1.4),1000,4,(1,.9,.76));light('fill','AREA',(7,-5,4),(0,2.5,1),340,5,(.6,.8,1));light('rim','AREA',(0,7.6,6.5),(0,2,1),420,6,(1,.75,.5));light('star spot','AREA',(1.2,-3,3.4),(0,.1,.8),70,.8,(1,.95,.85))
w=bpy.data.worlds.new('soft');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.2,.35,.42,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
def cam(n,at,to,lens):
 from mathutils import Vector
 c=bpy.data.cameras.new(n);c.lens=lens;o=bpy.data.objects.new(n,c);o.location=at;o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('-Z','Y').to_euler();LI.objects.link(o);return o
sc.camera=cam('Camera everybody',(0,-9.8,4.1),(0,2.6,1.75),37);cam('Camera star',(.9,-2.6,1.2),(0,.1,.82),50)
sc.render.resolution_x,sc.render.resolution_y=1920,1080;sc.view_settings.view_transform='Standard'
for e in('BLENDER_EEVEE','BLENDER_EEVEE_NEXT'):
 try:sc.render.engine=e;break
 except TypeError:pass
note=bpy.data.texts.new('READ ME');note.write('Splicewild wardrobe\n\nEvery figure hangs on an empty with the name of the outfit. One collection per category.\nThe pieces that the game uses are made by tools/blender/outfits.py, the list is outfits.json.\nChanging a figure here does not change the game: tell Claude what you changed, or edit the script.\n')
bpy.ops.wm.save_as_mainfile(filepath=str(root/'tools/blender/wardrobe-scene.blend'),compress=True)
if len(sys.argv)>1 and sys.argv[-1].endswith('.png'):
 sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.resolution_percentage=60;sc.render.filepath=sys.argv[-1];bpy.ops.render.render(write_still=True)
print('figures',n+1,'objects',len(bpy.data.objects))
