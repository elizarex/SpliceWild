/* Where the player comes from: a house, a mom, a dad, and a very close call outside the professor's lab.
   S.story: 1 on the way to the lab, 2 rescued with a first monster. Saves from before this file count as 2. */
LOOKS.mom={shirt:'#e8788a',skin:'#e8b083',hair:'#5a2f3a',hat:null,pants:'#4a4a78',bag:'#e8788a',long:1,apron:'#fff3da'};
LOOKS.dad={shirt:'#5a86b8',skin:'#dba577',hair:'#3d2233',hat:null,pants:'#5b4636',bag:'#5a86b8',beard:1};
LOOKS.prof=TANSY;
const HOME_ID='ahouse5_6',LAB_ID='ahouse3_-9',MOM='Mom',DAD='Dad';
const storyB=role=>W.buildings.find(b=>b.role===role),early=()=>S&&S.story===1&&!S.party.length;
/* two of the first town's houses get new owners; the map itself does not change */
function storyPlaces(){for(const b of W.buildings)if(b.id===HOME_ID)b.role='home';else if(b.id===LAB_ID)b.role='lab';if(!S.story)S.story=S.party.length?2:1;if(!S.party.length&&!S.box.length)S.story=1;storyCast=[];sceneZoom=zoomK=0}
const roleName=b=>b.role==='home'?'Home':b.role==='lab'?"Professor Tansy's Lab":null;

