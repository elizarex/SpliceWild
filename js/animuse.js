/* What a clip is for. Prefix au. A clip carries it with it, in its file too:
   use:{kind:'move', for:'jab', who}                            plays in place of a movement
   use:{kind:'scene', of:'cxCatch', who}                        an edited scene for two or three, in place of the old one
   use:{kind:'attack', n,t,p,acc,style,fx, old, who}            an attack: a new one, or a new picture for one that exists (old:1)
   who: nothing is everybody, {body:'quad'} a kind of body, {sp:20} one monster. The closest fit wins, and your own beat the game's.
   Nothing here touches a save. A move on a chip is an ordinary move: without its clip it still works, with an ordinary picture. */
const auAll=new Map(),auMoves=new Map(),auScenes=new Map(),auAttacks=new Map();
const AU_STYLES={close:['slam','Runs in and hits'],shot:['bolt','Throws something'],beam:['beam','Fires a beam']};
const AU_FX={burn:20,venom:20,chill:20,shock:20,atkDn:30,defDn:30,spdDn:30,drain:40,crit:1,first:1,recoil:20};
const auClamp=(v,a,b,d)=>Number.isFinite(+v)?Math.max(a,Math.min(b,+v)):d;
/* only what we know, in the shape we know */
function auClean(u){
  if(!u||typeof u!=='object')return null;let who=null;if(u.who&&Number.isInteger(u.who.sp)&&SP_OK(u.who.sp))who={sp:u.who.sp};else if(u.who&&typeof u.who.body==='string')who={body:u.who.body.slice(0,40)};
  if(u.kind==='move')return typeof u.for==='string'&&Object.hasOwn(CLIPS,u.for)?{kind:'move',for:u.for,who}:null;
  if(u.kind==='scene')return typeof u.of==='string'&&Object.hasOwn(STUNTS,u.of)&&!u.of.startsWith('ax:')?{kind:'scene',of:u.of,who}:null;
  if(u.kind!=='attack'||typeof u.n!=='string')return null;const n=u.n.trim().slice(0,40),old=auKnown(n);if(!n)return null;
  return{kind:'attack',n,old:old?1:0,t:Object.hasOwn(TYPES,u.t)?u.t:'Normie',p:Math.round(auClamp(u.p,20,120,60)),acc:Math.round(auClamp(u.acc,50,100,95)),style:Object.hasOwn(AU_STYLES,u.style)?u.style:'close',fx:Object.hasOwn(AU_FX,u.fx)?u.fx:'',who}}
const SP_OK=i=>i>=0&&(typeof SP==='undefined'||!SP||!!SP[i]),auKnown=n=>BASE_MOVES.find(m=>m.n===n)||SIG_MOVES.find(m=>m.n===n)||null;
/* who is the closest fit? */
function auPick(L,sp,body){let best=null,k=-1;for(let i=0;i<L.length;i++){const e=L[i],w=e.who,f=!w?0:w.sp!==undefined?w.sp===sp?4:-9:w.body===body?2:-9;if(f<0)continue;const v=f+(e.mine?1:0);if(v>=k){k=v;best=e}}return best}
const auSide=s=>{const c=s===2?cxAl&&cxAl.c:actor(s)&&actor(s).c;return c?[c.sp,monBuild(c).f.torso]:[-1,'']};
const auList=(M,k)=>{let L=M.get(k);if(!L)M.set(k,L=[]);return L},auRole=(j,r)=>r==='attacker'?j.roles&&j.roles.attacker||j:j.roles&&j.roles[r];
/* ---------- in place of a movement ---------- */
function auHook(n){
  const L=auList(auMoves,n),base=CLIPS[n];if(L.fn===base)return;if(!axCore.original.has(n))axCore.original.set(n,base);
  CLIPS[n]=L.fn=function(t,o,r){const e=L.length?auPick(L,r?r.axSp:-1,r?r.axBody:''):null;if(!e)return base(t,o,r);axCore.run(e.c,t,o,r,e.opt)}}
