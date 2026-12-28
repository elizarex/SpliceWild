/* Chapters. A chapter file calls CHAPTER({id,events:[...]}) and holds nothing but data; this file plays it.
   event: {id, on, at, if, pri, now, do}
     on    road | town | any (a step outside), room (at: rest lab home stadium shop), sleep (a night at a rest house), mark (looking at a landmark)
     if    rib:[from,to]  has:[ids or flags]  not:[...]  pre:1 (only before Cassius Vane has a name)
     now   does not wait its turn; everything else keeps a little distance from the scene before it
     do    steps, in order:
       ['say',who,[lines]]   ['ask',who,[lines],[[choice,[steps]],...]]   ['film',place,light,[shots],{song}]
       ['fight',{n,types,count,d,tier,look,bio,must},[if you win],[if you lose]]   ['give',{coins,ring,...}]   ['rel',who,n]   ['flag',name,value]
       ['snd',name]  ['music',name]  ['toast',text]  ['heal']
   Progress: S.sg={done,flag,rel,mk,T}. An event counts as done when its last step has been played, so a reload in the middle plays it again. */
const SAGA=[],CHAPTER=c=>{for(const e of c.events){e.ch=c.id;SAGA.push(e)}};
const sgS=()=>{const q=S.sg=S.sg&&typeof S.sg==='object'?S.sg:{};for(const k of['done','flag','rel','mk'])if(!q[k]||typeof q[k]!=='object')q[k]={};return q};
const sgHas=k=>{const q=sgS();return !!(q.done[k]||q.flag[k])};

/* ---------- the people ---------- */
const STRANGER='A man in a black coat',ASHN='Ash Calder',ASH_IS=[['she','her','her'],['he','him','his'],['they','them','their']];
const ASH_LOOK=[{long:1,p:{fem:1,age:.28,hair:'bob',smirk:6,kid:0,scar:0}},{p:{fem:0,age:.28,hair:'messy',smirk:6,kid:0,scar:0}},{p:{fem:1,age:.28,hair:'crop',smirk:6,kid:0,scar:0}}];
function sgLooks(){const k=S&&S.sg&&S.sg.flag?clamp(((S.sg.flag.ashis||1)-1)|0,0,2):0;LOOKS.ash={shirt:'#2f8f7a',skin:'#c98d62',hair:'#e0563a',hat:null,pants:'#2a2c40',bag:'#ffcf5a',...ASH_LOOK[k]}}
LOOKS.ash={shirt:'#2f8f7a',skin:'#c98d62',hair:'#e0563a',hat:null,pants:'#2a2c40',bag:'#ffcf5a',...ASH_LOOK[0]};
const SG_WHO={ash:()=>[ASHN,LOOKS.ash],man:()=>[S.vane?VANE:STRANGER,LOOKS.vane],nell:()=>['Nell Marsh, aged eight',LOOKS.sg_nell],inn:()=>['Innkeeper',LOOKS[1]]};
{const o=storyPlaces;storyPlaces=()=>{o();sgLooks()}}
LOOKS.sg_nell=MT_LOOK({shirt:'#d86a5a',hair:'#3a2418',long:1,p:{kid:1,fem:1,age:.05}});
{const o=bdWho;bdWho=w=>SG_WHO[w]?SG_WHO[w]():o(w)}
const SG_CAP=s=>s[0].toUpperCase()+s.slice(1);
/* {he} {him} {his} follow the choice made at the first meeting; {is} {has} {s} keep "they" in step */
const sgTx=l=>{const k=clamp(((sgS().flag.ashis||1)-1)|0,0,2),[a,b,c]=ASH_IS[k],p=k===2;return bdTx(l).map(t=>t.replaceAll('{he}',a).replaceAll('{him}',b).replaceAll('{his}',c).replaceAll('{He}',SG_CAP(a)).replaceAll('{His}',SG_CAP(c)).replaceAll('{is}',p?'are':'is').replaceAll('{has}',p?'have':'has').replaceAll('{does}',p?'do':'does').replaceAll('{was}',p?'were':'was').replaceAll('{s}',p?'':'s').replaceAll('{es}',p?'':'es'))};