/* ---------- inside ---------- */
function homeRoom(R,put,who,pet,r){
  Object.assign(R,{w:12,h:8,ex:6,n:'Home',wall:[.98,.9,.72],floor:'plank',fc:[1,.95,.88],theme:'home'});
  put('window',2,1);put('window',11,1);put('painting',5,1);put('fireplace',6,1,2,1);put('books',3,1,2,1);put('stove',9,1);put('sink',10,1);put('fridge',12,1,1,1,{c:[1,.84,.55]});
  put('bed',1,2,1,2,{c:[1,.78,.24],mine:1});put('wardrobe',1,1);put('lamp',1,4);put('rug',5,3,3,2,{c:[.85,.42,.34]});put('sofa',5,6,2,1,{c:[.36,.56,.74],ry:PI});put('tv',4,4,1,1);put('table',9,4,2,1);put('chair',9,5,1,1,{ry:PI});put('chair',10,5,1,1,{ry:PI});put('plant',12,8);put('crate',1,8);put('easel',12,4);
  who(9,3,MOM,[''],{look:'mom',act:momTalk});who(4,6,DAD,[''],{look:'dad',act:dadTalk,wander:1});
}
function labRoom(R,put,who,pet,r){
  Object.assign(R,{w:12,h:8,ex:6,n:"Professor Tansy's Lab",wall:[.8,.84,.98],floor:'tile',fc:[.92,.94,1],theme:'lab'});
  put('window',2,1);put('window',11,1);put('books',3,1,2,1);put('books',5,1,2,1);put('desk',8,1,2,1);put('cauldron',11,2);put('table',2,4,2,1);put('table',9,5,2,1);put('plant',1,8);put('plant',12,8);put('crate',12,1);put('barrel',12,6);put('rug',5,4,3,2,{c:[.5,.36,.8]});put('lamp',1,1);
  if(S.story!==1)who(6,3,'Professor Tansy',[''],{look:'prof',act:labTalk});
  const st=starterSet();for(const[i,c]of st.entries())if(!S.starter||c.sp!==S.starter)pet({...c,id:'lab'+i},[3,9,8][i],[6,3,7][i]);
}
const cap=s=>s[0].toUpperCase()+s.slice(1);
async function momTalk(){
  const L=S.party[0],heal=()=>{healAll();S.rest='a';snd('heal');save()};
  if(early())return say(MOM,['The professor is waiting for you. Purple roof, other side of the square.','Straight there. No tall grass. I mean it.'],LOOKS.mom);
  if(!S.got.momHug){S.got.momHug=1;P.cue=['startle',500];
    await say(MOM,['You were WHAT? Outside the LAB? In your GOOD SHOES?',`And this is ${nameOf(L)}. You saved my child. You may sleep on the sofa. Not the good side.`,'Here. Tonics, and a sandwich. The sandwich is for you.'],LOOKS.mom);S.bag.tonic=(S.bag.tonic||0)+3;heal();toast('Mom gives you 3 Tonics. Everyone feels better.');return hud()}
  if(S.cup.n&&!S.got.momCup){S.got.momCup=1;S.bag.mutagen=(S.bag.mutagen||0)+1;save();return say(MOM,['Champion! I told the whole street. I told the street over from the street.','Your father cried. He says it was the onions. We had toast.','I found this in your pocket when I did the wash. It hums. Take it away.'],LOOKS.mom)}
  if(S.eggs.length&&!S.got.momEgg){S.got.momEgg=1;save();return say(MOM,['Is that an egg? Are you keeping it warm? Give it here a moment.','There. Now it knows somebody.'],LOOKS.mom)}
  const hurt=S.party.some(c=>c.hp<maxHp(c));
  const k=await say(MOM,[r1(hurt?['Look at the state of you all. Sit.',`${nameOf(L)} is limping. You are pretending not to be. Sit down, both of you.`]:['You are home! Have you eaten? That was not a question.','I kept your room as it was. I did find eleven socks. None of them know each other.','I worry the normal amount. The normal amount is all day.',`${nameOf(L)} has grown. You have grown. I would like it to stop.`,'If you fuse something, wash your hands after.'])],LOOKS.mom,['Rest a while','Just saying hello']);
  if(k===0){heal();await say(MOM,[r1(['There. Fed, rested and brushed. I did the monsters too.','Off you go. Scarf. SCARF.','Everyone is well again. Come back before you need to, for once.'])],LOOKS.mom);hud()}
}
async function dadTalk(){
  if(early())return say(DAD,['Your first monster! I was your age when I got mine. It got me, really.','Tansy keeps them in her hat. Do not ask about the hat.'],LOOKS.dad);
  if(!S.got.dadCoins){S.got.dadCoins=1;S.coins+=100;snd('up');await say(DAD,['Attacked? By a wild one? Right by the lab?','And you stood your ground. Or froze. From behind they look the same.','Here is 100 coins. Do not tell your mother. She gave me 50 of it to give you.'],LOOKS.dad);hud();return save()}
  if(S.swords.length+everyone().filter(c=>c.w).length&&!S.got.dadSword){S.got.dadSword=1;save();return say(DAD,['Is that a SWORD? For a MONSTER?','...Can I hold it.'],LOOKS.dad)}
  if(S.made.fused&&!S.got.dadFuse){S.got.dadFuse=1;save();return say(DAD,['So the legs are from one and the face is from the other.','That is how your mother describes you.'],LOOKS.dad)}
  if(S.made.stolen&&!S.got.dadEgg){S.got.dadEgg=1;save();return say(DAD,['You sneaked an egg out from under two of them? Your grandmother did that.','She had to move towns.'],LOOKS.dad)}
  return say(DAD,[r1(['I am painting the plant. It keeps moving. I think it is shy.','A tired soul pushes back less. That is about rings. It is also about Sundays.','I fixed the lamp. It was not broken before, so that took some doing.','When the red bar fills, stop pushing. This has also saved my marriage.','In my day we had one type. It was Normie. We were grateful.','I am not napping. I am guarding the sofa.'])],LOOKS.dad);
}
async function labTalk(){
  const seen=Object.keys(S.own).length,L=S.party[0];
  if(!S.got.labThanks){S.got.labThanks=1;save();return say('Professor Tansy',['Welcome to the lab! Mind the cauldron. It is soup. It was not always soup.',`${W.name} grows a new coastline whenever I finish a map. Over a hundred kinds of monster, and a few that expect a curtsy.`,'Breed two and you get something new. Fuse five and you get something nobody has seen. Bring me stories.'],TANSY)}
  for(const[n,k,it,q]of[[10,'lab10','gring',3],[25,'lab25','catalyst',2],[45,'lab45','mutagen',3]])if(seen>=n&&!S.got[k]){S.got[k]=1;S.bag[it]=(S.bag[it]||0)+q;snd('up');save();return say('Professor Tansy',[`${seen} kinds! I have only got ${seen-1}, and one of those was a cushion.`,`Take ${q} ${ITEMS[it].n}s. Purely for science. And because I am showing off.`],TANSY)}
  const nx=[10,25,45].find(n=>seen<n);
  return say('Professor Tansy',[r1([`You have sealed ${seen} kinds.${nx?` Show me ${nx} and I will find you something nice.`:' I have nothing left to teach you. I will keep talking anyway.'}`,`${nameOf(L)} still has a bit of hat in its teeth. I consider it a gift.`,'A queen can turn a whole meadow on you. Be polite, or be quiet. Quiet is better.','The one that attacked you? I went back and looked. It left a very rude footprint.'])],TANSY);
}
const starterSet=()=>['Grass','Fire','Water'].map(t=>SP.find(s=>s.rar===1&&s.types[0]===t)).map((s,i)=>spawn(s,6,makeRng(S.seed+'st'+i)));

