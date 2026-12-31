// Register after the old rig, IK and all battle modes. Keep the existing
// timing, including clips that begin part way through a wind-up.
{
  const old=monModel;
  monModel=function(c){
    const m=old(c),r=m.userData.rig;
    r.axBody=monBuild(c).f.torso;r.axSp=c.sp;r.axOptions={body:r.axBody};
    return m;
  };
  axCore.emit=(r,q)=>{
    if(!B||!arena.on||bpPaused())return;
    const s=rigOf(0)===r?0:rigOf(1)===r?1:-1;
    if(s<0)return;
    if(q[1]==='snd'&&typeof q[2]==='string')snd(q[2]);
    if(isStill.matches)return;
    const amount=Number.isFinite(q[2])?Math.max(0,q[2]):.3;
    if(q[1]==='fx')fxBurst(body(s),Math.min(1,amount),'#ffe498');
    if(q[1]==='shake')arena.punch=Math.max(arena.punch||0,Math.min(.7,amount));
    if(q[1]==='cam'&&['wide','crew'].includes(q[2])&&!arena.real)cut(q[2],s);
    if(q[1]==='freeze'){
      const d=Math.min(100,amount);
      if(arena.real&&BW)BW.stop=Math.max(BW.stop,d/1000);
      else if(r.clip)r.clip.s+=d/1000;
    }
  };
  for(const n of ['jab','cross','uppercut','overhead','kick','headbutt','pounce','tailwhip','flap','flinch'])
    axInstall(axBake(n,null,500));
}
