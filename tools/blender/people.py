"""Run from game root with blender -b --factory-startup -t 4 -P tools/blender/people.py"""
import bpy, json, math
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
root=Path(__file__).resolve().parents[2]
scene=bpy.context.scene
palette=dict(apron='dedaba',packshade='312432',tie='ed4349',mint='40e9cf',sky='82ecff',skin='ffcca1',shade='c5845e',hair='a0552d',lock='553020',shine='b77540',
 shirt='304e9d',light='435684',dark='141c34',hat='263e84',pants='1c2236',bag='2a3558',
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
 if not part.startswith('pellow') and part not in ('portrait','badge','beard') or part.endswith(('shin','foot','thigh','hand')):obj.hide_render=True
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
 rings('shirt',[(.507 if f else .565,hip+.016,.124,0,-.006),(.6,hip,.112,0,0),(.671,waist,.096,0,0),(.703,waist+.008,.103,0,0),(.72,waist,.099,0,0),(.804,w,.121,0,.004),(.885,w+.009,.1,0,0),(.925,w-.026,.075,0,0),(.942,.06,.057,0,0)],12,.86)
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
  rings('mint',[(.883,.09,.1,0,.01),(.905,.108,.104,0,.006),(.923,.108,.104,0,.004),(.955,.095,.092,0,0)])
  stripe('mint',(-.057,.903,.108),(-.115,.743,.129),.034,.019,4)
  stripe('mint',(-.057,.903,.108),(-.163,.804,.09),.028,.008,4)
  rings('dark',[(.49,.174,.132,0,0),(.523,.158,.124,0,0)],12)
  rings('ivory',[(.519,.162,.126,0,0),(.533,.158,.123,0,0)],12)
  ball('gold',-.062,.895,.114,.024,.025,.012)
 else:
  rings('tie',[(.8,.003,.005,0,.136),(.835,.026,.009,0,.127),(.893,.012,.008,0,.116),(.913,.028,.012,0,.112),(.934,.016,.008,0,.104)],6)
  ball('gold',.084,.832,.111,.026,.03,.009,6)
  ball('brass',.084,.832,.12,.013,.016,.005,5)
 group(name+'head')
 rings('skin',[(.976,.046,.055,0,.04),(.999,.081 if f else .101,.094,0,.027),(1.04,.109 if f else .127,.115,0,.013),(1.091,.141,.137,0,.002),(1.123,.141,.14,0,0),(1.16,.144,.143,0,0),(1.208,.143,.14,0,-.009),(1.253,.108,.114,0,-.015),(1.275,.05,.06,0,0)],16)
 rings('skin',[(1.077,.012,.009,0,.148),(1.086,.013,.012,0,.151),(1.097,.01,.009,0,.15),(1.129,.005,.005,0,.138)],8)
 for s in [-1,1]:
  ball('skin',s*.142,1.1,0,.023,.039,.023)
  ball('shade',s*.15,1.1,.015,.012,.024,.01,6)
  if f:ball('gold',s*.154,1.064,.019,.013,.018,.012)
 rings('hair',[(1.17,.151,.148,0,-.016),(1.237,.168,.167,0,-.015),(1.29,.134,.14,0,-.018),(1.322,.054,.064,0,-.015)],14)
 ball('hair',0,1.134,-.08,.147,.153,.094,10)
 if f:
  group('fringe')
  for s in [-1,1]:
   rings('hair',[(.988,.01,.012,s*.116,.08),(1.046,.034,.05,s*.151,.056),(1.142,.039,.068,s*.138,.044),(1.22,.04,.052,s*.12,.036)],8)
   stripe('shine',(s*.15,1.185,.086),(s*.148,1.023,.1),.009,.002)
  for s in [-1,1]:
   stripe('hair',(s*.126,1.134,.02),(s*.215,1.024,-.027),.051,.002,7)
   stripe('shine',(s*.155,1.104,.046),(s*.213,1.024,-.022),.012,.001,5)
  rings('hair',[(1.265,.052,.047,.044,.014),(1.32,.055,.032,.016,.013),(1.352,.04,.021,-.031,.012),(1.359,.018,.009,-.069,.012)],8)
  stripe('hair',(-.045,1.34,.013),(-.131,1.334,.009),.019,.001,7)
  for i in range(5):
   stripe('hair' if i%2 else 'shine',(.047-i*.02,1.266,.096),(-.133+i*.018,1.136+i*.014,.092+i*.015),.036,.003,7)
  stripe('hair',(.055,1.25,.117),(.14,1.132,.086),.04,.004)
  stripe('mint',(.1,1.205,.134),(.152,1.223,.087),.009)
  stripe('gold',(.106,1.185,.132),(.158,1.203,.085),.007)
  group(name+'hair')
  for i in range(-3,4):
   x=i*.048
   rings('hair' if i%2 else 'lock',[(.81+.035*abs(i),.002,.004,x*1.52,-.117),(.915,.044,.052,x*1.11,-.125),(1.09,.046,.055,x,-.133+abs(x)*.47),(1.216,.037,.058,x*.77,-.096)],7)
 else:
  group('beard')
  rings('hair',[(.943,.022,.035,0,.076),(.967,.091,.077,0,.06),(1.012,.127,.109,0,.035),(1.027,.127,.11,0,.033),(1.033,.118,.095,0,.036)],12,.97)
  for s in [-1,1]:
   rings('hair',[(.982,.023,.029,s*.1,.069),(1.026,.033,.043,s*.114,.062),(1.115,.018,.032,s*.137,.033),(1.198,.021,.048,s*.133,.033)],7)
   stripe('hair',(s*.116,1.017,.073),(s*.072,1.018,.109),.028,.017)
   stripe('hair',(s*.008,1.067,.15),(s*.087,1.056,.12),.014,.001)
   stripe('shine',(s*.013,1.077,.16),(s*.068,1.054,.136),.004,.001)
   for i in range(2):stripe('hair',(s*(.024+i*.043),.983,.086),(s*(.033+i*.052),.927+i*.021,.09),.032,.001,6)
   stripe('hair',(s*.127,1.133,-.03),(s*.168,1.083,-.083),.044,.002)
   stripe('gold',(s*.028,1.251,.208),(s*.097,1.264,.172),.01,.002)
  group('badge')
  rings('hat',[(1.187,.158,.158,0,-.006),(1.235,.181,.181,0,0),(1.273,.193,.195,0,.01),(1.316,.171,.166,0,0),(1.343,.104,.108,0,0),(1.35,.023,.024,0,0)],16)
  rings('ink',[(1.184,.163,.164,0,0),(1.219,.179,.182,0,0)],16)
  rings('gold',[(1.212,.18,.182,0,0),(1.22,.182,.184,0,0)],16)
  ball('ink',0,1.191,.124,.158,.014,.108,14)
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
data['jaw']=data['pellowhead'][:]
data['soft']=data['stilehead'][:]
data['pellowhead']+=data['beard']+data['badge']
data['stilehead']+=data['fringe']
# Separate clothing and head pieces share the original joint coordinates.
def wardrobe():
 for key,w,waist,hem in [('lean',.145,.112,.55),('broad',.169,.145,.535),('woman',.134,.106,.513),('elder',.14,.129,.50),('child',.129,.119,.545)]:
  group(key)
  rings('pants',[(.501,.102,.082,0,0),(.555,.124,.098,0,0),(.61,.114,.091,0,0)],8)
  rings('skin',[(.897,.063,.053,0,0),(1.032,.049,.05,0,0)],8)
  rings('shirt',[(hem,waist+.033,.112,0,0),(.612,waist+.017,.103,0,0),(.691,waist,.093,0,0),(.715,waist+.009,.099,0,0),(.732,waist,.096,0,0),(.819,w-.009,.112,0,.008),(.891,w+.009,.097,0,0),(.93,w-.033,.072,0,0),(.947,.055,.059,0,0)],10,.87)
  rings('dark',[(hem-.004,waist+.035,.116,0,0),(hem+.026,waist+.03,.114,0,0)],10,.87)
  if key=='child':
   rings('light',[(.758,w,.115,0,0),(.82,w,.121,0,.006)],10)
   ball('light',0,.878,-.089,.122,.08,.075)
  elif key=='elder':
   rings('light',[(.862,.112,.106,0,.012),(.926,.124,.116,0,0),(.964,.09,.08,0,0)])
   stripe('light',(.06,.905,.107),(.078,.63,.113),.044,.026,4)
  else:
   for s in [-1,1]:stripe('light',(s*.064,.938,.057),(s*.009,.794,.126),.029,.005,4)
   for y,z in [(.785,.121),(.731,.109),(.68,.103)]:ball('ivory',0,y,z,.009,.009,.007,5)
 # Round cheeks and a short lower face, without the adult earrings.
 group('young')
 rings('skin',[(1.009,.042,.056,0,.05),(1.026,.091,.096,0,.028),(1.063,.138,.131,0,.008),(1.11,.15,.144,0,0),(1.18,.148,.142,0,0),(1.24,.116,.116,0,0)],16)
 for s in [-1,1]:ball('skin',s*.147,1.08,0,.018,.026,.019)
 data['young']+=data['jaw'][-2:]
 group('professor')
 ball('hair',0,1.04,-.097,.177,.23,.094,12)
 for s in [-1,1]:
  rings('hair',[(.805,.008,.012,s*.18,.068),(.90,.052,.05,s*.147,.052),(1.045,.039,.05,s*.134,.043),(1.165,.047,.059,s*.127,.038),(1.23,.052,.065,s*.096,.047)])
  stripe('shine',(s*.127,1.178,.109),(s*.15,.881,.105),.012,.002)
  stripe('hair',(0,1.224,.126),(s*.136,1.139,.091),.045,.009)
 rings('hat',[(1.197,.25,.23,0,0),(1.215,.258,.239,0,0),(1.232,.172,.17,0,0),(1.337,.131,.131,0,0),(1.35,.094,.105,0,0)],18)
 rings('dark',[(1.225,.18,.18,0,0),(1.26,.17,.17,0,0)],16)
 group('queue')
 ball('lock',.108,1.136,-.177,.065,.068,.068)
 stripe('hair',(.116,1.147,-.185),(.232,.88,-.127),.068,.006,9)
 stripe('hair',(.142,1.134,-.173),(.24,.971,-.143),.05,.004)
 group('coronet')
 for s in [-1,1]:
  stripe('lock',(s*.135,1.21,.059),(s*.138,1.096,.048),.034,.01)
  stripe('hair',(-.055,1.238,.133),(s*.157,1.174,.071),.052,.013)
 rings('gold',[(1.263,.119,.122,0,.047),(1.299,.131,.131,0,.047)],14)
 for i in range(10):
  import math
  u,v=math.sin(i*.62832),math.cos(i*.62832)
  stripe('gold',(.115*u,1.289,.047+.115*v),(.142*u,1.382 if i%2==0 else 1.351,.047+.142*v),.04,.003)
 ball('tie',0,1.296,.184,.018,.023,.011)
 group('cap')
 rings('hat',[(1.18,.16,.16,0,-.005),(1.237,.182,.175,0,0),(1.302,.147,.151,0,0),(1.338,.044,.05,0,0)],12)
 ball('hat',0,1.188,.119,.152,.012,.113,10)
 stripe('ivory',(-.018,1.253,.17),(.018,1.24,.177),.01)
 group('knit')
 rings('hat',[(1.17,.17,.171,0,0),(1.263,.183,.177,0,0),(1.331,.129,.137,.008,0),(1.351,.046,.054,.025,0)],14)
 rings('hat',[(1.153,.18,.182,0,0),(1.166,.194,.192,0,0),(1.215,.187,.192,0,0),(1.224,.175,.175,0,0)],14)
 ball('light',.025,1.365,0,.042,.04,.045)
 stripe('light',(.079,1.157,.172),(.079,1.219,.172),.017)
 group('beret')
 rings('hat',[(1.183,.165,.161,0,-.008),(1.243,.197,.184,.014,0),(1.302,.171,.16,.039,-.01),(1.337,.051,.057,.052,0)],12)
 ball('gold',.124,1.239,.151,.02,.021,.013)
 group('crop')
 for i in range(-2,3):
  stripe('hair',(i*.048,1.239,.109-abs(i)*.012),(i*.056-.019,1.153+.012*abs(i),.149-.02*abs(i)),.043,.001)
 group('sweep')
 for i in range(5):
  stripe('hair' if i!=2 else 'shine',(.048-.033*i,1.247,.096),(-.065-.022*i,1.16+.013*i,.141-.018*i),.047,.001)
 stripe('hair',(.086,1.258,.093),(.146,1.113,.064),.039,.001)
 group('tuft')
 for i in range(-2,3):
  stripe('hair',(i*.048,1.237,0),(i*.096-.044,1.385-abs(i)*.048,-.064),.061,.002)
 group('bun')
 ball('hair',0,1.297,-.117,.102,.108,.098,9)
 group('grey')
 for s in [-1,1]:stripe('shine',(s*.123,1.193,.053),(s*.138,1.085,.052),.028,.002)
 group('apron')
 rings('apron',[(.398,.166,.143,0,.007),(.543,.165,.135,0,.009),(.674,.137,.116,0,.009)],10,.78)
 stripe('apron',(0,.653,.098),(0,.837,.103),.083,.074,4)
 for s in [-1,1]:stripe('apron',(s*.054,.806,.118),(s*.057,.939,.068),.011)
 stripe('light',(-.048,.544,.15),(.048,.544,.15),.019,.018,4)
 group('pack')
 rings('bag',[(.612,.086,.054,0,-.156),(.646,.116,.075,0,-.165),(.812,.111,.076,0,-.168),(.894,.09,.053,0,-.16)],8,.58)
 rings('packshade',[(.785,.121,.089,0,-.161),(.851,.116,.087,0,-.16),(.91,.082,.061,0,-.16)],8,.63)
 ball('gold',0,.791,-.252,.018,.019,.008,6)
 group('straps')
 for s in [-1,1]:
  stripe('bag',(s*.093,.924,.054),(s*.09,.669,.084),.015,.011)
  stripe('bag',(s*.093,.924,.054),(s*.083,.847,-.163),.015)
wardrobe()

(root/'js/peoplemesh.js').write_text('// Generated by tools/blender/people.py\nconst PEOPLE_MESH='+json.dumps(data,separators=(',',':'))+';\n')
# Graphic portrait lighting with three value bands and a narrow highlight.
scene.view_settings.view_transform='Standard'
for k,m in mats.items():
 m.use_nodes=True
 tree=m.node_tree
 tree.nodes.clear()
 node=tree.nodes.new
 link=tree.links.new
 out=node('ShaderNodeOutputMaterial')
 emit=node('ShaderNodeEmission')
 link(emit.outputs[0],out.inputs[0])
 color=list(m.diffuse_color)
 emit.inputs[0].default_value=color
 if k in ('ink','white','iris','sky','lock','shade'):continue
 dot=node('ShaderNodeVectorMath')
 dot.operation='DOT_PRODUCT'
 dot.inputs[1].default_value=(-.54,-.64,.54)
 link(node('ShaderNodeNewGeometry').outputs['Normal'],dot.inputs[0])
 ramp=node('ShaderNodeValToRGB')
 link(dot.outputs['Value'],ramp.inputs[0])
 link(ramp.outputs[0],emit.inputs[0])
 elems=ramp.color_ramp.elements
 elems.remove(elems[1])
 for t,scale in [(0,(.56,.42,.56)),(.16,(.58,.46,.58)),(.19,(.96,.92,.95)),(.79,(1,1,1)),(.81,(1.26,1.33,1.35))]:
  e=elems.new(t) if t else elems[0]
  e.color=[v*q for v,q in zip(color,scale)]+[1]
group('portrait')
for s in [-1,1]:
 x=.058*s
 def patch(c,pts,z):
  solid(c,[(x+s*u,1.119+v,z-.41*u) for u,v in pts],[tuple(range(len(pts)))],False)
 def oval(c,u,v,w,h,z):
  patch(c,[(u+w*sin(i*pi/16),v+h*cos(i*pi/16)) for i in range(32)],z)
 patch('white',[(-.038,-.014),(-.035,.01),(-.022,.024),(.007,.031),(.031,.026),(.039,.012),(.031,-.014),(.014,-.024),(-.019,-.023)],.138)
 u=-s*.005
 oval('ink',u,.002,.023,.028,.14)
 oval('iris',u,-.002,.019,.022,.141)
 oval('sky',u,-.013,.015,.009,.142)
 oval('ink',u,.006,.012,.019,.143)
 oval('white',u-s*.009,.015,.007,.008,.144)
 oval('white',u+s*.01,-.012,.003,.003,.145)
 patch('ink',[(-.04,-.006),(-.035,.017),(-.019,.03),(.009,.036),(.032,.032),(.049,.021),(.04,.02),(.033,-.007),(.03,.017),(.009,.025),(-.016,.021),(-.032,.012)],.146)
 patch('lock',[(-.045,.026),(-.043,.043),(.008,.062),(.042,.053),(.008,.049)],.148)
 for i in range(3):
  a=.007+i*.009
  patch('shade',[(a,-.035),(a+.004,-.035),(a-.005,-.046)],.137)
 stripe('ink',(0,1.039,.144),(s*.042,1.045,.138),.002,.001)
def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(.38,-1.9,1.15))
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
scene.world.color=(.25,.74,.84)
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.render.use_freestyle=True
style=scene.view_layers[0].freestyle_settings.linesets.new('Ink')
style.linestyle.color=(.015,.007,.02)
style.linestyle.thickness=1.1
style.select_crease=False
style.select_border=False
scene.render.resolution_x=scene.render.resolution_y=384
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=94
scene.render.filepath=str(root/'img/portraits/pellow.webp')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'tools/blender/wardrobe.blend'),compress=True)
bpy.ops.render.render(write_still=True)
