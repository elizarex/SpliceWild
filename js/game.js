/* Overworld, saving and start-up */
let mode='title';                     /* title | world | battle | talk */
let vw=0,vh=0;
function resize(){vw=innerWidth;vh=innerHeight;sizeGL(vw,vh);sizeView(V,X)}
addEventListener('resize',resize);resize();

/* ---------- saving: this browser first, the player's private cloud copy when signed in ---------- */
const KEY='splicewild.save';let cloud=null,cloudT=0,cloudBusy=false,saveT=0,cloudState='';
const readLocal=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
let localOk=true;
/* what gets saved: indoors, you stand at the door outside */
const snapshot=()=>room?{...S,x:room.ox,y:room.oy}:S;
function save(now){
  if(!S)return;clearTimeout(saveT);
  const f=()=>{S.t=Date.now();const j=JSON.stringify(snapshot());try{localStorage.setItem(KEY,j);localOk=true}catch(e){localOk=false}
    if(cloud&&!cloudBusy&&(now===true||Date.now()-cloudT>20000)){cloudBusy=true;cloudT=Date.now();cloud.set({json:j,t:S.t}).then(()=>cloudState='ok').catch(()=>cloudState='fail').finally(()=>cloudBusy=false)}};
  now===true?f():saveT=setTimeout(f,500);
}
const saveInfo=()=>cloudState==='ok'?'The game saves by itself, in this browser and to your account, so you can pick it up on another device.':localOk?'The game saves by itself in this browser. Copy a save code to move it somewhere else.':'This browser is not letting the game save. Copy a save code before you leave.';
addEventListener('visibilitychange',()=>{if(document.hidden&&S&&mode!=='title'){/* a weapon off the arena floor is not yours to keep */const f=BW&&BW.f[0],c=f&&f.own!==undefined&&f.c,w=c&&c.w;if(c)c.w=f.own||undefined;save(true);if(c)c.w=w}});
async function linkCloud(){
  try{if(!window.claude||!claude.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;
    const ref=db.doc('data/users/'+id+'/save'),snap=await ref.get();const d=snap.exists?snap.data():null,l=readLocal();cloud=ref;cloudState='ok';
    if(d&&d.json&&(!l||d.t>(l.t||0)+1000)&&mode==='title'&&!S){const g=JSON.parse(d.json);try{localStorage.setItem(KEY,d.json)}catch(e){}pending=g;showContinue()}
  }catch(e){cloudState='fail'}
}

/* ---------- title ---------- */
let pending=null,tSpecies=null,tSeed='';
const WORDS=[['mossy','salty','velvet','rusty','sleepy','electric','honey','crooked','lunar','spicy','foggy','golden'],['comet','turnip','lantern','otter','teapot','thunder','pebble','walnut','anchor','cactus','biscuit','meteor']];
const newSeed=()=>live.pick(WORDS[0])+'-'+live.pick(WORDS[1])+'-'+live.int(10,99);
function setTitleSeed(s){tSeed=s;tSpecies=makeSpecies(s||'island')}
function showContinue(){const b=$('btnContinue');b.hidden=!pending;if(pending)b.textContent=`Continue on ${pending.name||'your island'}`}
function toTitle(){if(room){room=null;clearEnts();actScene=worldScene;worldScene.add(glow.mesh,emo.mesh)}glow.list=[];emo.list=[];sneaking=sneakTog=false;S=null;W=null;mode='title';$('hud').hidden=true;$('title').hidden=false;pending=readLocal();showContinue();$('seed').value=newSeed();setTitleSeed($('seed').value)}
$('seed').oninput=e=>setTitleSeed(e.target.value.trim());$('btnDice').onclick=()=>{$('seed').value=newSeed();setTitleSeed($('seed').value)};
$('btnContinue').onclick=()=>{const was=S;try{if(pending)loadGame(pending)}catch(e){S=was;$('titleNote').textContent='That save is damaged and was not opened. It has been left as it is.'}};
let sureNew=false;
$('btnNew').onclick=()=>{if(pending&&!sureNew){sureNew=true;$('btnNew').textContent='Replace your saved island?';setTimeout(()=>{sureNew=false;$('btnNew').textContent='New island'},4000);return}sureNew=false;$('btnNew').textContent='New island';newGame($('seed').value.trim()||newSeed())};

const heightAt_=(x,y)=>W.hgt[y*(WW+1)+x]||0;
function bootWorld(w){
  SP=makeSpecies(S.seed);W=w||makeWorld(S.seed);rlStamp(W);mtStamp(W);pdStamp(W);S.name=W.name;S.v=3;
  /* the coast has moved since this was saved, or a wall has grown where you stood: back to the nearest bed */
  if(S.gen!==WGEN||!(W.dist[W.I(S.x,S.y)]>=0)){const old=(S.gen||0)<2;S.gen=WGEN;if(old||!(W.dist[W.I(S.x,S.y)]>=0)){const t=W.towns.find(t=>t.id===S.rest)||W.towns[0],b=W.buildings.find(b=>b.town===t.id&&b.k==='rest');S.x=b.dx;S.y=b.dy+1}}
  for(const n of W.nests)if(S.beat['nest'+n.id])W.solid[W.I(n.x,n.y)]=0;
  /* one nest for every apex, in its own country where there is one, otherwise as far out as we can manage */
  const rares=SP.filter(s=>s.rar===2&&!s.queen&&!s.titan),near=n=>W.dist[W.I(n.x,n.y+1)],put=new Map();W.nests.sort((a,b)=>near(a)-near(b));
  for(const s of SP.filter(s=>s.rar===3).reverse()){const n=W.nests.filter(n=>!put.has(n)&&n.k===s.home).pop()||W.nests.filter(n=>!put.has(n)).pop();if(n)put.set(n,s)}
  W.nests.forEach((n,i)=>{const r=makeRng(S.seed+'nest'+i);const own=rares.filter(s=>s.home===n.k);n.c=spawn(put.get(n)||(own.length?own[i%own.length]:rares[i%rares.length]),clamp(W.lvAt(n.x,n.y+1)+(put.has(n)?3:2),6,54),r,{special:1});n.c.id=uid()});
  storyPlaces();room=null;placeQuests();Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[],trail:{x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y}});riding=false;fogOpen();resetWilds();camY=heightAt_(S.x,S.y);openWorldScene();$('title').hidden=true;$('hud').hidden=false;mode='world';hud();
  if(typeof thinOut==='function')thinOut();rlDress();
}
/* saves from earlier versions: same monsters, items and island name, on the redrawn map */
function upgrade(d){
  if((d.v||1)>=3)return d;
  /* the big map: people, nests and things on the ground are all new, towns a, b and c keep their names and their doors */
  if(d.v===2){for(const o of[d.beat||{},d.got||{}])for(const k in o)if(/^([rs]\d+$|i\d+$|nest-?\d)/.test(k))delete o[k];Object.assign(d,{v:3,moved:2,fog:'',marks:{}});return d}
  for(const c of[...d.party,...d.box,...d.eggs.map(e=>e.c)])upgradeCreature(c);d.chips.forEach(upgradeMove);
  const re={};for(const k in d.react||{}){const q=pairKey(...k.split('+').map(t=>OLD_TYPE[t]||t));if(REACT[q])re[q]=1}Object.assign(d,{v:3,react:re,seen:{},own:{},beat:{},got:{},swords:[],shops:{},seenIn:{},moved:1});return d;
}
/* treats became soul rings */
function toRings(d){for(const[o,n]of[['treat','ring'],['honey','gring']])if(d.bag[o]!==undefined){d.bag[n]=(d.bag[n]||0)+d.bag[o];delete d.bag[o]}}
function loadGame(d){S=cleanSave(upgrade(gdCopy(d)));toRings(S);U.uSort.value=S.zbuf?0:1;if(S.camD)VW.dist=S.camD;const fresh=!S.rings;S.rings=1;for(const[k,v]of Object.entries({goals:{},swords:[],shops:{},seenIn:{},myth:{},clock:0}))if(S[k]===undefined)S[k]=v;
  const moved=S.moved,grown=!moved&&(S.gen||0)<2;delete S.moved;if(grown){S.fog='';S.marks={};}let w=null;if(moved){w=makeWorld(S.seed);S.x=w.start.x;S.y=w.start.y;S.visited=moved===2?{...S.visited,a:1}:{a:1};S.rest='a';S.gen=WGEN}bootWorld(w);for(const c of everyone())if(c.sp>=0&&SP[c.sp]&&SP[c.sp].nm.join('')==='Skunkadonk'&&!c.mv.some(m=>m.n==='Backdraft')&&!(c.learn||[]).some(l=>l[1]==='Backdraft')&&!c.bd){c.bd=1;const m=baseMove('Backdraft');c.mv.length<4?c.mv.push(m):c.mv[3]=m}if(S.end==='hold'){delete S.made.brutal;S.made.lost=S.made.lost||[];for(const c of everyone())delete c.scars}save(true);
  if(S.story===1&&S.starter!=null&&S.party.length&&!S.end&&!S.vane){
    const pick=S.party.find(c=>c.sp===S.starter);
    if(pick&&S.hatRush&&!room&&mode==='world'){ambush(pick);return}
    if(pick&&!S.hatRush){edStarterKit();hud()}
  }
  if(moved===2)say('Professor Tansy',['Do not panic. The island grew in the night. It is about twenty times the size and it did not ask me.','Your towns are where they were, roughly. Everything past them is new: ten towns, a lighthouse, a mountain with a cough.','Your team is just as you left it. Hold Shift to run. You will want to run.'],TANSY);else if(moved)say('Professor Tansy',['While you were away the island grew. Bigger towns, thirty new kinds of monster, and somebody opened a Game Corner.','Your team is just as you left it. Well, better looking.'],TANSY);
  else if(grown)say('Professor Tansy',['The island moved again. Five new towns, and a mountain in the middle with a shining dome on it. I went to lunch. I was gone an hour.','Eight cities have a stadium. Win seven ribbons, from any seven of them, and climb the stairs.','You are back at your last Rest House. Your team is just as you left it.'],TANSY);
  else if(fresh)say('Professor Tansy',['Treats are out. Soul rings are in! I swapped the ones in your bag, one for one.','Throw a ring over a tired monster and push to close three locks. Every push also fills a red bar. Let that one fill up and it escapes!','Oh, and watch the tall grass. Wild pairs have started nesting. Sneak up quietly and there may be an egg in it for you.'],TANSY)}