/* ---------- the opening ---------- */
let storyCast=[],sceneZoom=0,zoomK=0;
function stepInside(b){room=makeRoom(b);room.ox=b.dx;room.oy=b.dy+1;clearEnts();glow.list=[];emo.list=[];actScene=roomScene;buildRoomScene(room);S.x=room.ex;S.y=room.h;S.dir=3;Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});P.trail={x:S.x,y:S.y,fx:S.x,fy:S.y,ox:S.x,oy:S.y};sneaking=false}
async function opening(){
  const h=storyB('home'),fam=window.SKIP_INTRO;if(!h||fam)return meetProfessor();
  stepInside(h);S.x=2;S.y=3;S.dir=0;Object.assign(P,{fx:2,fy:3});P.trail={x:2,y:3,fx:2,fy:3,ox:2,oy:3};hud();$('hud').hidden=false;mode='talk';const mom=room.npcs[0],dad=room.npcs[1];P.cue=['yawn',1800];await wait(isStill.matches?100:900);talkNpc=mom;
  const k=await say(MOM,['Up! Up, up, up. It is the big day and you are wearing it asleep.'],LOOKS.mom,['Get up','Skip to the lab']);if(k===1){closeRoom(false);place(h.dx,h.dy+1);return meetProfessor()}
  P.cue=['startle',500];snd('alert');mom.cue=['wave',1100];await say(MOM,['Professor Tansy has a monster for you. Your first! She sent a letter. The letter was chewed, so we know it is real.','Her lab is across the square. Purple roof.'],LOOKS.mom);
  dad.cue=['cheer',1300];talkNpc=dad;await say(DAD,['Over a hundred kinds out there! One of them ate my hat in the spring. I hope you get that one.','I would like the hat back.'],LOOKS.dad);
  talkNpc=mom;mom.cue=['point',900];await say(MOM,['Straight there. No tall grass, no strangers, no stopping to pet anything with more than two rows of teeth.','And be home for supper. I love you. Tuck your shirt in.'],LOOKS.mom);
  mode='world';hud();save(true);toast("Head for the purple roof: Professor Tansy's lab.",5000);
}
/* walking about before you have a monster of your own */
function storyStep(){
  if(!early()||room)return false;const l=storyB('lab');if(!l)return false;
  /* wait for a spot with room for something large to charge, but never let them reach the door */
  const d=Math.abs(S.x-l.dx)+Math.abs(S.y-l.dy-1);if(d<=1||d<=6&&runRoom(l).n>=4){ambush();return true}return false;
}
const storyBlocks=(x,y)=>early()&&!room&&!W.townAt(x,y);
/* a cast member moves from tile to tile, or leaps */
function glide(a,x,y,ms,hop=0){a.yaw=Math.atan2(x-a.fx+.001,y-a.fy);a.walk=1;const x0=a.fx,y0=a.fy;return new Promise(r=>{const t0=performance.now(),k=()=>{const q=Math.min(1,(performance.now()-t0)/ms);a.fx=x0+(x-x0)*q;a.fy=y0+(y-y0)*q;a.lift=Math.sin(q*3.1416)*hop;if(q<1)requestAnimationFrame(k);else{a.walk=0;a.lift=0;r()}};k()})}
const faceTo=(a,x,y)=>{a.yaw=Math.atan2(x-a.fx+.001,y-a.fy)};
function puffAt(x,y,n=8){if(isStill.matches)return;const h=heightAt(x+.5,y+.5);for(let i=0;i<n;i++){const a=i/n*6.283;emo.add({x:x+.5+Math.sin(a)*.3,y:h+.15,z:y+.6+Math.cos(a)*.2,vx:Math.sin(a)*1.6,vz:Math.cos(a),vy:.4,life:.45,size:.34,cell:'puff',col:[.95,.94,.88]})}}
/* a clear line of tiles away from the player, for things to charge along */
function runway(x,y,not){let best=null;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){if(not&&a===not[0]&&b===not[1])continue;let n=0;while(n<7&&!solidAt(x+a*(n+1),y+b*(n+1)))n++;if(!best||n>best.n)best={a,b,n}}return best}
const runRoom=l=>runway(S.x,S.y,Math.abs(l.dx-S.x)>Math.abs(l.dy+1-S.y)?[Math.sign(l.dx-S.x),0]:[0,-1]);
async function ambush(){
  if(S.story!==1||mode!=='world')return;P.path=[];after=null;keys.clear();hold=null;mode='talk';$('hud').hidden=true;$('toasts').replaceChildren();await wait(180);
  const l=storyB('lab'),R=runRoom(l),n=Math.max(1,R.n),X=S.x,Y=S.y;
  const pool=SP.filter(s=>s.rar===0&&['quad','brute','biped','anthro'].includes(s.ph.torso)&&!s.queen),sp=pool.find(s=>s.ph.torso==='brute')||pool.find(s=>s.types[0]==='Normie')||pool[0]||SP[0],c=spawn(sp,4,makeRng(S.seed+'ambush'));c.b={...c.b,hp:Math.round(c.b.hp*.8)};c.hp=maxHp(c);
  sceneZoom=1;const M={id:'foe',m:c,fx:X+R.a*n,fy:Y+R.b*n,scale:1.35,yaw:0};storyCast=[M];
  S.dir=R.a?(R.a>0?2:1):R.b>0?0:3;cry(c,'angry',{vol:.6});P.cue=['look',700];await wait(650);await say('Something behind you',['It breathes in. It takes a very long time to breathe in.'],null);
  P.cue=['startle',700];snd('alert');M.cue=['roar',900];cry(c,'angry');await wait(800);
  await glide(M,X+R.a*1.15,Y+R.b*1.15,190*n+80);puffAt(M.fx,M.fy);snd('thud');P.cue=['stumble',1500];if(!isStill.matches)camKick=.35;await wait(500);M.cue=['roar',1100];cry(c,'call');await wait(600);
  await say('You',['No monster. No sword. One clean shirt, tucked in.','This is it. Eaten outside a laboratory, on time for once.'],HERO);
  M.cue=['overhead',1500];cry(c,'angry');await wait(480);
  /* the door bangs open */
  const T={id:'prof',l:TANSY,fx:l.dx,fy:l.dy+1,yaw:0};storyCast.push(T);snd('door');snd('alert');T.cue=['point',700];const sx=X+R.a*.75,sy=Y+R.b*.75;
  const L1=say('Professor Tansy',['NOT ON MY DOORSTEP!'],TANSY);await glide(T,X-R.a*.1+(R.b?.85:0),Y-R.b*.1+(R.a?.85:0),360,.35);await glide(T,sx,sy,130);puffAt(T.fx,T.fy,10);T.cue=['kick',420];
  snd('boom');M.cue=['knock',1100];cry(c,'hurt');if(!isStill.matches)camKick=.5;const bx=Math.min(n,4);await glide(M,X+R.a*bx,Y+R.b*bx,420,1.1);puffAt(M.fx,M.fy,12);snd('thud');M.cue=['stumble',1500];M.yaw=Math.atan2(X-M.fx,Y-M.fy+.001);await L1;
  T.cue=['facepalm',1100];faceTo(T,X,Y);S.dir=R.a?(R.a>0?2:1):R.b>0?0:3;P.cue=['gasp',900];mode='talk';
  await say('Professor Tansy',['Are you bitten? Chewed? Lightly licked?','You are the one from across the square! You are early. Nobody is ever early. It threw me.',"I left my own monsters inside, and that one is getting up. There are three asleep in my hat. Take one. Quickly, dear."],TANSY);
  S.hatRush=1;const pick=await chooseStarter();T.cue=['cheer',1000];
  await say('Professor Tansy',[`${nameOf(pick)}! Good. It bites. Today that is a feature.`,'A big square closes in on a small one. Hit when they meet, and keep hitting. That is the whole secret.','Go on. I will be right behind you. Well behind you.'],TANSY);
  M.cue=['roar',900];cry(c,'angry');await glide(M,X+R.a*1.6,Y+R.b*1.6,420);
  let won=false,tries=0;while(!won){
    c.hp=Math.max(1,Math.round(maxHp(c)*(tries?.6:1)));pick.hp=maxHp(pick);const r=await startBattle(S.party,[c],{biome:'meadow',story:1});won=r.over==='win';tries++;mode='talk';
    if(!won){pick.hp=maxHp(pick);await say('Professor Tansy',['Up, up! It is only winded, and so are you. I have rubbed something on it. Do not ask what.','Again. Watch the squares. Hit when they meet.'],TANSY)}}
  M.cue=['startle',500];cry(c,'faint',{vol:.6});await glide(M,X+R.a*Math.max(3,n),Y+R.b*Math.max(3,n),620,.3);puffAt(M.fx,M.fy);storyCast=storyCast.filter(q=>q!==M);snd('win');P.cue=['cheer',1500];T.cue=['dance',1800];
  S.story=2;pick.hp=maxHp(pick);save(true);await wait(700);
  await say('Professor Tansy',[`It ran! From YOU! And from ${nameOf(pick)}, but I am giving you half.`,'Keep it. Anyone who sticks with you through that has already decided.','Take these too. Soul rings and tonics. Wear a wild one down, throw a ring, push three locks shut. Too fast and the red bar fills.'],TANSY);
  S.bag.ring=(S.bag.ring||0)+8;S.bag.tonic=(S.bag.tonic||0)+3;snd('up');toast('You get 8 Soul Rings and 3 Tonics.');await say('Professor Tansy',['Come by the lab whenever you like. And go and see your mother. News travels fast here and she is faster.'],TANSY);
  await glide(T,l.dx,l.dy+1,620);snd('door');storyCast=[];sceneZoom=0;mode='world';$('hud').hidden=false;hud();checkGoals();save(true);
}
function chooseStarter(){return new Promise(res=>{
  const st=starterSet(),done=c=>{S.party=[c];S.starter=c.sp;S.own[c.sp]=S.seen[c.sp]=1;$('sheet').hidden=true;$('pbody').replaceChildren();snd('up');cry(c,'love');save(true);res(c)};
  openPanel('Choose your first monster','var(--sun)',()=>[el('div.grid',{style:'grid-template-columns:repeat(3,minmax(0,1fr))'},st.map(c=>{const b=monPick(c,{on:()=>done(c)});b.querySelector('canvas').style.maxWidth='192px';b.append(el('p.tiny',{style:'margin-top:6px'},c.mv.map(m=>m.n).join(', ')),el('div',{style:'margin-top:6px'},c.tr.map(traitTag)));return b})),el('p.tiny',{style:'margin-top:12px'},'The other two kinds live out in the wild, so you can still find them.')]);$('pclose').hidden=true;
})}
/* the short way in, for anyone who has been here before */
async function meetProfessor(){
  mode='talk';$('hud').hidden=true;await say('Professor Tansy',[`You made it to ${W.name}! Nobody has mapped this island. It grows a new one every time somebody asks.`,'Three monsters have been sleeping in my hat. One should go with you.'],TANSY);
  const c=await chooseStarter();S.story=2;S.bag.ring=(S.bag.ring||0)+8;S.bag.tonic=(S.bag.tonic||0)+3;
  await say('Professor Tansy',[`${nameOf(c)}! A fine choice. It has been chewing the brim anyway.`,'Soul rings and tonics, for the tall grass. Wear one down, throw a ring, push three locks shut. Too fast and the red bar fills.','In a fight, a big square closes in on a small one. Hit when they meet, and keep hitting. That is the whole secret.'],TANSY);mode='world';$('hud').hidden=false;hud();save(true);
}

