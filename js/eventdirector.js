/* The event director. Prefix xd. Every scene that starts by itself comes through here (docs/EVENTS.md has the list).
   One gate (xdWhy), one clock (S.xd.rest: seconds of walking about until the next one), and one manner: somebody stands there and
   waits, or your own monster has found something. The scene begins when you answer. Nothing is ever lost: what cannot come now is due again.
   S.xd={rest,toll:{car,rec,tel,talk}} */
const XD={o:null,rm:null,t:0,rt:0,mv:0,other:0,hook:0,last:'',at:0},XD_BIG=180,XD_SMALL=45;
const xdS=()=>{const q=S.xd=S.xd&&typeof S.xd==='object'&&!Array.isArray(S.xd)?S.xd:{};if(!(q.rest>=0))q.rest=0;if(!q.toll||typeof q.toll!=='object')q.toll={};return q};
{const o=cleanSave;cleanSave=raw=>{const d=o(raw);if(d.xd!==undefined){const q=d.xd&&typeof d.xd==='object'?d.xd:{},t=q.toll&&typeof q.toll==='object'?q.toll:{},n={};for(const k of['car','rec','tel','talk'])if(t[k])n[k]=1;d.xd={rest:Number.isFinite(q.rest)?clamp(q.rest,0,XD_BIG):0,toll:n}}return d}}

/* ---------- the gate: '' if a scene may come now, or the reason why not ---------- */
function xdWhy(){
  if(!S||!W||!S.party||!S.party.length||typeof early==='function'&&early())return'start';
  if(typeof B!=='undefined'&&B||mode==='battle')return'battle';
  if(film||RS||sgBusy)return'scene';
  if(WV.on||BZ.on)return'vehicle';
  if(!isFree())return'busy';
  if(nab||HS||press||ixBusy||cz.busy||TG.busy)return'busy';
  if(document.querySelector('#vn,#film,#snap,#chase,#rally,#axStudio'))return'game';
  if(UN.on)return'place';
  return''}
const xdRest=()=>xdS().rest>0,xdDue=n=>{const q=xdS();q.rest=Math.max(q.rest,n)};
const xdBig=e=>{const t=JSON.stringify(e.do||e.steps||[]);return/"(film|fight)"/.test(t)||(e.do||e.steps||[]).length>=8};
{const o=sgPlay;sgPlay=async(e,m)=>{if(sgBusy)return o(e,m);try{return await o(e,m)}finally{xdDue(xdBig(e)?XD_BIG:XD_SMALL);xdDrop()}}}
{const o=bdScene;bdScene=async b=>{try{return await o(b)}finally{xdDue(xdBig(b)?XD_BIG:XD_SMALL);xdDrop()}}}
{const o=stFilm;stFilm=async(...a)=>{try{return await o(...a)}finally{xdDue(XD_BIG)}}}

/* ---------- who wants you, and why ---------- */
const XD_WHY={'c01.rhyme':'She is skipping to a rhyme that you do not like','c01.man':'He has not moved, and neither has his coat','c01.stub':'Something here was not here yesterday','c01.ash':'Somebody is clapping, slowly, and seems to mean it','c01.duel':'It is about who is better','c01.door':'There is a draught, and no window','c02.cellar':'A drain has fallen through into a room that is on no plan','c02.fire':'There is a fire on the hill, and burnt toast','c02.road':'There is something in the road ahead','c02.letter':'It is a letter from home','c04.list':'Something is wrong with the sky, and it is private','c04.back':'You can hear a great many things breathing','c60.lamb':'He would like you to turn round and take up the cello'};
const xdWhyOf=e=>XD_WHY[e.id]||'It will keep, but it is on their mind',xdLead=()=>nameOf(S.party[0]);
const xdPlain=new Set(['c01.ash','c02.road','c04.back']);/* these set their own stage: whoever is waiting goes first, then the picture starts */
const xdKey=w=>{const k=raLook(w);if(LOOKS[k])return k;const q=bdWho(w);return q&&q[1]&&!q[1].g?Object.keys(LOOKS).find(k=>LOOKS[k]===q[1])||null:null};
/* what is due out of doors at this spot: {id,who,go,ok,why} */
function xdFind(){
  const T=()=>W.townAt(S.x,S.y)?'town':'road',e=sgNext(['any',T()],null);
  if(e){const who=e.id==='c02.road'?null:e.id==='c01.ash'||e.id==='c04.back'?'ash':raFirst(e),on=[].concat(e.on);return{id:e.id,e,who,why:xdWhyOf(e),ok:()=>!sgS().done[e.id]&&sgIf(e)&&(on.includes('any')||on.includes(T())),go:n=>n&&!xdPlain.has(e.id)?raTalk(e,n):sgPlay(e)}}
  if(!riding){const b=bdNext(b=>b.where==='outside'||b.where==='any'&&(b.who==='lead'||RIVAL[b.who]));if(b)return xdBond(b)}
  const at='bi_'+W.biome(S.x,S.y);if(biP.steps>=70&&T()==='road'&&!biLife&&!biP.strike){const q=sgNext(['mark'],at);if(q)return{id:q.id,e:q,who:null,why:'It has seen something that only lives here',ok:()=>!sgS().done[q.id]&&'bi_'+W.biome(S.x,S.y)===at&&T()==='road',go:()=>sgPlay(q)}}
  return null}
