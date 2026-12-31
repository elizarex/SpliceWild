/* Scene fixes: a framing guard for story shots, faces that do not burn out, and Postage Due. */
const sfA=new THREE.Vector3(),sfB=new THREE.Vector3(),sfG={key:null,off:[0,0,0],age:0,turn:0,alt:0,pose:null,n:0};

/* ---------- faces are never blown out ---------- */
{const o=cnWant;cnWant=()=>{const w=o();return film||RS?{...w,expo:Math.min(w.expo,1.05),bloom:Math.min(w.bloom,.8)}:w}}
{const o=cnTick;cnTick=c=>{o(c);if(POST.uTh)POST.uTh.value=(GFX.hdr?1.08:.78)+(film||RS?.17:0)}}

/* ---------- the speaker's head and shoulders stay in the picture ---------- */
/* how far the camera has to go (world units) so that eye point e, head size hd, sits inside the free strip */
function sfNeed(cm,e,hd){
  cm.updateMatrixWorld();cm.matrixWorldInverse.copy(cm.matrixWorld).invert();
  const scr=(x,y,z)=>{sfA.set(x,y,z).applyMatrix4(cm.matrixWorldInverse);const d=-sfA.z;sfA.applyMatrix4(cm.projectionMatrix);return{x:sfA.x*.5+.5,y:.5-sfA.y*.5,d}};
  const t=scr(e[0],e[1]+hd*.65,e[2]),b=scr(e[0],e[1]-hd*.9,e[2]),m=scr(...e),tn=Math.tan(cm.fov*PI/360);if(m.d<.25||t.d<.25||b.d<.25)return null;
  const top=cnVw.tt+.035,bot=1-Math.max(cnVw.tb,.06)-.02,H=bot-top,h=b.y-t.y,back=h>H?m.d*(h/H-1):0,k=h>H?H/h:1;
  const ty=.5+(t.y-.5)*k,by=.5+(b.y-.5)*k,mx=.5+(m.x-.5)*k,dy=ty<top?top-ty:by>bot?bot-by:0,dx=mx<.1?.1-mx:mx>.9?.9-mx:0,d=m.d+back;
  const E=cm.matrixWorld.elements,right=-dx*2*tn*cm.aspect*d,up=dy*2*tn*d;
  return[E[0]*right+E[4]*up+E[8]*back,E[1]*right+E[5]*up+E[9]*back,E[2]*right+E[6]*up+E[10]*back]}
/* one shot is held for six seconds or two lines, then we take in the listener, then come back */
function sfHeld(key,turn){
  const now=performance.now();
  if(sfG.key!==key){sfG.key=key;sfG.age=now;sfG.turn=turn;sfG.alt=0;sfG.pose=null;sfG.off=[0,0,0];sfG.n=0}
  if(now-sfG.age>6000||turn-sfG.turn>=2){sfG.age=now;sfG.turn=turn;sfG.alt^=1;sfG.pose=null;sfG.n=0}}