async function newGame(seed){
  $('titleNote').textContent='Growing the land. This takes a moment, there is a lot of it.';await new Promise(r=>setTimeout(r,40));const w=makeWorld(seed);$('titleNote').textContent='Every seed grows a different map and different monsters.';
  S={v:3,gen:WGEN,marks:{},fog:'',swords:[],shops:{},seenIn:{},clock:0,seed,x:w.start.x,y:w.start.y,dir:0,party:[],box:[],eggs:[],bag:{},rings:1,chips:[],coins:250,seen:{},own:{},beat:{},got:{},goals:{},visited:{a:1},react:{},myth:{},made:{tamed:0,bred:0,fused:0,moves:0},cup:{n:0,run:null},steps:0,rest:'a'};
  S.story=1;bootWorld(w);mode='talk';$('hud').hidden=true;await opening();
}

/* ---------- heads-up display ---------- */
$('menu').append(...[['Team',teamPanel],['Bag',()=>bagPanel()],['Guide',()=>guidePanel()],['Map',()=>mapPanel()],['Snap',()=>openSnap()],['Options',()=>settingsPanel()]].map(([n,f])=>el('button',{onclick:e=>{e.currentTarget.blur();isFree()&&f()}},n)));
$('goal').onclick=()=>isFree()&&goalsPanel();$('act').onclick=()=>interact();$('sneak').onclick=e=>{e.currentTarget.blur();sneakTog=!sneakTog;sneaking=sneakTog;hud()};
function hud(){
  flushLove();  tlBar();if(!(room&&room.sth))stHint('');
  if(!S||!W)return;$('goal').hidden=!!room;$('sneak').hidden=room?room.k!=='shop':!sneaking&&!!W.townAt(S.x,S.y);$('sneak').classList.toggle('sun',sneaking);
  if(room){$('place').textContent=room.n;$('coins').textContent=`${S.coins} coins`+(room.doors?` · ${mtTime()}`:'')+(room.basket.length?` · basket ${room.basket.length} (${room.basket.reduce((s,q)=>s+q.p,0)} coins)`:'')}else{
  const t=W.townAt(S.x,S.y),b=BIOMES[W.biome(S.x,S.y)];$('place').textContent=t?t.n:b.n[0].toUpperCase()+b.n.slice(1);
  $('coins').textContent=`${S.coins} coins · ${dayName()}`+(t?'':` · wild level ${Math.max(3,W.lvAt(S.x,S.y)-1)} to ${W.lvAt(S.x,S.y)+1}`)}
  if(early()){$('goal').replaceChildren(el('b',"Go to Professor Tansy's lab"),'Purple roof, across the square. Follow the arrow.');return}
  const g=nextGoal();$('goal').replaceChildren(el('b',g?tx(g[1]):'Every goal done'),g?tx(g[2]):'The next Splice Cup is five levels harder.');
}

