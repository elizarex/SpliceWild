/* A conversational beat between the scripted actions. Both raDraw and drawFilm
   pass through akPose before the feet are planted and the camera takes its mark. */
{
  const pose=akPose, beats=new WeakMap(), listeners=new WeakMap();
  const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
  const arc=(t,start,peak,end)=>ease((t-start)/(peak-start))-ease((t-peak)/(end-peak));

  // Pick one respondent. Wait a frame for the film cast to establish who spoke.
  function partner(a,speaking){
    if(AK.on===2){
      if(!RS||RS.paused||RS.skip||!RS.words||!RS.sp)return null;
      const s=RS.sp,b=RS.ls&&!RS.ls.gone&&RS.ls!==s?RS.ls:RS.act.me;
      if(!b||b.gone||b===s||s.gone||a!==(speaking?s:b))return null;
      return speaking?b:s;
    }
    if(!film||film.i!==AK.fi||!a.g||!a.g.visible)return null;
    const sp=AK.sp;
    if(!sp||sp.ln!==AK.line||!sp.act||!sp.act.g||!sp.act.g.visible)return null;
    if(speaking)return sp.act===a?a:null;
    const listener=listeners.get(AK.line);
    if(listener!==undefined)return listener===a?sp.act:null;
    const p=sp.act.g.position;
    let best=null,dist=5;
    for(const b of film.cast){
      if(b===sp.act||!b.g.visible||!b.m.userData.rig||b.m.userData.rig.talk)continue;
      const q=b.g.position,d=Math.hypot(q.x-p.x,q.z-p.z);
      if(d<dist&&d>.15){best=b;dist=d}
    }
    listeners.set(AK.line,best);
    return best===a?sp.act:null;
  }

  akPose=function(r,A,o,L){
    pose(r,A,o,L);
    const line=AK.line,a=A.act;
    if(isStill.matches||!AK.on||!a||!line||!line.voice||line.aside)return;
    const stage=AK.on===2,speaking=!!A.talks;
    if(!stage&&(!film||AK.fi!==film.i))return;
    const age=(stage?AK.t:film.t)-line.t0;
    if(age<0||age>2.6)return;

    let b=beats.get(A);
    if(!b||b.line!==line){
      const other=partner(a,speaking);
      if(!other)return;
      let pitch=0,side=A.side;
      if(stage){
        const dx=other.x-a.x,dz=other.z-a.z,d=Math.hypot(dx,dz);
        if(d<.2||d>6)return;
        const angle=akW(Math.atan2(dx,dz)-A.yaw);
        if(Math.abs(angle)>1.65)return;
        if(Math.abs(angle)>.12)side=Math.sign(angle);
        pitch=clamp(Math.atan2(raHY(a)-raHY(other),d),-.24,.24)*.65;
      }
      b={line,other,speaking,pitch,side,blocked:false};
      beats.set(A,b);
    }
    // Never restart midway through a beat after a directed action.
    if(b.blocked)return;
    if(r.clip||r.hold||A.pre||A.still||A.flat||A.moving||A.v>.2||A.busy||
       A.lk||A.lie>A.t||speaking!==b.speaking||
       (stage?(!RS||!RS.words||RS.skip||a.fix||a.look||a.mv||a.cue||b.other.gone):
        (!a.g.visible||!b.other.g.visible||A.look0!=null))){
      b.blocked=true;
      return;
    }

    for(let i=0;i<A.rx.length;i++){
      if(A.rx[i].t<=A.t){b.blocked=true;return}
    }
    const t=age*(AK.quiet?.79:1),k=(AK.quiet?.55:1)*(r.person?1:.52);
    const force=line.shout||line.ex,soft=line.sad||line.dots;
    // Breath before the first stress. The sternum settles before the chin.
    const delay=speaking?0:.19+((r.seed||0)%5)*.035;
    const u=t-delay;
    if(u<=0)return;
    // Only the height correction can outlast the shoulder release.
    if(u>=1.28){
      if(b.pitch&&t<1.85)o.hx+=k*(b.pitch*arc(t,0,.27,1.85));
      return;
    }
    const gather=arc(u,0,.14,.34),land=arc(u,.13,.39,.95);
    const release=arc(u,.44,.78,1.28);
    const intent=speaking?(force?1.25:soft?.48:.85):(force?-.85:line.q?1:.58);
    const lean=k*intent*(land-.45*gather-.19*release);
    o.rx+=.079*lean;
    o.hx-=.055*lean;
    o.hx+=k*(b.pitch*arc(t,0,.27,1.85)+(soft?.058:line.q?-.038:.024)*arc(u,.22,.51,1.12));
    if(!speaking)o.hz+=k*b.side*(line.q?.085:.032)*arc(u,.08,.37,1.21);
    if(!r.person)return;
    const weight=k*b.side*(.017*land-.008*gather);
    o.x+=weight;
    o.rz-=weight*1.45;
    o.hz+=weight;
    o.sh+=k*(.015*gather-.006*release);
    o.s-=k*.014*land;
  };
}