const xdBond=b=>({id:'bd.'+b.id,e:{id:'bd.'+b.id,do:[]},who:b.who==='lead'?null:b.who,why:b.who==='lead'?'It has stopped, and it is looking at you':'It is not urgent. It is only important',ok:()=>!(S.bond||{})[b.id],go:()=>bdScene(b)});
const xdDrop=()=>{XD.o=null;XD.rm=null};
/* it begins here, and nowhere else. A scene that is over does not begin again */
async function xdBegin(o,n){if(!o||xdWhy()||!o.ok())return;XD.o=null;XD.rm=null;P.path=[];after=null;keys.clear();hold=null;if(n&&!room&&(xdPlain.has(o.id)||o.id.startsWith('bd.'))){raTake(n.id);if(raSum&&raSum.n===n)raSum=null}XD.last=o.id;await o.go(n);hud()}
function xdStep(){
  if(room||S.steps%5||raSum||XD.o||xdWhy()||xdRest()||sneaking||riding||CT.up||roam.some(r=>Math.hypot(r.x-S.x,r.y-S.y)<5))return false;
  const o=xdFind();if(!o)return false;const k=o.who&&xdKey(o.who);
  if(k){const p=raAhead();if(!p)return false;const nm=o.id==='c01.ash'?'Somebody with red hair':bdWho(o.who)&&bdWho(o.who)[0]||raName(o.who),n=raPut('ras_'+o.id,p.x,p.y,{n:nm,look:k,mark:'!',small:RA_KID.has(o.who),raw:o.who});n.act=()=>xdBegin(o,n);n.cue=['wave',1600];raSum={e:o.e,n,o};snd('chime');toast(o.id==='c01.ash'?'Somebody a little way off is clapping. It is one person.':`${o.who==='man'&&!S.vane?'Somebody is standing a little way off, very still':nm+' is a little way off, and wants a word'}. ${o.why}.`,5200)}
  else{XD.o=o;snd('chime');if(P.trail)P.trail.cue=['look',1500];toast(`${xdLead()} has stopped. ${o.why}. Turn to ${xdLead()} when you are ready.`,5600)}
  hud();return false}
bdOutside=()=>xdStep();
{const o=rlFlyer;rlFlyer=()=>{if(S.got.rlFlyer||xdWhy()||xdRest()||raSum||XD.o)return false;const r=o();if(r)xdDue(XD_SMALL);return r}}
{const o=omen;omen=async()=>{if(xdWhy()||xdRest())return;/* S.omen stays, so it comes later */const r=await o();xdDue(XD_SMALL);return r}}
{const o=unCall;unCall=async()=>{if(xdWhy()||xdRest())return;const r=await o();xdDue(XD_BIG);return r}}
{const o=czWatch;czWatch=()=>{if(!xdWhy())return o()}}

