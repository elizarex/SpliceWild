'use strict';
/* Trainer level: every battle, capture and hatched egg teaches the player something, and captures get easier.
   S.tl {lv,xp}; S.cap {on,step}: the capture odds are multiplied by 1 + step for every level above the first. */
const CAP_STEP=.05,TL_MAX=99;
const tl=()=>S.tl=S.tl||{lv:1,xp:0},capSet=()=>S.cap=S.cap||{on:true,step:CAP_STEP},tlNeed=l=>40+30*(l-1);
const captureOdds=()=>{if(typeof S==='undefined'||!S)return 1;const c=capSet();return c.on?1+c.step*(tl().lv-1):1};
const oddsText=()=>'x'+(Math.round(captureOdds()*100)/100).toFixed(2);
function trainerXp(n){
  const T=tl();if(T.lv>=TL_MAX)return;T.xp+=Math.round(n);let up=0;while(T.lv<TL_MAX&&T.xp>=tlNeed(T.lv)){T.xp-=tlNeed(T.lv);T.lv++;up++;if(T.lv%5===0)S.bag.gring=(S.bag.gring||0)+1}
  if(up){const g=Math.floor(T.lv/5)-Math.floor((T.lv-up)/5);setTimeout(()=>{snd('up');toast(`Trainer level ${T.lv}!${capSet().on?` Capture odds are now ${oddsText()}.`:''}${g?' You also get a Gilded Ring.':''}`,5200);if(P)P.cue=['cheer',1000]},600)}
  tlBar();
}
/* what a finished battle is worth */
function battleXp(r,opt){if(!r)return;const f=r.b.s[1].team,lv=f.reduce((s,t)=>s+t.c.lv,0);if(r.over==='win')trainerXp((opt.trainer?14:7)+lv*(opt.trainer?1.8:1.3));else if(r.over==='tame'){const c=r.b.a(1).c;trainerXp(20+c.lv*1.6+(c.sp>=0?SP[c.sp].rar*18:10))}else if(r.over==='run')trainerXp(4)}
function tlBar(){const q=$('tlv');if(!q||!S)return;const T=tl();q.querySelector('b').textContent=`Trainer Lv ${T.lv}`;q.querySelector('u').style.width=Math.round(100*T.xp/tlNeed(T.lv))+'%'}
function captureOptions(redo){
  const c=capSet(),T=tl(),pick=v=>()=>{c.on=true;c.step=v;save();redo()},own=el('input.name',{type:'number',min:0,max:1,step:.01,value:c.step,ariaLabel:'Capture bonus for each trainer level',style:'width:92px;font-size:18px',onchange:e=>{const v=parseFloat(e.target.value);if(v>=0&&v<=1){c.step=Math.round(v*1000)/1000;c.on=true}save();redo()}});
  return[el('h3','Trainer level'),el('p',`You are trainer level ${T.lv}, ${T.xp} of ${tlNeed(T.lv)} on the way to the next. ${c.on?`Each level adds ${c.step} to your capture odds, so right now they are ${oddsText()}.`:'The capture bonus is off.'}`),
    el('div.row',el('button'+(c.on?'':'.sun'),{onclick:()=>{c.on=!c.on;save();redo()}},c.on?'Capture bonus is on':'Capture bonus is off'),...[.03,.05,.1].map(v=>el('button'+(c.on&&c.step===v?'.sun':''),{onclick:pick(v)},'+'+v)),el('label',{style:'display:inline-flex;gap:8px;align-items:center'},'Your own',own)),
    el('h3','Running from battle'),el('div.row',el('button'+(S.quickRun?'':'.sun'),{onclick:()=>{S.quickRun=false;save();redo()}},'Hurdle chase'),el('button'+(S.quickRun?'.sun':''),{onclick:()=>{S.quickRun=true;save();redo()}},'Quick roll'))];
}