/* ---------- things to stand in a picture ---------- */
const SG_RED=[1,.16,.12],SG_PROP={
  /* a ring drawn on the floor, a star with seven points inside it, and two horns on top */
  seal(g,x=0,z=0,r=1.7){g.at(x,.02,z);const p=(i,n,q)=>[Math.sin(i/n*6.283)*q,0,Math.cos(i/n*6.283)*q],o={n:3,s:-1},c=[.62,.07,.05];for(let i=0;i<28;i++){g.limb(p(i,28,r),p(i+1,28,r),.03,.03,'white',c,o);g.limb(p(i,28,r*.86),p(i+1,28,r*.86),.014,.014,'white',c,o)}for(let i=0;i<7;i++)g.limb(p(i,7,r*.86),p(i+3,7,r*.86),.02,.02,'white',c,o);for(const s of[-1,1]){g.limb([s*.2*r,0,-r],[s*.42*r,0,-r*1.2],.03,.03,'white',c,o);g.limb([s*.42*r,0,-r*1.2],[s*.34*r,0,-r*1.45],.03,.01,'white',c,o)}g.at(0,0,0)},
  candles(g,n=7,r=1.7,lit=7,x=0,z=0){for(let i=0;i<n;i++){const a=i/n*6.283,h=.22+(i*37%5)*.05;g.at(x+Math.sin(a)*r,0,z+Math.cos(a)*r);SG_PROP.wax(g,h,i<lit)}g.at(0,0,0)},
  wax(g,h,lit){g.limb([0,0,0],[0,h,0],.055,.045,'white',[.07,.06,.08],{n:7,cap:1});g.ellipsoid(0,.02,0,.1,.03,.1,'white',[.07,.06,.08],{seg:7,ring:3});if(lit)g.ellipsoid(0,h+.08,0,.03,.08,.03,'white',[1.3,.8,.3],{seg:6,ring:4,s:-1})},
  /* somebody in a robe and a goat's face. They do not move, and that is the point */
  robe(g,x,z,o={}){const c=o.c||[.2,.13,.19],y=o.yaw??Math.atan2(-x,-z);g.at(x,0,z,o.k||1,y);g.limb([0,0,0],[0,1.12,0],.42,.2,'fabric',c,{n:9});g.ellipsoid(0,1.28,-.02,.23,.27,.24,'fabric',c,{seg:9,ring:6});for(const s of[-1,1])g.limb([s*.18,1.02,.02],[s*.12,.74,.28],.1,.09,'fabric',mulc(c,1.3),{n:6});
    if(o.gloves)for(const s of[-1,1])g.ellipsoid(s*.09,.72,.33,.055,.05,.07,'fabric',[.85,.12,.12],{seg:6,ring:4});
    if(!o.bare){g.ellipsoid(0,1.27,.17,.13,.2,.1,'white',[.8,.76,.66],{seg:8,ring:6});g.ellipsoid(0,1.15,.26,.075,.09,.1,'white',[.74,.7,.6],{seg:7,ring:4});for(const s of[-1,1]){g.ellipsoid(s*.06,1.32,.25,.024,.03,.02,'white',[.02,.01,.02],{seg:5,ring:3});g.limb([s*.09,1.42,.1],[s*.24,1.62,.02],.045,.032,'white',[.3,.25,.2],{n:6});g.limb([s*.24,1.62,.02],[s*.2,1.82,-.12],.032,.006,'white',[.3,.25,.2],{n:6})}}g.at(0,0,0)},
  seven(g,r=2.5,o={}){for(let i=0;i<7;i++){if((o.skip||[]).includes(i))continue;const a=(i+.5)/7*6.283+.2;SG_PROP.robe(g,Math.sin(a)*r,Math.cos(a)*r-.4,{...o,gloves:i===3,k:i===3?.88:1})}},
  chair(g,x,z,y=0,o={}){const c=o.c||[.34,.22,.15];g.at(x,0,z,1,y);g.box(-.24,.42,-.24,.24,.48,.24,'board',c,{back:1});g.box(-.24,.48,-.26,.24,1.05,-.2,'board',mulc(c,.85),{back:1});for(const a of[-.2,.2])for(const b of[-.2,.2])g.limb([a,0,b],[a,.42,b],.03,.03,'board',c,{n:4});g.at(0,0,0)},
  chairs(g,n=7,r=2,fall=-1){for(let i=0;i<n;i++){const a=i/n*6.283;if(i===fall)continue;SG_PROP.chair(g,Math.sin(a)*r,Math.cos(a)*r-.3,a+PI)}},
  fire(g,x=0,z=0){g.at(x,0,z);for(let i=0;i<5;i++){const a=i*1.257;g.limb([Math.sin(a)*.34,.03,Math.cos(a)*.34],[0,.26,0],.05,.04,'board',[.3,.18,.12],{n:5})}for(const[a,b,h,q]of[[0,0,.52,.15],[.1,.05,.36,.1],[-.1,.04,.4,.1]]){g.limb([a,.1,b],[a*.5,h+.14,b],q,.01,'white',[1.2,.55,.14],{n:6,s:-1});g.limb([a,.1,b+.03],[a*.5,h*.7,b+.03],q*.55,.01,'white',[1.4,1.1,.5],{n:6,s:-1})}g.at(0,0,0)},
  /* the eighth chair is not empty */
  guest(g,x=0,z=-3.4,h=2.9){g.at(x,0,z);g.limb([0,0,0],[0,h*.8,0],1.05,.5,'fabric',[.025,.015,.03],{n:9});g.ellipsoid(0,h*.86,.05,.46,.5,.42,'fabric',[.025,.015,.03],{seg:9,ring:6});for(const s of[-1,1]){g.ellipsoid(s*.17,h*.9,.43,.05,.035,.03,'white',[1.3,.3,.16],{seg:6,ring:4,s:-1});g.limb([s*.3,h*1.0,0],[s*.86,h*1.18,-.05],.12,.09,'white',[.08,.06,.07],{n:6});g.limb([s*.86,h*1.18,-.05],[s*.7,h*1.46,-.1],.09,.01,'white',[.08,.06,.07],{n:6})}g.at(0,0,0)},
  /* two by two, all the way down */
  eyes(g,n=150){const r=makeRng('sgeyes');g.at(0,0,0);g.quad([-4,-.1,-6.45],[4,-.1,-6.45],[4,5.4,-6.45],[-4,5.4,-6.45],'white',[.004,.002,.004],{n:[0,0,1],s:-1});for(let i=0;i<n;i++){const d=r.range(0,1),x=r.range(-1,1)*(1.3+d*1.5),y=r.range(.15,3.2)*(1-d*.25),z=-5.2-d*1.2,s=.05*(1-d*.6)*r.range(.6,1.3),c=r.pick([[1.2,.8,.25],[1.2,.35,.2],[.7,1,.9]]);for(const a of[-1,1])g.ellipsoid(x+a*s*1.7,y,z,s,s*.8,s*.5,'white',c,{seg:5,ring:3,s:-1})}},
  doorway(g){g.at(0,0,0);for(const s of[-1,1])g.box(s*2.0-.24,0,-4.4,s*2.0+.24,3.5,-4,'rock',[.4,.34,.38]);g.box(-2.3,3.4,-4.4,2.3,3.95,-4,'rock',[.4,.34,.38])},
  roof(g){g.at(0,0,0);for(let x=-7;x<7;x++)for(let z=-5;z<4;z++)g.quad([x,.03,z+1],[x+1,.03,z+1],[x+1,.03,z],[x,.03,z],'shingle',mulc([.3,.3,.42],.85+(x*5+z*3&3)*.06),{n:[0,1,0]});for(const[x,z,h]of[[1.9,-2.5,1.5],[-3.1,-3.4,1.1]]){g.box(x-.35,0,z-.3,x+.35,h,z+.3,'brick',[.62,.4,.38],{back:1});g.box(x-.43,h,z-.38,x+.43,h+.14,z+.38,'rock',[.6,.56,.6],{back:1})}for(let i=0;i<9;i++){const x=-7+i*1.7;g.box(x,-.4,-7-(i%3),x+1.5,.7+(i*5%4)*.3,-6-(i%3),'plaster',[.2,.2,.32]);g.quad([x+.5,.3,-5.98-(i%3)],[x+.8,.3,-5.98-(i%3)],[x+.8,.6,-5.98-(i%3)],[x+.5,.6,-5.98-(i%3)],'white',[1,.75,.35],{n:[0,0,1],s:-1})}},
  threads(g,x=0,z=0,h=4){g.at(x,0,z);for(const[a,y]of[[-.3,.75],[.3,.75],[0,1.45],[-.12,.4],[.12,.4]])g.limb([a,y,0],[a*2.2,h,-.6],.011,.011,'white',SG_RED,{n:3,s:-1});g.at(0,0,0)},
  rain(g){const r=makeRng('sgrain');for(let i=0;i<150;i++){const x=r.range(-5,5),y=r.range(.2,4.6),z=r.range(-5,3);g.at(x,y,z);g.limb([0,0,0],[.03,-.34,0],.006,.006,'white',[.6,.68,.85],{n:3,s:-1})}g.at(0,0,0)},
  umbrella(g,x=0,z=0){g.at(x,0,z);g.limb([0,.9,0],[0,2.1,0],.02,.02,'metal',[.2,.2,.24],{n:5});for(let i=0;i<10;i++){const a=i/10*6.283,b=(i+1)/10*6.283;g.tri([0,2.16,0],[Math.sin(a)*.78,1.84,Math.cos(a)*.78],[Math.sin(b)*.78,1.84,Math.cos(b)*.78],'fabric',i%2?[.12,.1,.14]:[.36,.06,.08],{n:[Math.sin(a)*.5,.8,Math.cos(a)*.5]});g.tri([0,2.14,0],[Math.sin(b)*.78,1.82,Math.cos(b)*.78],[Math.sin(a)*.78,1.82,Math.cos(a)*.78],'fabric',[.06,.05,.07],{n:[0,-.6,.6]})}g.at(0,0,0)},
  wall(g){g.at(0,0,0);for(let x=-5;x<5;x++)g.quad([x,0,-3.6],[x+1,0,-3.6],[x+1,3.6,-3.6],[x,3.6,-3.6],'rock',mulc([.3,.27,.32],.85+(x*7%3)*.08),{n:[0,.3,.9]})},
  grave(g,x=0,z=0,y=0){g.at(x,0,z,1,y);g.box(-.34,0,-.09,.34,.74,.09,'rock',[.56,.55,.6],{back:1});g.ellipsoid(0,.74,0,.34,.24,.09,'rock',[.56,.55,.6],{seg:10,ring:5});g.at(0,0,0)}
};
/* a place underground: stone all round, and nothing growing */
const sgCellar=F=>{const g=new Geo();g.at(0,0,0);for(let y=-6;y<6;y++)for(let x=-6;x<6;x++)g.quad([x*1.2,0,y*1.2+1.2],[x*1.2+1.2,0,y*1.2+1.2],[x*1.2+1.2,0,y*1.2],[x*1.2,0,y*1.2],'rock',mulc([.42,.36,.38],.8+h2(x+20,y+20,3)*.3),{n:[0,1,0]});const N=18,p=(i,y,R=6.9)=>{const a=i/N*6.283;return[Math.sin(a)*R,y,Math.cos(a)*R]};for(let i=0;i<N;i++)for(let j=0;j<5;j++){const a=(i+.5)/N*6.283;g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),'brick',mulc([.34,.27,.3],1-j*.15),{n:[-Math.sin(a),.2,-Math.cos(a)]})}for(let i=0;i<N;i++)g.quad(p(i,5),p(i+1,5),[0,6,0],[0,6,0],'rock',[.1,.08,.1],{n:[0,-1,0]});const m=new THREE.Mesh(g.build(),plainMat);m.material.side=THREE.DoubleSide;F.scene.add(m)};
const SG_TINT={dusk:[1,.66,.56],fire:[.24,.24,.46],night:[.3,.32,.52],storm:[.5,.52,.62],rite:[.5,.2,.2]};
const SG_LT={...STL,moon:[[.07,.08,.17],[.42,.42,.58],[.8,.78,.95],7,30],dusk:[[.5,.26,.3],[.4,.32,.42],[1.05,.6,.36],6,32],day:[[.62,.78,.92],[.5,.52,.56],[1,.94,.8],9,40],storm:[[.13,.15,.2],[.28,.3,.38],[.55,.58,.7],5,24],rite:[[.05,.01,.015],[.2,.12,.13],[1.1,.42,.2],4,19],fire:[[.05,.05,.1],[.24,.2,.26],[1.15,.62,.3],4,22]};
/* a shot in a chapter: {c, at, say} as in stFilm, plus pr:[[prop,...args]], wear:{who:face}, talk:[who], up:{who:height}, walk:[who], big:{who:scale} */
const sgShot=s=>({...s,say:s.say?sgTx(s.say)[0]:'',do:(A,F)=>{
  if(s.pr){const g=new Geo();g.at(0,0,0);for(const[k,...a]of s.pr)SG_PROP[k](g,...a);const m=new THREE.Mesh(g.build(),plainMat);m.material.side=THREE.DoubleSide;F.scene.add(m);F.junk.push(m)}
  for(const w in s.wear||{})if(A[w])A[w].m.userData.rig.wear(s.wear[w]);for(const w of s.talk||[])if(A[w])A[w].m.userData.rig.talk=1;for(const w of s.walk||[])if(A[w])A[w].walk=1;for(const w of s.low||[])if(A[w])A[w].m.userData.rig.low=1;for(const w in s.up||{})A[w].g.position.y=s.up[w];for(const w in s.big||{})A[w].m.scale.multiplyScalar(s.big[w])}});