/* ---------- through a door ---------- */
{const o=sgNext;sgNext=(on,at)=>on.includes('room')&&!XD.in?null:o(on,at)}
bdAuto=()=>{};vnAuto=id=>{/* you came to see the show: it may start at once, if nothing big has just happened */if(!xdWhy()&&!xdRest()&&vnDue(id))vnNext(id)};
function xdRoom(){
  const R=room,b=R&&R.b;if(!b||xdWhy()||XD.rm)return;const vn=typeof b.k==='string'&&b.k.slice(0,2)==='v_'&&vnOf(b.k);
  if(vn){const e=!S.omen&&vnDue(vn.id);if(e)XD.rm={id:e.id,b,who:null,lead:'There is something going on in here',ok:()=>!sgS().done[e.id],go:()=>vnNext(vn.id)};if(e)xdTell();return}
  if(xdRest())return;XD.in=1;let e;try{e=sgNext(['room'],b.role==='home'||b.role==='lab'?b.role:b.k)}finally{XD.in=0}
  let o=e?{id:e.id,e,who:raFirst(e),why:xdWhyOf(e),ok:()=>!sgS().done[e.id],go:()=>sgPlay(e)}:null;
  if(!o){const w=bdPlace(),q=w&&bdNext(q=>(q.where===w||q.where==='any'&&q.who==='lead')&&!R.npcs.some(n=>n.n===bdWho(q.who)[0]));if(q)o=xdBond(q)}
  if(!o)return;o.b=b;const k=o.who&&xdKey(o.who);
  if(k){const nm=bdWho(o.who)[0];let n=R.npcs.find(n=>n.n===nm),mine=0;if(!n){const s=[[6,4],[7,4],[5,4],[7,5],[6,5],[4,5],[8,5]].find(([x,y])=>x<R.w&&y<R.h&&!R.solid[R.I(x,y)]&&!(x===S.x&&y===S.y)&&!R.npcs.some(n=>n.x===x&&n.y===y));if(s){n={id:'xd_'+o.id,x:s[0],y:s[1],hx:s[0],hy:s[1],dir:0,n:nm,lines:[''],look:k,ra:1};R.npcs.push(n);R.solid[R.I(...s)]=1;mine=1}}
    if(n){const act=n.act,mk=n.mark,ra=n.ra;n.mark='!';n.ra=1;n.act=async()=>{n.act=act;n.mark=mk;n.ra=ra;await xdBegin(o,null);if(mine&&room===R&&o.ok()===false){const i=R.npcs.indexOf(n);if(i>=0){R.npcs.splice(i,1);R.solid[R.I(n.x,n.y)]=0}}};XD.rm={...o,n};toast(`${nm} wants a word. ${o.why}.`,4600);snd('chime');return}}
  XD.rm=o;xdTell()}
const xdTell=()=>{const o=XD.rm;snd('chime');toast(`${o.lead||`${xdLead()} has stopped. ${o.why}`}. Look when you are ready.`,4800)};

/* ---------- your own monster has found something: one button, wherever you are ---------- */
const xdMine=()=>{const o=room?XD.rm:XD.o;return o&&!o.n&&!XD.other&&!xdWhy()&&P.t>=1&&o.ok()?o:null};
{const o=actButton;actButton=function(){o();const A=$('act');XD.other=!A.hidden;const g=!XD.other&&!xdWhy()&&P.t>=1&&!room?xdThing():null,q=g?0:xdMine();if(g||q){A.hidden=false;A.textContent=g?'Look':room||!P.trail?'See what it is':'See what '+xdLead()+' found'}}}
{const o=interact;interact=function(){if(!XD.other&&P.t>=1){const g=!room&&!xdWhy()&&xdThing();if(g)return xdLook(g);const q=xdMine();if(q)return xdBegin(q)}return o()}}
{const o=storyLabels;storyLabels=function(px,pz,py){o(px,pz,py);if(RS||!XD.o||!P.trail||xdWhy()||!XD.o.ok())return;const T=P.trail,q=project(cam3,T.fx+.5,heightAt(T.fx+.5,T.fy+.6)+1.2,T.fy+.6);if(q.x>0&&q.x<lowW)label('!',q.x,q.y-18+(isStill.matches?0:Math.round(Math.sin(performance.now()/260)*2)),'#ffcf2e','#200')}}
/* the goal box says who, where and why. It wraps late, so that it stands outside the older line */
function xdHud(){XD.hook=1;const o=hud;hud=function(...a){const r=o(...a);if(!S||!W||room)return r;const g=$('goal'),l=g.querySelector('.raline');if(raSum&&raSum.o&&l)l.textContent=`! ${raSum.n.n}, ${raDir(raSum.n)}. ${raSum.o.why}. Talk to them.`;else if(XD.o&&XD.o.ok()){const t=`! ${xdLead()} wants to show you something. ${XD.o.why}.`;if(l)l.textContent=t;else g.append(el('div.raline',{style:'margin-top:5px;padding-top:4px;border-top:1px solid rgba(255,220,130,.4);color:#ffe08a'},t))}return r}}