/* ---------- walking ---------- */
const P={fx:0,fy:0,t:1,sx:0,sy:0,step:0,path:[],trail:null,v:.7,tap:null,ask:0,foot:0};
const DIRS=[[0,1],[-1,0],[1,0],[0,-1]],keys=new Set(),KEYDIR={ArrowDown:0,s:0,S:0,ArrowLeft:1,a:1,A:1,ArrowRight:2,d:2,D:2,ArrowUp:3,w:3,W:3};
let keymap={},hold=null,after=null,sneakTog=false;
const isFree=()=>mode==='world'&&$('sheet').hidden&&$('talk').hidden;
addEventListener('keydown',e=>{
  if(e.target.matches&&e.target.matches('input,textarea')){if(e.key==='Escape'){e.preventDefault();e.target.blur();if(!e.repeat)pnBack()}return}
  if(!$('talk').hidden&&talkNext&&[' ','Enter','e','E'].includes(e.key)&&!e.target.closest('#choices')){e.preventDefault();if(!e.repeat)talkNext();return}
  if(e.key==='Escape'){if(!e.repeat)pnBack();return}
  if(press){if([' ','Enter','x','X','e','E','j','J'].includes(e.key)){e.preventDefault();if(!e.repeat)hitKey('h',e.timeStamp);return}if(['c','C','q','Q','k','K','Shift'].includes(e.key)){e.preventDefault();if(!e.repeat)hitKey('c',e.timeStamp);return}}
  if(e.key==='Shift'&&mode==='world')keys.add('run');
  if(mode==='battle'&&B&&B.wait&&/^[1-4]$/.test(e.key)){const b=$('acts').querySelectorAll('.moves button')[+e.key-1];if(b&&!b.disabled)b.click();return}
  if(!isFree())return;
  if(e.key in KEYDIR){e.preventDefault();if(e.repeat)return;const k=e.key.toLowerCase(),d=camDir(KEYDIR[e.key]);keymap[k]=d;keys.delete(d);keys.add(d);P.tap={d,t:performance.now()};P.path=[];after=null;return}
  if(!e.repeat&&camKey(e)){e.preventDefault();return}
  if([' ','Enter','f','F'].includes(e.key)&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();interact()}
  if(e.key==='c'||e.key==='C'){if(!e.repeat&&(!room||room.k==='shop'||room.sneak)){riding=false;sneakTog=!sneakTog;sneaking=sneakTog;hud()}return}
  if(e.key==='h'||e.key==='H'){if(!e.repeat)hugLead();return}
  if(e.key==='r'||e.key==='R'){if(!e.repeat)toggleRide();return}
  if(e.key==='n'||e.key==='N'){S.nomini=S.nomini?0:1;return}
  const f={m:mapPanel,t:teamPanel,b:()=>bagPanel(),g:()=>guidePanel()}[e.key.toLowerCase()];if(f){e.preventDefault();f()}
});
addEventListener('keyup',e=>{if(e.key==='Shift')keys.delete('run');{const k=e.key.toLowerCase();if(k in keymap){const d=keymap[k];delete keymap[k];if(!Object.values(keymap).includes(d))keys.delete(d)}}});addEventListener('blur',()=>{if(pzKeeps())return;keymap={};keys.clear();hold=null});
const toTile=(px,py)=>{const g=groundPoint(px,py);return{x:Math.floor(g.x),y:Math.floor(g.y)}};
$('battle').addEventListener('pointerdown',e=>{if(press&&!e.target.closest('button'))hitKey('h',e.timeStamp)});
V.addEventListener('pointerdown',e=>{if(press){hitKey('h',e.timeStamp);return}if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();if(!isFree())return;V.setPointerCapture(e.pointerId);hold={x:e.clientX,y:e.clientY,t:performance.now()};const at=toTile(e.clientX,e.clientY),T=P.trail;if(at&&T&&S.party.length&&!room&&P.t>=1&&at.x===Math.round(T.fx)&&at.y===Math.round(T.fy)&&(at.x!==S.x||at.y!==S.y)){hold=null;return banter()}goTo(at)});
V.addEventListener('pointermove',e=>{if(hold){hold.x=e.clientX;hold.y=e.clientY}});
for(const k of['pointerup','pointercancel'])V.addEventListener(k,()=>hold=null);
const solidAt=(x,y)=>{const A=area();return!A.inb(x,y)||room&&mtTramAt(x,y)||!room&&CT.on&&ctCarAt(x,y)||A.solid[A.I(x,y)]||(room&&room.mons.some(m=>!m.pen&&!m.still&&m.x===x&&m.y===y))};
const roomDoor=(x,y)=>{const d=y===0&&room.doors&&room.doors.find(d=>d.x===x);return d?d.b:null};
const doorAt=(x,y)=>room?roomDoor(x,y):nearBy().buildings.find(b=>y===b.dy&&(x===b.dx||b.k==='stadium'&&x===b.dx+1||b.k==='league'&&Math.abs(x-b.dx)<2));
const npcAt=(x,y)=>(room||nearBy()).npcs.find(n=>n.x===x&&n.y===y&&(room||!n.up===!CT.up)),monAt=(x,y)=>room&&room.mons.find(m=>m.x===x&&m.y===y),nestAt=(x,y)=>room?null:nearBy().nests.find(n=>n.x===x&&n.y===y&&!S.beat['nest'+n.id]);
function findPath(tx,ty,near){
  const from=new Map([[W.I(S.x,S.y),-1]]),q=[[S.x,S.y]];let best=null,bd=1e9;
  for(let h=0;h<q.length&&h<5200;h++){const[x,y]=q[h],d=Math.abs(x-tx)+Math.abs(y-ty);if(d<bd){bd=d;best=[x,y]}if(d<=(near?1:0))break;
    for(const[ox,oy]of DIRS){const nx=x+ox,ny=y+oy;if((CT.up&&!room?!ctD(nx,ny):solidAt(nx,ny))||from.has(W.I(nx,ny)))continue;from.set(W.I(nx,ny),W.I(x,y));q.push([nx,ny])}}
  const p=[];let i=W.I(...best);while(i!==-1&&from.get(i)!==-1){p.unshift(i);i=from.get(i)}return{p,d:bd,end:best};
}
function goTo({x,y}){
  after=null;{const n=npcAt(x,y)||npcAt(x,y+1)||room&&monAt(x,y);if(n){n.w=Math.max(n.w||0,4);if(room&&room.crowd&&!n.fixd&&n.go){n.go=null;n.path=null;n.w=6}}}
  if(room){
    /* people in a crowd move, so plan as if they were not there */
    const crowd=room.crowd?room.npcs.filter(n=>!n.fixd):[];for(const n of crowd)room.solid[room.I(n.x,n.y)]=0;try{
    if(y<1&&room.doors){const d=room.doors.slice().sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0];if(d&&Math.abs(d.x-x)<3){const r=findPath(d.x,1);P.path=r.p;const f=()=>{S.dir=3;enter(d.b)};if(r.p.length)after=f;else if(S.x===d.x&&S.y===1)f()}return}
    if(y>room.h){const r=findPath(room.ex,room.h);P.path=r.p;after=()=>{S.dir=0;tryExit()};if(!r.p.length&&P.t>=1){const f=after;after=null;f()}return}
    const f=npcAt(x,y)||monAt(x,y)||npcAt(x,y+1),q=f?null:furnAt(x,y)||furnAt(x,y+1),tx_=f?f.x:q?(furnAt(x,y)?x:x):x,ty_=f?f.y:q?(furnAt(x,y)?y:y+1):y;
    if(f||q){const r=findPath(tx_,ty_,true);P.path=r.p;if(r.d<=1)after=()=>{face(tx_,ty_);interact()};if(!r.p.length&&after&&P.t>=1){const g=after;after=null;g()}return}
    P.path=findPath(x,y).p;return}finally{for(const n of crowd)room.solid[room.I(n.x,n.y)]=1}}
  const b=nearBy().buildings.find(b=>x>=b.x-0&&x<b.x+b.w&&y>=b.y-1&&y<b.y+b.h);
  if(b){const r=findPath(b.dx,b.dy+1);P.path=r.p;if(!r.d)after=()=>{S.dir=3;enter(b)};if(!r.p.length&&after&&P.t>=1){const f=after;after=null;f()}return}
  {const w=nests.find(n=>!n.gone&&n.x===x&&Math.abs(n.y-y)<=0);if(w){const r=findPath(w.x,w.y,true);P.path=r.p;if(r.d<=1)after=()=>reachEgg();if(!r.p.length&&after&&P.t>=1){const f=after;after=null;f()}return}}
  {const q=roam.find(r=>r.sad&&r.x===x&&Math.abs(r.y-y)<=1);if(q){const r=findPath(q.x,q.y,true);P.path=r.p;if(r.d<=1)after=()=>comfort(q);if(!r.p.length&&after&&P.t>=1){const f=after;after=null;f()}return}}
  const n=npcAt(x,y)||nestAt(x,y)||npcAt(x,y+1);
  if(n){const r=findPath(n.x,n.y,true);P.path=r.p;if(r.d<=1)after=()=>{face(n.x,n.y);interact()};if(!r.p.length&&after&&P.t>=1){const f=after;after=null;f()}return}
  P.path=findPath(x,y).p;
}
const face=(x,y)=>{const dx=x-S.x,dy=y-S.y;S.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:1):(dy>0?0:3)};
function tryStep(d,noDoor){
  S.dir=d;const x=S.x+DIRS[d][0],y=S.y+DIRS[d][1];
  if(room&&d===0&&x===room.ex&&y===room.h+1){if(!noDoor||hold)tryExit();return false}
  if(CT.on&&!room?ctStepNo(x,y,d):solidAt(x,y)&&!(mtAside(x,y,noDoor)&&!solidAt(x,y))){if(d===3&&!noDoor&&!CT.up){const b=doorAt(x,y);if(b){keys.clear();hold=null;P.path=[];enter(b);return true}}return false}
  if(storyBlocks(x,y)){P.path=[];after=null;if(!(performance.now()-tryStep.t<3500)){tryStep.t=performance.now();toast('No tall grass, Mom said. The lab first.')}return false}
  const T=P.trail;T.ox=T.x;T.oy=T.y;T.x=S.x;T.y=S.y;P.sx=S.x;P.sy=S.y;S.x=x;S.y=y;if(CT.on&&!room){CT.wasUp=CT.up;ctLevel()}P.t=0;P.tap=null;return true;
}
function arrive(){
  S.steps++;walkLove();if(room&&room.ease)room.ease=0;
  if(room){for(const e of S.eggs)e.steps++;const e=S.eggs.find(e=>e.steps>=e.need);if(e&&!room.basket.length){P.path=[];after=null;keys.clear();hold=null;hatch(e)}return}
  if(storyStep())return;
  journeyStep();const it=nearBy().items.find(i=>i.x===S.x&&i.y===S.y&&!S.got[i.id]);
  if(it){S.got[it.id]=1;snd('up');P.cue=['cheer',900];if(P.trail)P.trail.cue=['joy',1000];if(it.it==='coins'){S.coins+=it.n;toast(`Found ${it.n} coins.`)}else if(it.it==='chip'){S.chips.push(chipOf(baseMove(it.mv)));toast(`Found a move chip: ${it.mv}.`)}else{S.bag[it.it]=(S.bag[it.it]||0)+it.n;toast(`Found ${it.n>1?it.n+' ':'a '}${ITEMS[it.it].n}${it.n>1?'s':''}.`)}save()}
  const t=W.townAt(S.x,S.y);if(t&&!S.visited[t.id]){S.visited[t.id]=1;toast(`Welcome to ${t.n}. You can travel here from the map now.`,4500);checkGoals()}
  for(const e of S.eggs)e.steps++;const e=S.eggs.find(e=>e.steps>=e.need);if(e){P.path=[];after=null;keys.clear();hold=null;hatch(e);return}
  if(S.steps%12===0)save();hud();if(rlFlyer())return;if(bdOutside())return;
  /* trainers look straight ahead */
  for(const n of nearBy().npcs){if(!n.trainer||S.beat[n.id])continue;const[dx,dy]=DIRS[n.dir];for(let k=1;k<=4;k++){const x=n.x+dx*k,y=n.y+dy*k;if(x===S.x&&y===S.y){spotted(n);return}if(solidAt(x,y))break}}
}
function interact(){
  if(isFree()&&P.t<1)P.ask=performance.now();if(!isFree()||P.t<1)return;const x=S.x+DIRS[S.dir][0],y=S.y+DIRS[S.dir][1];let n=npcAt(x,y),ne=nestAt(x,y),b=S.dir===3&&doorAt(x,y);
  if(room){{const b=doorAt(x,y);if(b)return enter(b)}const f=furnAt(x,y),m=monAt(x,y);if(!n&&!m&&!f)n=DIRS.map(([a,b])=>npcAt(S.x+a,S.y+b)).find(Boolean);if(n){face(n.x,n.y);talkNpc=n;return talkTo(n)}if(m)return petMon(m);if(f)return useFurn(f,x,y);if(room.onSpace)return room.onSpace();return}
  if(!n&&!ne&&!b){const q=sadNear();if(q)return comfort(q)}
  if(!n&&!ne&&!b&&nestNear())return reachEgg();
  if(!n&&!ne&&!b)for(const[ox,oy]of DIRS){n=n||npcAt(S.x+ox,S.y+oy);ne=ne||nestAt(S.x+ox,S.y+oy)}
  if(b)return enter(b);if(n){face(n.x,n.y);talkNpc=n;return n.trainer?trainerTalk(n):talkTo(n)}if(ne){face(ne.x,ne.y);return nest(ne)}
  const sg=signNear();if(sg)return lookSign(sg);if(questNear())return questLook();const mk=markNear();return mk?lookMark(mk):banter();
}
/* talk to the monster walking behind you, with nobody else in reach: what it says depends on who it is */
async function banter(){
  const c=S.party[0],T=P.trail;if(!c||c.hp<=0||room||!T)return;const m=monBuild(c),f=m.f,k=f.torso==='queen'?0:personaOf(hashStr(m.key)>>>4,f.eye);
  if(T.fx!==S.x||T.fy!==S.y)S.dir=T.fx>S.x?2:T.fx<S.x?1:T.fy>S.y?0:3;T.cue=[f.torso==='queen'?'preen':'joy',1100];cry(c,'love');emote(emo,T.fx+.5,.9,T.fy+.6,'heart',[1,.32,.5],{size:.24});
  const q=await say(nameOf(c),[dread()>1&&live()<.3+dread()*.14?r1(MON_DARK):k?r1(LINES.monster[k]):quip('queenJoins',c)],c,['Give it a hug','Share a snack','Carry on']);if(q===0)return hugLead();if(q===1)return feedLead();
}
/* people take turns through their sets of lines, the first set first; S.chat remembers how often you have talked */
function linesFor(n){const dk=darkLines(n);if(dk)return dk;const sets=[n.lines,...(n.more||[]).filter(l=>l[0]!==n.lines[0])],C=S.chat=S.chat||{},k=C[n.id]||0;C[n.id]=(k+1)%sets.length;return sets[k%sets.length]}
async function talkTo(n){
  if(n.clerk)return clerkTalk();if(n.act)return n.act();const R=room;n.dir=[3,2,1,0][S.dir];await say(n.n,linesFor(n),LOOKS[n.look]);if(room!==R)return;
  if(n.gift&&!S.got['gift'+room.b.id]){S.got['gift'+room.b.id]=1;const r=makeRng(S.seed+room.b.id+'gift'),it=r.pick(['ring','ring','tonic','tonic','gring','revive','mutagen','catalyst','coins']),k=it==='coins'?r.int(3,8)*10:it==='ring'?3:1;if(it==='coins')S.coins+=k;else S.bag[it]=(S.bag[it]||0)+k;snd('up');await say(n.n,[`Oh, and take this. ${it==='coins'?`${k} coins, found them in the sofa.`:`${k>1?k+' ':'A '}${ITEMS[it].n}${k>1?'s':''}. We have too many.`}`],LOOKS[n.look]);hud();save()}
}
async function petMon(m){if(m.act)return m.act();if(m.wit&&room&&room.lw)return wkWitness(m);if(everyone().includes(m.c)&&giveHug(m.c))hud();m.cue=['joy',1100];cry(m.c,'love');P.cue=['cheer',900];await say(nameOf(m.c),[r1(m.still?['It blinks at you through the glass. A bubble comes out.','It presses one foot to the glass. You press your hand. It takes its foot away.','It turns a slow circle and seems pleased with how that went.','You wave. It waves a different part.']:['It sniffs your hand and decides you are fine.','It leans on your leg with its whole weight.','It shows you a sock. It does not give you the sock.','It makes a sound like a small door closing.','It has brought you a leaf. It would like the leaf back.','It closes its eyes. You are not allowed to stop now.','It smells faintly of toast. There is no toast here.','You scratch behind an ear. It turns out not to be an ear. Everyone is fine with it.','It offers you a paw, then looks at your hand as if you started it.','It sits on your foot. You live here now.','It sneezes, then looks at you for an explanation.'])],m.c);if(!m.still)for(let i=0;i<5;i++)emote(emo,m.fx+.5+(Math.random()-.5)*.6,.8,m.fy+.6,'heart',[1,.32,.5],{size:.22})}
/* pairs: LOST[i] is the same trainer as TAUNT[i], so keep both lists the same length and order */
const TAUNT=['My team has been waiting all morning for someone to walk by.','You there, with the interesting monster. Show me what it does.','I only just taught mine a new move. Hold still.','Nobody passes without a friendly battle. Fairly friendly.','I bred this one myself. Took eleven eggs.','Stop right there. Not you. Your monster. You may also stop.','I have a strategy. It is written on my hand.','My mother packed my lunch and my team. She is very thorough.','I have not lost since breakfast.','Careful. This one bites. Mostly me, but still.','I know every monster on this island by name. What is yours called?','I have been standing in this exact spot for three days. For drama.','We trained in the rain. It was not on purpose.','You look like someone with spare coins.','My monster has never been hit in the face. Let us keep it that way.','I read a whole book about battling. There were diagrams.'];
const LOST=['Back to the ranch for me, then.','That thing you have is not in any book.','Well fought. My lot will sleep tonight.','I need to visit a Fusion Lab.','Eleven eggs. Eleven.','Fine. Carry on. Both of you.','My hand got sweaty.','Please do not tell my mother.','It was a late breakfast.','It bit me on the way back, too.','I will remember that name. I will not enjoy it.','Can I sit down now?','I think mine has a cold.','I looked like someone with spare coins. That was the problem.','It has asked for a mirror. I am stalling.','You were not in the diagrams.'];
async function spotted(n){P.path=[];after=null;keys.clear();hold=null;mode='talk';snd('alert');n.alert=performance.now();n.cue=['surprise',750];P.cue=['startle',650];talkNpc=n;await wait(780);n.cue=['point',900];await trainerTalk(n)}
async function trainerTalk(n){
  const i=hashStr(n.id)%TAUNT.length;
  if(S.beat[n.id]){mode='world';const k=await say(n.n,[LOST[i],r1(['Want a rematch? We have been training.','Again? I changed one thing. I will not say what.','Rematch? My team has been discussing you.'])],LOOKS[n.look],['Not now','Rematch']);if(k!==1)return}
  else await say(n.n,[TAUNT[i]],LOOKS[n.look]);
  if(!S.party.some(c=>c.hp>0)){mode='world';return}
  const re=S.beat[n.id],o=re?{...n,id:n.id+'x'+re,lv:Math.max(n.lv+1,Math.max(...S.party.map(c=>c.lv))-1),size:Math.min(3,n.size+1)}:n;
  const r=await startBattle(S.party,trainerTeam(W,SP,o),{trainer:1,foeName:n.n,look:LOOKS[n.look],biome:W.biome(n.x,n.y),smart:n.lv>8});
  if(await settle(r)){S.beat[n.id]=(re||0)+1;const c=Math.round((40+o.lv*9)*(re?.5:1));S.coins+=c;const m=live.pick(BASE_MOVES);if(!re)S.chips.push(chipOf(m));const tm=r.b.s[1].team,sw=tm[tm.length-1].c.w,win=!re&&sw&&!hasSword(sw);if(win)S.swords.push(sw);toast(`${n.n} pays you ${c} coins${re?'':` and a ${m.n} chip`}${win?`, and hands over a ${SWORDS[sw].n}`:''}.`,5200);hud();save(true)}
}
/* what happens after a fight; true if you won */
async function settle(r){
  mode='world';$('hud').hidden=false;if(r.b&&!r.b.opt.noScar)scarTeam(r.b.s[0].team);hud();
  if(r.over==='lose'){if(room)closeRoom(false);const c=Math.floor(S.coins*.1);S.coins-=c;healAll();const t=W.towns.find(t=>t.id===S.rest)||W.towns[0];const b=W.buildings.find(b=>b.town===t.id&&b.k==='rest');place(b.dx,b.dy+1);save(true);hud();await say('Innkeeper',[`${r1(['You came in carrying everyone. They are rested now.','You were asleep before you reached the bed. Your team tucked you in.','Everyone is mended. One of them ate the soup and the spoon.'])}${c?` You dropped ${c} coins on the way.`:''}`,r1(['New moves help. So does fusing. Or just a few more levels.','Look at what beat you and bring whatever it hates. Everything hates something.','A tonic halfway through a fight is not cheating. I checked. I sell the soup.'])],LOOKS[1]);return false}
  save();return r.over==='win';
}
function place(x,y){if(room)closeRoom(false);riding=false;S.x=x;S.y=y;Object.assign(P,{fx:x,fy:y,t:1,path:[]});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};W.nb=null;fogSee(x,y,3.2);resetWilds();camY=heightAt_(x,y);setMood(W.biome(x,y));streamChunks(999)}
function travel(t){const b=W.buildings.find(b=>b.town===t.id&&b.k==='rest');place(b.dx,b.dy+1);S.dir=0;toast(`You are in ${t.n}.`);hud();save()}
function addMon(c){const inP=S.party.length<4;(inP?S.party:S.box).push(c);if(c.sp>=0)S.own[c.sp]=S.seen[c.sp]=1;S.made.tamed++;return inP}
async function wildFight(c,biome,o={}){
  P.path=[];after=null;keys.clear();hold=null;mode='talk';
  const r=await startBattle(S.party,[].concat(c),{biome,...o});
  if(await settle(r)){const n=Math.round((6+2.5*r.b.a(1).c.lv)*(S.party.some(k=>k.tr.includes('forager'))?1.5:1));S.coins+=n;const bry=live.chance(.3);if(bry)S.bag.berry=(S.bag.berry||0)+1;toast(`You find ${n} coins${bry?' and a Moonberry':''} in the grass.`);armDrop(r.b.a(1).c);hud()}
  if(r.over==='fled')toast('It got away.');if(r.over==='tame'){c=r.b.a(1).c;const inP=addMon(c);cry(c,'love');c.hp=Math.max(c.hp,Math.round(maxHp(c)*.5));const m=isMutant(c)||c.tr.some(t=>TRAITS[t].r);revealPanel('A new friend','var(--teal)',c,m?[isMutant(c)?'a mutation you can see':`the trait ${TRAITS[c.tr.find(t=>TRAITS[t].r)].n}`]:[],inP?`${nameOf(c)} joined your team.`:`Your team is full, so ${nameOf(c)} went to the ranch.`);checkGoals();save(true)}
  return r.over;
}
async function nest(n){
  mode='talk';cry(n.c,'sleep');const k=await say('A nest',[`Something old is curled up in here. ${nameOf(n.c)}, level ${n.c.lv}. It has already noticed you.`],n.c,['Step closer','Leave it']);if(k!==0){mode='world';return}
  if(!S.party.some(c=>c.hp>0)){mode='world';return toast('Nobody on your team can fight right now.')}
  n.c.hp=maxHp(n.c);const o=await wildFight(n.c,n.k);if(o==='tame'){S.beat['nest'+n.id]=1;W.solid[W.I(n.x,n.y)]=0;save(true)}else if(o==='win')toast('It slinks back into its nest. It will be here if you return.');
}

