/* Ribbons and the Spliceleague: a stadium in every town with a leader of its own, any seven ribbons, and one very tall flight of stairs.
   S.rib: {won:{town:1}, run:{t,done}|null, lg:{n,run}} */
const NEED=7,rib=()=>S.rib||(S.rib={won:S.cup&&S.cup.n?{c:1}:{},run:null,lg:{n:0,run:null}}),ribN=()=>Object.keys(rib().won).length;
const lk=(shirt,skin,hair,hat,pants,o={})=>({shirt,skin,hair,hat,pants,bag:shirt,...o});
/* l: leader, t: type of the house (null: whatever turns up), r: ribbon, c: its colour, hi/bye: before and after, no: when they win */
const LEAD={
  a:{l:'Coach Pudding',t:'Normie',r:'Doorstep Ribbon',c:'#ff8fa8',look:lk('#ff8fa8','#e8b083','#8a5a3a','#fff3da','#5b4636',{beard:1}),hi:['Welcome to the smallest stadium on the island! We are very proud of the bench.','Normal monsters. Normal rules. I will be crying at the end either way.'],bye:['Oh, that was lovely. Here, your first ribbon. I ironed it.'],no:['Chin up! Have a biscuit. Have two. Come back.']},
  b:{l:'Foreman Zip',t:'Cyber',r:'Cog Ribbon',c:'#35c4d8',look:lk('#2a8a9a','#8a5a3a','#1d1626','#ffb52e','#37477d'),hi:['I built my team from a kit. There were four screws left over. We do not discuss the screws.'],bye:['Found where the screws go. Too late now. Take the Cog Ribbon.'],no:['Beep. That is robot for "come back later".']},
  c:{l:'the Splice Cup',r:'Splice Cup Ribbon',c:'#ffcf2e'},
  d:{l:'Granny Scythe',t:'Earth',r:'Harvest Ribbon',c:'#e0852f',look:lk('#c8642a','#f0c39a','#e8e4f0','#8a5a2a','#5b4636',{long:1,apron:'#fff3da'}),hi:['I have been pulling up turnips for seventy years. You look easier than a turnip.'],bye:['Well, I never. The turnips put up less of a fight. Harvest Ribbon, dear.'],no:['Back in the ground with you. You need another month.']},
  e:{l:'Captain Barnacle',t:'Water',r:'Tide Ribbon',c:'#3f8be8',look:lk('#2f5fa8','#dba577','#f4f4ff','#22364e','#22364e',{beard:1}),hi:['The tide is in, the floor is wet, and I am the only one wearing boots. Shall we?'],bye:['Sunk, with all hands. Good hands, too. The Tide Ribbon is yours.'],no:['You float well. That is not the same as swimming.']},
  f:{l:'Big Lode',t:'Metal',r:'Lodestone Ribbon',c:'#8a94c8',look:lk('#5a6088','#70462c','#1d1626','#ffcf2e','#3a3560',{beard:1}),hi:['My team is iron. My handshake is iron. My lunch was, by accident, iron.'],bye:['Ha! You bent it! Nobody bends it! Lodestone Ribbon!'],no:['Clang. That was you.']},
  g:{l:'Auntie Moss',t:'Grass',r:'Canopy Ribbon',c:'#4fb84a',look:lk('#3f8a3f','#a8714a','#2c5a2a',null,'#5b4636',{long:1}),hi:['Mind the floor. It is growing. Some of it is on my side.'],bye:['You climbed all this way and won. The spoon people will talk of it. Canopy Ribbon.'],no:['Sit a while. Moss will grow on you, and then you will be on my team.']},
  h:{l:'Madame Prisma',t:'Magic',r:'Prism Ribbon',c:'#e48be8',look:lk('#b45ad0','#f8d9bf','#e9c14c','#8a5fe0','#4a2a6a',{long:1}),hi:['I saw this battle in a glass. I did not see the end. Somebody dropped the glass.'],bye:['So THAT is how it ends. Take the Prism Ribbon. Mind the edges.'],no:['Now I remember. That was the end. My end was better.']},
  i:{l:'Count Nocturne',t:'Dark',r:'Midnight Ribbon',c:'#6a4fd0',look:lk('#2a1f4a','#f0c39a','#1d1626','#4a2a6a','#1d1626',{long:1}),hi:['Good evening. I have rehearsed a long and frightening speech. The clock says we only have ten minutes.'],bye:['The shadows are clapping. They never clap for me. Midnight Ribbon.'],no:['Do come again. Any time. It is always the same time.']},
  j:{l:'Dagny Two-Coats',t:'Mental',r:'Hearthfire Ribbon',c:'#ff6a4a',look:lk('#c8384a','#f8d9bf','#e9c14c','#ffffff','#5a5f88',{long:1}),hi:['It is my turn to watch the fire, so let us be quick. I already know your first move. You blinked it.'],bye:['Did not see that coming. I ALWAYS see that coming. Hearthfire Ribbon. Go and get warm.'],no:['I knew you would do that. I knew you would do that too.']},
  k:{l:'Dusty Slim',t:'Melee',r:'Sundown Ribbon',c:'#d8502f',look:lk('#b4582f','#c98d62','#5a3320','#e8c06a','#5b4636'),hi:['Twelve paces, turn, and punch. We used to hug. We ran out of time for hugging.'],bye:['Well, butter my hat. Sundown Ribbon. And one hug.'],no:['Sun is going down on you, friend. It does that daily. No hard feelings.']},
  l:{l:'Skipper Gale',t:'Wind',r:'Updraft Ribbon',c:'#6fd8b8',look:lk('#48b89a','#f0c39a','#c8502e','#ffffff','#37477d'),hi:['Tie your shoes on. TIE THEM ON. Ready? The windows are open!'],bye:['Blown away! By YOU! The Updraft Ribbon! Quick, before it leaves!'],no:['You landed two valleys over. In a sense.']},
  m:{l:'Doctor Femur',t:'Earth',r:'Marrow Ribbon',c:'#e8dcb0',look:lk('#e8e4d8','#8a5a3a','#8a8a94',null,'#5b4636',{beard:1}),hi:['My team is mostly bone and good intentions. We will be fighting inside a rib today. Please do not lean on it.'],bye:['Remarkable. I shall label you and put you in a drawer. Marrow Ribbon!'],no:['Extinct! For today. Do come back. Things sometimes do.']},
  n:{l:'Ringmaster Whoops',t:null,r:'Big Top Ribbon',c:'#ff4f9a',look:lk('#e0305a','#f3d1b0','#b5482a','#17102c','#17102c'),hi:['LADIES! GENTLEMEN! WORMS! I drew my team out of a hat this morning, and I am as frightened as you are!'],bye:['The crowd goes WILD! The crowd is one man, but look at him go! Big Top Ribbon!'],no:['And THAT is why we have the net. Next show in five minutes!']},
  o:{l:'Mother Cinder',t:'Fire',r:'Ember Ribbon',c:'#ff7a2a',look:lk('#7a2418','#70462c','#ff7a2a','#3a2030','#3a2030',{long:1}),hi:['You walked all the way to the hot end of the world and you are not even sweating. I can fix that.'],bye:['Somebody open a window. No. Leave it. You earned it. Ember Ribbon.'],no:['Medium rare. Come back when you are well done.']}
};
for(const k in LEAD)if(LEAD[k].look)LOOKS['ld_'+k]=LEAD[k].look;
/* the league itself: five in a row */
const MASTERS=[
  {n:'Step Master Oda',t:['Grass','Water'],look:lk('#2f8f7b','#dba577','#8a8a94',null,'#22364e',{long:1}),hi:['Nine hundred and eighty-four steps. I sweep them. Every morning. You left a leaf on number forty.']},
  {n:'Step Master Brakk',t:['Metal','Melee'],look:lk('#5a6088','#8a5a3a','#1d1626','#d63447','#3a3560',{beard:1}),hi:['I carried this arena up the mountain. In pieces. The door was the worst piece.']},
  {n:'Step Master Lull',t:['Mental','Magic'],look:lk('#a86fd8','#f8d9bf','#d9d3ea',null,'#4a2a6a',{long:1}),hi:['Shh. You are asleep. No? Then this is going to be harder than I said it would be.']},
  {n:'Step Master Vex',t:['Dark','Cyber'],look:lk('#1f2a3a','#f0c39a','#35c4d8','#17102c','#17102c'),hi:['I have watched all your battles. Every one. I made a folder. The folder is worried.']},
  {n:'Grand Champion Marrow Vale',t:null,look:lk('#ffcf2e','#c98d62','#ffffff','#8a1f3a','#3a1a2a',{long:1}),hi:['They told me somebody was coming up the stairs with seven ribbons and no sense at all.','I was that somebody, once. The view is better when you have to fight for it. Come on, then. Make it LOUD.']}
];
MASTERS.forEach((m,i)=>LOOKS['lm_'+i]=m.look);
const stadLv=t=>clamp(t.lv,6,44)+(rib().won[t.id]?5:0),leagueLv=()=>{const L=Object.keys(rib().won).map(id=>id==='c'?16:clamp(W.towns.find(t=>t.id===id).lv,6,44));return clamp(Math.max(0,...L)+4,26,46)+rib().lg.n*3};
/* a team with a theme. tier 0 to 3: how much fusing, steel and size goes into it */
function themeTeam(seed,types,lv,tier){
  const r=makeRng(W.seed+seed),base=SP.filter(s=>!s.queen&&!s.titan&&s.rar<=(tier>1?2:1+(tier>0))),on=types?base.filter(s=>s.types.some(t=>types.includes(t))):base,L=on.length>2?on:base,T=SP.filter(s=>s.titan&&(!types||s.types.some(t=>types.includes(t)))),t=[];
  for(let i=0;i<3;i++){const ace=i===2,pool=tier||i?L:base;let c=spawn(ace&&tier>1&&lv>=18&&T.length?r.pick(T):r.pick(pool),lv,r);
    if(!ace&&tier>1||ace&&tier===1){const k=[c,spawn(r.pick(L),lv,r)];c=fuse(k,autoPick(k),r,.35).c}c.lv=Math.min(50,lv+(ace?1:0));c.learn=[];if(tier)boostMoves(c,r,tier>1?2:1);if(ace&&tier)c.w=r.pick(tier>1?['claymore','flamberge','katana','khopesh']:['gladius','jian','rapier','shamshir']);c.hp=maxHp(c);t.push(c)}
  return t;
}

