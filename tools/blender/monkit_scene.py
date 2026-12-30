# part of monkit.py: lays the kit out in Blender. Row one whole, row two taken apart, row three swapped, and the parts on a shelf.
PAL={'hog':dict(a='f07a96',b='ffb3bf',c='e8762c',d='7a3040',e='efe2bd',w='fffaf0',k='160c12',i='8a3a1c'),'fowl':dict(a='8a52d8',b='c79cf2',c='18a8b8',d='4a2a86',e='f2c04a',w='fffaf0',k='120c1c',i='1fd6e0'),'drake':dict(a='3fae5a',b='cfe89a',c='f0a01c',d='1f5a3a',e='f4ead0',w='fffaf0',k='0c140e',i='e0303f'),'ice':dict(a='3f7ae0',b='bfe4ff',c='ff3f94',d='1f3a86',e='fbf3dc',w='ffffff',k='0c1020',i='ffc23c')}
lin=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/3294.6 for i in(0,2,4)]+[1]
MATS={}
def mat(p,s):
    if (p,s) in MATS:return MATS[p,s]
    m=bpy.data.materials.new(f'{p} {dict(a="skin",b="belly",c="accent",d="dark",e="ivory",w="white",k="black",i="iris")[s]}');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(PAL[p][s]);b.inputs['Roughness'].default_value=.75;m.diffuse_color=lin(PAL[p][s]);MATS[p,s]=m;return m
inkm=bpy.data.materials.new('ink line');inkm.use_nodes=True;nt=inkm.node_tree;nt.nodes.clear();e_=nt.nodes.new('ShaderNodeEmission');e_.inputs[0].default_value=(.004,.002,.005,1);o_=nt.nodes.new('ShaderNodeOutputMaterial');g_=nt.nodes.new('ShaderNodeNewGeometry');t_=nt.nodes.new('ShaderNodeBsdfTransparent');x_=nt.nodes.new('ShaderNodeMixShader');l_=nt.nodes.new('ShaderNodeLightPath');v_=nt.nodes.new('ShaderNodeMath');v_.operation='SUBTRACT';v_.inputs[0].default_value=1;y_=nt.nodes.new('ShaderNodeMath');y_.operation='MAXIMUM';nt.links.new(l_.outputs['Is Camera Ray'],v_.inputs[1]);nt.links.new(v_.outputs[0],y_.inputs[0]);nt.links.new(g_.outputs['Backfacing'],y_.inputs[1]);nt.links.new(y_.outputs[0],x_.inputs[0]);nt.links.new(e_.outputs[0],x_.inputs[1]);nt.links.new(t_.outputs[0],x_.inputs[2]);nt.links.new(x_.outputs[0],o_.inputs[0]);inkm.use_backface_culling=True;inkm.diffuse_color=(.004,.002,.005,1)
def coll(n):c=bpy.data.collections.new(n);bpy.context.scene.collection.children.link(c);return c
DATA={}
def data(kind,name,p):
    if (kind,name,p) in DATA:return DATA[kind,name,p]
    k=KIT[kind][name];me=bpy.data.meshes.new(f'{kind} {name} {p}');me.from_pydata(k['v'],[],[f[:3] for f in k['f']]);S=sorted({f[3] for f in k['f']});[me.materials.append(mat(p,s)) for s in S];me.materials.append(inkm)
    for q,f in zip(me.polygons,k['f']):q.material_index=S.index(f[3])
    DATA[kind,name,p]=(me,len(S));return DATA[kind,name,p]
def piece(C,kind,name,p,par,M):
    me,n=data(kind,name,p);o=bpy.data.objects.new(f'{kind} {name}',me);C.objects.link(o);o.parent=par;o.matrix_local=M
    if kind!='eye':
        s=o.modifiers.new('ink line','SOLIDIFY');s.thickness=.022;s.offset=1;s.use_flip_normals=True;s.material_offset=n;s.use_rim=False
    return o
def whole(title,q,at,apart=0):
    C=coll(title);P=lambda k:q.get('pal',{}).get(k,q['main']);root=bpy.data.objects.new(title,None);root.empty_display_size=.2;C.objects.link(root);root.location=at;root.rotation_euler=(0,0,.5)
    m=lambda a:Matrix([a[i:i+4] for i in(0,4,8,12)]);b=piece(C,'body',q['body'],P('body'),root,Matrix.Translation((0,0,.35*apart)));bs=KIT['body'][q['body']]['s'];FL=Matrix.Diagonal((-1,1,1,1))
    def put(host,s,sock,kind,far=.6,flip=0):
        n=q.get(kind)
        if n:piece(C,kind,n,P(kind),host,m(s[sock])@Matrix.Translation((0,0,apart*far))@(FL if flip else Matrix()))
    for s,k,f in(('legL','leg',0),('legR','leg',1),('armL','arm',0),('armR','arm',1),('back','back',0),('tail','tail',0)):put(b,bs,s,k,.7,f)
    n=bs['neck'];h=piece(C,'head',q['head'],P('head'),b,Matrix.Translation(Vector((n[3],n[7],n[11]))+Vector((n[2],n[6],n[10]))*apart*.9));hs=KIT['head'][q['head']]['s']
    for s,k,f in(('hornL','horn',0),('hornR','horn',1),('earL','ear',0),('earR','ear',1),('nose','nose',0),('crest','crest',0),('eyeL','eye',0),('eyeR','eye',1)) if q['eye']!='giant' else (('nose','nose',0),('eyeC','eye',0)):put(h,hs,s,k,.42,f)