const sfTwo=(a,b,p,q)=>{try{return CN.two(a,b,{side:Math.atan2(p.x-q.x,p.z-q.z),size:'mid'})}catch(e){return null}};
const sfEase=(to,dt)=>{const k=sfG.n++<2?1:1-Math.exp(-dt*6);for(let i=0;i<3;i++)sfG.off[i]+=((to?to[i]:0)-sfG.off[i])*k;return sfG.off};
{const o=raCam;raCam=dt=>{o(dt);const R=RS;if(!R||R.own||!R.cam)return;const A=R.sp;if(!R.words||!A||A.gone||!A.e){sfG.key=null;return}
  sfHeld(R.cam,R.turn);
  if(sfG.alt){const B=R.ls&&R.ls!==A&&!R.ls.gone?R.ls:R.act.me;if(B&&B!==A&&!B.gone&&B.e&&Math.hypot(A.x-B.x,A.z-B.z)<4.5){
    if(!sfG.pose){cam3.getWorldDirection(sfB);sfG.pose=sfTwo(A,B,cam3.position,sfB.add(cam3.position))}
    const P=sfG.pose;if(P){cam3.fov=P.f;cam3.updateProjectionMatrix();cam3.position.set(...P.p);cam3.lookAt(...P.q)}}}
  const w=cnWho(A),off=sfEase(sfNeed(cam3,w.e,w.hd),dt);cam3.position.x+=off[0];cam3.position.y+=off[1];cam3.position.z+=off[2];cam3.updateMatrixWorld();cnFocus(cam3.position.distanceTo(sfB.set(...w.e)))}}
{const o=cnFilm;cnFilm=(F,s,u,base)=>{let P=o(F,s,u,base);if(s.black||s.cn==='raw'||s.track||!F.cast)return P;
  const vis=F.cast.filter(a=>a.g.visible&&a.m.userData.rig),text=F.cap&&F.cap.textContent||'';
  let A=vis.find(a=>a.m.userData.rig.talk);if(!A&&/["\u201c]/.test(text)){const S0=F.cnP&&(F.cnP.sub0||F.cnP.sub);A=vis.includes(S0)?S0:vis.length===1?vis[0]:null}
  if(!A){sfG.key=null;return P}
  sfHeld(F.shots[F.i],0);
  if(sfG.alt){const B=vis.find(a=>a!==A&&cnWho(a).e.every((v,i)=>Math.abs(v-cnWho(A).e[i])<3));if(B){if(!sfG.pose)sfG.pose=sfTwo(A,B,{x:P.p[0],z:P.p[2]},{x:P.q[0],z:P.q[2]});if(sfG.pose)P=sfG.pose}}
  cnSee(P,[]);const w=cnWho(A),off=sfEase(sfNeed(cnCam,w.e,w.hd),F.dt||.016),add=v=>v.map((x,i)=>x+off[i]);const Q={...P,p:add(P.p),q:add(P.q)};cnFocus(cnSee(Q,[w.e])[0].z);return Q}}

/* ---------- Postage Due: ten seconds after the painted stamp ---------- */
function sfProps(){
  const root=new THREE.Group(),mk=(f,x=0,y=0,z=0,p=root)=>{const g=new Geo();g.at(0,0,0);f(g);const m=new THREE.Mesh(g.build(),plainMat);m.position.set(x,y,z);p.add(m);return m};
  /* the canvas on its easel, with the painted sky and the stamp */
  mk(g=>{const wood=[.5,.32,.18];for(const s of[-1,1])g.limb([s*.3,0,.04],[s*.06,1.25,0],.022,.022,'plate',wood,{n:5});g.limb([0,0,-.34],[0,1.15,-.02],.022,.022,'plate',wood,{n:5});g.box(-.34,.52,-.02,.34,.57,.07,'plate',wood,{back:1});g.box(-.31,.57,0,.31,1.07,.03,'white',[.93,.89,.78],{back:1});g.box(-.27,.61,.031,.27,1.03,.037,'white',[.36,.55,.78],{back:1});g.box(.11,.87,.038,.23,1,.044,'white',[.78,.2,.18],{back:1})},0,0,-.15);
  const foot=(x,z)=>{const m=mk(g=>{const wet=[.1,.16,.24];g.ellipsoid(0,0,0,.075,.008,.12,'white',wet,{seg:9,ring:3});for(let i=0;i<4;i++)g.ellipsoid(-.055+i*.036,0,.15,.018,.007,.022,'white',wet,{seg:5,ring:3})},x,.02,z);m.rotation.y=PI/2;return m};
  const f1=foot(.15,.25),f2=foot(.45,.4);f2.visible=false;
  const brush=mk(g=>{g.limb([0,0,0],[.24,.08,0],.014,.014,'plate',[.6,.4,.2],{n:5});g.ellipsoid(.27,.09,0,.04,.028,.028,'white',[.36,.55,.78],{seg:6,ring:4})},-.52,.78,.06);
  const brolly=new THREE.Group();root.add(brolly);brolly.visible=false;
  mk(g=>{g.limb([0,-.55,0],[0,.04,0],.015,.015,'metal',[.22,.22,.26],{n:5});for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283,A=[Math.sin(a)*.5,-.13,Math.cos(a)*.5],B=[Math.sin(b)*.5,-.13,Math.cos(b)*.5],c=i%2?[.9,.66,.18]:[.62,.18,.16];g.tri([0,.05,0],A,B,'fabric',c,{n:[Math.sin(a)*.5,.8,Math.cos(a)*.5]});g.tri([0,.03,0],B,A,'fabric',c,{n:[0,-.6,.6]})}},0,0,0,brolly);
  const drop=mk(g=>g.ellipsoid(0,0,0,.028,.05,.028,'white',[.55,.75,1],{seg:6,ring:5}));drop.visible=false;
  return{root,f2,brush,brolly,drop}}
let sfOn=null;
async function sfPostageDue(n){
  if(RS||film||sfOn||!n)return;const old=raEv,ev={},key='sfLinus';LOOKS[key]=LOOKS[n.look]||HERO;let R=null,P0=null,raf=0;sfOn={t:0};
  try{
    raEv={npc:ev,n};R=await raOpen(ev);if(!R)return;
    for(const a of Object.values(R.act))a.gone=1;for(const q of(room||nearBy()).npcs)if(q.look===n.look)R.hid.add(q.id);
    const put=(w,x,z)=>{const p=raPt(x,z),a=raActor(w,p.x,p.z);a.x=p.x;a.z=p.z;return a},L=put(key,-.9,0),V=put('me',.9,0);L.yaw=raYaw(L,[.9,.25]);V.yaw=raYaw(V,[-.9,.25]);
    P0=sfProps();const y=room?0:heightAt(R.cx,R.cz);P0.root.position.set(R.cx,y,R.cz);P0.root.rotation.y=R.th;(room?roomScene:worldScene).add(P0.root);
    R.words=0;R.own=1;CN.set({dof:0});R.sp=V;R.cap.textContent='';
    const calm=isStill.matches,at=(x,h,z)=>{const p=raPt(x,z);return[p.x,y+h,p.z]},
      shot=(x,h,dist,side,tx,th,tz,f=34,push=.94)=>{const q=at(tx,th,tz),p=at(tx+Math.sin(side)*dist,h,tz+Math.cos(side)*dist),p2=calm?p:p.map((v,i)=>q[i]+(v-q[i])*push);R.cam={p,q,p2,q2:q,f,r:0,t:0,d:2.2,k:'own'}},
      two=()=>shot(0,1.3,2.9,0,0,.78,0,46,.96),
      say=(a,on)=>{const g=a.e&&a.e.m.userData.rig;if(g)g.talk=on};
    let step=-1,done=null;const fin=new Promise(r=>done=r),t0=performance.now();
    const STEPS=[
      [0,()=>{two();snd('step')}],
      [2,()=>{R.sp=L;R.cap.textContent='"It was dry when I sold it."';shot(0,1.3,2.7,.3,-.55,1,0,32)}],
      [3.1,()=>{R.sp=V;shot(0,1.3,2.5,-.3,.75,.98,0,32,.98);V.cue=['look',900]}],
      [4,()=>{R.cap.textContent='';two();P0.f2.visible=true;snd('tap')}],
      [4.6,()=>{V.path=[[raPt(.62,0).x,raPt(.62,0).z]];snd('squeak')}],
      [6,()=>{shot(0,1.35,2.6,.45,-.65,1.1,0,38,.97);L.cue=['look',700]}],
      [7,()=>{P0.brolly.visible=true;snd('tap')}],
      [8,()=>{two();R.sp=L;V.cue=['look',700]}],
      [8.7,()=>{snd('tap');V.cue=['nod',900]}],
      [10,()=>done()]];
    const tick=()=>{if(RS!==R)return done();const t=window.SFT??(performance.now()-t0)/1000,pads=navigator.getGamepads?navigator.getGamepads():[];
      if(R.skip||[...pads].some(g=>g&&g.buttons[1]&&g.buttons[1].pressed))return done();
      sfOn.t=t;while(step+1<STEPS.length&&t>=STEPS[step+1][0])STEPS[++step][1]();
      say(L,t>2&&t<3.3?1:0);say(V,0);
      /* the brush works until the second print has had his attention */
      P0.brush.rotation.z=t<6.5&&!calm?Math.sin(t*7)*.25:0;
      if(t>=7){const k=calm?1:clamp01((t-7)/.22),m=calm?1:clamp01((t-8.8)/.7),e=m*m*(3-2*m);P0.brolly.scale.set(.12+.68*k,1.6-.8*k,.12+.68*k);P0.brolly.position.set(-.62+.95*e,1.5,.02)}
      const d=(t-8)/.6;P0.drop.visible=d>0&&d<1&&!calm;if(P0.drop.visible)P0.drop.position.set(.62,2.6-d*d*1.05,.02);
      raf=requestAnimationFrame(tick)};
    tick();await fin;
  }finally{
    cancelAnimationFrame(raf);if(P0){P0.root.parent&&P0.root.parent.remove(P0.root);P0.root.traverse(m=>m.geometry&&m.geometry.dispose())}
    if(R&&RS===R){R.cap.textContent='';if(R.act.me)R.act.me.gone=1;if(R.act.lead)R.act.lead.gone=1;await raClose()}
    CN.off();delete LOOKS[key];raEv=old;sfOn=null}}
