/* How Brawl flows: one thing runs into the next. Prefix bf. Loads after brawlcombo.js.
   Blows reach for whoever is there, in the air too. Anything that lands can be cut short by a jump, a dash or a special.
   A dash after a blow that sent them away goes after them. Poses melt into each other. The camera stays out of the way. */
BW_NEXT.rush='l2';Object.assign(BW_ATK.h,{up:3.9,kb:5});Object.assign(BW_ATK.rush,{up:3.6,kb:2.2});
CX_TIPS.chase='CHASE: press Dash the moment a blow sends them flying and you go after them, up into the air as well. Jump cuts a blow short too.';
const bfGap=(f,o)=>Math.hypot(o.x-f.x,o.z-f.z),bfReach=()=>.78+bwBig(0)+bwBig(1);
/* ---------- a blow reaches for its target, in all three directions ---------- */
{const o=bwAttack;bwAttack=function(f,n,shown){
  if(n==='rush'&&BW&&BW.t<(f.bfC||0))n='l1';
  o(f,n,shown);if(!BW||f.st!=='atk'||!f.atk||window.BF_OFF)return;const e=BW.f[1-f.s],a=f.atk,d=bfGap(f,e),k=f.s?.45+BW.skill*.3:1;if(e.st==='ko'||e.inv>0)return;
  const T=Math.max(.05,a.u+a.a*.35),u=[(e.x-f.x)/(d||1),(e.z-f.z)/(d||1)],L=Math.max(0,d-bfReach()),go=6/(1-Math.exp(-6*T));/* a blow slides to a stop: start faster to arrive */
  if(a.air&&f.y>.05&&e.y>.12&&d<3.6*k+.4&&Math.abs(e.y-f.y)<2.6){const v=Math.min(15*k,L*go);f.vx=u[0]*v+e.vx*.7*k;f.vz=u[1]*v+e.vz*.7*k;const up=clamp((e.y+(a.n==='spike'?.25:0)-f.y)/T+e.vy*.55,-7,7.5);f.vy=f.vy+(up-f.vy)*k;f.face=bwFace(f,e)}
  else if(!a.air&&!f.s&&n!=='rush'&&n!=='charge'&&e.y<1.2&&d>1&&d<2.5){const I=f.in,back=I.mx*u[0]+I.mz*u[1]<-.3;if(!back){const v=Math.min(13,L*go);if(v>Math.hypot(f.vx,f.vz)){f.vx=u[0]*v;f.vz=u[1]*v}}}}}