/* ---------- ribbons, drawn ---------- */
function ribbonPic(id,on=true,w=64){
  const c=document.createElement('canvas'),q=LEAD[id].c;c.width=c.height=128;c.style.width=c.style.height=w+'px';const x=c.getContext('2d'),dk=shade(q,-.35),lt=shade(q,.45);x.globalAlpha=on?1:.22;
  const tail=(s,f)=>{x.fillStyle='#17102c';x.beginPath();x.moveTo(64-s*6,60);x.lineTo(64+s*34,118);x.lineTo(64+s*20,112);x.lineTo(64+s*10,124);x.lineTo(64-s*8,70);x.fill();x.fillStyle=f;x.beginPath();x.moveTo(64-s*3,62);x.lineTo(64+s*29,112);x.lineTo(64+s*19,107);x.lineTo(64+s*11,117);x.lineTo(64-s*3,72);x.fill()};tail(-1,on?dk:'#8a8fb8');tail(1,on?q:'#a8acc8');
  const disc=(r,f,n=0)=>{x.fillStyle=f;x.beginPath();for(let i=0;i<=72;i++){const a=i/72*2*PI,k=r+(n?Math.sin(a*n)*3:0);x.lineTo(64+Math.sin(a)*k,48+Math.cos(a)*k)}x.fill()};disc(45,'#17102c',14);disc(41,on?q:'#a8acc8',14);disc(31,on?lt:'#c8ccdf');disc(26,'#fff8e4');
  x.fillStyle=on?dk:'#8a8fb8';x.beginPath();for(let i=0;i<10;i++){const a=i/10*2*PI,k=i%2?8:19;x.lineTo(64+Math.sin(a)*k,48-Math.cos(a)*k)}x.fill();return c;
}
const ribbonCase=()=>el('div',{style:'display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:10px 0'},W.towns.map(t=>{const on=!!rib().won[t.id];return el('div',{style:'text-align:center;line-height:1.15'},ribbonPic(t.id,on,60),el('small',{style:'display:block;'+(on?'':'opacity:.6')},on?LEAD[t.id].r:S.visited[t.id]?t.n:'Somewhere'))}));
const ribLine=()=>{const n=ribN();return n>=NEED?`You hold ${n} ribbons. The Spliceleague is open to you.`:`You hold ${n} of the ${NEED} ribbons you need. Any ${NEED} towns will do.`};
/* what the map says about a town */
const ringInfo=t=>rib().won[t.id]?` You have its ${LEAD[t.id].r}.`:` Stadium: ${LEAD[t.id].l}${LEAD[t.id].t?`, ${LEAD[t.id].t} type`:''}, around level ${t.id==='c'?14:stadLv(t)}.`;
function giveRibbon(id){
  const R=rib(),first=!R.won[id];R.won[id]=1;if(first)trainerXp(60);const n=ribN();if(first)toast(n===NEED?`Seven ribbons! The doors of the Spliceleague are open. Climb the stairs in the middle of the island.`:`${LEAD[id].r}! That is ribbon ${n}.`,6000);return first;
}