/* ---------- the clock ---------- */
{const o=update;update=function(dt){const r=o(dt);if(S&&W&&S.party)xdTick(dt);return r}}
function xdTick(dt){
  if(typeof B!=='undefined'&&B){XD.fought=1;return}if(XD.fought){XD.fought=0;xdDue(20)}
  if(!XD.hook&&typeof raHooked!=='undefined'&&raHooked){xdHud();hud()}
  const why=xdWhy();if(P.t<1)XD.mv=1.5;else XD.mv-=dt;if(!why&&XD.mv>0){const q=xdS();if(q.rest>0)q.rest=Math.max(0,q.rest-Math.min(dt,.25))}
  if(XD.room!==room){XD.room=room;XD.rm=null;XD.rt=1.1}
  if(room&&!why&&(XD.rt-=dt)<0){XD.rt=.6;if(XD.rm&&XD.rm.n&&!room.npcs.includes(XD.rm.n))XD.rm=null;xdRoom()}
  if(XD.o&&(sgS().done[XD.o.id]||XD.w!==W&&XD.w))XD.o=null;XD.w=W;
  xdTollTick(dt)}

/* ================= the toll gate: something is wrong before anybody says so ================= */
const XT={w:null,p:[],m:null,near:0,snd:4,mus:0};
const xdT=()=>xdS().toll,XT_SAY={
  car:[['A small car, half on the grass. The bonnet is cold. There is a road map on the seat, folded so that the bridge is on top.','Somebody has written on the back of it: "Gone home on foot. Tell him that he won."'],'Somebody left a note in that car. He won, it says.'],
  rec:[['A toll receipt, trodden into the road. One vehicle, two passengers. Four months old.','Under "amount paid" it says: "He ate it."'],'I found one of your receipts. He ate it?'],
  tel:[['The telephone in the booth. You put it to your ear. There is no tone. There is breathing.','It is not coming down the line. It is coming up through the floor.'],'Your telephone is breathing.']};
function xdTollSetup(){
  XT.w=null;XT.p=[];if(XT.m){for(const m of XT.m)m.parent&&m.parent.remove(m)}XT.m=null;if(!TG.w||!TG.t||!TG.gates.length)return;const w=XT.w=TG.w;
  const free=(x,y,r)=>{for(let v=-1;v<=1;v++)for(let u=-r;u<=r;u++){const X=x+u,Y=y+v;if(!w.inb(X,Y))return 0;const i=w.I(X,Y);if(w.solid[i]||w.ground[i]===G.WATER||w.ground[i]===G.BRIDGE||w.npcs.some(n=>n.x===X&&n.y===Y)||S&&S.x===X&&S.y===Y)return 0}return 1};
  for(const g of TG.gates)for(const[k,K,Y,r]of[['car',9,6,2],['rec',5,2,0],['tel',2,-3,0],['post',12,-3,0]]){let b=null,bs=1e9;for(let y=g.y-7;y<=g.y+10;y++)for(let a=2;a<16;a++){const x=g.x+g.s*a,lane=y>=g.y-1&&y<=g.y+4;if(k!=='rec'&&lane||!free(x,y,r))continue;const s=Math.hypot(a-K,y-g.y-Y);if(s<bs){bs=s;b={x,y}}}if(!b||bs>7)continue;const q={k,x:b.x,y:b.y,g,t:[]};for(let u=k==='car'?-1:0;u<=(k==='car'?1:0);u++)q.t.push([b.x+u,b.y]);if(k!=='rec')for(const[x,y]of q.t)w.solid[w.I(x,y)]=1;XT.p.push(q)}}
{const o=bootWorld;bootWorld=w=>{const r=o(w);XD.o=null;xdTollSetup();return r}}
const xdOnMap=()=>XT.w&&W===XT.w&&!room&&!CT.on&&!UN.on;
function xdThing(){if(!xdOnMap()||tgOpen()||!TG.shut||tgKeeper())return null;return XT.p.find(q=>XT_SAY[q.k]&&q.t.some(([x,y])=>Math.max(Math.abs(x-S.x),Math.abs(y-S.y))<=1))||null}
async function xdLook(q){mode='talk';P.path=[];keys.clear();hold=null;try{if(P.trail)P.trail.cue=['look',1500];if(q.k==='tel')snd('thud');await say('',XT_SAY[q.k][0],null);const t=xdT();if(!t[q.k]){t[q.k]=1;save(true)}}finally{mode='world';hud()}}
function xdTollMesh(q){
  const g=new Geo();g.at(0,0,0);
  if(q.k==='car'){const c=[.42,.56,.52];g.box(-1.2,.3,-.55,1.2,.78,.55,'metal',c,{back:1});g.box(-.62,.78,-.48,.66,1.28,.48,'metal',mulc(c,1.12),{back:1});g.box(-.5,.84,-.5,.54,1.18,.5,'white',[.1,.12,.16],{back:1});for(const x of[-.75,.75])for(const s of[-1,1])g.limb([x,.27,s*.46],[x,.27,s*.6],.27,.27,'white',[.08,.08,.1],{n:10,cap:1});for(const s of[-1,1])g.ellipsoid(1.2,.56,s*.36,.04,.09,.09,'white',[.8,.78,.66],{seg:7,ring:4})}
  else if(q.k==='rec')g.quad([-.16,.03,.1],[.14,.03,.13],[.17,.05,-.1],[-.13,.03,-.13],'white',[.98,.96,.86],{n:[0,1,0]});
  else if(q.k==='tel'){const w=[.44,.3,.2];g.box(-.42,0,-.4,.42,1.9,-.3,'board',w,{back:1});for(const s of[-1,1])g.box(s*.42-.05,0,-.4,s*.42+.05,1.9,.35,'board',w,{back:1});g.box(-.56,1.9,-.5,.56,2.05,.48,'board',[.72,.2,.16],{back:1});g.box(-.36,.86,-.3,.36,.94,.2,'board',w,{back:1});g.box(-.14,.94,-.24,.14,1.2,-.06,'metal',[.1,.1,.12],{back:1});g.limb([-.17,1.25,-.12],[.17,1.25,-.12],.05,.05,'metal',[.16,.16,.19],{n:6,cap:1})}
  else{g.limb([0,0,0],[.28,2.3,0],.06,.05,'metal',[.4,.4,.44],{n:6});g.limb([.2,1.6,.07],[.2,1.6,.1],.38,.38,'white',[.92,.66,.16],{n:4,cap:1});g.box(.17,1.5,.1,.23,1.8,.115,'white',[.1,.08,.08],{back:1});g.box(.17,1.38,.1,.23,1.44,.115,'white',[.1,.08,.08],{back:1});g.ellipsoid(.3,2.38,0,.12,.13,.12,'white',[1,.62,.14],{seg:9,ring:6})}
  const G_=new THREE.Group(),m=new THREE.Mesh(g.build(),worldMat),s=new THREE.Mesh(m.geometry,castProps);s.onBeforeRender=castTick;s.renderOrder=.5;G_.add(m,s);G_.position.set(q.x+.5,heightAt(q.x+.5,q.y+.5),q.y+.5);if(q.k==='car')G_.rotation.y=.12;q.m=G_;return G_}
