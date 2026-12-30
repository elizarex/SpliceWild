"""Run from game root with blender -b --factory-startup -t 4 -P tools/blender/people.py"""
import bpy, json, math
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
root=Path(__file__).resolve().parents[2]
scene=bpy.context.scene
palette=dict(skin='e8b88e',shade='c5845e',hair='8a5a34',lock='553020',shine='b77540',
 shirt='24304e',light='435684',dark='141c34',hat='1c2540',pants='1c2236',bag='2a3558',
 gold='f6ba50',brass='ac6123',ivory='f4dfb5',boot='482c29',ink='160f21',white='fff8eb',iris='458fa6')
mats={}
for k,c in palette.items():
 m=bpy.data.materials.new(k)
 m.diffuse_color=[(v/255)**2.2 for v in bytes.fromhex(c)]+[1]
 m.roughness=.62
 mats[k]=m
data={}
def group(key):
 global part
 part=key
 data[key]=[]
def solid(c,verts,faces,export=True):
 me=bpy.data.meshes.new(part)
 me.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
 me.update()
 obj=bpy.data.objects.new(part,me)
 scene.collection.objects.link(obj)
 me.materials.append(mats[c])
 for p in me.polygons:p.use_smooth=True
 if export:
  me.calc_loop_triangles()
  pts=[round(v*10000) for pt in me.vertices for v in (pt.co.x,pt.co.z,-pt.co.y)]
  ns=[round(v*127) for pt in me.vertices for v in (pt.normal.x,pt.normal.z,-pt.normal.y)]
  data[part].append([c,pts,ns,[i for t in me.loop_triangles for i in t.vertices]])
 if part.startswith('stile') or part.endswith(('shin','foot','thigh','hand')):obj.hide_render=True
 return obj
# Rows rise from the sole. Positive depth faces the camera.
def rings(c,rows,n=10,power=1):
 if part!='portrait' and part.endswith(('arm','hand','foot','thigh','shin','hair')):n=min(n,7)
 def bend(t):return math.copysign(abs(t)**power,t)
 vs=[(x+w*bend(sin(a)),y,z+d*bend(cos(a))) for y,w,d,x,z in rows for a in [2*pi*i/n for i in range(n)]]
 fs=[(i+j,i+(j+1)%n,i+(j+1)%n+n,i+j+n) for i in range(0,len(vs)-n,n) for j in range(n)]
 return solid(c,vs,fs+[tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
def ball(c,x,y,z,w,h,d,n=8):
 return rings(c,[(y+h*sin(a),w*cos(a),d*cos(a),x,z) for a in ([-1.51,0,1.51] if w<.035 and part!='portrait' else [-1.51,-.73,0,.73,1.51])],n)
def stripe(c,a,b,r,q=None,n=6):
 if part!="portrait" and r<.02:n=min(n,4)
 a,b=Vector(a),Vector(b)
 t=(b-a).normalized()
 u=t.orthogonal().normalized()
 v=t.cross(u)
 return solid(c,[p+s*(cos(i*2*pi/n)*u+sin(i*2*pi/n)*v) for p,s in [(a,r),(b,q if q!=None else r)] for i in range(n)],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))])