/* people and pets stroll about, inside and out */
function stroll(list,dt,pets){
  const A=area();for(const n of list){
    if(!pets&&n.fx===undefined){n.fx=n.x;n.fy=n.y;n.t=1;n.w=Math.random()*3}
    if(n.t<1){n.t=Math.min(1,n.t+dt*(pets?2:1.7));n.fx=n.sx+(n.x-n.sx)*n.t;n.fy=n.sy+(n.y-n.sy)*n.t;continue}
    if(n.still||!pets&&!n.wander||(n.w-=dt)>0)continue;if(!room&&Math.abs(n.x-S.x)+Math.abs(n.y-S.y)>30)continue;n.w=.5+Math.random()*(pets?2.4:3.6);
    const i=Math.floor(Math.random()*4),[a,b]=DIRS[i],x=n.x+a,y=n.y+b;n.dir=i;if(pets)n.yaw=Math.atan2(a,b);
    if(solidAt(x,y)||x===S.x&&y===S.y||P.trail&&x===P.trail.x&&y===P.trail.y||area().npcs.some(q=>q.x===x&&q.y===y)||pets&&room.mons.some(q=>q.x===x&&q.y===y)||n.pen&&(x<7||y>7||y<2))continue;
    if(!pets&&(Math.abs(x-n.hx)>4||Math.abs(y-n.hy)>4))continue;if(room&&x===room.ex&&y===room.h)continue;if(!room&&(nearBy().buildings.some(q=>q.dx===x&&q.dy+1===y)||!W.townAt(x,y)||W.townAt(x,y).id!==n.town))continue;
    n.sx=n.x;n.sy=n.y;if(!pets){A.solid[A.I(n.x,n.y)]=0;A.solid[A.I(x,y)]=1}n.x=x;n.y=y;n.t=0}
}
/* ---------- frame ---------- */
let last=performance.now();
/* the feet set the time: the sound and the dust go off when a foot comes down, and running quickens the legs instead of skating */
function footfall(dt){
  const e=ents.get('me'),u=e&&e.m.userData,R=u&&u.rig;if(!R)return;
  if(!u.own){u.own=u.tick;let was=null,k=0;u.tick=(t,w)=>{const d=was===null?0:t-was;was=t;k+=w&&d>0&&d<.2&&keys.has('run')&&!sneaking&&!riding?d*.5:0;u.own(t+k,w)}}
  if(P.t>=1||riding){P.foot=null;return}const n=Math.floor((R.t+R.seed%9)*10.5/PI);if(n===P.foot)return;const first=P.foot==null;P.foot=n;if(first||sneaking)return;
  const run=keys.has('run');snd('step');if(isStill.matches||room)return;const x=P.fx+.5-DIRS[S.dir][0]*.16+(n%2?.09:-.09)*(DIRS[S.dir][1]?1:0),z=P.fy+.6-DIRS[S.dir][1]*.16,y=heightAt(x,z);
  for(let i=0;i<(run?3:1);i++)glow.add({x:x+(Math.random()-.5)*.14,y:y+.05,z:z+(Math.random()-.5)*.1,vx:-DIRS[S.dir][0]*(run?.9:.35)+(Math.random()-.5)*.5,vz:-DIRS[S.dir][1]*(run?.9:.35)+(Math.random()-.5)*.4,vy:.3+Math.random()*.25,life:run?.42:.3,size:run?.2:.13,grow:.35,cell:'puff',col:[.3,.28,.24]});
}
function update(dt){
  const T=P.trail,held=[...keys].filter(k=>k!=='sneak'&&k!=='run'),want=isFree()&&held.length?held[held.length-1]:-1,glide=()=>{const u=P.t;P.fx=P.sx+(S.x-P.sx)*u;P.fy=P.sy+(S.y-P.sy)*u;T.fx=T.ox+(T.x-T.ox)*u;T.fy=T.oy+(T.y-T.oy)*u};
  /* turning round does not wait for the end of the tile: walk back the way you came */
  if(P.t<1&&want>=0&&want===3-S.dir&&S.x-P.sx===DIRS[S.dir][0]&&S.y-P.sy===DIRS[S.dir][1]&&!solidAt(P.sx,P.sy)&&!P.path.length){[S.x,P.sx]=[P.sx,S.x];[S.y,P.sy]=[P.sy,S.y];[T.x,T.ox]=[T.ox,T.x];[T.y,T.oy]=[T.oy,T.y];P.t=1-P.t;S.dir=want;P.v=.7;P.tap=null}
  /* quick off the mark, a short ease at the end, and corners are taken a little faster */
  const more=want>=0||hold||P.path.length||P.tap&&performance.now()-P.tap.t<240,turn=P.t<1&&want>=0&&want!==S.dir&&want!==3-S.dir;P.v+=((turn?1.5:more||P.t<.55?1:.62)-P.v)*(1-Math.exp(-dt*24));
  let over=0;if(P.t<1){const v=walkSpeed()*P.v,t1=P.t+dt*v;if(t1>1)over=Math.min(.6,t1-1);P.t=Math.min(1,t1);glide();P.step+=dt*3.2;if(P.t>=1){arrive();if(!P.path.length&&after&&isFree()){const f=after;after=null;f()}}}
  if(P.t>=1&&isFree()){
    const ks=[...keys].filter(k=>k!=='sneak'&&k!=='run'),tap=P.tap,ask=P.ask;P.ask=0;
    if(ask&&!ks.length&&performance.now()-ask<300)interact();
    else if(ks.length)tryStep(ks[ks.length-1]);
    else if(tap&&performance.now()-tap.t<240){P.tap=null;P.path=[];after=null;tryStep(tap.d)}
    else if(hold&&performance.now()-hold.t>260){P.path=[];after=null;const g=groundPoint(hold.x,hold.y),dx=g.x-P.fx-.5,dy=g.y-P.fy-.5;if(Math.max(Math.abs(dx),Math.abs(dy))>.6){const h=dx>0?2:1,v=dy>0?0:3,o=Math.abs(dx)>Math.abs(dy)?[h,v]:[v,h];if(!tryStep(o[0],true)&&Math.min(Math.abs(dx),Math.abs(dy))>.5)tryStep(o[1],true)}}
    else if(P.path.length){const i=P.path.shift(),x=i%WW,y=(i/WW)|0;const d=DIRS.findIndex(d=>S.x+d[0]===x&&S.y+d[1]===y);if(d<0)P.path=[];else if(!tryStep(d,true)){if(room&&room.crowd)mtHeld(i);else P.path=[]}}
    if(P.t>=1){P.step=0;P.v=.7}else if(P.t===0){P.t=over||Math.min(.5,dt*walkSpeed()*P.v);glide()}
  }
  footfall(dt);
  if(isFree()){if(room){if(room.clerk||room.sneak)sneaking=keys.has('sneak')||sneakTog;stroll(room.npcs,dt);stroll(room.mons,dt,true);updateClerk(dt)}else{sneaking=keys.has('sneak')||sneakTog;stroll(nearBy().npcs,dt);questTick(dt);if(isFree())updateRoam(dt)}}
}
function actButton(){
  const near=isFree()&&P.t>=1&&(DIRS.some(([a,b])=>npcAt(S.x+a,S.y+b)||nestAt(S.x+a,S.y+b))?'Talk':sadNear()?'Comfort':nestNear()?(nab?null:'Take egg'):doorAt(S.x,S.y-1)?'Enter':room&&S.x===room.ex&&S.y===room.h?'Leave':room&&(furnAt(S.x+DIRS[S.dir][0],S.y+DIRS[S.dir][1])||monAt(S.x+DIRS[S.dir][0],S.y+DIRS[S.dir][1]))||questNear()||markNear()?'Look':signNear()?'Read':null),A=$('act');
  if(!!near===A.hidden)A.hidden=!near;if(near&&A.textContent!==near)A.textContent=near;
}
$('act').onclick=()=>{const b=doorAt(S.x,S.y-1);if(b&&$('act').textContent==='Enter')enter(b);else if($('act').textContent==='Leave')tryExit();else interact()};
function frame(now){
  /* the animation studio covers everything: the world waits, and the studio gets the whole machine */
  if(bpPaused()||document.getElementById('axStudio')){requestAnimationFrame(frame);return}
  now-=bpOffset();
  const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  try{musicTick()}catch(e){if(!frame.merr){frame.merr=1;console.error(e)}}
  theme();try{if(rl)drawRally(now,dt);else if(film)drawFilm(now);else if(mode==='title')drawTitle(now,dt);else if(arena.on)drawArena(now,dt);else if(W){update(dt);if(arena.on||!W)return;room?drawRoom(now,dt):drawWorld(now,dt);actButton();drawMini(now)}}catch(e){if(!frame.err){frame.err=1;console.error(e)}}
  finally{requestAnimationFrame(frame)}
}
/* this one is for keyboards and mice */
const pcOnly=()=>matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches;
function start(d){
  if(pcOnly()){document.body.replaceChildren(el('div',{id:'pconly'},el('h1','Splicewild'),el('p','This is a PC game. Open it on a computer with a keyboard and mouse.'),el('p.tiny','Your monsters will wait. Most of them are asleep anyway.')));return}
  if(!R3){$('title').classList.add('nogl');$('titleNote').textContent='This game draws in 3D and your browser has WebGL turned off. Turn on hardware acceleration, or try another browser.';$('btnNew').disabled=true;return}
  toTitle();linkCloud();if(d&&d.resume&&pending)loadGame(pending);
  requestAnimationFrame(frame);if(document.fonts&&document.fonts.load)document.fonts.load('20px "Chakra Petch"').catch(()=>{});
}
try{window.claude?.hot?.snapshot(()=>({resume:!!S}))}catch(e){}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