const sgFilm=(bio,light,list,o={})=>(light==='storm'&&snd('thunder'),stFilm)(bio==='cellar'?'gloom':bio,SG_LT[light]||light,list.map(sgShot),{song:o.song,room:bio==='cellar'?sgCellar:null,tint:bio==='gloom'?null:SG_TINT[light],cast:{ash:()=>personModel(LOOKS.ash,6),nell:()=>personModel(LOOKS.sg_nell,7),tansy:()=>personModel(TANSY,6),mom:()=>personModel(LOOKS.mom,3)}});

/* ---------- playing one ---------- */
let sgBusy=0;
/* false if the player walked away from it: then it is not over, and it will come back */
async function sgRun(steps){
  for(const s of steps||[]){const[k,a,b,c]=s;mode='talk';
    if(k==='say'){const[n,l]=bdWho(a);if(room)talkNpc=room.npcs.find(q=>q.n===n)||null;await say(n,sgTx(b),l)}
    else if(k==='ask'){const[n,l]=bdWho(a),i=await say(n,sgTx(b),l,c.map(q=>sgTx(q[0])[0]));if(!await sgRun(c[clamp(i|0,0,c.length-1)][1]))return false}
    else if(k==='film')await sgFilm(a,b,c,s[4]);
    else if(k==='fight'){const won=await sgFight(a);if(won===null)return false;if(!await sgRun(won?b:c))return false}
    else if(k==='give'){const t=[];for(const i in a){if(i==='coins')S.coins+=a[i];else S.bag[i]=(S.bag[i]||0)+a[i];t.push(i==='coins'?`${a[i]} coins`:`${a[i]} × ${ITEMS[i].n}`)}snd('up');toast(`You get ${t.join(', ')}.`,4200)}
    else if(k==='rel')sgS().rel[a]=clamp((sgS().rel[a]||0)+b,-20,99);else if(k==='flag'){sgS().flag[a]=b??1;if(a==='ashis')sgLooks()}
    else if(k==='snd')snd(a);else if(k==='music')music(a);else if(k==='toast')toast(sgTx(a)[0],5200);else if(k==='heal')healAll();else if(k==='wait')await wait(a)}
  return true;
}
/* a fight inside a story: always as many as you brought, never more than count. must: you can try again, or leave it for later */
async function sgFight(o){
  const lv=clamp(Math.max(4,...S.party.map(c=>c.lv))+(o.d??-1),3,50),[n,l]=o.who?bdWho(o.who):[o.n,o.look?LOOKS[o.look]:null],team=()=>themeTeam(o.seed||o.n||o.who,o.types||null,lv,o.tier||0).slice(-Math.max(1,Math.min(o.count||3,S.party.length)));
  for(;;){healAll();mode='talk';const r=await startBattle(S.party,team(),{trainer:1,smart:1,boss:o.must?1:0,noScar:1,foeName:n,look:l,biome:o.bio||(room?'gloom':W.biome(S.x,S.y))});healAll();mode='talk';$('hud').hidden=false;music('auto');if(r.over==='win')return true;if(!o.must)return false;
    const k=await say('',[sgTx(o.lost||'You are sitting down. You do not remember deciding to sit down.')[0]],null,['Get up and try again','Come back later']);if(k!==0)return null}
}
async function sgPlay(e,m){
  if(sgBusy)return true;sgBusy=1;P.path=[];after=null;keys.clear();hold=null;riding=false;mode='talk';let ok=false;
  try{ok=await sgRun(e.do)}finally{sgBusy=0;S.bondT=sgS().T=S.steps;if(ok){sgS().done[e.id]=1;if(m)sgS().mk[m.id]=1}mode='world';$('hud').hidden=false;music('auto');hud();save(true)}
  return true;
}
/* ---------- when ---------- */
const sgReady=()=>S&&S.party&&S.party.length&&!S.end&&!S.omen&&!sgBusy&&!(typeof early==='function'&&early());
const sgIf=(e,n=ribN())=>{const q=e.if||{},[a,b]=q.rib||[0,99];return n>=a&&n<=b&&(q.has||[]).every(sgHas)&&!(q.not||[]).some(sgHas)&&!(q.pre&&S.vane)};
function sgNext(on,at){
  if(!sgReady())return null;const q=sgS(),gap=S.steps-Math.max(q.T??-999,S.bondT??-999);let best=null;
  for(const e of SAGA)if([].concat(e.on).some(o=>on.includes(o))&&!q.done[e.id]&&(!e.at||[].concat(e.at).includes(at))&&(e.now||gap>=(e.gap??90))&&sgIf(e)&&(!best||(e.pri||0)>(best.pri||0)))best=e;
  return best;
}
function sgStep(){
  if(room||S.steps%5||sneaking||!isFree()||nab||roam.some(r=>Math.hypot(r.x-S.x,r.y-S.y)<4))return false;
  const e=sgNext(['any',W.townAt(S.x,S.y)?'town':'road'],null);if(!e)return false;P.path=[];after=null;keys.clear();hold=null;mode='talk';setTimeout(()=>sgPlay(e),240);return true;
}
{const o=bdOutside;bdOutside=()=>sgStep()||o()}
{const e=enterRoom;enterRoom=(b,at)=>{e(b,at);setTimeout(()=>{if(!room||room.b!==b||!isFree())return;const s=sgNext(['room'],b.role==='home'||b.role==='lab'?b.role:b.k);if(s)sgPlay(s)},900)}}
{const o=restHouse;restHouse=async()=>{const k=await o();if(k){const e=sgNext(['sleep'],null);if(e)await sgPlay(e)}return k}}
const Saga={async mark(m){if(sgS().mk[m.id])return false;const e=sgNext(['mark'],m.id);if(!e)return false;await sgPlay(e,m);return true},speed:()=>1};