def body(name,f):
 w=.127 if f else .164
 ax=.12288 if f else .156288
 hip=.142 if f else .137
 waist=.105 if f else .136
 group(name+'body')
 rings('pants',[(.505,.105,.078,0,0),(.54,.125,.099,0,0),(.62,.118,.09,0,0)])
 rings('skin',[(.887,.064,.059,0,0),(1.045,.057,.056,0,0)])
 rings('shirt',[(.51 if f else .565,hip+.016,.124,0,-.006),(.6,hip,.112,0,0),(.671,waist,.096,0,0),(.703,waist+.008,.103,0,0),(.72,waist,.099,0,0),(.804,w,.121,0,.004),(.885,w+.009,.1,0,0),(.925,w-.026,.075,0,0),(.942,.06,.057,0,0)],12,.86)
 rings('boot',[(.61,hip+.003,.116,0,0),(.654,waist+.013,.109,0,0)],12,.85)
 ball('gold',0,.632,.114,.03,.022,.007)
 ball('boot',0,.632,.12,.02,.012,.003)
 rings('dark',[(.89,.091,.091,0,0),(.96,.084,.077,0,-.01)])
 for s in [-1,1]:
  stripe('light',(s*.055,.951,.052),(s*.018,.815,.131),.034,.005,4)
  stripe('gold' if not f else 'ivory',(s*.06,.952,.08),(s*.018,.815,.135),.006,.002)
  stripe('bag',(s*(w-.04),.917,.06),(s*(waist-.015),.68,.079),.015,.011)
  stripe('bag',(s*(w-.04),.917,.06),(s*.08,.846,-.16),.016)
 for y,z in [(.784,.128),(.74,.116),(.686,.106)]:
  for s in [-1,1]:ball('gold',s*.031,y,z,.008,.008,.005,5)
 if f:
  rings('ivory',[(.883,.09,.1,0,.01),(.905,.108,.104,0,.006),(.923,.108,.104,0,.004),(.955,.095,.092,0,0)])
  stripe('ivory',(-.057,.903,.108),(-.089,.712,.1),.031,.019,4)
  ball('gold',-.062,.895,.114,.024,.025,.012)
 else:
  ball('gold',.084,.832,.111,.026,.03,.009,6)
  ball('brass',.084,.832,.12,.013,.016,.005,5)
 group(name+'head')
 rings('skin',[(.976,.046,.055,0,.04),(.999,.081 if f else .101,.094,0,.027),(1.04,.109 if f else .127,.115,0,.013),(1.091,.141,.137,0,.002),(1.123,.141,.14,0,0),(1.16,.144,.143,0,0),(1.208,.143,.14,0,-.009),(1.253,.108,.114,0,-.015),(1.275,.05,.06,0,0)],16)
 rings('skin',[(1.077,.012,.009,0,.148),(1.086,.021,.023,0,.151),(1.097,.017,.02,0,.15),(1.143,.01,.008,0,.138)],8)
 for s in [-1,1]:
  ball('skin',s*.142,1.1,0,.023,.039,.023)
  ball('shade',s*.15,1.1,.015,.012,.024,.01,6)
  if f:ball('gold',s*.154,1.064,.019,.013,.018,.012)
 rings('hair',[(1.17,.151,.148,0,-.016),(1.237,.168,.167,0,-.015),(1.29,.134,.14,0,-.018),(1.322,.054,.064,0,-.015)],14)
 ball('hair',0,1.134,-.08,.147,.153,.094,10)
 if f:
  for s in [-1,1]:
   rings('hair',[(.988,.01,.012,s*.116,.08),(1.046,.034,.05,s*.151,.056),(1.142,.039,.068,s*.138,.044),(1.22,.04,.052,s*.12,.036)],8)
   stripe('shine',(s*.15,1.185,.086),(s*.148,1.023,.1),.009,.002)
  for i in range(5):
   stripe('hair' if i%2 else 'shine',(.047-i*.02,1.266,.096),(-.133+i*.018,1.136+i*.014,.092+i*.015),.036,.003,7)
  stripe('hair',(.055,1.25,.117),(.14,1.132,.086),.04,.004)
  group(name+'hair')
  for i in range(-3,4):
   x=i*.048
   rings('hair' if i%2 else 'lock',[(.839+.015*abs(i),.012,.017,x*1.16,-.117),(.915,.044,.052,x*1.11,-.125),(1.09,.046,.055,x,-.133+abs(x)*.47),(1.216,.037,.058,x*.77,-.096)],7)
 else:
  rings('hair',[(.946,.043,.047,0,.076),(.967,.091,.077,0,.06),(1.012,.127,.109,0,.035),(1.027,.127,.11,0,.033),(1.033,.118,.095,0,.036)],12,.79)
  for s in [-1,1]:
   rings('hair',[(.982,.023,.029,s*.1,.069),(1.026,.033,.043,s*.114,.062),(1.115,.018,.032,s*.137,.033),(1.198,.021,.048,s*.133,.033)],7)
   stripe('hair',(s*.116,1.017,.073),(s*.072,1.018,.109),.028,.017)
   stripe('hair',(s*.008,1.067,.15),(s*.079,1.047,.125),.017,.006)
   stripe('shine',(s*.013,1.077,.16),(s*.068,1.054,.136),.004,.001)
   for i in range(3):stripe('lock' if i%2 else 'shine',(s*(.014+i*.029),1.025,.144-i*.006),(s*(.012+i*.026),.957+i*.008,.121),.004,.001)
  rings('hat',[(1.187,.158,.158,0,-.006),(1.235,.181,.181,0,0),(1.273,.193,.195,0,.01),(1.316,.171,.166,0,0),(1.343,.104,.108,0,0),(1.35,.023,.024,0,0)],16)
  rings('ink',[(1.184,.163,.164,0,0),(1.219,.179,.182,0,0)],16)
  rings('gold',[(1.212,.18,.182,0,0),(1.22,.182,.184,0,0)],16)
  ball('ink',0,1.184,.124,.158,.014,.108,14)
  ball('gold',0,1.255,.202,.041,.052,.009,6)
  ball('brass',0,1.257,.211,.028,.034,.006,6)
  ball('ivory',0,1.258,.218,.014,.024,.004,4)
 for s in [-1,1]:
  prefix=name+('L' if s<0 else 'R')
  x=s*(.062 if f else .0682)
  group(prefix+'thigh')
  rings('pants',[(.282,.045,.051,x,.008),(.327,.058,.057,x,.01),(.349,.052,.054,x,.008),(.397,.062,.069,x,.004),(.509,.068,.08,x,0),(.562,.056,.065,x,0)],8)
  group(prefix+'shin')
  x*=1.08
  rings('pants',[(.17,.04,.05,x,0),(.232,.06,.064,x,0),(.255,.052,.056,x,.004),(.296,.057,.06,x,.007),(.337,.041,.045,x,0)],8)
  rings('boot',[(.05,.043,.046,x,0),(.099,.049,.052,x,0),(.124,.046,.05,x,0),(.204,.057,.063,x,0),(.216,.061,.066,x,0)],8)
  rings('brass',[(.197,.06,.067,x,0),(.209,.062,.068,x,0)],8)
  group(prefix+'foot')
  rings('ink',[(.001,.059,.104,x,.038),(.024,.061,.106,x,.038)],10,.67)
  rings('boot',[(.022,.059,.102,x,.038),(.056,.056,.094,x,.035),(.07,.051,.077,x,.024),(.107,.044,.054,x,0)],10,.74)
  stripe('brass',(x-.04,.077,.061),(x+.04,.077,.061),.007)
  group(prefix+'arm')
  a=s*ax
  rings('shirt',[(.715,.04,.045,a+s*.035,0),(.755,.056,.056,a+s*.031,0),(.771,.05,.051,a+s*.03,0),(.797,.057,.057,a+s*.018,0),(.894,.069,.071,a,0),(.924,.052,.051,a,0),(.938,.023,.03,a,0)],9)
  rings('light' if f else 'gold',[(.858,.066,.071,a+s*.009,0),(.876,.068,.073,a+s*.005,0)],9)
  if not f:stripe('gold',(a-s*.047,.93,0),(a+s*.039,.919,0),.015,.021,5)
  group(prefix+'hand')
  u=a+s*.048
  rings('shirt',[(.594,.041,.044,u,.012),(.655,.049,.051,u,0),(.684,.042,.048,u,0),(.714,.054,.054,u-s*.009,0),(.757,.038,.045,u-s*.012,-.008)],8)
  rings('dark',[(.59,.047,.05,u,.012),(.633,.05,.053,u,.008)],8)
  rings('gold',[(.62,.051,.054,u,.009),(.628,.051,.054,u,.009)],8)
  rings('skin',[(.536,.022,.034,u,.019),(.556,.03,.04,u,.019),(.585,.025,.031,u,.013),(.604,.022,.024,u,.01)],7)
  for j in range(4):
   z=.018+(j-1.5)*.017
   stripe('skin',(u,.55,z),(u-s*.012,.501+abs(j-1.7)*.008,z+.003),.011,.008,5)
  stripe('skin',(u-s*.014,.576,.038),(u-s*.031,.54,.062),.015,.011)