/* ---------- a town tournament: two challengers, then the leader ---------- */
const RINGERS=['Hopeful','Local Favourite','Regular','Bruiser','Show-off','Dark Horse','Underdog','Two-Time Finalist'];
const ringFoe=(t,q)=>{const r=makeRng(W.seed+'ring'+t.id+q);return q===2?{n:LEAD[t.id].l,look:'ld_'+t.id}:{n:r.pick(RINGERS)+' '+r.pick(TRAINER_FIRST),look:r.int(0,7)}};
function trioPick(back){return S.party.length>=3?el('div.grid',{style:'grid-template-columns:repeat(3,minmax(0,150px))'},S.party.slice(0,3).map(c=>monPick(c,{on:()=>monPanel(c,back)}))):el('p','You need three monsters on your team to enter.')}
const ladder=(names,done)=>el('div.bracket',{style:'margin:14px 0'},names.map(([h,n],i)=>el('div',{style:'justify-content:flex-start'},el('b.bh',h),el('div.lane',el('div.bk'+(i<done?'.out':i===done?'.you':''),n)))));
function ringPanel(id){
  const t=W.towns.find(q=>q.id===id),D=LEAD[id],R=rib(),run=R.run&&R.run.t===id?R.run:null,done=run?run.done:0,lv=stadLv(t),re=()=>ringPanel(id);
  openPanel(t.n+' Stadium',shade(D.c,-.25),()=>[
    el('div',{style:'display:flex;gap:14px;align-items:center'},ribbonPic(id,!!R.won[id],84),el('div',el('b',D.r),el('p',R.won[id]?'Already yours. You can play again for coins, five levels harder.':`Beat two challengers, then ${D.l}. ${D.t?`The house loves ${D.t}: ${D.t} moves hit 15% harder on this floor, for both sides.`:'Nobody knows what the leader will bring. The leader does not know either.'}`),el('small',`Levels ${lv} to ${Math.min(50,lv+4)}. Your team is healed before every round.`))),
    ladder([['Round 1',ringFoe(t,0).n],['Round 2',ringFoe(t,1).n],['Leader',D.l]],done),el('h3','Your three'),trioPick(re),el('p.tiny',{style:'margin:10px 0'},ribLine()),
    el('div.row',el('button.big.coral',{disabled:S.party.length<3,onclick:()=>ringRound(id)},run?done===2?`Face ${D.l}`:'Play round 2':'Enter the tournament'),run?el('button',{onclick:()=>{R.run=null;re()}},'Withdraw'):null)]);
}
/* one battle on a stadium floor; true if you won it */
async function bout(foe,team,o){
  healAll();save();$('sheet').hidden=true;panelClose=null;mode='talk';await say(foe.n,foe.hi,LOOKS[foe.look]);mode='talk';
  const r=await startBattle(S.party.slice(0,3),team,{trainer:1,smart:1,stadium:1,foeName:foe.n,look:LOOKS[foe.look],...o});healAll();mode='world';$('hud').hidden=false;hud();return r.over==='win';
}
async function ringRound(id){
  const t=W.towns.find(q=>q.id===id),D=LEAD[id],R=rib();if(!R.run||R.run.t!==id)R.run={t:id,done:0};const q=R.run.done,f=ringFoe(t,q),lv=stadLv(t)+[0,1,3][q],types=D.t?[D.t]:null;
  f.hi=q===2?D.hi:[r1(['I grew up two streets from here. This is MY floor.','My whole family is watching. There are nine of them. Please make it look close.','The leader says I am ready. The leader says a lot of things.','I sharpened my sword, brushed my worm and had a good breakfast.'])];
  const day=D.t?'':Math.floor((S.steps||0)/150),won=await bout(f,themeTeam('ringT'+id+q+day+(R.won[id]?'x':''),types,Math.min(49,lv),q),{hall:id,floor:D.t,boss:q===2});
  if(!won){R.run=null;save();await say(f.n,q===2?D.no:[r1(['The crowd was very polite about it. Come back.','I did not expect that either. Again some time?'])],LOOKS[f.look]);return ringPanel(id)}
  const prize=Math.round([6,9,22][q]*lv*(R.won[id]?.6:1));S.coins+=prize;R.run.done++;
  if(q<2){toast(`Round won. ${prize} coins.`);save();hud();return ringPanel(id)}
  R.run=null;await say(D.l,D.bye,LOOKS['ld_'+id]);const first=giveRibbon(id);if(first){const g=lv<18?'gring':lv<32?'mutagen':'catalyst';S.bag[g]=(S.bag[g]||0)+2;S.bag.revive=(S.bag.revive||0)+1}
  snd('win');P.cue=['cheer',1200];checkGoals();save();ribbonShow(id,`${D.l} pins it on you${first?`, along with ${prize} coins and a bag of supplies`:` again, and hands over ${prize} coins`}.`);
}
function ribbonShow(id,s){openPanel(LEAD[id].r,shade(LEAD[id].c,-.25),()=>[el('div',{style:'text-align:center'},ribbonPic(id,true,150),el('h2',{style:'font-size:30px'},LEAD[id].r),el('p',s),el('p',ribLine())),ribbonCase(),el('div.row',{style:'justify-content:center'},el('button.sun',{onclick:closePanel},'Onward'))])}