/* ---------- drawing ---------- */
let camKick=0;
/* the camera leans in for the scene: k 0 is the usual view, 1 is close and low */
function storyCam(px,pz,dt){zoomK+=(sceneZoom-zoomK)*Math.min(1,dt*3.2);if(zoomK<.01){if(camKick>.01){cam3.position.x+=(Math.random()-.5)*camKick;cam3.position.y+=(Math.random()-.5)*camKick;cam3.updateMatrixWorld();camKick*=.86}return}const M=storyCast.find(a=>a.m),mx=M?clamp((M.fx+.5-px)*.32,-1.3,1.3):0,mz=M?clamp((M.fy+.6-pz)*.25,-.8,.8):0,e=zoomK*zoomK*(3-2*zoomK),tall=lowW<lowH?1.25:1,a=[cam3.position.x,cam3.position.y,cam3.position.z],b=[px+mx+.7,camY+2.9*tall,pz+mz+5.4*tall];cam3.position.set(...a.map((v,i)=>v+(b[i]-v)*e));cam3.lookAt(px+mx*e,camY+.55+.15*e,pz-.5+(.35+mz)*e);cam3.updateMatrixWorld()}
function drawStory(t,dt){
  for(const a of storyCast)if(a.m){const e=ent('cast_'+a.id,()=>monModel(a.m),a.fx+.5,a.fy+.55,a.yaw,t,a.walk?1:0,{scale:a.scale||1,shadow:1.2,actor:a});if(a.lift)e.o.position.y+=a.lift}else{const e=ent('cast_'+a.id,()=>personModel(a.l,11),a.fx+.5,a.fy+.6,a.yaw,t,a.walk?1:0,{shadow:.62,person:1,actor:a});if(a.lift)e.o.position.y+=a.lift}
  if(camKick>.01){cam3.position.x+=(Math.random()-.5)*camKick;cam3.position.y+=(Math.random()-.5)*camKick;cam3.updateMatrixWorld();camKick*=.86}
}
/* before the rescue: a little arrow that knows the way */
function storyLabels(px,pz,py){
  if(!early()||storyCast.length)return;const l=storyB('lab');if(!l)return;const q=project(cam3,l.x+l.w/2,1.9,l.y+l.h);if(q.x>10&&q.x<lowW-10&&q.y>30&&q.y<lowH)label('Lab',q.x,q.y-24+Math.round(Math.sin(performance.now()/220)*2),'#6a4fc2');if(mode!=='world')return;
  const u=project(cam3,px,py+.6,pz),a=Math.atan2(l.dy+1-P.fy,l.dx-P.fx),x=Math.round(u.x+Math.cos(a)*30),y=Math.round(u.y+Math.sin(a)*24);X.save();X.translate(x,y);X.rotate(a);for(const[k,c]of[[8,'#0b0820'],[6,'#ffd23f']]){X.fillStyle=c;X.beginPath();X.moveTo(k,0);X.lineTo(-k*.7,-k*.8);X.lineTo(-k*.7,k*.8);X.fill()}X.restore();
}