/* ---------- the chase ---------- */
function bfChase(f){
  const o=BW.f[1-f.s],s=f.s,T=clamp(bfGap(f,o)/26,.09,.2),px=o.x+o.vx*T*.8,pz=o.z+o.vz*T*.8,dx=px-f.x,dz=pz-f.z,d=Math.hypot(dx,dz)||1,L=Math.max(0,d-bfReach()),up=o.y>.35||o.vy>2;
  Object.assign(f,{st:'idle',t:0,atk:null,buf:null,guard:0,dash:T,dcd:.22,vx:dx/d*L/T,vz:dz/d*L/T,face:Math.atan2(dx,dz)});f.inv=Math.max(f.inv,.08);
  if(!up)f.bfC=BW.t+T+.12;if(up){const y=Math.max(.1,o.y+o.vy*T*.6-BW_G*T*T*.3);f.y=Math.max(f.y,.05);f.vy=(y-f.y)/T+BW_G*T*.5;f.jumps=Math.max(1,f.jumps);f.bfUp=T}
  act(s,up?'pounce':'dodge',300);snd('dash');snd('zip');if(!isStill.matches)for(let i=1;i<4;i++)afterImage(s,[.55,.85,1],.3,[dx/d*i*.28,0,dz/d*i*.28]);if(BW.t-(BW.bfSay||-9)>2.5){BW.bfSay=BW.t;callOut(s,'CHASE','#8cf4ff')}if(!s)cxTip('chase')}
{const o=bwStep;bwStep=function(f,dt){
  if(window.BF_OFF)return o(f,dt);const s=f.s,e=BW.f[1-s],a=f.atk,k=f.buf;
  if(f.st==='atk'&&a&&f.hit&&k&&f.t>a.u+a.a*.4&&!BW.cine&&e.got>0){
    if(k==='dash'&&(bfGap(f,e)>1.7||e.y>.7||Math.hypot(e.vx,e.vz)>3.2)&&(f.y>.05?!f.bfAir:1)){if(f.y>.05)f.bfAir=1;bfChase(f)}
    else if(k==='jump'&&a.n!=='launch'){
      if(f.y<=.05){const q=bwFace(f,e);Object.assign(f,{st:'idle',t:0,atk:null,buf:null,y:.05,vy:8.4,jumps:1,vx:Math.sin(q)*2.4,vz:Math.cos(q)*2.4});act(s,'pounce',420);snd('leap');if(e.y>.3)bwChase(f,e)}
      else if(f.jumps<2){Object.assign(f,{st:'idle',t:0,atk:null,buf:null,vy:6.6,jumps:2});act(s,'flip',320);snd('leap');fxRing({x:f.x,y:f.y+.1,z:f.z},1.2,[.8,.95,1],{flat:1,life:.22})}}
    else if(k==='x'&&(a.n==='rush'||a.n==='bnc')&&f.y<=.05&&bfGap(f,e)<2.6){f.buf=null;f.st='idle';bwAttack(f,'launch',1)}}
  /* in the air with nothing under you, you can still lean */
  if(f.st==='air'&&f.stun>0&&f.y>.1){f.vx+=f.in.mx*6.5*dt;f.vz+=f.in.mz*6.5*dt}
  o(f,dt);if(!BW)return;if(f.y<=0)f.bfAir=0;
  /* a chase upwards does not sag before it arrives */
  if(f.bfUp>0){f.bfUp-=dt;if(f.bfUp<=0&&f.y>.1)f.vy=Math.max(f.vy,1.6)}}}
{const o=bwPress;bwPress=function(f,k){o(f,k);if(BW&&f.buf===k)f.bufT=Math.max(f.bufT,.3)}}
/* ---------- the close-up is for now and then, not in the middle of every string ---------- */
{const o=bwLand;bwLand=function(s,a,q={}){const was=BW.hc,slow=BW.slow,r=o(s,a,q);if(BW&&BW.hc&&BW.hc!==was&&!BW.ko&&!window.BF_OFF){if(BW.t-(BW.bfHc??-9)<9||BW.combo[s]>2){BW.hc=null;BW.slow=slow}else BW.bfHc=BW.t}return r}}
/* ---------- one pose melts into the next ---------- */
{const keys=Object.keys(zeroPose()).filter(k=>k!=='face'),turn=new Set(['rx','ry','rz','aR','aL','lA','lB','hy']),mem=new WeakMap(),o=Rig.prototype.apply,T2=Math.PI*2;
Rig.prototype.apply=function(p,t,L){
  const w=BW;if(!w||w.cine||isStill.matches||window.BF_OFF)return o.call(this,p,t,L);
  const side=this===rigOf(0)?0:this===rigOf(1)?1:-1;if(side<0)return o.call(this,p,t,L);
  const f=w.f[side],a=f.st==='atk'&&f.atk;
  if(a&&!a.air&&f.y<=.02){
    // Load the legs first. The hips lead the shoulders through contact.
    const u=clamp01(f.t/a.u),release=1-clamp01((f.t-a.u)/(a.a+a.r)),load=Math.sin(PI*u);
    const hand=(a.n==='l2'?-1:1)*(side?-1:1)*(a.hv?1:.72);
    const drive=u*u*u*release;
    p.s-=.055*load;p.kA+=.09*load;p.kB+=.07*load;
    p.hip+=hand*(.15*u*u*release-.08*load);
    p.ry+=hand*(.19*drive-.11*load);p.hy-=hand*.08*drive;
    // Hands recoil before the trunk settles. A miss carries farther.
    const back=clamp01((f.t-a.u)/(f.hit?.085:.15)),snap=u*u*u*(1-back*back*(3-2*back));
    p.aR-=.12*snap;p.aL-=.08*snap;
    p.eR+=.16*(drive-snap);p.eL+=.12*(drive-snap);
  }
  let h=mem.get(this);if(!h){h={last:zeroPose(),from:zeroPose(),clip:this.clip,t0:-9,d:.07,n:0};mem.set(this,h)}
  const now=arena.clock;if(h.w!==w||now-h.at>.25)h.n=0;h.w=w;h.at=now;
  if(this.clip!==h.clip){const c=this.clip;h.clip=c;h.t0=now;h.d=a?clamp(a.u*.55,.022,.06):f.st==='hurt'||f.st==='air'?.032:c?clamp(c.d*.22,.03,.075):.1;for(let i=0;i<keys.length;i++)h.from[keys[i]]=h.last[keys[i]]}
  const u=(now-h.t0)/h.d;if(h.n&&u>=0&&u<1){const k=1-u*u*(3-2*u);for(let i=0;i<keys.length;i++){const q=keys[i];let d=h.from[q]-p[q];if(turn.has(q)&&(d>Math.PI||d<-Math.PI))d-=Math.round(d/T2)*T2;p[q]+=d*k}}
  for(let i=0;i<keys.length;i++)h.last[keys[i]]=p[keys[i]];h.n=1;return o.call(this,p,t,L)}}