/* ---------- scenes ---------- */
/* times: the old blows go where the new ones are, and everything between moves along */
function auWarp(from,to,d0,d1){const a=[[0,0]],n=Math.min(from.length,to.length);for(let i=0;i<n;i++)if(from[i]>a.at(-1)[0]+1e-4&&to[i]>a.at(-1)[1]+1e-4&&from[i]<d0&&to[i]<d1)a.push([from[i],to[i]]);a.push([d0,d1]);return t=>{if(t<=0)return t;for(let i=1;i<a.length;i++)if(t<=a[i][0]){const p=a[i-1],q=a[i];return p[1]+(q[1]-p[1])*(t-p[0])/(q[0]-p[0])}return d1+t-d0}}
function auActs(D,j,id){/* who does what: poses from the clip, places from its root */
  const d=D.d,{R,H}=j.scene,face={};
  for(const[w,role]of[['A','attacker'],['V','target'],['C','helper']]){
    const p=auRole(j,role);if(!p){if(w==='C')delete D.C;continue}const n=id+':'+w,c=axCompile({...p,root:[],roles:{},variants:null,cues:[]}),sign=w==='V'?-1:1,base=w==='V'?1:w==='C'?-2:0,T=D[w]||{};
    /* the scene's own clock, so that slow motion and hurrying along never pull the pose off the place */
    CLIPS[n]=(t,o)=>{const q=ST.on;axSample(c,q&&q.D===D?Math.min(1,q.t/d):t,o)};
    const root=p.root&&p.root.length?p.root:[[0,0,0,0,0]];face[w]=root.map(r=>[r[0]*d,r[4],'l']);
    D[w]={...T,c:[[0,n,d*1000,{keep:1,xf:.08}]],p:root.map(r=>[r[0]*d,base+r[3]/(sign*R),-r[1]/(sign*H),r[2]/H,'l']),r:[],v:(T.v||[]).map(k=>[...k]),g:(T.g||[]).map(k=>[...k]),look:T.look||[],ax:n}}
  D.axFace=face;return D}
function auScene(j,id){
  const O=STUNTS[j.use.of],d1=j.len/1000,blow=e=>e[1]==='hit'||e[1]==='clash',ev=(O.ev||[]).slice().sort((a,b)=>a[0]-b[0]),old=ev.filter(blow).map(e=>e[0]),now=(j.hit||[]).map(h=>h*d1),W=auWarp(old,now,O.d,d1);let i=0;
  const D={...O,id,tag:[],d:d1,hook:O.hook===undefined?undefined:W(O.hook),cam:O.cam&&O.cam.map(c=>[Math.max(0,W(c[0])),c[1]]),slow:(O.slow||[]).map(q=>[W(q[0]),W(q[1]),q[2]]),axWarp:W,ev:[]};
  for(const e of ev){if(!blow(e)){D.ev.push([W(e[0]),...e.slice(1)]);continue}if(i>=now.length){i++;continue}
    /* the reaction is already in the clip */
    D.ev.push(e[1]==='hit'?[now[i],'hit',e[2],{...(e[3]||{}),r:0}]:[now[i],...e.slice(1)]);i++}
  for(;i<now.length;i++)D.ev.push([now[i],'hit',2,{r:0}]);D.ev.sort((a,b)=>a[0]-b[0]);if(D.hook===undefined)delete D.hook;if(!D.cam)delete D.cam;
  for(const w of['A','V','C'])if(O[w])D[w]={...O[w],v:(O[w].v||[]).map(k=>[W(k[0]),...k.slice(1)]),g:(O[w].g||[]).map(k=>[W(k[0]),W(k[1]),...k.slice(2)]),look:(O[w].look||[]).map(k=>[W(k[0]),k[1]])};
  return auActs(D,j,id)}