HOG=dict(body='round',head='hog',nose='snout',horn='short',ear='round',arm='paw',leg='stub',back='quills',tail='nub',crest='quills',eye='cross',main='hog');FOWL=dict(body='tall',head='fowl',nose='beak',horn='tall',arm='wing',leg='stalk',back='bare',tail='plume',crest='mohawk',eye='keen',main='fowl');DRAKE=dict(body='long',head='drake',nose='jaw',horn='ram',arm='claw',leg='hoof',back='fins',tail='whip',crest='bare',eye='slit',main='drake')
shelf=coll('Parts, one of each');row={}
EXTRA=[('Mantis on fowl',dict(body='tall',head='mantis',nose='needle',horn='tall',ear=None,arm='claw',leg='stalk',back='wings',tail='nub',crest='bare',eye='mask',main='drake')),('Bull',dict(body='round',head='bull',nose='tusks',horn='ram',ear='lop',arm='paw',leg='hoof',back='bare',tail='whip',crest='bare',eye='brute',main='ice')),('One eye',dict(body='long',head='dome',nose='fangs',horn=None,ear='bat',arm='paw',leg='stub',back='fins',tail='plume',crest='mohawk',eye='giant',main='fowl')),('Puss',dict(body='tall',head='puss',nose='button',horn=None,ear='bat',arm='claw',leg='stub',back='bare',tail='whip',crest='bare',eye='slit',main='hog'))]
for i,((kind,name),(o,_)) in enumerate(SOCK.items()):
    for c in list(o.users_collection):c.objects.unlink(o)
    shelf.objects.link(o);r=list(KIT).index(kind);k=row.get(kind,0);row[kind]=k+1;o.location=(-1.5+k*2.0+(r%2)*7.5,6.2+(r//2)*2.3,.2);me=o.data;me.materials.clear();S=sorted({f[3] for f in KIT[kind][name]['f']});[me.materials.append(mat('hog',s)) for s in S]
    if len(me.polygons)==len(KIT[kind][name]['f']):
        for q,f in zip(me.polygons,KIT[kind][name]['f']):q.material_index=S.index(f[3])
for i,(t,q) in enumerate((('Hog',HOG),('Fowl',FOWL),('Drake',DRAKE))):whole(t+', whole',q,(i*2.7-.6,-4.4,-.28));whole(t+', taken apart',q,(i*5.0+.2,.6,.75),1)
hp=dict.fromkeys(('head','nose','horn','ear','back','crest','eye'),'hog')
whole('Swapped: hog on fowl',{**FOWL,**{k:HOG[k] for k in('head','nose','horn','ear','back','crest','eye')},'pal':hp},(7.6,-4.4,-.28));whole('Swapped: drake on hog',{**HOG,**{k:DRAKE.get(k) for k in('head','nose','horn','ear','eye')},'arm':'claw','back':'wings','tail':'whip','crest':'mohawk','main':'ice'},(10.4,-4.4,-.28))
for i,(t,q) in enumerate(EXTRA):whole(t,q,(i*3.1+.4,-7.6,-.28))
sc=bpy.context.scene;w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.30,.28,.36,1)
s=bpy.data.lights.new('Sun','SUN');s.energy=3.2;s.angle=.02;so=bpy.data.objects.new('Sun',s);so.rotation_euler=(.75,-.45,.3);sc.collection.objects.link(so)
g=bpy.data.meshes.new('Floor');g.from_pydata([(-30,-30,-.3),(40,-30,-.3),(40,40,-.3),(-30,40,-.3)],[],[(0,1,2,3)]);fm=bpy.data.materials.new('orange floor');fm.use_nodes=True;fm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin('f07a1c');fm.diffuse_color=lin('f07a1c');g.materials.append(fm);fo=bpy.data.objects.new('Floor',g);sc.collection.objects.link(fo)
cd=bpy.data.cameras.new('Camera');cd.lens=44;co=bpy.data.objects.new('Camera',cd);co.location=(5.0,-24.5,9.2);co.rotation_euler=((Vector((5.0,-2.6,.7))-co.location).to_track_quat('-Z','Y')).to_euler();sc.collection.objects.link(co);sc.camera=co;sc.view_settings.view_transform='Standard'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT,'monster-kit.blend'),compress=True)
if '--render' in sys.argv:pass
if os.environ.get('RENDER'):
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.resolution_x=1500;sc.render.resolution_y=760;sc.render.filepath=os.path.join(OUT,'blend.png');bpy.ops.render.render(write_still=True)
