/* Animation studio import. Classic scripts only, loaded on the first local file. */
const {axBoneSlots,axGuessBones,axLoadBoneMap,axSaveBoneMap,axReadModel}=(()=>{
  // Also read as JSON by tools/anim/convert.py. Channels are in game XYZ order.
  const rig=[
    ["root","root rootmotion master",""],
    ["hips","hips pelvis hip","rx ry rz"],
    ["spine","spine spine01 spine1 chest torso","rx ry rz"],
    ["head","head head1","hx hy hz"],
    ["armL","leftarm leftupperarm upperarml lupperarm arml","aL . oL"],
    ["armR","rightarm rightupperarm upperarmr rupperarm armr","aR . -oR"],
    ["elbowL","leftforearm leftlowerarm forearml lforearm lowerarml","eL"],
    ["elbowR","rightforearm rightlowerarm forearmr rforearm lowerarmr","eR"],
    ["legL","leftupleg leftthigh thighl lthigh upperlegl","lB"],
    ["legR","rightupleg rightthigh thighr rthigh upperlegr","lA"],
    ["kneeL","leftleg leftlowerleg shinl calfl lcalf","kB"],
    ["kneeR","rightleg rightlowerleg shinr calfr rcalf","kA"],
    ["jaw","jaw lowerjaw","jaw"],
    ["tail","tail tail1 tail01 tail001",". tail"],
    ["wing","wingl leftwing wing wingr rightwing",". . -wing"]
  ];
  const slots=Object.freeze(rig.map(r=>r[0])),cache=new Map();
  function guess(bones){
    const names=bones.map(n=>n.toLowerCase().split('|').pop().replace(/[^a-z0-9]/g,'')
      .replace(/^(mixamorig\d*|valvebipedbip0*1|bip0*1|def|org)/,''));
    const map={};
    for(const [key,aliases] of rig)for(const a of aliases.split(' ')){
      const i=names.indexOf(a);
      if(i>=0){map[key]=bones[i];break}
    }
    return map;
  }
  const id=bones=>'splicewild.ax.bones.1:'+JSON.stringify([...bones].sort());
  function load(bones){
    try{return JSON.parse(localStorage.getItem(id(bones)))||{}}catch{return {}}
  }
  function save(bones,map){
    if(map==null)return localStorage.removeItem(id(bones));
    const data={};
    for(const k of slots)if(Object.hasOwn(map,k)){
      if(map[k]&&!bones.includes(map[k]))throw Error('Unknown bone for '+k+': '+map[k]);
      data[k]=map[k]||'';
    }
    localStorage.setItem(id(bones),JSON.stringify(data));
  }
  function dependency(path,ready){
    if(ready())return;
    if(!cache.has(path))cache.set(path,new Promise((resolve,reject)=>{
      const tag=document.createElement('script');
      tag.src='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/'+path+'.js';
      tag.crossOrigin='anonymous';
      tag.onerror=()=>{cache.delete(path);tag.remove();reject(Error('Cannot load '+path+'. Check your connection or use the Blender converter.'))};
      tag.onload=()=>ready()?resolve():tag.onerror();
      document.head.append(tag);
    }));
    return cache.get(path);
  }
  async function parse(file,fbx,warnings){
    if(String(THREE.REVISION)!=='128')throw Error('Model import needs Three.js r128.');
    const manager=new THREE.LoadingManager();
    manager.setURLModifier(url=>{
      if(/^(blob:|data:)/i.test(url))return url;
      if(!fbx)throw Error('External data missing. Export a self-contained GLB.');
      if(!warnings.length)warnings.push('External FBX textures skipped.');
      return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==';
    });
    if(fbx)await dependency('libs/fflate.min',()=>typeof fflate!=='undefined'&&fflate.unzlibSync);
    const key=fbx?'FBXLoader':'GLTFLoader';
    await dependency('loaders/'+key,()=>THREE[key]);
    const bytes=await file.arrayBuffer(),loader=new THREE[key](manager);
    if(fbx){
      const scene=loader.parse(bytes,'');
      return {scene,animations:scene.animations};
    }
    return new Promise((ok,fail)=>loader.parse(bytes,'',ok,fail));
  }
  const round=x=>{
    if(!Number.isFinite(x)||Math.abs(x)>=999999)throw Error('Invalid transform. Check the rig scale.');
    return Math.round(x*1e6)/1e6;
  };
  function sample(scene,anim,nodes,map,name,warnings){
    const len=Math.round(anim.duration*1000);
    if(!Number.isFinite(len)||len<1||len>600000)throw Error('Choose a take between 1 ms and 10 minutes.');
    const clip={v:1,name,len,loop:false,tags:[],bodies:['any'],hit:[],tracks:{},root:[],cues:[],roles:{}};
    const Q=THREE.Quaternion,V=THREE.Vector3,active=[],angles=new THREE.Euler(),pos=new V(),base=new V();
    scene.updateMatrixWorld(true);
    for(const [slot,,keys] of rig){
      const node=nodes.get(map[slot]);
      if(!node)continue;
      active.push({slot,node,keys:keys.split(' '),rest:node.getWorldQuaternion(new Q()).invert(),delta:new Q()});
    }
    for(const a of active)for(let p=a.node.parent;p;p=p.parent){
      a.parent=active.find(b=>b.node===p);
      if(a.parent)break;
    }
    if(!active.length){warnings.push('No bones mapped. Assign source names and read the file again.');return clip}
    const root=nodes.get(map.root)||nodes.get(map.hips),head=nodes.get(map.head);
    const height=root&&head?root.getWorldPosition(pos).distanceTo(head.getWorldPosition(base)):0;
    const scale=height>.001?.72/height:1;
    if(!root)warnings.push('No root or hips. Translation omitted.');
    else if(scale===1&&!height)warnings.push('No height reference. Using scene units.');
    const mixer=new THREE.AnimationMixer(scene),action=mixer.clipAction(anim);
    action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();
    const n=Math.max(1,Math.ceil(len*.03)),q=new Q(),previous={};
    try{
      for(let i=0;i<=n;i++){
        const t=round(i/n),values={};
        mixer.setTime(anim.duration*i/n);scene.updateMatrixWorld(true);
        for(const a of active)a.node.getWorldQuaternion(a.delta).multiply(a.rest);
        for(const a of active){
          if(a.parent)q.copy(a.parent.delta).invert().multiply(a.delta);else q.copy(a.delta);
          angles.setFromQuaternion(q,'YXZ');
          const xyz=[angles.x,angles.y,angles.z];
          if(a.slot==='root'){values.turn=angles.y;values.rx=angles.x;values.rz=angles.z;continue}
          if(/^(elbow|knee)/.test(a.slot))xyz[0]=2*Math.acos(Math.min(1,Math.abs(q.w)));
          if(a.slot==='jaw')xyz[0]=Math.max(0,Math.min(1,angles.x/.62));
          a.keys.forEach((k,j)=>{
            if(k!=='.'){const key=k.replace('-','');values[key]=(values[key]||0)+(k[0]==='-'?-1:1)*xyz[j]}
          });
        }
        for(const k in values){
          let v=values[k];
          if(i)v+=Math.round((previous[k]-v)/(2*Math.PI))*2*Math.PI;
          previous[k]=v;
          if(k!=='turn')(clip.tracks[k]??=[]).push([t,round(v),'linear']);
        }
        if(root){
          root.getWorldPosition(pos);if(!i)base.copy(pos);
          pos.sub(base).multiplyScalar(scale);
          clip.root.push([t,round(pos.x),round(pos.y),round(pos.z),round(previous.turn||0)]);
        }
      }
    }finally{mixer.stopAllAction();mixer.uncacheRoot(scene)}
    return clip;
  }
  async function read(file,custom={}){
    if(!/\.(glb|fbx)$/i.test(file?.name))throw Error('Use GLB or FBX. Convert Blender and Source animations with tools/anim/convert.py.');
    const warnings=[],nodes=new Map();
    let model;
    try{model=await parse(file,/\.fbx$/i.test(file.name),warnings)}
    catch(e){throw Error('Could not read '+file.name+': '+(e.message||e))}
    const {scene,animations}=model,anim=animations?.[0];
    if(!scene||!anim)throw Error('No animation take. Export the armature with baked animation.');
    const animated=new Set(anim.tracks.map(t=>THREE.PropertyBinding.parseTrackName(t.name).nodeName));
    scene.traverse(o=>{
      if(!o.name||(!o.isBone&&!animated.has(o.name)))return;
      if(nodes.has(o.name))warnings.push('Duplicate name: '+o.name+'. Rename it in the source rig.');
      else nodes.set(o.name,o);
    });
    const bones=[...nodes.keys()],map=guess(bones),saved=load(bones);
    if(!bones.length)throw Error('No named bones or animated nodes found.');
    for(const [k,v] of Object.entries({...saved,...custom})){
      if(!slots.includes(k)){warnings.push('Unknown target: '+k);continue}
      if(v&&!nodes.has(v))warnings.push('Missing bone for '+k+': '+v);
      map[k]=nodes.has(v)?v:'';
    }
    if(animations.length>1)warnings.push('Using the first of '+animations.length+' takes.');
    const name=(anim.name||file.name.replace(/\.[^.]+$/,'')).trim().slice(0,180);
    const clip=sample(scene,anim,nodes,map,/^(__proto__|constructor|prototype)?$/.test(name)?'Import':name,warnings);
    if(!Object.values(clip.tracks).some(a=>a.some(k=>k[1]!==a[0][1]))&&
      !clip.root.some(a=>a.slice(1).some(Boolean)))warnings.push('No motion detected on mapped channels.');
    return {bones,map,clip,warnings};
  }
  return {axBoneSlots:slots,axGuessBones:guess,axLoadBoneMap:load,axSaveBoneMap:save,axReadModel:read};
})();