/* ---------- attacks ---------- */
function auAttack(j,id){
  const u=j.use,L=auClamp(j.len/1000,.25,8,.7),far=u.style!=='close',t0=far?.12:.3,hits=(j.hit&&j.hit.length?j.hit:[.5]).map(h=>t0+h*L),end=Math.max(t0+L,hits.at(-1)+.5)+.12,last=hits.at(-1);
  if(j.roles&&j.roles.target&&j.scene){/* made from a scene: both sides are in it */
    const d=j.len/1000,h=(j.hit&&j.hit.length?j.hit:[.5]).map(x=>x*d),D={id,tag:[],d,hook:Math.max(0,h.at(-1)-.5),name:u.n,cam:[[0,{at:'M',r:4.1,yaw:-18,h:.25,to:{yaw:14,r:3.5}}],[Math.max(.1,h.at(-1)-.06),{at:'V',r:3.1,yaw:30,h:.1,to:{yaw:44}}]],ev:[[0,'title'],[Math.min(.9,d*.4),'untitle'],...h.map((x,i)=>[x,'hit',i<h.length-1?2:u.p>=85?4:3,{r:0}])].sort((a,b)=>a[0]-b[0])};return auActs(D,j,id)}
  const n=id+':A',c=axCompile({...j,variants:null}),a0=far?-.95:-.9;CLIPS[n]=(t,o,r)=>axCore.run(c,t,o,r);
  const ev=[[0,'title'],[t0+Math.min(.5,L*.6),'untitle']];if(!far)ev.push([.02,'snd','dash'],[.02,'dust','A',.7]);
  hits.forEach((h,i)=>{const z=i===hits.length-1;if(u.style==='shot')ev.push([Math.max(.02,h-.26),'orb','A',{life:.22,r:.3}],[Math.max(.03,h-.02),'zap','A','V',{k:4}]);if(u.style==='beam'&&z)ev.push([Math.max(.02,h-.5),'orb','A',{life:.46,r:.5}],[Math.max(.03,h-.03),'beam','A','V',{life:.6}]);ev.push([h,'hit',z?u.p>=85?4:3:2,{}])});
  return{id,tag:[],name:u.n,d:end,hook:Math.max(0,last-.5),A:{c:far?[[t0,n,L*1000,{xf:.06}]]:[[0,'dash',300],[t0,n,L*1000,{xf:.05}]],p:far?[[0,a0,0,0]]:[[0,a0,0,0],[.27,-.02,0,0,'o'],[last+.22,.02,0,0],[end,-.25,0,0]],r:[],v:[],g:far?[]:[[.02,.26,'col']]},
    V:{c:[],p:[[0,1,0,0],[last,1,0,0],[last+.34,1.5,0,0,'o']],r:[],v:[],g:[]},cam:[[0,{at:'M',r:far?4.6:4,yaw:-20,h:.25,to:{yaw:8,r:far?4:3.4}}],[Math.max(.12,last-.05),{at:'V',r:3.1,yaw:32,h:.1,to:{yaw:46}}]],ev:ev.sort((a,b)=>a[0]-b[0])}}
/* the move itself, as every other move is written */
function auMove(u){const m=mk(u.n,u.t,u.p,u.acc,AU_STYLES[u.style][0],u.fx?[[u.fx,AU_FX[u.fx]]]:[],2);delete m.lv;return m}
/* ---------- put in, take out ---------- */
function auDrop(name){const e=auAll.get(name);if(!e)return;auAll.delete(name);for(const M of[auMoves,auScenes,auAttacks])for(const L of M.values()){const i=L.indexOf(e);if(i>=0)L.splice(i,1)}if(e.id){delete STUNTS[e.id];for(const w of'AVC')delete CLIPS[e.id+':'+w]}}
let auN=0;
function auPut(j,src='game'){
  const u=auClean(j.use);if(!u)throw Error('Nothing says how this clip is used.');const key=(src==='mine'?'mine:':'game:')+j.name,J={...j,use:u};axCompile(J);
  if(u.kind==='scene'&&!(J.scene&&J.scene.R>0&&J.scene.H>0&&J.roles&&J.roles.attacker&&J.roles.target))throw Error('This is not an edited scene. Open a scene first, then change it.');
  auDrop(key);const e={key,j:J,who:u.who,mine:src==='mine'};
  if(u.kind==='move'){auHook(u.for);e.c=axCompile(J.roles&&J.roles.attacker?{...J.roles.attacker,name:J.name,cues:J.cues,use:null}:J);/* the blow lands when that movement always lands it */const h=HITP[u.for];e.opt=h>0&&h<1&&J.hit&&J.hit.length?{contact:h}:{};if(e.c.hit!==undefined&&J.hit&&J.hit.length)e.c.hit=J.hit[0];auList(auMoves,u.for).push(e)}
  else{e.id='ax:'+(++auN);const D=u.kind==='scene'?auScene(J,e.id):auAttack(J,e.id);STUNT(e.id,D);auList(u.kind==='scene'?auScenes:auAttacks,u.kind==='scene'?u.of:u.n).push(e)}
  auAll.set(key,e);return e}
