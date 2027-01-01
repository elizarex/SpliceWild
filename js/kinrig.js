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
    // Keep hips, tails and support legs in the original solver space.
    // A trotter bends along its back, an upright monster along its height.
    const horizontal=r.gait==='trot',hip=r.legA[0]?.position;
    if(body&&r.head&&(horizontal||(!r.low4&&!r.flat))){
      const h=r.head.position;
      const start=horizontal?-.28:Math.min(hip?.y??h.y*.38,h.y*.65);
      const end=horizontal?.29:Math.max(start+.08,h.y*.94);
      let parent=r.inner;
      const chain=[];
      for(const [i,name] of ['spine','ribs','chest'].entries()){
        const at=start+(end-start)*(.12+i*.32);
        const joint=pivot(parent,name,0,horizontal?(hip?.y??0)+.08:at,horizontal?at:0);
        chain.push(joint);
        parent=joint.n;
      }
      r.kinSpine=true;
      state.spine={chain,horizontal,start,end};
      for(const m of [r.head,r.armR,r.armL,r.wingR,r.wingL])
        if(m?.parent===r.inner)parent.add(m);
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
      let wrist;
      if(hand){
        const p=hand.position;
        wrist=pivot(hand.parent,'wrist'+side,p.x,p.y,p.z);
        wrist.n.add(hand);
      }
      state.arms.push({side,sign,shoulder,hand,wrist});
    }
    for(const side of ['A','B'])for(const leg of r['leg'+side]){
      const foot=leg.userData.j[1];
      if(foot)state.legs.push({side,foot,leg,roll:0});
    }
    return state;
  }

  // Compile only once per joined geometry. Read the final palette indices,
  // including smooth skin vertices stored in the upper limb's buffer.
  function compile(geo,nodes,state,body,f){
    const {position:P,mmSlot:S,mmBlend:B}=geo.attributes,base=nodes.length,plan=[];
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
    function blend(i,from,to,u){
      if(u>=1){S.setX(i,to);return}
      S.setX(i,from);
      if(u>0)B.setXY(i,to,Math.round(255*u*u*(3-2*u)));
    }
    function assign(t,point,index,ids,weight){
      if(!ids.length||base+plan.length>=mmLimit)return;
      const slot=base+plan.length;
      plan.push({parent:t.slot,kind:t.kind,side:t.side,point,index});
      for(const i of ids)blend(i,t.slot,slot,weight(i));
    }
    for(const t of targets.values()){
      if(t.kind==='spine'){
        const {chain,horizontal,start,end}=state.spine;
        const count=Math.min(chain.length,mmLimit-base-plan.length);
        if(!count)continue;
        const slots=[t.slot];
        // Under palette pressure sample the full curve at lower resolution.
        for(let k=1;k<=count;k++){
          slots.push(base+plan.length);
          plan.push({kind:'spine',index:Math.ceil(k*chain.length/count)-1});
        }
        for(const i of t.ids){
          const d=(horizontal?P.getZ(i):P.getY(i))-start;
          const u=Math.max(0,Math.min(count,count*d/(end-start)));
          const k=Math.min(count-1,Math.floor(u));
          blend(i,slots[k],slots[k+1],u-k);
        }
      }else if(t.kind==='toe'){
        const z=t.end*.55,ids=t.ids.filter(i=>P.getZ(i)>z);
        if(ids.length)assign(t,[0,ids.reduce((s,i)=>s+P.getY(i),0)/ids.length,z],0,ids,i=>(P.getZ(i)-z)/(t.end*.25));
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
          [(k-1)*sign*w*.43,-w*1.22,w*.75],k,ids,i=>k===3?
            (P.getZ(i)/w-.77)/.32:(-P.getY(i)/w-1.22)/.38));
      }
    }
    S.needsUpdate=B.needsUpdate=true;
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
        nodes.push(state.spine.chain[d.index].n);
        continue;
      }
      const joint=pivot(nodes[d.parent],d.kind+d.side+(d.kind==='toe'?'':d.index),...d.point);
      nodes.push(joint.n);
      const limb=d.kind==='toe'?state.legs.find(l=>l.foot===nodes[d.parent]):null;
      state.digits.push({joint,kind:d.kind,side:d.side,index:d.index,limb});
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
      if(state.spine)state.spine.chain[1].n.add(body);
    }
    return root;
  };

  const apply=Rig.prototype.apply;
  Rig.prototype.apply=function(o,t,L){
    const result=apply.apply(this,arguments),s=states.get(this);
    if(!s)return result;
    const walk=angle(L?.W,1),stride=angle(o.lA-o.lB,2)*walk;
    if(s.spine){
      const {chain,horizontal}=s.spine;
      const gain=horizontal?.46:1;
      const x=gain*angle(o.spineX,.55),y=gain*angle((o.spineY??0)-.06*stride,.8);
      const z=gain*angle((o.spineZ??0)+.025*stride,.5);
      turn(chain[0],x*.32,y*.2,z*.35);
      turn(chain[1],x*.4,y*.36,z*.4);
      turn(chain[2],x*.28,y*.44,z*.25);
    }
    for(const a of s.arms){
      const side=a.side,swing=angle(o['a'+side],1.5)*walk;
      const reach=angle(o['shoulder'+side],.85)-.09*swing;
      const lift=Math.max(0,angle(o['o'+side],1.6)-.5);
      turn(a.shoulder,0,-a.sign*reach,a.sign*lift*.18);
      if(a.wrist){
        const fixed=this.hold||this.armed;
        turn(a.wrist,angle(o['wrist'+side],1.2)+(fixed?0:.09*swing),
          a.sign*angle(o['twist'+side],.9),a.sign*angle(o['deviation'+side],.55));
      }
    }
    // The solver lifts a swinging ankle. Fold the toes back through that
    // same swing and return to a flat sole before the next planted step.
    const stepping=walk&&!this.hover&&o.y<.12&&!(o.kW>.5);
    for(const l of s.legs){
      l.roll=stepping?walk*Math.max(0,angle(l.leg.userData.w,1))*.18:0;
      l.foot.rotation.x+=angle(o['foot'+l.side],1.2)+l.roll*.45;
    }
    for(const d of s.digits){
      if(d.kind==='toe')turn(d.joint,angle(o['toe'+d.side],.85)-d.limb.roll);
      else{
        const g=Math.max(0,angle(o['grip'+d.side],1));
        if(d.index===3)turn(d.joint,0,(d.side==='R'?-1:1)*g*.72);
        else turn(d.joint,-g*(.72+.09*d.index),0,
          (d.side==='R'?-1:1)*(d.index-1)*(1-g)*angle(o['spread'+d.side],.45));
      }
    }
    return result;
  };
})();