/* ---------- the dome ---------- */
function leagueGate(){
  if(ribN()>=NEED)return false;const n=ribN();
  say('Gatekeeper Humphrey',[r1(['Seven ribbons to come in. I count '+(n?n===1?'one':n:'none')+'. I counted twice, because you walked all that way.',`Seven, please. You have ${n}. I do not make the rules. I just stand here being the rule.`]),'Any seven towns. Their stadiums have the round roofs and the shouting.',r1(['Mind the steps on the way down. People battle on them. I have stopped asking.','You can sit for a moment. The view is free.'])],LOOKS[6]);return true;
}
function leaguePanel(){
  const G=rib().lg,run=G.run,done=run?run.done:0,L=leagueLv();
  openPanel('The Spliceleague','#a8741a',()=>[el('p',run?`Next: ${MASTERS[done].n}.`:`Four Step Masters and the Grand Champion, one after another. Three monsters. Everyone is healed between rounds, and one loss sends you back to the first. They stand at levels ${L} to ${Math.min(50,L+5)}.${G.n?` You have been champion ${G.n} time${G.n>1?'s':''}. They have all been practising.`:''}`),
    ladder(MASTERS.map((m,i)=>[i<4?`Master ${i+1}`:'Champion',m.n.replace('Step Master ','').replace('Grand Champion ','')]),done),el('h3','Your three'),trioPick(leaguePanel),
    el('div.row',{style:'margin-top:12px'},el('button.big.coral',{disabled:S.party.length<3,onclick:leagueRound},run?`Face ${MASTERS[done].n}`:'Enter the Spliceleague'),run?el('button',{onclick:()=>{G.run=null;leaguePanel()}},'Withdraw'):null)]);
}
async function leagueRound(){
  const G=rib().lg;if(!G.run)G.run={done:0};const q=G.run.done,m=MASTERS[q],lv=Math.min(49,leagueLv()+q+(q===4?1:0)),look='lm_'+q;
  if(!await bout({n:m.n,look,hi:m.hi},themeTeam('lg'+q+'n'+G.n,m.t,lv,q===4?3:2),{hall:'league',boss:q===4||q===2})){G.run=null;save();await say(m.n,[q===4?'So close. I mean it. I was already thinking about where I would live.':r1(['The stairs are still there. So am I.','That was a good one. Go down, come up. It builds character. Mostly calves.'])],LOOKS[look]);return leaguePanel()}
  const prize=[400,500,600,800,3000][q];S.coins+=prize;G.run.done++;trainerXp(40);save();hud();
  if(q<4){toast(`${m.n} steps aside. ${prize} coins.`);return leaguePanel()}
  G.run=null;G.n++;S.bag.mutagen=(S.bag.mutagen||0)+3;S.bag.catalyst=(S.bag.catalyst||0)+3;S.bag.gring=(S.bag.gring||0)+5;trainerXp(200);
  (G.hall=G.hall||[]).unshift({t:S.party.slice(0,3).map(c=>nameOf(c)),lv:Math.max(...S.party.slice(0,3).map(c=>c.lv))});G.hall.length=Math.min(8,G.hall.length);
  await say(m.n,['Listen to that. That is for you. They have not made that noise since me.','Nine hundred and eighty-four steps, seven ribbons and one absolute menace of a team. Champion.','I will be at the bottom of the stairs tomorrow morning. It is my turn to climb.'],LOOKS[look]);
  snd('win');checkGoals();save();
  openPanel('Champion of the Spliceleague','#a8741a',()=>[el('div.stage',null,trophy(),el('h2',{style:'font-size:34px;margin-top:6px'},'You are the Champion'),el('div.row',{style:'justify-content:center;margin-top:8px'},S.party.slice(0,3).map(c=>{const p=pic(c,260);p.style.width='31%';p.style.maxWidth='150px';return p}))),el('p',{style:'margin:14px 0'},`Your team goes up on the wall of the dome. ${prize} coins, five Gilded Rings, and more supplies than you can carry gracefully. Next time, everyone is three levels stronger.`),ribbonCase(),el('div.row',el('button.sun',{onclick:closePanel},'Take a bow'))]);
}
function hallPanel(){const H=rib().lg.hall||[];openPanel('Wall of champions','#a8741a',()=>[H.length?el('div.list',H.map((h,i)=>el('div.item',el('div',el('b',`Champion ${H.length-i}: you`),el('small',h.t.join(', ')+`, top level ${h.lv}`))))):el('p','Marrow Vale, Marrow Vale, Marrow Vale. Somebody has left a space at the bottom.')])}
function leagueRoom(R,put,who,pet,r){
  Object.assign(R,{w:19,h:11,ex:10,n:'The Spliceleague',wall:[.96,.8,.42],cell:'paper',floor:'carpet',fc:[.5,.16,.3]});
  for(const x of[3,6,14,17])put('banner',x,1);put('trophies',8,1,2,1,{act:hallPanel});put('trophies',11,1,2,1,{act:hallPanel});put('counter',8,3,5,1);put('rug',9,4,3,8,{c:[1,.8,.3]});for(const x of[1,19])for(const y of[4,8])put('plant',x,y);for(const x of[3,15])for(const y of[6,9])put('bench',x,y,2,1);
  who(10,2,'League Registrar',[''],{act:()=>leaguePanel(),look:4});
  [[6,5],[14,5],[6,8],[14,8]].forEach(([x,y],i)=>{const m=MASTERS[i],w=who(x,y,m.n,[r1(['Register at the desk. I will be waiting. I am good at it.','I like your ribbons. I had those ribbons.'])],{look:'lm_'+i,more:[['Heal up. Eat something. Then lose with dignity, or do not.']]});w.dir=x<10?2:1});
  who(4,10,'Gatekeeper Humphrey',['Seven ribbons. In you come. I practised saying that.'],{look:6,more:[['The dome was gold on the plan. Then they found the price of gold. It is mostly brass and confidence.']]});
  who(16,10,r.pick(FOLK),['I climbed up to watch one battle. That was in March.'],{wander:1,more:[['I stopped for a rest on the second landing and was challenged four times.'],['You can see my house from here. I can see I left the window open.']]});
}