/* ---------- where the fights ask ---------- */
{const o=stStart;stStart=function(id,s,opt={}){const L=auScenes.get(id);if(L&&L.length){const e=auPick(L,...auSide(s));if(e){const D=STUNTS[e.id],q={...opt};if(q.from)q.from=D.axWarp(q.from);if(q.until!==undefined)q.until=D.axWarp(q.until);return o(e.id,s,q)}}return o(id,s,opt)}}
const auFilm=(s,m)=>{const L=m&&auAttacks.get(m.n);if(!L||!L.length)return null;const e=auPick(L,...auSide(s));return e?e.id:null};
{const o=stPick;stPick=function(want,s,m,maxd){return want==='super'&&auFilm(s,m)||o(want,s,m,maxd)}}
/* small attacks are not films, unless they are yours */
{const o=stStrike;stStrike=async function(e){
  const s=e.side,m=e.m,id=m&&m.p&&!e.miss&&!isStill.matches&&!(B&&B.skip)&&auFilm(s,m);if(!id)return o(e);
  arena.combo=0;arena.orb=null;arena.flow=null;arena.rear=null;$('acts').replaceChildren();home(s);home(1-s);await stPlay(id,s,{m});if(!B)return true;arena.filmed=1;arena.stop=0;const v=1-s;home(s);const ko=e.res&&actor(v).c.hp<=0;act(v,roleOf(v,'floored'),700,{keep:1});cut('hit',v,{dim:1,again:1});home(v);await T(200);if(B&&!ko){act(v,roleOf(v,'getup'),560);await T(150)}return true}}
/* an edited scene says itself where everybody looks, and nothing else may move its bodies */
{const o=stPlace,q3=[0,0,0];stPlace=function(q){o(q);const F=q.D.axFace;if(!F)return;const mirror=q.n[0]*-q.u[1]+q.n[1]*q.u[0]<0?-1:1;
  for(const w of['A','V','C']){if(!F[w])continue;const s=w==='A'?q.s:w==='V'?q.v:2;if(w==='C'&&!cxAl)continue;const f=Math.atan2(w==='V'?-q.u[0]:q.u[0],w==='V'?-q.u[1]:q.u[1])+(stAt(F[w],q.t,1)||q3)[0]*mirror;q['f'+w]=f;
    if(w==='C')cxAl.face=f;else{if(BW)BW.f[s].face=f;arena.pose[s].sf=f}const R=w==='C'?cxAl.M.m.userData.rig:rigOf(s);if(!R)continue;R.xo=null;const n=q.D[w].ax;if(!R.clip||R.clip.n!==n)R.play(n,q.D.d*1000,{keep:1,xf:.05})}}}
/* what a monster really uses, for the studio's list */
function auUses(sp){
  const c=spawn(SP[sp],20,makeRng('au')),t=monBuild(c).f.torso,R=ROLES[t],out=new Map(),say={l1:'first light',l2:'second light',l3:'third light',bnc:'fourth light, the slam',h:'heavy',launch:'launcher',rush:'from a dash',a1:'first in the air',a2:'second in the air',a3:'third in the air',spike:'slam from the air'},get=r=>{if(CLIPS[r]&&!ROLE_BASE[r])return r;const q=R&&R[r]||ROLE_BASE[r]||r;return CLIPS[q]?q:null},put=(n,w)=>{if(n&&(!out.has(n)||!out.get(n).includes(w)))out.set(n,out.has(n)?out.get(n)+', '+w:w)};
  if(R)for(const k in BW_STYLE)for(const r of BW_STYLE[k])if(say[k])put(get(r),say[k]);for(const n of STRIKES[t]||STRIKES.biped)put(CLIPS[n]?n:null,'strike');
  for(const[r,w]of[['hurtH','hit on the head'],['hurtB','hit in the body'],['launched','sent flying'],['floored','on the floor'],['getup','getting up'],['guard','guard'],['dash','dash']])put(get(r),w);return{body:t,uses:[...out]}}
