// Monster-only pose extension. Keep the original j arrays intact for IK,
// impact, authored elbow/knee weights and equipment on the last joint.
(()=>{
  'use strict';
  const states=new WeakMap(),plans=new WeakMap();
  const angle=(v,max)=>Number.isFinite(v)?Math.max(-max,Math.min(max,v)):0;
  // Rotate about a point without changing bind coordinates. This lets skin
  // vertices, props and older animations keep using the original local space.
  function pivot(parent,name,x,y,z){
    const n=new THREE.Group(),p=new THREE.Vector3(x,y,z);
    n.name=name;
    parent.add(n);
    return {n,p};
  }
  function turn({n,p},x,y=0,z=0){
    n.rotation.set(x,y,z);
    n.position.copy(p).applyQuaternion(n.quaternion).negate().add(p);
  }
  function setup(root,body){
    const {rig:r,f}=root.userData;
    const state={arms:[],legs:[],digits:[]};
    states.set(r,state);
    if(body&&r.head&&!r.low4&&!r.flat&&(r.armR||r.armL||r.gait==='walk')){
      const y=Math.min(r.head.position.y*.76,r.mid);
      state.spine=pivot(r.inner,'spine',0,y,0);
      for(const m of [r.head,r.armR,r.armL,r.wingR,r.wingL])
        if(m?.parent===r.inner)state.spine.n.add(m);
    }
    if(!r.armWings)for(const side of ['R','L']){
      const arm=r['arm'+side];
      if(!arm)continue;
      const {x,y,z}=arm.position,sign=Math.sign(x)||1;
      const shoulder=pivot(arm.parent,'shoulder'+side,x*.5,y,z);
      shoulder.n.add(arm);
      const j=arm.userData.j;
      const hand=j.length>=2&&['paws','claws','fists','mitts','pincers'].includes(f.arms)
        ?j[j.length-1]:null;
      state.arms.push({side,sign,shoulder,hand});
    }
    for(const side of ['A','B'])for(const leg of r['leg'+side]){
      const foot=leg.userData.j[1];
      if(foot)state.legs.push({side,foot});
    }
    return state;
  }

  // Compile only once per joined geometry. Read the final palette indices,
  // including smooth skin vertices stored in the upper limb's buffer.
  function compile(geo,nodes,state,body,f){
    const {position:P,mmSlot:S}=geo.attributes,base=nodes.length,plan=[];
    const targets=new Map();
    function target(node,kind,side){
      const slot=nodes.indexOf(node);
      if(slot>=0)targets.set(slot,{slot,kind,side,ids:[],width:0,end:0});
    }
    if(state.spine)target(body,'spine');
    if(f.legs==='paws'||f.legs==='talons'||f.legs==='stumps')
      for(const l of state.legs)target(l.foot,'toe',l.side);
    if(f.arms==='paws'||f.arms==='claws')
      for(const a of state.arms)if(a.hand)target(a.hand,'finger',a.side);
    for(let i=0;i<P.count;i++){
      const t=targets.get(S.getX(i));
      if(!t)continue;
      t.ids.push(i);
      t.end=Math.max(t.end,P.getZ(i));
      if(P.getY(i)<-.04)t.width=Math.max(t.width,Math.abs(P.getX(i)));
    }
    function assign(t,point,index,ids){
      if(!ids.length||base+plan.length>=mmLimit)return;
      const slot=base+plan.length;
      plan.push({parent:t.slot,kind:t.kind,side:t.side,point,index});
      for(const i of ids)S.setX(i,slot);
    }
    for(const t of targets.values()){
      if(t.kind==='spine'){
        assign(t,null,0,t.ids.filter(i=>P.getY(i)>state.spine.p.y));
      }else if(t.kind==='toe'){
        const z=t.end*.55,ids=t.ids.filter(i=>P.getZ(i)>z);
        if(ids.length)assign(t,[0,ids.reduce((s,i)=>s+P.getY(i),0)/ids.length,z],0,ids);
      }else{
        // Three forward pads and an opposing thumb. The claw tips share
        // their pad's hinge. Never allocate only half a hand at the cap.
        if(base+plan.length+4>mmLimit||t.width<=0)continue;
        const sign=t.side==='R'?-1:1,w=t.width;
        const bins=[[],[],[],[]];
        for(const i of t.ids){
          const x=P.getX(i)*sign/w,y=P.getY(i)/w,z=P.getZ(i)/w;
          if(x<-.42&&z>.77&&y> -1.22)bins[3].push(i);
          else if(y< -1.22&&z>.45)bins[x<-.24?0:x>.24?2:1].push(i);
        }
        bins.forEach((ids,k)=>assign(t,k===3?[-sign*w*.52,-w*.87,w*.78]:
          [(k-1)*sign*w*.43,-w*1.22,w*.75],k,ids));
      }
    }
    S.needsUpdate=true;
    return plan;
  }

  // mmBind's render callbacks retain this same nodes array. Extra transforms
  // consume spare uniform slots, never extra meshes or material variants.
  const bind=mmBind;
  mmBind=function(root,b,mat,nodes){
    const result=bind.apply(this,arguments);
    const geo=root.userData.body.geometry,part=b.geo.find(q=>q.k==='body');
    const body=nodes.find(n=>n.geometry===part?.g);
    const state=setup(root,body);
    let plan=plans.get(geo);
    if(!plan){
      plan=compile(geo,nodes,state,body,b.f);
      plans.set(geo,plan);
    }
    for(const d of plan){
      if(d.kind==='spine'){
        nodes.push(state.spine.n);
        continue;
      }
      const joint=pivot(nodes[d.parent],d.kind+d.side+(d.kind==='toe'?'':d.index),...d.point);
      nodes.push(joint.n);
      state.digits.push({joint,kind:d.kind,side:d.side,index:d.index});
    }
    return result;
  };
  const model=monModel;
  monModel=function(){
    const root=model.apply(this,arguments),r=root.userData.rig;
    // Separate-mesh hardware keeps the existing rigid hands and feet.
    if(r&&!states.has(r)){
      const body=r.inner.children.find(m=>m.geometry&&m.userData.j&&m.position.lengthSq()===0);
      const state=setup(root,body);
      if(state.spine)state.spine.n.add(body);
    }
    return root;
  };

  const apply=Rig.prototype.apply;
  Rig.prototype.apply=function(o){
    const result=apply.apply(this,arguments),s=states.get(this);
    if(!s)return result;
    if(s.spine)turn(s.spine,angle(o.spineX,.55),angle(o.spineY,.8),angle(o.spineZ,.5));
    for(const a of s.arms){
      turn(a.shoulder,0,-a.sign*angle(o['shoulder'+a.side],.85));
      if(a.hand)a.hand.rotation.x+=angle(o['wrist'+a.side],1.2);
    }
    for(const l of s.legs)l.foot.rotation.x+=angle(o['foot'+l.side],1.2);
    for(const d of s.digits){
      if(d.kind==='toe')turn(d.joint,angle(o['toe'+d.side],.85));
      else{
        const g=Math.max(0,angle(o['grip'+d.side],1));
        if(d.index===3)turn(d.joint,0,(d.side==='R'?-1:1)*g*.72);
        else turn(d.joint,-g*(.72+.09*d.index));
      }
    }
    return result;
  };
})();