const xdMus=v=>{if(typeof duck==='undefined'||!duck||!AC)return;duck.gain.setTargetAtTime(v,AC.currentTime,.9)};
function xdTollTick(dt){
  const on=xdOnMap()&&XT.p.length,d=on?Math.min(...TG.gates.map(g=>Math.hypot(g.x-P.fx,g.y+2-P.fy))):99,shut=on&&!tgOpen()&&TG.shut,close=shut&&d<20&&!WV.on|0;
  if(on&&d<60&&!XT.m){XT.m=XT.p.map(xdTollMesh);XT.m.forEach(m=>worldScene.add(m))}
  if(XT.m)for(const q of XT.p)if(q.m){q.m.visible=!!on&&d<60&&(q.k==='tel'||q.k==='post'||!tgOpen());if(q.k==='car'&&tgOpen()&&!q.off){q.off=1;for(const[x,y]of q.t)XT.w.solid[XT.w.I(x,y)]=0}}
  /* the music draws back, and comes home when you do */
  const mus=shut&&d<20&&!TG.busy?1:0;if((XT.mus-=dt)<0||mus!==XT.near){XT.mus=1.2;if(mus)xdMus(clamp(.3+(d-6)*.05,.3,1));else if(XT.near)xdMus(1);XT.near=mus}
  if(shut&&d<34){const t=performance.now()/1000,lit=isStill.matches?.55:Math.sin(t*4.2)>0?1:0;if(lit)for(const q of XT.p)if(q.k==='post')glow.add({x:q.x+.8,y:heightAt(q.x+.5,q.y+.5)+2.38,z:q.y+.5,life:.05,max:.05,size:1.1*lit,cell:'orb',col:[1,.6,.14]});
    if(!xdWhy())for(const q of XT.p)if(XT_SAY[q.k]&&!xdT()[q.k]&&!isStill.matches&&Math.hypot(q.x-P.fx,q.y-P.fy)<14&&Math.random()<dt*3)glow.add({x:q.x+.5+(Math.random()-.5)*.6,y:heightAt(q.x+.5,q.y+.5)+.4+Math.random()*.7,z:q.y+.6,vy:.4,life:.7,size:.26,cell:'star',col:[1,.86,.4]})}
  if(close&&!xdWhy()&&(XT.snd-=dt)<0){XT.snd=9+Math.random()*6;snd(Math.random()<.6?'creak':'thud');if(P.trail)P.trail.cue=['look',1200]}
  /* afterwards she is still there, with a good deal less to do */
  if(on&&tgOpen()&&d<50&&!TG.busy&&(XT.k=(XT.k||0)-dt)<0){XT.k=1.5;if(!W.npcs.some(n=>n.id==='xdstile')){const g=TG.gates.slice().sort((a,b)=>Math.abs(a.x-P.fx)-Math.abs(b.x-P.fx))[0],p=raStandNear(g.x+g.s*4,g.y-1,1.5,'stile');if(p){const n={id:'xdstile',x:p.x,y:p.y,hx:p.x,hy:p.y,dir:0,n:'Bridget Stile',lines:[''],look:'sg_stile'};n.act=()=>xdAfter();W.npcs.push(n);W.solid[W.I(p.x,p.y)]=1;W.nb=null}}}}