body('pellow',False)
body('stile',True)
(root/'js/peoplemesh.js').write_text('// Generated by tools/blender/people.py\nconst PEOPLE_MESH='+json.dumps(data,separators=(',',':'))+';\n')
# Portrait-only eye and brow pieces replace the live face atlas for the still.
group('portrait')
for s in [-1,1]:
 x=.056*s
 def eye(c,y,z,w,h,d):
  ob=ball(c,x,y,z,w,h,d,14)
  for v in ob.data.vertices:v.co.y+=s*.37*(v.co.x-x)
  return ob
 eye('ink',1.123,.13,.039,.024,.009)
 eye('white',1.12,.131,.036,.02,.01)
 ball('ink',x-.004,1.121,.142,.017,.02,.006,12)
 ball('iris',x-.004,1.121,.147,.013,.016,.005,12)
 ball('ink',x-.004,1.123,.151,.008,.012,.003,10)
 ball('white',x-.008,1.13,.155,.004,.005,.002)
 stripe('lock',(s*.017,1.15,.147),(s*.074,1.166,.131),.009,.012)
 stripe('lock',(s*.074,1.166,.131),(s*.105,1.151,.104),.012,.002)
 stripe('shade',(s*.039,1.09,.136),(s*.085,1.094,.111),.002,.001)
 stripe('ink',(0,1.039,.144),(s*.047,1.042,.137),.003,.001)
def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.51,-1.9,1.166))
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=.563
aim(cam,(0,0,1.1))
def lamp(x,y,z,e,col,size):
 bpy.ops.object.light_add(type='AREA',location=(x,y,z))
 l=bpy.context.object
 l.data.energy=e
 l.data.color=col
 l.data.shape='DISK'
 l.data.size=size
 aim(l,(0,0,1.1))
lamp(-.64,-.98,1.63,21,(1,.81,.63),.57)
lamp(.86,-.59,1.19,9,(.46,.67,1),.74)
lamp(.35,.43,1.58,38,(1,.73,.36),.35)
scene.world=bpy.data.worlds.new('Studio')
scene.world.color=(.077,.19,.215)
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.use_freestyle=True
style=scene.view_layers[0].freestyle_settings.linesets.new('Ink')
style.linestyle.color=(.015,.007,.02)
style.linestyle.thickness=1.28
style.select_crease=False
scene.render.resolution_x=scene.render.resolution_y=384
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=94
scene.render.filepath=str(root/'img/portraits/pellow.webp')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'tools/blender/people-study.blend'),compress=True)
bpy.ops.render.render(write_still=True)