/* ---------- the mountain, seen ---------- */
const LGOLD=[1,.82,.36],MARB=[.98,.95,.9];
/* the dome: middle of the building, on the ground. The door is on the +z side */
function domeGeo(){
  const g=new Geo(),rx=11.2,rz=7.2,N=36,p=(i,k,y)=>{const a=i/N*2*PI;return[Math.sin(a)*rx*k,y,Math.cos(a)*rz*k]},out=i=>{const a=(i+.5)/N*2*PI;return[Math.sin(a),.15,Math.cos(a)]};g.at(0,0,0);
  const band=(k0,y0,k1,y1,cell,col,o={})=>{for(let i=0;i<N;i++)g.quad(p(i,k0,y0),p(i+1,k0,y0),p(i+1,k1,y1),p(i,k1,y1),cell,typeof col==='function'?col(i):col,{n:o.up?[0,1,0]:out(i),s:o.s})};
  band(1.04,-.4,1.04,.5,'pave',MARB);band(1.04,.5,1,.5,'pave',MARB,{up:1});band(1,.5,1,2.5,'arch',MARB);band(1,2.5,1,4.4,'arch',MARB);band(1,4.4,1.05,4.6,'gold',LGOLD);band(1.05,4.6,1.05,5,'white',i=>i%2?[1,.86,.46]:[1,.4,.46],{s:-1});band(1.05,5,.97,5.15,'gold',LGOLD,{up:1});
  /* columns, each with a flame */
  for(let i=0;i<N;i+=2){const q=p(i,1.03,.4);if(q[2]>rz*.93&&Math.abs(q[0])<3)continue;g.limb(q,[q[0],4.5,q[2]],.3,.25,'pave',MARB,{n:8})}
  /* the shell: ribs of gold between panes of pearl, with rows of light */
  const M=9,H=8.6,sh=j=>{const a=j/M*PI/2;return[.97*Math.cos(a),5.1+Math.sin(a)*H]};
  for(let j=0;j<M;j++){const[k0,y0]=sh(j),[k1,y1]=sh(j+1),up=Math.sin((j+.5)/M*PI/2);for(let i=0;i<N;i++){const o=out(i),n=[o[0]*(1-up*.8),up,o[2]*(1-up*.8)],lit=j===2||j===5,c=i%6===0?LGOLD:lit?[1,.95,.7]:mulc([.9,.96,1.06],.94+((i+j)%2)*.1);g.quad(p(i,k0,y0),p(i+1,k0,y0),p(i+1,k1,y1),p(i,k1,y1),i%6===0?'gold':lit?'white':'crystal',c,{n,s:lit&&i%6?-1:0})}}
  /* the lantern on top */
  g.limb([0,13.4,0],[0,14.6,0],1.5,1.3,'gold',LGOLD,{n:12,cap:1});for(let i=0;i<8;i++){const a=i/8*2*PI;g.limb([Math.sin(a),14.6,Math.cos(a)],[Math.sin(a),16.2,Math.cos(a)],.1,.1,'gold',LGOLD,{n:5})}g.ellipsoid(0,15.4,0,.75,.75,.75,'white',[1,.95,.6],{seg:12,ring:8,s:-1});g.limb([0,16.2,0],[0,18.4,0],1.4,0,'gold',LGOLD,{n:12});g.ellipsoid(0,18.5,0,.24,.24,.24,'white',[1,.5,.6],{seg:8,ring:6,s:-1});
  /* two wings of the splice ring, held up over the door */
  const D=7.62;g.box(-3.4,0,D-1.8,3.4,4.2,D,'plaster',[1,.93,.78]);for(const s of[-1,1]){g.limb([s*3.3,0,D+.3],[s*3.3,4.3,D+.3],.42,.36,'pave',MARB,{n:10});g.limb([s*1.9,0,D+.3],[s*1.9,4.3,D+.3],.36,.3,'pave',MARB,{n:10});g.ellipsoid(s*3.3,4.9,D+.3,.36,.42,.36,'white',[1,.72,.3],{seg:8,ring:6,s:-1})}
  g.box(-3.9,4.2,D-1.9,3.9,4.7,D+.8,'gold',LGOLD);g.fan([[-3.9,4.7,D+.8],[3.9,4.7,D+.8],[0,6.5,D+.8]],'plaster',[1,.9,.7],{n:[0,.2,1]});g.quad([-3.9,4.7,D+.8],[0,6.5,D+.8],[0,6.5,D-1.9],[-3.9,4.7,D-1.9],'shingle',[.9,.26,.36],{n:[-.5,.85,0]});g.quad([0,6.5,D+.8],[3.9,4.7,D+.8],[3.9,4.7,D-1.9],[0,6.5,D-1.9],'shingle',[.9,.26,.36],{n:[.5,.85,0]});
  for(const[s,c]of[[-1,[1,.36,.54]],[1,[.25,.62,1]]])g.ellipsoid(s*.34,5.4,D+.86,.48,.48,.1,'white',c,{seg:14,ring:8,s:-1});
  g.quad([-1.4,0,D+.04],[1.4,0,D+.04],[1.4,3.1,D+.04],[-1.4,3.1,D+.04],'white',[.16,.07,.12],{n:[0,0,1]});for(const s of[-1,1])g.quad([s>0?.05:-1.35,0,D+.07],[s>0?1.35:-.05,0,D+.07],[s>0?1.35:-.05,3,D+.07],[s>0?.05:-1.35,3,D+.07],'door',[1,.7,.3],{n:[0,.2,1]});
  return g.build();
}
/* seven banners, stairs, walls and lamps, in map coordinates less the middle of the stairs */
function stairGeo(L){
  const g=new Geo(),X=0;g.at(0,0,0);const S1=[.97,.93,.86],S2=[.84,.79,.76],RED=[.86,.2,.3],K=3;
  for(let y=L.yT;y<L.yB;y++)for(let k=0;k<K;k++){const z0=y+k/K,z1=y+(k+1)/K,h=L.step(z0)+.03,b=L.step(z1)+.03,flat=h-b<.02;
    for(const[a,c,col]of[[-6.6,-1.6,(y+k)%2?S1:mulc(S1,.95)],[-1.6,1.6,RED],[1.6,6.6,(y+k)%2?S1:mulc(S1,.95)]]){const cell=col===RED?'fabric':'pave';g.quad([a,h,z1],[c,h,z1],[c,h,z0],[a,h,z0],col===RED?'white':cell,col,{n:[0,1,0]});if(!flat)g.quad([a,b,z1],[c,b,z1],[c,h,z1],[a,h,z1],col===RED?'white':cell,col===RED?mulc(RED,.72):S2,{n:[0,.1,1]})}
    if(!flat)for(const s of[-1,1])g.quad([s*1.6-.09,h+.012,z1],[s*1.6+.09,h+.012,z1],[s*1.6+.09,h+.012,z0],[s*1.6-.09,h+.012,z0],'white',LGOLD,{n:[0,1,0]})}
  for(const s of[-1,1]){
    for(let y=L.yT;y<L.yB;y++){const h=L.step(y),x0=s>0?6.6:-7.4;g.box(x0,L.step(y+1)-1.4,y,x0+.8,h+.62,y+1.001,'pave',S1);g.box(x0-.08,h+.62,y,x0+.88,h+.76,y+1.001,'gold',LGOLD)}
    [L.yB-.5,...[0,1,2].flatMap(k=>[L.yB-11.5-11*k,L.yB-14.5-11*k]),L.yT+.5].forEach((z,i)=>{const h=L.step(z);g.box(s*7-.6,h-1,z-.6,s*7+.6,h+1.7,z+.6,'pave',MARB);g.box(s*7-.72,h+1.7,z-.72,s*7+.72,h+1.9,z+.72,'gold',LGOLD);g.limb([s*7,h+1.9,z],[s*7,h+2.2,z],.2,.46,'gold',LGOLD,{n:8});g.ellipsoid(s*7,h+2.5,z,.36,.52,.36,'white',[1,.74,.3],{seg:8,ring:6,s:-1});
      /* a ribbon of cloth on the inner side of each post */
      const c=Object.values(LEAD)[(i*2+(s>0))%15].c,q=hex(c);g.quad([s*6.36-.0,h+.2,z+s*.34],[s*6.36,h+.2,z-s*.34],[s*6.36,h+1.6,z-s*.34],[s*6.36,h+1.6,z+s*.34],'white',q,{n:[-s,.2,0]})})}
  /* low wall round the summit */
  const T=L.top,wall=(a,b,c,d)=>{g.box(a,T-1.6,b,c,T+.62,d,'pave',S1);g.box(a-.08,T+.62,b-.08,c+.08,T+.76,d+.08,'gold',LGOLD)};for(const s of[-1,1]){wall(s>0?14.6:-15.4,L.yN,s>0?15.4:-14.6,L.yT);wall(s>0?6.6:-15.4,L.yT-.9,s>0?15.4:-6.6,L.yT-.1);for(const z of[L.yT-.5,L.yN+.5]){g.box(s*15-.7,T-2,z-.7,s*15+.7,T+1.8,z+.7,'pave',MARB);g.limb([s*15,T+1.8,z],[s*15,T+4.4,z],.12,.1,'gold',LGOLD,{n:6});g.tri([s*15,T+4.4,z],[s*15,T+3.2,z],[s*15+1.6,T+3.8,z+.2],'white',s>0?[1,.36,.54]:[.25,.62,1],{n:[0,.4,.9]})}}wall(-15.4,L.yN,15.4,L.yN+.8);
  return g.build();
}
let dome3=null,skirt=null;const LGs={o:null,far:null,spar:{}};
function leagueScene(grp){
  const L=W.league;if(!L)return;if(!dome3)dome3=domeGeo();const st=stairGeo(L),b=W.buildings.find(q=>q.k==='league'),mk=()=>{const o=new THREE.Group(),d=new THREE.Mesh(dome3.clone(),plainMat),s=new THREE.Mesh(st.clone(),plainMat);d.position.set(L.x+.5,L.top+.02,b.y+b.h/2);s.position.set(L.x+.5,0,0);o.add(d,s);return o};
  LGs.o=mk();grp.add(LGs.o);st.dispose();
  /* from very far off: the same thing, drawn small and near, so the fog cannot eat it */
  const far=mk(),g=new Geo();g.at(0,0,0);const R=[.62,.56,.6],B=[-34,L.base,L.yN-28,35,L.yB+6],T=[-14.6,L.top-.6,L.yN,15.6,L.yT],q=(x0,z0,x1,z1,X0,Z0,X1,Z1,n)=>g.quad([x0,B[1]-4,z0],[x1,B[1]-4,z1],[X1,T[1],Z1],[X0,T[1],Z0],'crag',R,{n});q(B[0],B[4],B[3],B[4],T[0],T[4],T[3],T[4],[0,.5,.8]);q(B[3],B[4],B[3],B[2],T[3],T[4],T[3],T[2],[.8,.5,0]);q(B[3],B[2],B[0],B[2],T[3],T[2],T[0],T[2],[0,.5,-.8]);q(B[0],B[2],B[0],B[4],T[0],T[2],T[0],T[4],[-.8,.5,0]);const m=new THREE.Mesh(g.build(),plainMat);m.position.x=L.x+.5;far.add(m);far.visible=false;LGs.far=far;grp.add(far);
}
/* true where the fine steps cover the coarse far land */
const underStairs=(x,y)=>{const L=W.league;return L&&Math.abs(x-L.x-.5)<17&&y>=L.yN-1&&y<=L.yB+2};
function leagueLife(t,dt,px,pz){
  const L=W.league;if(!L||!LGs.o)return;const cx=L.x+.5,cz=L.yT-12,d=Math.hypot(cx-px,cz-pz),away=d>112,k=away?104/d:1,E=cam3.position;LGs.o.visible=!away;LGs.far.visible=away&&!storyCast.length;
  if(away){LGs.far.scale.setScalar(k);LGs.far.position.set(E.x*(1-k),E.y*(1-k),E.z*(1-k))}
  const gx=E.x*(1-k)+cx*k,gy=E.y*(1-k)+(L.top+15.4)*k,gz=E.z*(1-k)+cz*k,n=nightness();if(!isStill.matches||n>.3)glow.add({x:gx,y:gy,z:gz,life:.05,max:.02,size:(9+n*9+Math.sin(t*2.2)*1.2)*k,col:[.42+n*.3,.34+n*.22,.14+n*.1]});
  if(!isStill.matches&&d<70&&Math.random()<dt*9){const a=Math.random()*2*PI,e=Math.random()*1.3;glow.add({x:cx+Math.sin(a)*11*Math.cos(e),y:L.top+5+Math.sin(e)*8.8,z:cz-.2+Math.cos(a)*7.2*Math.cos(e),life:.5,size:1.1,cell:'spark',col:[1,.96,.7]})}
  /* the battles on the steps */
  for(const s of W.spars){if(Math.hypot(s.x-px,s.y-pz)>30)continue;const Q=LGs.spar[W.seed+s.id]||(LGs.spar[W.seed+s.id]=[s.a,s.b].map(n=>({c:trainerTeam(W,SP,n)[2],noLook:1,off:0}))),X=[s.x,s.z],dir=Math.sign(X[1]-X[0]);
    s.t=(s.t??Math.random()*2)-dt;if(s.t<0&&!isStill.matches){s.t=1+Math.random()*1.5;const a=Math.random()<.5?0:1,A=Q[a],D=Q[1-a];A.cue=[r1(['jab','headbutt','spin','kick']),620];A.lun=.34;setTimeout(()=>{D.cue=[r1(['flinch','dodge','hop','guard']),520];const x=X[1-a];if(d<90&&!room&&mode!=='battle')for(let i=0;i<5;i++)glow.add({x,y:heightAt(x,s.y)+.6,z:s.y+.1,vx:(Math.random()-.5)*3,vy:Math.random()*2,vz:(Math.random()-.5)*2,life:.35,size:.5,cell:'spark',col:hex(TYPES[SP[A.c.sp]?SP[A.c.sp].types[0]:'Fire'].c||'#ffcf2e')})},220);
      if(Math.random()<.6)(a?s.b:s.a).cue=[r1(['point','cheer','stomp']),900];if(Math.random()<.35)(a?s.a:s.b).cue=[r1(['gasp','facepalm']),900]}
    Q.forEach((q,i)=>{q.lun=Math.max(0,(q.lun||0)-dt);const f=i?-dir:dir,x=X[i]+f*Math.sin(q.lun/.34*PI)*.55;ent('spar'+s.id+i,()=>monModel(q.c),x,s.y,f>0?PI/2:-PI/2,t,0,{scale:q.c.sp>=0&&SP[q.c.sp].titan?.8:.86,shadow:.9,actor:q})})}
}
/* the five new town squares */
Object.assign(DECOR,{
  windmill(g){const c=[.86,.5,.36];g.limb([0,0,0],[0,.4,0],1.35,1.25,'pave',[.9,.78,.62],{n:10,cap:1});g.limb([0,.4,0],[0,4.2,0],1,.62,'plaster',c,{n:10});g.limb([0,4.2,0],[0,5.2,0],.82,0,'shingle',[.5,.3,.3],{n:10});g.quad([-.3,.4,1],[.3,.4,1],[.3,1.5,.92],[-.3,1.5,.92],'door',WHITE,{n:[0,.1,1]});g.ellipsoid(0,3.9,.86,.18,.18,.2,'metal',[.6,.56,.66],{seg:8,ring:5});for(let i=0;i<4;i++){const a=i*PI/2+.4,x=Math.sin(a),y=Math.cos(a),u=-y*.42,v=x*.42;g.limb([0,3.9,.92],[x*2.4,3.9+y*2.4,.96],.06,.04,'bark',[.5,.34,.26],{n:4});g.quad([x*.5,3.9+y*.5,.95],[x*.5+u,3.9+y*.5+v,.95],[x*2.4+u,3.9+y*2.4+v,.99],[x*2.4,3.9+y*2.4,.99],'fabric',[1,.94,.82],{n:[0,.2,1]})}},
  kitemast(g){g.limb([0,0,0],[0,.4,0],1.3,1.15,'pave',[.8,.84,.94],{n:9,cap:1});g.limb([0,.4,0],[0,6,0],.2,.1,'bark',[.62,.44,.34],{n:7});for(const[a,h,r,c]of[[.6,5.8,2.6,[1,.36,.44]],[2.3,6.8,3.1,[1,.82,.3]],[3.9,5.2,2.8,[.35,.75,1]],[5.3,7.4,2.4,[.55,.85,.4]]]){const x=Math.sin(a)*r,z=Math.cos(a)*r*.7;g.limb([0,5.6,0],[x,h,z],.018,.018,'white',[.96,.94,.9],{n:3});for(const s of[-1,1]){g.tri([x,h+.85,z],[x,h-.7,z],[x+s*.55,h+.1,z+.06],'white',s>0?c:mulc(c,.8),{n:[0,.2,1]});g.tri([x,h-.7,z],[x,h+.85,z],[x+s*.55,h+.1,z+.06],'white',s>0?c:mulc(c,.8),{n:[0,.2,-1]})}for(let i=1;i<4;i++)g.box(x-.1+Math.sin(i)*.1,h-.7-i*.3,z-.02,x+.1+Math.sin(i)*.1,h-.6-i*.3,z+.04,'white',c,{back:1})}},
  skull(g){const c=[.97,.93,.82];g.ellipsoid(0,1.5,-.3,1.7,1.35,1.15,'white',c,{seg:14,ring:9});g.ellipsoid(0,.75,.55,1.05,.6,.85,'white',mulc(c,.96),{seg:12,ring:7});for(const s of[-1,1]){g.ellipsoid(s*.66,1.55,.66,.4,.44,.22,'white',[.12,.09,.12],{seg:10,ring:7});g.ellipsoid(s*.66,1.55,.82,.12,.12,.08,'white',[1,.72,.3],{seg:7,ring:5,s:-1});g.limb([s*1.35,2,-.2],[s*2,2.9,.1],.26,.16,'white',mulc(c,.9),{n:7});g.limb([s*2,2.9,.1],[s*1.7,3.7,.4],.16,0,'white',mulc(c,.84),{n:7})}g.tri([-.14,1.02,1.3],[.14,1.02,1.3],[0,1.3,1.2],'white',[.12,.09,.12],{n:[0,0,1]});for(let i=0;i<7;i++)g.limb([-.66+i*.22,.5,1.2-Math.abs(i-3)*.08],[-.66+i*.22,.16,1.26-Math.abs(i-3)*.08],.09,.04,'white',[1,.99,.94],{n:5})},
  ferris(g){const P_=[[1,.35,.5],[1,.82,.3],[.3,.75,1],[.55,.85,.4]],Y=3.4,R=2.7;for(const z of[-.7,.7])for(const s of[-1,1])g.limb([s*1.5,0,z*1.3],[0,Y,z],.13,.1,'metal',[.94,.92,1],{n:6});g.limb([0,Y,-.8],[0,Y,.8],.24,.24,'gold',LGOLD,{n:10,cap:1});ringOf(16,(a,i)=>{const b=a+WPI/16,p=(q,z)=>[Math.sin(q)*R,Y+Math.cos(q)*R,z];for(const z of[-.5,.5]){g.limb(p(a,z),p(b,z),.07,.07,'metal',P_[i%4],{n:5});if(i%2===0)g.limb([0,Y,z],p(a,z),.04,.04,'metal',[.94,.92,1],{n:4})}g.ellipsoid(...p(a,.6),.1,.1,.1,'white',[1,.95,.6],{seg:6,ring:4,s:-1});if(i%2===0){const[x,y]=p(a,0);g.box(x-.34,y-.72,-.32,x+.34,y-.36,.32,'white',P_[(i/2)%4],{back:1});g.limb([x,y,0],[x,y-.2,0],.03,.03,'metal',WHITE,{n:3});g.limb([x,y-.2,0],[x,y+.06,0],.46,.02,'white',mulc(P_[(i/2+1)%4],1),{n:8})}})},
  lavafont(g){ringOf(14,(a,i)=>g.ellipsoid(Math.sin(a)*1.35,.2,Math.cos(a)*1.25,.32,.28,.3,'rock',i%2?[.34,.27,.3]:[.44,.34,.36],{seg:6,ring:4,flat:1}));g.limb([0,.12,0],[0,.26,0],1.24,1.2,'white',[1,.42,.1],{n:14,cap:1,s:-1});g.limb([0,.2,0],[0,1.9,0],.62,.4,'rock',[.3,.24,.28],{n:7});g.limb([0,1.9,0],[0,2.2,0],.5,.85,'rock',[.36,.28,.32],{n:9});g.limb([0,2.2,0],[0,2.24,0],.76,.74,'white',[1,.55,.16],{n:10,cap:1,s:-1});for(let i=0;i<5;i++){const a=i/5*WPI+.4,x=Math.sin(a),z=Math.cos(a);g.limb([x*.72,2.24,z*.72],[x*.98,1.3,z*.92],.13,.1,'white',[1,.5,.12],{n:5,s:-1});g.limb([x*.98,1.3,z*.92],[x*1.02,.24,z*.96],.1,.14,'white',[1,.38,.08],{n:5,s:-1})}g.ellipsoid(0,2.5,0,.34,.5,.34,'white',[1,.86,.4],{seg:8,ring:6,s:-1})}
});
Object.assign(TOWN_TINT,{mesa:[[.82,.4,.26],.65,[1.02,.84,.68]],kites:[[.5,.78,.92],.6,[1,1,1.04]],fossil:[[.86,.78,.58],.65,[1.02,.98,.86]],carnival:[[1,.4,.6],.6,[1.06,.98,.8]],forge:[[.34,.24,.28],.7,[.8,.62,.58]]});
Object.assign(FLAGC,{k:[[.9,.4,.2],[1,.84,.4],[.3,.7,.66]],l:[[1,.4,.46],[1,.84,.3],[.4,.76,1]],m:[[.96,.9,.7],[.7,.4,.3],[.4,.6,.5]],n:[[1,.34,.6],[1,.86,.3],[.3,.8,1]],o:[[1,.46,.14],[1,.8,.3],[.7,.2,.2]]});
Object.assign(CORNER,{k:CORNER.b,l:CORNER.c,m:CORNER.f,n:CORNER.a,o:CORNER.i});
/* each floor in the colours of its town: floor, wall, fog */
const HALL=id=>{if(id==='league')return{c:[1.02,.86,.52],w:[1,.84,.4],fog:[.24,.13,.2]};const D=LEAD[id];if(!D)return null;const q=hex(D.c),t=W.towns.find(t=>t.id===id);return{c:mulc(mixc(hex(BIOMES[t.biome].col),[1,1,1],.2),1),w:q,b:t.biome,fog:mixc([.12,.09,.24],q,.16)}};
MARK_SAY.league=[['The stairs go up, and up, and then there is a landing where two people are trying to flatten each other, and then they go up.','At the very top something enormous is shining. Somebody has carved into the first step: "You can do it." Below that, in other handwriting: "Can you?"'],['Nine hundred and eighty-four steps. You have looked at them from here twice now. They have not got shorter.']];
MARK_ICON.league='#ffd23f';