async function xdAfter(){const dead=sgS().flag.tg_dead,back=sgS().flag.tg_back,L=LOOKS.sg_stile;mode='talk';try{await say('Bridget Stile',back?['I heard that you put him together again. Is he eating?','Tell him that the bench is where it was.']:dead?['Eleven cars today. I counted. It is what I wanted.','I keep listening for him in the mornings. That is all. Mind how you go.']:['Somebody came for the car. He left Toll a pie. I did not tell him to.','I keep the gate up. I keep my hand on the wheel as well. Habit.'],L)}finally{mode='world';hud()}}
/* she looks at the road first and at you second. The big scene comes only when you say that you are going through */
{const o=tgMeet;tgMeet=async g=>{
  if(TG.busy||!TG.shut||!isFree()||sgBusy||WV.on)return;const f=sgS().flag,L=LOOKS.sg_stile,t=xdT(),B_=(l,c)=>{mode='talk';return say('Bridget Stile',l,L,c)};
  if(!f.tg_met&&S.party.some(c=>c.hp>0)){
    P.path=[];after=null;keys.clear();hold=null;mode='talk';let go=0;
    try{
      let l=t.talk?['You came back. Road is still closed. I would love to have some news for you.']:['Road is closed.',...(t.tel?['You had the telephone to your ear. I saw you. I stopped doing that in the first week.']:t.car?['That is not my car. I water the plant in it.']:t.rec?['You have picked up some litter. Thank you. Nobody does.']:['(She does not look at you. She is looking at the gate.)'])];t.talk=1;
      for(let n=0;n<12;n++){const k=await B_(l,['What happened?','I need to get through.','Is somebody hurt?','What is making that noise?','I will come back later.']);
        if(k===0)l=t.rec?['You have read the receipt. Then you know as much as I do. I put out a hand for the toll, and he thought that it was lunch.']:['It is my last week. It was going to be a quiet one. I had a cake ordered.','Then something came and sat down.'];
        else if(k===1){go=1;break}
        else if(k===2)l=t.car?['The people from that car? No. They ran, and he waved. They are quite all right. They send me postcards.']:['No. Nobody is hurt. A man lost a hat. It is only the waiting that gets you.'];
        else if(k===3){snd('thud');if(!isStill.matches)camKick=.18;if(P.trail)P.trail.cue=['startle',900];await wait(600);l=['You heard it too?',t.tel?'It is louder on the telephone.':'I had started to think that it was me.','He does that when somebody new is here. Is your team well? I would see to that first. I am not going anywhere.']}
        else break}
      if(!go)await B_(['Very wise. Have a rest. Have a sandwich. We will both be here.'])
    }finally{mode='world';save(true);hud()}
    if(!go)return}
  await o(g);
  if(f.tg_open&&isFree()&&!TG.busy){mode='talk';try{await B_(f.tg_dead?['So that is that. I will ring them. They will want to know that the road is open.','(She puts the telephone down before she has dialled.)']:[t.car?'I will ring the people with the car. They will not believe me. I shall hold the telephone out, so that they can hear him.':'Do you hear that? That is a lorry. I have not heard a lorry in four months.','Go on through. It is on the house.'])}finally{mode='world';hud();save(true)}}}}
