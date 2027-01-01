// Brawl presentation only. One reusable impulse per match, sampled in simulation
// time so pause, slow motion and repeated draws all see the same contact.
(()=>{
  const impacts=new WeakMap();
  function contact(s,power,block,launch,u){
    const w=BW;
    if(!w||w.cine||isStill.matches)return;
    let hit=impacts.get(w);
    if(!hit){
      hit={actors:[{},{}]};
      impacts.set(w,hit);
    }
    const a=w.f[s],b=w.f[1-s],dx=b.x-a.x,dz=b.z-a.z;
    const length=Math.hypot(dx,dz);
    hit.x=u?u[0]:length?dx/length:Math.sin(a.face);
    hit.z=u?u[1]:length?dz/length:Math.cos(a.face);
    hit.time=w.t;
    hit.power=power;
    hit.duration=.18+.15*power;
    hit.block=block;
    hit.launch=launch;
    hit.side=s;
    hit.turn=(b.got&1)?1:-1;
    for(let i=0;i<2;i++){
      const actor=hit.actors[i],r=rigOf(i),pose=r?.lastO;
      actor.rig=r;
      actor.left=pose?.lB??0;
      actor.right=pose?.lA??0;
      actor.grounded=w.f[i].y<.02;
      actor.leadRight=(pose?.aR??0)<(pose?.aL??0);
    }
  }

  // These callbacks are downstream of invulnerability, clashes and catches.
  const boom=bwBoom,parried=bwParried;
  bwBoom=function(s,a,at,type,heavy,ko,u,weapon,crit){
    const result=boom.apply(this,arguments);
    const power=ko ? 1 : heavy||a.la ? .82 : crit ? .66 : .48;
    contact(s,power,false,!!a.la,u);
    return result;
  };
  bwParried=function(v,s,heavy){
    const result=parried.apply(this,arguments);
    contact(s,heavy ? .43 : .28,true,false);
    return result;
  };

  function active(w){
    if(!w)return;
    const hit=impacts.get(w);
    if(!hit||hit.time===null)return;
    const age=w.t-hit.time;
    if(w.cine||isStill.matches||age<0||age>=hit.duration){
      hit.time=null;
      hit.actors[0].rig=hit.actors[1].rig=null;
      return;
    }
    return hit;
  }
  const smoothStep=x=>x*x*(3-2*x);

  // Keep the support targets steady through compression. The existing leg
  // solver owns knee bend and ankle levelling. Never pin a kicking leg.
  function feet(r,p,f,actor,load,plant){
    if(!actor.grounded||f.y>.02||r.hover||p.y>.12||Math.abs(p.rx)>.8||Math.abs(p.rz)>.8)return;
    p.s-=.105*load;
    if(!r.ik||p.kW>.5)return;
    // Transfer load before IK solves the planted feet. A diagonal pair
    // shares the load across both sides, so keep a trotter centred.
    const a=Math.max(Math.abs(p.lA),Math.abs(actor.right))<.65;
    const b=Math.max(Math.abs(p.lB),Math.abs(actor.left))<.65;
    if(!r.low4&&(a||b)){
      const support=a&&b?(actor.leadRight?1:-1):a?-1:1;
      p.x+=support*.036*load;
      p.hip-=support*.18*load;
    }
    if(a)p.lA+=(actor.right-p.lA)*plant;
    if(b)p.lB+=(actor.left-p.lB)*plant;
  }
  function spine(r,p,f,hit,victim,drive,lag){
    const sin=Math.sin(f.face),cos=Math.cos(f.face);
    const forward=hit.x*sin+hit.z*cos,side=hit.x*cos-hit.z*sin;
    const lean=victim ? (hit.block ? .08 : .17) : .095;
    const pitch=forward*drive*lean,roll=-side*drive*lean;
    const yaw=hit.turn*drive*(victim?-.105:.075);
    const share=r.kinSpine?(r.low4?.25:.48):0;
    p.rx+=pitch*(1-share);
    p.rz+=roll*(1-share);
    p.ry+=yaw*(1-share);
    if(share){
      p.spineX=(p.spineX||0)+pitch*share;
      p.spineY=(p.spineY||0)+yaw*share;
      p.spineZ=(p.spineZ||0)+roll*share;
      if(!r.armWings&&!r.hold&&!r.armed){
        const reach=victim?-.12:.16;
        p.shoulderR=(p.shoulderR||0)+reach*(drive+(hit.turn*lag)*.5);
        p.shoulderL=(p.shoulderL||0)+reach*(drive-(hit.turn*lag)*.5);
      }
    }
    p.hip-=hit.turn*drive*.24;
    // The chin trails the chest, then catches up as the torso settles.
    p.hx+=forward*(victim&&!hit.block ? .13*lag : -.065*drive);
    p.hz-=side*lag*.11;
    p.hy-=hit.turn*lag*.085;
  }
  function joint(chain,index,delta){
    const rot=chain[index]?.rotation;
    if(rot)rot.x+=delta;
  }
  function hand(arm,lead,victim,block,drive,lag){
    const chain=arm?.userData.j;
    if(!chain?.length)return;
    const flex=victim ? (block ? .32 : -.14) : lead ? -.13 : .19;
    joint(chain,0,-flex*drive);
    joint(chain,1,flex*(.5*drive-.32*lag));
  }

  const apply=Rig.prototype.apply;
  Rig.prototype.apply=function(p,t,l){
    const w=BW,hit=active(w);
    if(!hit)return apply.call(this,p,t,l);
    const i=hit.actors[0].rig===this?0:hit.actors[1].rig===this?1:-1;
    if(i<0||rigOf(i)!==this)return apply.call(this,p,t,l);
    const actor=hit.actors[i],victim=i!==hit.side,f=w.f[i];
    if(f.st==='down'||f.st==='roll'||(!victim&&f.st!=='atk'))return apply.call(this,p,t,l);
    const u=(w.t-hit.time)/hit.duration,fade=1-smoothStep(u);
    const strength=hit.power*(victim?1:.72);
    const drive=strength*fade*Math.cos(3.7*u);
    const lag=strength*fade*Math.sin(5*u-.45);
    const load=strength*fade*(.55+.65*Math.sin(Math.PI*u));
    feet(this,p,f,actor,load,fade*.84);
    spine(this,p,f,hit,victim,drive,lag);
    const result=apply.call(this,p,t,l);
    // Rig.bend rebuilds local X each frame. Add only on those reset axes.
    if(!this.armWings&&!this.hold&&!this.armed){
      hand(this.armR,actor.leadRight,victim,hit.block,drive,lag);
      hand(this.armL,!actor.leadRight,victim,hit.block,drive,lag);
    }
    return result;
  };

  // Translate eye and aim together against the blow, then ease past centre.
  // The director still handles its own spring, projection and framing.
  const shot=SHOT.brawl;
  SHOT.brawl=function(){
    const q=shot.apply(this,arguments),hit=active(BW);
    if(!hit)return q;
    const u=(BW.t-hit.time)/hit.duration;
    const pulse=hit.power*(1-u)**2*Math.cos(5.4*u);
    const x=-.105*hit.x*pulse,z=-.105*hit.z*pulse;
    const y=(hit.launch?-.105:.058)*pulse;
    q.p[0]+=x;q.p[1]+=y;q.p[2]+=z;
    q.l[0]+=x;q.l[1]+=y;q.l[2]+=z;
    q.f-=1.65*pulse;
    return q;
  };
})();