/* ---------- people you run into at the rest house ---------- */
const ASH_TALK=[
  [['I have had the soup. I have questions about the soup.','You look well. You look as if you slept in a hedge, but well.'],['I told the innkeeper that we were rivals. She gave me a look, and then she gave me two spoons.'],['Mine learned a new trick. It can shut a door. It cannot open one. We have been in there since four.']],
  [['There you are. I was not waiting. I was sitting down in a direction.','Your {lead} has got bigger. So has mine. Neither of us is going to mention it.'],['I walked a bit of the coast road today. I kept turning round to say things to you. You were not there. It was very rude of you.'],['Do you ever do the thing where you save up something funny all day, for one person? No reason. Drink your soup.']],
  [['I kept you a chair. I have had to fight a man with a hat for it.','Tell me one good thing and one bad thing. Then I will tell you mine.'],['I like it here when it rains. Everybody is stuck. Nobody has to be brave until it stops.'],['When this is over I want to go somewhere with no stairs and no ribbons. You can come. You would have to carry the bag.']]];
async function ashChat(){
  const q=sgS(),r=q.rel.ash||0,L=ASH_TALK[r>=9?2:r>=4?1:0],k=q.flag.ashn=((q.flag.ashn||0)+1)%997,love=q.flag.ashlove===1;
  const c=await say(ASHN,sgTx(L[k%L.length]),LOOKS.ash,['Share a bowl of soup','Battle me',love?'Sit close for a while':'What have you heard?','See you out there']);
  if(c===0){const f=S.steps-(q.flag.ashT??-999)>300;if(f){q.flag.ashT=S.steps;q.rel.ash=r+1;healAll()}await say(ASHN,[f?r1(['You take the last bit of bread. I am watching you take it. I am letting it happen.','There. That is dinner. That counts as dinner. Tell your mother that you had dinner.']):'I cannot eat any more soup. I am mostly soup.'],LOOKS.ash)}
  else if(c===1){const w=await sgFight({who:'ash',seed:'ash',types:['Wind','Fire'],tier:Math.min(2,ribN()>>1),d:0});mode='talk';if(w){const n=60+ribN()*40,p=S.steps-(q.flag.ashB??-9999)>400;if(p){q.flag.ashB=S.steps;S.coins+=n}await say(ASHN,[p?`Fine. FINE. Here is ${n} coins. I want it known that I slipped.`:'I am not paying you twice in one day. I have a landlady.'],LOOKS.ash)}else await say(ASHN,['Ha! Do you want a hand up? Take the hand. I am not going to do anything funny with it.'],LOOKS.ash)}
  else if(c===2){if(love){q.rel.ash=r+1;await say('',sgTx([r1(['{He} lean{s} on your shoulder. Your arm goes to sleep. You do not tell {him}.','{He} hold{s} your hand under the table, and complain{s} about the weather to a stranger, as if nothing at all were happening.'])]),null)}else await say(ASHN,sgTx(sgHint()),LOOKS.ash)}
  mode='world';hud();save();
}
{const o=makeRoom;makeRoom=b=>{const R=o(b);if(b.k==='rest'&&S&&S.party.length&&!S.end){const q=sgS(),d=hashStr(b.town+Math.floor(S.steps/500)+S.seed),spot=l=>l.find(([x,y])=>!R.solid[R.I(x,y)]&&!R.npcs.some(n=>n.x===x&&n.y===y)),put=(n,look,act,l)=>{const s=spot(l);if(!s)return;R.npcs.push({id:b.id+'s'+R.npcs.length,x:s[0],y:s[1],dir:0,n,lines:[''],look,hx:s[0],hy:s[1],act});R.solid[R.I(...s)]=1};
  if(q.done['c01.ash']&&d%3)put(ASHN,'ash',ashChat,[[9,5],[7,5],[5,5],[4,6]]);
  else if(!S.vane&&q.done['c01.man']&&d%2)put(STRANGER,'vane',async()=>{await say(STRANGER,sgTx([r1(['Do not mind me. I am only waiting to be told to stand up.','The soup is getting cold. I cannot seem to lift the spoon until it wants me to.']),'(He is not looking at you. He is looking at {lead}. {lead} is pretending to look at the soup.)']),LOOKS.vane);mode='world'},[[11,6],[9,5],[5,5]])}return R}}

