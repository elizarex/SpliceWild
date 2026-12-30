/* Animation studio import. Classic scripts only, loaded on the first local file. */
const {axBoneSlots,axGuessBones,axLoadBoneMap,axSaveBoneMap,axReadModel,axBoneTable}=(()=>{
  // Also read as JSON by tools/anim/convert.py. Channels are in game XYZ order.
  const rig=[
    ["root","root rootmotion master",""],
    ["hips","hips pelvis hip","rx ry rz"],
    ["spine","spine4 spine2 upperchest spine3 chest spine1 spine01 spine torso","rx ry rz"],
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
    ["wing","wingl leftwing wing wingr rightwing",". . -wing"],
    ["handL","lefthand handl lhand leftwrist wristl",""],
    ["handR","righthand handr rhand rightwrist wristr",""],
    ["footL","leftfoot footl lfoot leftankle anklel",""],
    ["footR","rightfoot footr rfoot rightankle ankler",""]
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
  /* Where the joints are, not how the bones were turned. A rig may rest with its arms out, down or anywhere, and its bones may roll
     as they like: a hand in front of the chest is a hand in front of the chest. The same sums are in tools/anim/convert.py. */
  function pose(at,V,Q,E,prev){
    const o={},sub=(a,b)=>new V().subVectors(a,b),L=at.armL,R=at.armR,hip=at.hips||at.root;if(!L||!R||!hip)return null;
    const chest=new V().addVectors(L,R).multiplyScalar(.5),left=sub(L,R),up=sub(chest,hip);
    if(at.legL&&at.legR){const p=sub(at.legL,at.legR);if(p.lengthSq()>1e-8)left.multiplyScalar(.5/Math.max(1e-6,left.length())).add(p.multiplyScalar(.5/p.length()))}
    left.y=0;if(left.lengthSq()<1e-8||up.lengthSq()<1e-8)return null;let yaw=Math.atan2(-left.z,left.x);if(prev.yaw!=null)yaw+=Math.round((prev.yaw-yaw)/(2*Math.PI))*2*Math.PI;prev.yaw=yaw;prev.first??=yaw;
    const flat=new Q().setFromAxisAngle(new V(0,1,0),-yaw),u=up.clone().normalize().applyQuaternion(flat);o.rx=Math.atan2(u.z,u.y);o.rz=Math.atan2(-u.x,Math.hypot(u.y,u.z));o.ry=yaw-prev.first;
    const inv=new Q().setFromEuler(new E(o.rx,yaw,o.rz,'YXZ')).invert(),limb=(a,b,c,swing,out,bend,side,on)=>{
      if(!a||!b)return;const d=sub(b,a);if(d.lengthSq()<1e-9)return;d.normalize().applyQuaternion(inv);const w=Math.asin(Math.max(-1,Math.min(1,d.x*side)));
      /* straight out to the side there is no forward or back: keep what it was */
      let s=Math.hypot(d.y,d.z)<.2?prev[swing]??0:Math.atan2(-d.z,-d.y);if(prev[swing]!=null)s+=Math.round((prev[swing]-s)/(2*Math.PI))*2*Math.PI;o[swing]=prev[swing]=s;o[out]=w;
      if(c){const e=sub(c,b);if(e.lengthSq()>1e-9){o[bend]=Math.acos(Math.max(-1,Math.min(1,e.normalize().applyQuaternion(inv).dot(d))));o[on]=1}}};
    limb(L,at.elbowL,at.handL,'aL','oL','eL',1,'eW');limb(R,at.elbowR,at.handR,'aR','oR','eR',-1,'eW');limb(at.legL,at.kneeL,at.footL,'lB','oB','kB',1,'kW');limb(at.legR,at.kneeR,at.footR,'lA','oA','kA',-1,'kW');
    return o}
  const byPlace=new Set(['rx','ry','rz','aL','aR','oL','oR','eL','eR','eW','lA','lB','oA','oB','kA','kB','kW']);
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
    /* the end of an arm that has no hand is wherever its last bone points */
    const place={},next=k=>{const n=nodes.get(map[k]);return n&&n.children.find(c=>c.isBone||c.type==='Object3D')};for(const k of['root','hips','armL','armR','legL','legR','elbowL','elbowR','kneeL','kneeR','handL','handR','footL','footR'])place[k]=nodes.get(map[k]);
    for(const[a,b]of[['armL','elbowL'],['armR','elbowR'],['legL','kneeL'],['legR','kneeR'],['elbowL','handL'],['elbowR','handR'],['kneeL','footL'],['kneeR','footR']])if(!place[b]&&place[a])place[b]=map[a]?next(a):null;
    const spots={},memory={},whole=!!(place.armL&&place.armR&&(place.hips||place.root));for(const k in place)if(place[k])spots[k]=new V();if(!whole)warnings.push('No arms and hips to measure from, so turns of the bones are used. Check the first pose.');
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
          if(!a.keys[0])continue;
          if(/^(elbow|knee)/.test(a.slot))xyz[0]=2*Math.acos(Math.min(1,Math.abs(q.w)));
          if(a.slot==='jaw')xyz[0]=Math.max(0,Math.min(1,angles.x/.62));
          a.keys.forEach((k,j)=>{
            if(k!=='.'){const key=k.replace('-','');values[key]=(values[key]||0)+(k[0]==='-'?-1:1)*xyz[j]}
          });
        }
        if(whole){for(const k in spots)place[k].getWorldPosition(spots[k]);const o=pose(spots,V,Q,THREE.Euler,memory);if(o){for(const k of byPlace)delete values[k];Object.assign(values,o);values.turn=0}}
        for(const k in values){
          let v=values[k];
          if(i)v+=Math.round((previous[k]-v)/(2*Math.PI))*2*Math.PI;
          previous[k]=v;
          if(k!=='turn')(clip.tracks[k]??=[]).push([t,round(v),'linear']);
        }
        if(root){
          root.getWorldPosition(pos);if(!i)base.copy(pos);
          pos.sub(base).multiplyScalar(scale);if(memory.first)pos.applyAxisAngle(new V(0,1,0),-memory.first);
          clip.root.push([t,round(pos.x),round(pos.y),round(pos.z),round(previous.turn||0)]);
        }
      }
    }finally{mixer.stopAllAction();mixer.uncacheRoot(scene)}
    /* thirty keys a second cannot be edited by hand: keep the ones that matter */
    for(const k in clip.tracks)clip.tracks[k]=axFind.thin(clip.tracks[k],.02);
    return clip;
  }
  /* Source Filmmaker and Crowbar write skeletons as text: bones, then where each one is, frame by frame. Z is up, 30 a second. */
  function smd(text){
    const names=[],up=[],frames=[];let part='',now=null;
    for(const raw of text.split(/\r?\n/)){const s=raw.trim();if(!s||s.startsWith('//'))continue;if(/^(nodes|skeleton|triangles|vertexanimation)$/.test(s)){part=s;continue}if(s==='end'){part='';continue}
      if(part==='nodes'){const m=/^(\d+)\s+"([^"]*)"\s+(-?\d+)/.exec(s);if(m){names[+m[1]]=m[2];up[+m[1]]=+m[3]}}
      else if(part==='skeleton'){const m=/^time\s+(-?\d+)/.exec(s);if(m){now={t:+m[1],b:[]};frames.push(now);continue}const v=s.split(/\s+/).map(Number);if(now&&v.length>=7&&v.every(Number.isFinite))now.b[v[0]]=v.slice(1,7)}}
    if(!names.length||!frames.length)throw Error('no skeleton in it.');if(frames.length<2)throw Error('it holds one pose. Export the animation, not the model.');
    const T=THREE,scene=new T.Group(),bones=names.map((n,i)=>{const b=new T.Bone();b.name=T.PropertyBinding.sanitizeNodeName(n)||'bone'+i;return b}),q=new T.Quaternion(),e=new T.Euler(),t0=frames[0].t,tracks=[];
    scene.rotation.x=-Math.PI/2;bones.forEach((b,i)=>(bones[up[i]]||scene).add(b));
    bones.forEach((b,i)=>{const at=[],P=[],R=[];let last=frames[0].b[i]||[0,0,0,0,0,0];for(const f of frames){last=f.b[i]||last;at.push((f.t-t0)/30);P.push(last[0],last[1],last[2]);q.setFromEuler(e.set(last[3],last[4],last[5],'ZYX'));R.push(q.x,q.y,q.z,q.w)}
      b.position.set(P[0],P[1],P[2]);b.quaternion.set(R[0],R[1],R[2],R[3]);tracks.push(new T.VectorKeyframeTrack(b.name+'.position',at,P),new T.QuaternionKeyframeTrack(b.name+'.quaternion',at,R))});
    return{scene,animations:[new T.AnimationClip('',-1,tracks)]}}
  async function read(file,custom={}){
    if(!/\.(glb|fbx|smd)$/i.test(file?.name))throw Error('Use GLB or FBX. Convert Blender and Source animations with tools/anim/convert.py.');
    const warnings=[],nodes=new Map();
    let model;
    try{model=/\.smd$/i.test(file.name)?smd(await file.text()):await parse(file,/\.fbx$/i.test(file.name),warnings)}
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
  return {axBoneSlots:slots,axGuessBones:guess,axLoadBoneMap:load,axSaveBoneMap:save,axReadModel:read,axBoneTable:rig};
})();
