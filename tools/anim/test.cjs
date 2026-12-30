// node tools/anim/test.cjs path-to-blender
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const exec=require('node:child_process').execFileSync;
const path=require('node:path'),blender=process.argv[2]||'blender';
const tmp=fs.mkdtempSync(path.join(__dirname,'test-')),files=['rig.glb','rig.fbx','rig.anim.json','rig.blend'];
const run=(...args)=>exec(blender,['-b','--factory-startup','--disable-autoexec','--python-exit-code','1',...args],{cwd:tmp,stdio:'inherit'});
(async()=>{
  run('--python-expr',`import bpy
s=bpy.context.scene
s.frame_start=0
s.frame_end=24
s.render.fps=24
bpy.ops.object.armature_add(enter_editmode=True)
a=bpy.context.object
a.data.edit_bones[0].name='Hips'
b=a.data.edit_bones.new('Head')
b.head=(0,0,1)
b.tail=(0,0,1.2)
b.parent=a.data.edit_bones[0]
bpy.ops.object.mode_set(mode='POSE')
p=a.pose.bones['Head']
p.rotation_mode='XYZ'
h=a.pose.bones['Hips']
for frame,v in [(0,0),(12,.25),(24,.5)]:
    p.rotation_euler.x=v
    p.keyframe_insert('rotation_euler',frame=frame)
    h.location.x=v
    h.keyframe_insert('location',frame=frame)
bpy.ops.object.mode_set(mode='OBJECT')
s.frame_set(0)
bpy.ops.wm.save_as_mainfile(filepath='rig.blend')
bpy.ops.export_scene.fbx(filepath='rig.fbx',use_selection=True,add_leaf_bones=False)
bpy.ops.export_scene.gltf(filepath='rig.glb',use_selection=True,export_format='GLB')`);
  run('rig.blend','--python','../convert.py','--','rig.anim.json');
  const db=new Map(),T=require('../../tests/node_modules/three');
  const c=vm.createContext({console,THREE:T,ArrayBuffer,Uint8Array,TextDecoder,TextEncoder,Blob,URL,
    setTimeout,clearTimeout,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}});
  c.window=c.self=c;
  const read=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
  for(const f of ['libs/fflate.min','loaders/GLTFLoader','loaders/FBXLoader'])
    vm.runInContext(read('tests/node_modules/three/examples/js/'+f+'.js'),c);
  vm.runInContext(read('js/act.js').match(/const zeroPose=.*?;/)[0]+read('js/animcore.js')+read('js/animimport.js')+
    ';Object.assign(this,{axReadModel,axCompile,axGuessBones,axSaveBoneMap,axLoadBoneMap})',c);
  const map=c.axGuessBones(['mixamorigLeftArm','DEF-thigh.R','ValveBiped.Bip01_L_Forearm']);
  assert.equal(map.armL,'mixamorigLeftArm');assert.equal(map.legR,'DEF-thigh.R');assert.ok(map.elbowL);
  function verify(j){
    c.axCompile(j);assert.equal(j.len,1000);assert.equal(j.root.length,31);
    const last=j.tracks.hx.at(-1);assert.equal(last[0],1);assert.ok(Math.abs(last[1]-.5)<.01,JSON.stringify(last));
    assert.ok(Math.abs(j.root.at(-1)[1]-.36)<.01,JSON.stringify(j.root.at(-1)));
    console.log('PASS',j.name,last,j.root.at(-1));
  }
  verify(JSON.parse(fs.readFileSync(path.join(tmp,files[2]))));
  for(const name of files.slice(0,2)){
    const file={name,arrayBuffer:async()=>Uint8Array.from(fs.readFileSync(path.join(tmp,name))).buffer};
    const r=await c.axReadModel(file);console.log(name,r.bones,r.warnings);verify(r.clip);
    c.axSaveBoneMap(r.bones,{head:''});assert.equal((await c.axReadModel(file)).map.head,'');
    c.axSaveBoneMap(r.bones,null);
  }
  await assert.rejects(c.axReadModel({name:'bad.blend'}),/convert.py/);
})().finally(()=>{
  for(const f of files)fs.rmSync(path.join(tmp,f),{force:true});
  fs.rmdirSync(tmp);
}).catch(e=>{console.error(e);process.exitCode=1});