/* ---------- the journal, in the bag ---------- */
const sgCandles=()=>[1,2,3,4,5,6].filter(i=>sgS().done['c03.k'+i]).length;
function sgHint(){const q=sgS(),n=sgCandles();if(!q.done['c01.rhyme'])return['Children in town have a skipping rhyme. I do not like it at all. Go and listen.'];if(n<6)return[`${n?`${n} of the seven candles, so far. `:'Seven candles, that old story says. '}Somebody hid them where people go to look at a view. I would look closely at the landmarks.`];return['Six candles. Six names. It is the seventh one that keeps me awake.']}
function storyTab(){
  const q=sgS(),n=sgCandles(),t=[],add=(h,l)=>t.push(el('div.item',el('div',el('b',h),el('small',sgTx(l).join(' ')))));
  if(q.done['c01.ash'])add(ASHN,q.flag.ashlove===1?'You are together. It has not stopped {him} from trying to beat you.':q.flag.ashlove===2?'A friend, and a good one. {He} {is} often at a rest house.':'{He} started on the same day as you, and {has} opinions about it. {He} {is} often at a rest house.');
  if(q.done['c01.man'])add(S.vane?VANE:STRANGER,S.vane?'You know his name now. You do not know who is moving him.':'He turns up wherever you go. He only ever looks at {lead}.');
  if(q.done['c01.rhyme'])add('The seven',n<6?`Seven people sat down in the dark, thirty years ago. You have found ${n} of their candles. Look closely at landmarks to find the others.`:q.done['c03.rite']?'You have seen what they did. Six of them have names. The seventh wore red gloves.':'You have six candles. Take them to bed with you: a night at a rest house may show you what they saw.');
  const next=SAGA.filter(e=>!q.done[e.id]&&e.if&&e.if.rib&&e.if.rib[0]===ribN()+1&&!(e.if.pre&&S.vane)).length;
  return[el('div.list',t.length?t:el('p.tiny','Nothing yet. Walk about. Things happen to people who walk about.')),next&&!S.end?el('p.tiny','More will happen after your next ribbon.'):null];
}
