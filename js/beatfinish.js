/* Classic attack prompts. The move owns the rhythm, the input window and the
   number of presses. A four-beat move counts down 4, 3, 2, 1 at the target. */
{
  const pulse=pulseButton,paint=drawRing,snap=snap_,camera=runCam;

  pulseButton=function(r){
    if(B?.mode==='classic'&&!B.opt.spectate&&!r.def&&arena.btnH&&r===arena.ring){
      // This button lasts one combo. A miss removes it without calling snap_.
      arena.btnH.bfPrompt=r;
      r.bfLeft=arena.hitN-arena.hits;
    }
    return pulse(r);
  };

  drawRing=function(C,dt){
    paint(C,dt);
    const r=arena.ring;
    if(!r?.bfLeft||arena.btnH?.bfPrompt!==r)return;
    const at=ringAt(r),p=project(C,at.x,at.y,at.z);
    if(p.w>1)return;
    const x=Math.round(p.x),y=Math.round(p.y),left=r.t0+r.gap-bpNow();
    const colour=r.red?'#ff6376':r.bfLeft===1?'#ffb444':'#ffe27a';
    // The two marks meet the edges of the fixed square exactly at contact.
    // Leave the top free for the counter warning.
    const gap=isStill.matches?0:Math.round(25*clamp01(left/r.gap));
    X.save();
    X.fillStyle='#100c20';
    X.fillRect(x-24-gap,y-3,9,6);X.fillRect(x+15+gap,y-3,9,6);
    X.fillStyle=left<=0?'#fff':colour;
    X.fillRect(x-23-gap,y-2,7,4);X.fillRect(x+16+gap,y-2,7,4);
    X.font='bold 16px "Chakra Petch",sans-serif';
    X.textAlign='center';X.textBaseline='middle';
    X.lineWidth=3;X.strokeStyle='#100c20';
    X.strokeText(r.bfLeft,x,y);X.fillText(r.bfLeft,x,y);
    X.restore();
  };

  // The existing success hook runs after judgement, before the next prompt.
  snap_=function(at,col,great){
    const result=snap(at,col,great),button=arena.btnH,r=button?.bfPrompt;
    if(r&&B?.mode==='classic'&&arena.hits===arena.hitN-r.bfLeft+1){
      button.bfPrompt=null;
      if(!isStill.matches){
        B.bfContact=bpNow();
        B.bfFinish=r.bfLeft===1;
      }
    }
    return result;
  };

  // Shape the existing camera punch only for this frame. Never lengthen hit
  // stop or delay the next input. The longest release fits the 180 ms finale.
  runCam=function(now,dt,C,asp){
    if(B?.bfContact==null||B.mode!=='classic'||isStill.matches)return camera(now,dt,C,asp);
    const t=bpNow()-B.bfContact,finish=B.bfFinish,hold=finish?48:24,end=finish?170:98;
    if(t>=end){B.bfContact=null;return camera(now,dt,C,asp)}
    const base=arena.punch,u=clamp01((t-hold)/(end-hold));
    arena.punch=Math.max(base,(finish?.91:.49)*(1-u*u*(3-2*u)));
    try{return camera(now,dt,C,asp)}
    finally{arena.punch=base}
  };
}