/* ---------- the chase: run, jump the hurdles, do not fall over three times ---------- */
let chase=null;
const CH={g:17,v:5.7,floor:-1.1};
const chaseStrip={};
function stripOf(b){
  if(chaseStrip[b])return chaseStrip[b];const g=new Geo(),r=makeRng('strip'+b),B=BIOMES[b],c=hex(B.col),cell=GCELL[B.g],L=24,n=[0,1,0],q=(x,z)=>mulc(c,.86+h2(((Math.round(x)%L)+L)%L,Math.round(z)+30,2)*.22);
  const hill=z=>z<-4?Math.pow(-z-4,1.25)*.16:0;g.at(0,0,0);
  for(let z=-16;z<5;z+=1.5)for(let x=0;x<L;x+=1.5){const road=z>=-1.6&&z<1.4,k=road?mixc(c,[.78,.62,.42],.62):null,C=(X,Z)=>k?mulc(k,.9+h2(((Math.round(X)%L)+L)%L,Math.round(Z)+9,3)*.16):q(X,Z);g.quad([x,hill(z+1.5),z+1.5],[x+1.5,hill(z+1.5),z+1.5],[x+1.5,hill(z),z],[x,hill(z),z],road?'dirt':cell,[C(x,z+1.5),C(x+1.5,z+1.5),C(x+1.5,z),C(x,z)],{n})}
  for(let i=0;i<17;i++){const z=-3.4-r()*11,x=r()*L;g.at(x,hill(z)-.04,z,r.range(1.1,1.9),r()*6);r()<.75?propTree(g,b,r.int(0,2)):propRock(g,b)}
  for(let i=0;i<46;i++){const z=r()<.6?-1.9-r()*3:1.9+r()*1.6;g.at(r()*L,hill(z),z);r()<.75?propGrass(g,b,i&3):propFlower(g)}
  return chaseStrip[b]=new THREE.Mesh(g.build(),plainMat);
}
/* four kinds of hurdle: a striped bar, a log, a stack of crates, and a long double bar */
const hurdleGeo={};
function hurdle(k){
  if(!hurdleGeo[k]){const g=new Geo();g.at(0,0,0);const bar=x=>{for(const z of[-1.15,1.15])g.box(x-.05,0,z-.06,x+.05,.58,z+.06,'white',[.95,.95,1],{back:1});for(let i=0;i<8;i++)g.box(x-.045,.36,-1.1+i*.275,x+.045,.55,-1.1+(i+1)*.275,'white',i%2?[1,1,1]:[.95,.2,.24],{back:1});for(const z of[-1.15,1.15])g.box(x-.28,0,z-.05,x+.28,.06,z+.05,'white',[.4,.42,.56],{back:1})};
    if(k==='bar')bar(0);if(k==='long'){bar(-.62);bar(.62)}
    if(k==='log'){g.limb([0,.25,-1.3],[0,.25,1.3],.25,.23,'bark',[.6,.36,.22],{n:9,cap:1});g.limb([.05,.4,.5],[.2,.66,.62],.05,.03,'bark',[.52,.3,.2],{n:5})}
    if(k==='crate')for(const[z,s]of[[-.8,.5],[-.22,.44],[.36,.52],[.92,.46]])g.box(-.24,0,z-s/2,.24,s,z+s/2,'board',[.86,.6,.34],{back:1});
    hurdleGeo[k]=g.build()}
  const m=new THREE.Mesh(hurdleGeo[k],plainMat);return m;
}
function chaseHud(){
  const run=el('i'),track=el('div.ctrack',el('u'),run,el('b','Safe')),hearts=[0,1,2].map(()=>el('i'));
  const box=el('div',{id:'chase'},el('div.ctop',track,el('div.chearts',hearts)),el('p.chint',el('kbd','Space'),' or click to jump. Hold it to hang longer.'));document.body.append(box);
  return{box,run,fill:track.querySelector('u'),hearts,hint:box.querySelector('.chint')};
}
/* resolves true if you get away */
async function chaseRun(b){
  const biome=arena.biome||'meadow',me=b.a(0),foe=b.a(1),tm=S.timing||'normal',still=isStill.matches,easy=tm==='relaxed',edge=clamp((eff(me,'spd')-eff(foe,'spd'))/60,-1,1);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1.7,.1,90),glow2=new Glow(300),smoke=new Glow(160,softMat),sky=dome(biome),strips=[0,1,2].map(()=>stripOf(biome).clone());
  sky.scale.set(2.2,2.3,2.2);sky.position.y=.6;scene.add(sky,...strips,glow2.mesh,smoke.mesh);
  const actor_=(m,big,x,z)=>{const g=new THREE.Group(),tip=new THREE.Group();tip.add(m);g.add(tip,shadowMesh(big));scene.add(g);m.rotation.y=PI/2;return{g,m,tip,x,z,y:0,vy:0,air:false,rig:m.userData.rig,big,yaw:PI/2,tilt:0}};
  const you=actor_(personModel(HERO,1),.75,0,.62),pal=actor_(monModel(me.c),1,.12,-.55),it=actor_(monModel(foe.c),1.3,-3.5,.02);
  const kBig=foe.c.sp>=0&&SP[foe.c.sp].rar===3?1.35:1.12;it.m.scale.setScalar(kBig);pal.m.scale.setScalar(clamp(1.15/pal.m.userData.top,.7,1));
  you.rig.panic=pal.rig.panic=1;it.rig.rage=1;
  const need=Math.round(clamp(9-edge*2.5,6,12)),H=chaseHud(),list=[],bits=[];
  const C=chase={scene,cam,biome,glow:glow2,smoke,you,pal,it,strips,list,bits,H,need,done:0,trips:0,speed:0,base:easy?5.6:6.6+(edge<0?.4:0),scroll:0,next:14,gap:3.5,state:'run',t:0,inv:0,shake:0,held:false,buf:0,auto:tm==='auto',easy,still,shot:'side',shotT:0,words:[],need2:0};
  $('battle').hidden=true;music('trainer');snd('alert');cry(foe.c,'angry');
  const down=e=>{if(e.type==='keydown'){if(![' ','ArrowUp','w','W','Enter'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return}C.buf=.17;C.held=true},up=e=>{if(e.type==='pointerup'||[' ','ArrowUp','w','W','Enter'].includes(e.key))C.held=false};
  addEventListener('keydown',down,true);addEventListener('keyup',up,true);addEventListener('pointerdown',down,true);addEventListener('pointerup',up,true);
  C.words.push({s:'RUN!',l:1.1,x:.5,y:.36,big:1,c:'#ffcf2e'});
  try{
    const ok=await new Promise(res=>C.res=res);
    if(ok){
      C.state='away';snd('win2');it.rig.rage=0;you.rig.panic=pal.rig.panic=0;it.rig.play('stumble',900);puffs(C,it.x,it.z,8);H.hint.textContent='You got away!';C.words.push({s:'SAFE!',l:1.4,x:.62,y:.3,big:1,c:'#7dffb0'});
      await wait(430);it.rig.play('no',1100);cry(foe.c,'ask');you.rig.play('cheer',900);await wait(620);
    }else{
      /* down in the dirt */
      C.state='fall';snd('ko');H.box.classList.add('gone');for(const a of[you,pal]){a.rig.panic=0;a.fall=1}C.shake=.3;puffs(C,0,0,16);cry(me.c,'hurt');
      await wait(460);puffs(C,.4,.2,10);await wait(330);
      /* they roll over and look up */
      C.state='sit';for(const a of[you,pal]){a.fall=2;a.rig.panic=.5}it.goal=-1.3;await wait(still?250:430);
      C.shot='grr';C.shotT=0;it.rig.rage=2;cry(foe.c,'angry');C.shake=.35;C.words.push({s:'GRRRR!',l:1.05,x:.5,y:.94,big:1,c:'#ff5a4a'});await wait(1050);
      C.shot='ah';C.shotT=0;for(const a of[you,pal]){a.rig.panic=1;a.rig.play('gasp',900)}snd('alert');cry(me.c,'hurt');C.words.push({s:'AAAAH!',l:.8,x:.5,y:.94,big:1,c:'#fff'});await wait(720);
      /* one split second of white */
      const w=el('div',{id:'whiteout'});document.body.append(w);snd('flash');await wait(still?60:90);C.white=w;
    }
    return ok;
  }finally{
    removeEventListener('keydown',down,true);removeEventListener('keyup',up,true);removeEventListener('pointerdown',down,true);removeEventListener('pointerup',up,true);
    H.box.remove();chase=null;$('battle').hidden=false;music('auto');for(const m of[pal.m,it.m])freeModel(m);sky.geometry.dispose();glow2.g.dispose();smoke.g.dispose();
    if(C.white){C.white.classList.add('go');setTimeout(()=>C.white.remove(),320)}
  }
}
function puffs(C,x,z,n){for(let i=0;i<n;i++)C.smoke.add({x:x+(Math.random()-.5)*.8,y:.1+Math.random()*.2,z:z+(Math.random()-.5)*.8,vx:-1.6-Math.random()*2,vy:.5+Math.random()*.9,life:.4+Math.random()*.35,size:.34+Math.random()*.3,grow:.9,cell:'puff',col:mixc(hex(BIOMES[C.biome].col),WHITE,.62)})}
/* which shapes come up: single bars first, long ones once you have the feel for it */
function newHurdle(C){
  const n=C.done+C.list.length,k=n<2?'bar':r1(n>4?['bar','log','crate','long','long']:['bar','log','crate']),m=hurdle(k),h={k,m,x:C.next,w:k==='long'?.95:.24,hit:false,past:false,it:false};C.scene.add(m);C.list.push(h);C.next+=Math.max(C.base,C.speed)*(C.easy?1.55:1.05+Math.random()*.55)+(k==='long'?1.8:0)+1.2;
}
function leap(a,v){a.vy=v;a.air=true;a.rig.play('surprise',520,{})}
function chaseStep(C,dt){
  if(C.stop>0){C.stop-=dt;C.buf=C.buf>0?C.buf:0;return}
  C.t+=dt;C.shotT+=dt;C.inv=Math.max(0,C.inv-dt);C.buf=Math.max(0,C.buf-dt);C.shake=Math.max(0,C.shake-dt*1.7);
  const{you,pal,it}=C,run=C.state==='run';
  const want=run?(C.inv>.45?C.base*.5:C.base+C.done*.17):C.state==='fall'?0:C.state==='away'?C.base*1.25:0;C.speed+=(want-C.speed)*Math.min(1,dt*(C.state==='fall'?3.4:run&&C.t<1?2.4:6));
  const mv=C.speed*dt;C.scroll=(C.scroll+mv)%24;C.strips.forEach((s,i)=>s.position.x=(i-1)*24-C.scroll);
  C.next-=mv;if(run)while(C.done+C.list.filter(h=>!h.past).length<C.need&&C.next<17)newHurdle(C);
  for(const h of C.list){h.x-=mv;h.m.position.x=h.x}
  if(run){
    const near=C.list.find(h=>!h.past&&h.x+h.w>-.2);
    if(C.auto&&near&&!you.air&&near.x-near.w<C.speed*.17){C.buf=.1;C.held=near.k==='long'}
    if(C.buf>0&&!you.air){C.buf=0;leap(you,CH.v);pal.wait=.045;snd('dash');puffs(C,0,.4,3);if(C.t>3)C.H.hint.style.opacity=0}
    for(const h of C.list){if(h.past)continue;const lo=C.easy?.3:.4;
      if(!h.hit&&Math.abs(h.x)<h.w+.16&&you.y<lo&&C.inv<=0){h.hit=true;trip(C,h);if(C.trips>=3)return C.res(false)}
      if(h.x+h.w<-.3){h.past=true;C.done++;if(!h.hit)snd('tap');C.H.run.style.left=C.H.fill.style.width=Math.round(100*C.done/C.need)+'%';if(C.done>=C.need){setTimeout(()=>chase===C&&C.res(true),420)}}}
  }
  if(pal.wait>0&&(pal.wait-=dt)<=0)leap(pal,CH.v);
  for(const a of[you,pal,it])if(a.air){a.vy-=CH.g*dt*(a!==it&&C.held&&a.vy>-1.2?.62:1);a.y+=a.vy*dt;if(a.y<=0){a.y=0;a.air=false;a.vy=0;if(a!==it)puffs(C,a.x,a.z,2);else if(C.state==='run'){C.shake=Math.max(C.shake,.07);puffs(C,a.x,a.z,4)}}}
  /* the one behind: small ones hop over, big ones go straight through */
  const gx=C.state==='away'?-9:C.state==='run'||C.state==='fall'?-[3.5,2.75,2.1,1.9][Math.min(3,C.trips)]-Math.sin(C.t*1.7)*.18:it.goal??-1.9;it.x+=(gx-it.x)*Math.min(1,dt*(C.state==='away'?1.1:2.6));
  for(const h of C.list)if(!h.it&&h.x-h.w<it.x+C.speed*.16&&C.speed>1.5){h.it=true;if(it.m.userData.top*it.m.scale.x>1.55||h.hit)smash(C,h);else if(!it.air){it.vy=5.4;it.air=true}}
  C.list.filter(h=>h.x<-13||h.gone).forEach(h=>C.scene.remove(h.m));for(let i=C.list.length;i--;)if((C.list[i].x<-13||C.list[i].gone)&&C.list[i].past)C.list.splice(i,1);
  for(const q of C.bits){q.vy-=13*dt;q.m.position.x+=(q.vx-C.speed*.6)*dt;q.m.position.y=Math.max(.06,q.m.position.y+q.vy*dt);q.m.position.z+=q.vz*dt;q.m.rotation.x+=q.s*dt;q.m.rotation.z+=q.s*.7*dt;if((q.l-=dt)<0)C.scene.remove(q.m)}C.bits=C.bits.filter(q=>q.l>0);
}
function trip(C,h){C.trips++;C.inv=1.05;C.H.hearts[C.trips-1].className='out';snd('hit2');C.stop=C.trips>=3?.13:.075;C.shake=C.trips>=3?.34:.24;C.words.push({s:r1(['OOF!','OW!','TRIP!']),l:.6,x:.52,y:.4,c:'#ffd0c8'});for(const a of[C.you,C.pal])a.rig.play('stumble',760);cry(C.it.c||B.b.a(1).c,'ask',{vol:.5});h.hit=true;puffs(C,0,0,7);smash(C,h,1)}
let bitGeo=null;
function smash(C,h,soft){
  if(h.broke)return;h.broke=h.gone=true;if(!h.past&&C.state!=='run')h.past=true;C.scene.remove(h.m);snd(soft?'block':'hit');if(!bitGeo){const g=new Geo();g.at(0,0,0);g.box(-.05,-.05,-.2,.05,.05,.2,'board',[.95,.72,.44],{back:1});bitGeo=g.build()}
  for(let i=0;i<9;i++){const m=new THREE.Mesh(bitGeo,plainMat);m.position.set(h.x,.3,(Math.random()-.5)*2);C.scene.add(m);C.bits.push({m,vx:1+Math.random()*4,vy:2.5+Math.random()*3,vz:(Math.random()-.5)*4,s:6+Math.random()*9,l:1.1})}
}
function chaseCam(C,asp,now){
  const c=C.cam,s=C.still?0:C.shake,j=()=>(Math.random()-.5)*s,top=C.it.m.userData.top*C.it.m.scale.x;let p,l,f=33;
  if(C.shot==='grr'){const k=Math.min(1,C.shotT*1.2);p=[1.12-k*.16,.3,.04];l=[C.it.x,top*.66,0];f=46-k*9}
  else if(C.shot==='ah'){const k=Math.min(1,C.shotT*1.6);p=[-2.05+k*.35,1.25,.12];l=[.2,.62,.04];f=44-k*5}
  else if(C.state==='sit'){const k=Math.min(1,C.shotT);p=[2.5,1.15,4.4];l=[-.8,.62,0]}
  else{const k=C.still?1:clamp01(C.t/1.3),e=k*k*(3-2*k);p=[3.4*(1-e)+4.1*e,.9*(1-e)+2.05*e,3.2*(1-e)+8.3*e];l=[.1*(1-e)+1.15*e,.75*(1-e)+.72*e,0];if(C.state==='fall'){p=[2.2,1.35,4.6];l=[-.2,.4,0]}}
  if(C.state==='run'||C.state==='away'||!C.lp)C.lp=p.slice();else if(C.shot!=='side')C.lp=p.slice();else C.lp=C.lp.map((v,i)=>v+(p[i]-v)*.16);
  c.aspect=asp;c.fov=f;c.position.set(C.lp[0]+j(),C.lp[1]+j()*.7,C.lp[2]+j());c.lookAt(...l);c.updateProjectionMatrix();c.updateMatrixWorld();
}
function drawChase(now,dt){
  const C=chase,asp=lowW/lowH,t=now/1000;if(C.state==='run'||C.speed>.02||C.shot)chaseStep(C,dt);if(chase!==C)return;
  for(const q of['fog','amb','sun'])mood[q]=MOOD[C.biome][q];applyMood(16,46,nightness()*.5);U.uDim.value.set(1,1,1);U.uTime.value=t;if(R3){const c=hex(BIOMES[C.biome].sky[0]);R3.setClearColor(new THREE.Color(...c),1)}
  C.clk=(C.clk||0)+(C.stop>0?0:dt)*(C.speed>1?1.35:1);
  for(const a of[C.you,C.pal,C.it]){const go=C.speed>.8?1:0;
    /* 1 is face down in the dirt, 2 is sitting up and staring */
    const tilt=a.fall===1?1.38:a.fall===2?-.42:0,yaw=a.fall===2?-PI/2:C.state==='away'&&a!==C.it?PI/2:PI/2;a.tilt+=(tilt-a.tilt)*Math.min(1,dt*(a.fall===1?11:8));a.yaw+=(yaw-a.yaw)*Math.min(1,dt*9);
    if(C.state==='away'&&a!==C.it)a.x+=dt*2.6;a.g.position.set(a.x,0,a.z);a.tip.rotation.order='YXZ';a.tip.rotation.set(a.tilt,a.yaw,0);a.m.rotation.y=0;a.tip.position.y=a.y+(a.fall===1?.14*clamp01(a.tilt):a.fall===2?-.16:0);
    a.m.userData.tick(C.clk,go&&!a.fall?1:0);const sh=a.g.children[1],k=1/(1+a.y*.5);sh.scale.set(a.big*k,1,a.big*.75*k);
    if(go&&!a.air&&!a.fall&&Math.random()<dt*(a===C.it?9:5))puffs(C,a.x-.2,a.z,1);
    if(!C.still&&a.rig.panic&&go&&Math.random()<dt*7)emote(C.glow,a.x-.1,a.m.userData.top*a.m.scale.x+a.y,a.z,'drop',[.55,.85,1],{vx:-2.5,vy:1.1,life:.4,size:.2});
    if(a===C.it&&!C.still&&a.rig.rage&&Math.random()<dt*5)emote(C.glow,a.x+.1,a.m.userData.top*a.m.scale.x+a.y+.1,a.z,'vein',[1,.3,.25],{life:.4,size:.24})}
  C.it.g.visible=C.shot!=='ah';chaseCam(C,asp,now);C.glow.update(dt,C.cam);C.smoke.update(dt,C.cam);draw(C.scene,C.cam);
  X.clearRect(0,0,lowW,lowH);C.words=C.words.filter(w=>(w.l-=dt)>0);
  for(const w of C.words){w.a=(w.a||0)+dt;const k=w.a<.08?w.a/.08*1.3:w.a<.16?1.14:1,f=Math.round(lowH*(w.big?.085:.05));X.save();X.translate(lowW*w.x+(C.still?0:(Math.random()-.5)*(w.big?2:0)),lowH*w.y);X.rotate(-.06);X.scale(k,k);X.font=f+'px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='center';X.lineJoin='round';X.lineWidth=f*.34;X.strokeStyle='#14082c';X.strokeText(w.s,0,0);X.fillStyle=w.c;X.fillText(w.s,0,0);X.restore()}
  if(!C.still&&C.state==='run'&&C.speed>5){X.fillStyle='rgba(255,255,255,.22)';for(let i=0;i<5;i++){const y=(h2(i,Math.floor(t*14),3))*lowH,w=lowW*(.12+h2(i,Math.floor(t*14),5)*.2),x=h2(i,Math.floor(t*14),7)*lowW;X.fillRect(x,y,w,1)}}
}
