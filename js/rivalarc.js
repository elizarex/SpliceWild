/* The rivals: their monsters, who grow up with them and remember you; and the people who stand about in the world until you walk up to them.
   The scenes themselves are in ch50.js to ch57.js. S.ra = {at: where somebody is waiting, tm: {who:{m met, w you won, ty the type you led with}}, c: small counters, T} */
LOOKS['Ines Calder']=MT_LOOK({shirt:'#4f7f8f',skin:'#c98d62',hair:'#a8a49c',long:1,apron:'#efe6d2',p:{fem:1,age:.74}});LOOKS['Gaz Gasket']=LOOKS.rr_gaz;
/* ---------- their monsters ---------- */
const RA_TEAM={
  ash:{t:[['Water','Wind'],['Fire'],['Wind']],n:['Duck','Lodger','Pickle'],b:[['bird'],['brute','biped'],['quad']]},
  rook:{t:[['Melee'],['Dark'],['Dark']],n:['Overdraft','Receipt','Envelope']},gus:{t:[['Grass'],['Melee'],['Melee','Grass']],n:['Runner-Up','Also Silver','Silver'],b:[null,null,['quad','biped']]},
  crust:{t:[['Earth'],['Fire'],['Fire','Earth']],n:['Proof','Crumb','Sourdough']},ilse:{t:[['Cyber'],['Mental'],['Mental','Cyber']],n:['Correction','Byline','Deadline']},
  otto:{t:[['Magic'],['Metal'],['Magic','Metal']],n:['Specimen 54','Specimen 55','Specimen 53'],up:1},gaz:{t:[['Metal'],['Fire'],['Metal','Fire']],n:['Spare Tyre','The Other Exhaust','Nitro']},
  hob:{t:[['Earth'],['Dark'],['Earth','Dark']],n:['Thistle','Nettle','Bramble']},pim:{t:[['Normie'],['Wind'],['Normie']],n:['Toggle','Mister Legs','Biscuit']}
};
const RA_BORROW=[["Dill's Kevin","Inga's Dumpling","Clement's Sock"],["Tess's Noon","Mo's Little Lamp","Joe's Gourd"],["Oleg's Lamp","Winnie's Gerald","Tom's Knot"]];
const raGrow=()=>[0,0,1,1,2,2,3,3][Math.min(7,ribN())],raMem={};
/* one partner. The same dice every time, so it is always the same animal; what it has become depends on how far everybody has got */
function raMon(who,i,lv,g=raGrow()){
  const D=RA_TEAM[who],sd=W.seed+'ra'+who+i,r=makeRng(sd),types=D.t[i],bs=D.b&&D.b[i],pool=k=>{const a=SP.filter(s=>!s.queen&&!s.titan&&s.rar<=k&&s.types.some(t=>types.includes(t))),b=bs?SP.filter(s=>!s.queen&&!s.titan&&s.rar<=2&&bs.includes(s.ph.torso)):[];return b.length?b.some(s=>s.types.some(t=>types.includes(t)))?b.filter(s=>s.types.some(t=>types.includes(t))):b:a.length?a:SP.filter(s=>s.rar<2)};
  let c=spawn(r.pick(pool(1)),lv,r);const q=makeRng(sd+'up');g+=D.up||0;if(g>1){const d=[c,spawn(q.pick(pool(2)),lv,q)];c=fuse(d,autoPick(d),q,.0).c}if(g>2){const d=[c,spawn(q.pick(pool(2)),lv,q)];c=fuse(d,{...autoPick(d),head:0},q,.0).c}
  const z=[.86,1,1.16,1.34][Math.min(3,g)];c.g.sz=[z,z];c.nick=D.n[i];c.lv=lv;c.learn=[];if(g>0)boostMoves(c,q,Math.min(2,g));if(g>1&&i>0)c.w=q.pick(['rapier','khopesh','shamshir','jian','gladius']);if(g>2&&i===2)c.w=q.pick(['claymore','katana','flamberge']);
  /* it has thought about the last time */
  const ty=(raS().tm[who]||{}).ty;if(i>0&&ty&&TYPES[ty]){const L=BASE_MOVES.filter(m=>m.p>=45&&m.p<=85&&effectiveness(m.t,[ty])>1);if(L.length&&!c.mv.some(m=>m.p&&effectiveness(m.t,[ty])>1))c.mv[Math.min(3,c.mv.length)]=baseMove(q.pick(L).n)}
  c.id='ra_'+who+i+g;c.hp=maxHp(c);return c;
}
function raTeam(who,lv,k){
  const key=who+(lv||'')+(k||'')+W.seed+raGrow()+(sgS().flag.ra_duck||'')+JSON.stringify(raS().tm[who]||0);if(raMem.k&&raMem.k!==W.seed){for(const q in raMem)delete raMem[q]}raMem.k=W.seed;if(raMem[key]&&!lv)return raMem[key];lv=lv||12;let T;
  if(who==='vane'||who==='man'){const n=(raS().tm.man||{}).m||0;T=themeTeam('raman'+n%3,['Dark','Metal','Normie'],lv,Math.min(2,1+(ribN()>>2)));T.forEach((c,i)=>{c.nick=RA_BORROW[n%3][i];c.id='ra_man'+i+n});if(k==='silver'){const s=raMon('gus',2,lv);s.lv=Math.min(50,lv+1);s.hp=maxHp(s);T[2]=s}}
  else if(who==='mob'){T=themeTeam('ramob',['Dark','Mental'],lv,2);const q=themeTeam('ramob2',['Dark','Magic'],lv,2);T=[...T,...q];T.forEach((c,i)=>{c.id='ra_mob'+i})}
  else if(!RA_TEAM[who])return[];else{T=[0,1,2].map(i=>raMon(who,i,Math.min(50,lv+(i===2?1:0))));if(who==='ash'&&!sgS().flag.ra_duck&&k)T=T.slice(1)}
  if(Object.keys(raMem).length>30)for(const q in raMem)if(q!=='k')delete raMem[q];return raMem[key]=T;
}
/* their fights: the same people always bring the same friends */
{const o=sgFight;sgFight=async f=>{
  const id=f.tm&&f.tm!==1?f.tm:f.who==='Gaz Gasket'?'gaz':f.who;if(!(f.tm||f.who==='ash'))return o(f);
  const lv=clamp(Math.max(4,...S.party.map(c=>c.lv))+(f.d??-1),3,50),q=id==='mob'?null:raS().tm[id]=raS().tm[id]||{m:0,w:0,ty:''},[n,l]=f.n&&!f.who?[f.n,null]:bdWho(f.who),cnt=Math.max(1,Math.min(f.count||3,S.party.length));
  for(;;){healAll();mode='talk';const T=raTeam(id==='man'?'vane':id,lv,f.k||'f').slice(id==='mob'?0:-3).slice(-cnt).map(c=>{const d=JSON.parse(JSON.stringify(c));d.hp=maxHp(d);return d});
    const r=await startBattle(S.party,T,{trainer:1,smart:1,boss:f.must?1:0,noScar:1,foeName:n,look:l,biome:f.bio||(room?'gloom':W.biome(S.x,S.y))});healAll();mode='talk';$('hud').hidden=!!RS;music('auto');if(q){q.m=Math.min(9999,q.m+1);q.ty=S.party[0]?typesOf(S.party[0])[0]:''}
    if(r.over==='win'){if(q)q.w++;return true}if(!f.must)return false;const k=await say('',[sgTx(f.lost||'You are sitting down. You do not remember deciding to sit down.')[0]],null,['Get up and try again','Come back later']);if(k!==0)return null}}}

/* ---------- who is waiting, and where ---------- */
const RA_EV=SAGA.filter(e=>e.npc);SAGA.push=function(...a){for(const e of a)if(e.npc)RA_EV.push(e);return Array.prototype.push.apply(this,a)};
const raOkay=()=>S&&W&&S.party&&S.party.length&&S.story!==1&&!S.omen;
function raOpenList(){
  if(!raOkay()||sgBusy)return[];const q=sgS(),A=raS(),gap=S.steps-Math.max(A.T??0,A.c.o??0),any=S.steps-(q.T??-999),t=CT.on||room?null:W.townAt(S.x,S.y),out=[];let fresh=0;
  for(const e of RA_EV){if(q.done[e.id]||(S.end==='hold')!==!!e.end||!sgIf(e))continue;const sp=e.npc.spot,at=A.at[e.id],put=at||CT.on&&A.at[e.id+'C'+CT.c],g=raGap(e);
    /* one new person at a time, and never on the heels of another scene */
    if(!put){if(fresh||gap<g||any<Math.min(40,g))continue;fresh=1}
    /* nobody waits for ever in a town that you have left: they come after you. Whoever stands at your own door stays there, and takes nobody's turn */
    if(sp==='home'&&!e.end&&!CT.on&&Math.hypot(W.towns[0].x-S.x,W.towns[0].y-S.y)>70)continue;
    if(t&&at&&at!==t.id&&!RA_STAY.has(sp))A.at[e.id]=t.id;
    out.push(e);if(out.length>1)break}return out;
}
/* steps between one person and the next. Before the fifth ribbon the valley is full of people, so nobody comes sooner than RA_MIN (a gap of 0 means at once) */
const RA_MIN=110,RA_STAY=new Set(['home','stairs','door']),raGap=e=>{const g=e.gap??45;return g&&ribN()<5?Math.max(g,RA_MIN):g};
const raWonTown=()=>{const w=Object.keys(rib().won).filter(id=>(CT.on?CT.IW:W).towns.some(t=>t.id===id));return w[w.length-1]||S.rest||'a'};
const raPos={};
/* somebody else has taken the spot since we chose it, or a second person with a mark stands right next to it */
const raCrowd=(e,x,y)=>W.npcs.some(n=>n.id!=='ra_'+e.id&&(n.x===x&&n.y===y||n.ra&&n.mark&&!n.id.startsWith('ras_')&&Math.max(Math.abs(n.x-x),Math.abs(n.y-y))<4));
/* a tile near a door where somebody could stand about without being in the way */
function raStandNear(x0,y0,far=3.4,sd=''){
  let b=null,bs=1e9;const N=nearBy().buildings.length?W.buildings:W.buildings;for(let y=y0-5;y<=y0+8;y++)for(let x=x0-8;x<=x0+8;x++){if(!W.inb(x,y))continue;const i=W.I(x,y);if(W.solid[i]||W.obj[i]||!(W.dist[i]>=0)||W.ground[i]===G.BRIDGE||x===S.x&&y===S.y)continue;if(doorBlock(x,y))continue;if(W.npcs.some(n=>Math.max(Math.abs(n.x-x),Math.abs(n.y-y))<(n.ra&&n.mark?4:2)))continue;let f=0;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)f+=W.solid[W.I(x+u,y+v)]?0:1;if(f<7)continue;const s=Math.abs(Math.hypot(x-x0,y-y0)-far)+(y<y0?2.5:0)+(hashStr(sd+x+','+y)%10)/14+(W.ground[i]===G.PATH?.7:0);if(s<bs){bs=s;b={x,y}}}return b;
  function doorBlock(x,y){return N.some(b=>Math.abs(b.dx-x)<=1&&y>b.dy&&y<=b.dy+2)}
}
const raAnchorNear=()=>{const g=CT.global(S.x,S.y);let b='gate',bd=1e9;const A=CT.anchors(CT.c);for(const k in A){const d=Math.hypot(A[k].x-g.x,A[k].y-g.y);if(d<bd){bd=d;b=k}}return b};
/* -> {x,y} in the world you are in now (or far, with a direction), and what to call it */
function raWhere(e){
  const A=raS(),sp=e.npc.spot;if(CT.on){if(sp==='stairs'||sp==='door'||sp==='home')return{out:1,n:'back on the island'};const k=e.id+'C'+CT.c,at=A.at[k]||(A.c.o=S.steps,A.at[k]=raAnchorNear()),a=CT.at(CT.c,at)||CT.at(CT.c,'gate'),l=CT.local(a.x,a.y+5);if(!l)return{x:a.x-CT.ox,y:a.y-CT.oy,far:1,n:`at ${a.n}`};const pk=k+W.seed+at;let p=raPos[pk];if(p){const c=CT.local(p.x,p.y);if(c&&raCrowd(e,c.x,c.y))p=null}if(!p){const f=raStandNear(l.x,l.y,2.5,e.id);if(!f)return{x:l.x,y:l.y,far:1,n:`at ${a.n}`};p=raPos[pk]=CT.global(f.x,f.y)}const q=CT.local(p.x,p.y);return q?{...q,n:`at ${a.n}`}:{x:p.x-CT.ox,y:p.y-CT.oy,far:1,n:`at ${a.n}`}}
  const L=W.league;if((sp==='stairs'||sp==='door')&&L){const pk=e.id+W.seed;let p=raPos[pk];if(!p){const b=W.buildings.find(b=>b.k==='league');p=raPos[pk]=sp==='door'?raStandNear(b.dx,b.dy+1,3.2,'d')||{x:b.dx+2,y:b.dy+3}:raStandNear(L.x+3,L.yB+3,2,'s')||{x:L.x+2,y:L.yB+3}}return{...p,n:sp==='door'?'at the top of the great stairs':'at the foot of the great stairs'}}
  const t=W.towns.find(q=>q.id===(sp==='home'?'a':A.at[e.id]))||W.towns.find(q=>q.id===raWonTown())||W.towns[0];if(!A.at[e.id])A.c.o=S.steps;A.at[e.id]=t.id;const B=W.buildings.filter(b=>b.town===t.id),b=sp==='home'?B.find(b=>b.role==='home'):B.find(b=>b.k===(sp==='town'?'shop':sp))||B.find(b=>b.k==='rest')||B[0];
  if(sp==='rest'&&b&&b.k==='rest')return{x:b.dx,y:b.dy,room:b,n:`in the Rest House in ${t.n}`};const pk=e.id+W.seed+t.id;let p=raPos[pk];if(p&&raCrowd(e,p.x,p.y))p=null;if(!p){p=raStandNear(b.dx,b.dy+1,sp==='town'?4.4:3.4,e.id);if(!p)return{x:b.dx,y:b.dy,far:1,n:`in ${t.n}`};raPos[pk]=p}
  return{...p,n:`${{stadium:'outside the stadium',home:'outside your house',shop:'by the shop',rest:'by the Rest House'}[b.role==='home'?'home':b.k]||'about'} in ${t.n}`};
}
const raName=w=>{const q=raWho(w);return q?q.n:w};
const raList=new Map;   /* who we have put into the world: id -> npc */
function raPut(id,x,y,o){const n={id,x,y,hx:x,hy:y,dir:0,lines:[''],town:(W.townAt(x,y)||{}).id,ra:1,...o};n.dir=Math.abs(S.x-x)>Math.abs(S.y-y)?S.x>x?2:1:S.y>y?0:3;W.npcs.push(n);W.solid[W.I(x,y)]=1;W.nb=null;raList.set(id,n);return n}
function raTake(id){const n=raList.get(id);if(!n)return;raList.delete(id);const i=W.npcs.indexOf(n);if(i>=0){W.npcs.splice(i,1);W.solid[W.I(n.x,n.y)]=0}W.nb=null}
let raT=0,raSum=null,raWait_=0,raOpenNow=[];
function raTick(dt){
  if(!raHooked){raHook();hud()}
  if((raT-=dt)>0)return;raT=.45;if(!raOkay()||room||RS||mode!=='world')return;const L=raOpenNow=raOpenList(),want=new Set,sg=L.map(e=>e.id).join()+(raSum?raSum.e.id:'')+(S.steps>>3);
  for(const e of L){const w=raWhere(e);e._w=w;const id='ra_'+e.id;if(w.out||w.far||w.room)continue;if(Math.hypot(w.x-S.x,w.y-S.y)>60)continue;want.add(id);const n=raList.get(id);if(n&&W.npcs.includes(n)&&n.x===w.x&&n.y===w.y)continue;if(n)raTake(id);if(S.x===w.x&&S.y===w.y||W.npcs.some(q=>q.x===w.x&&q.y===w.y))continue;const m=raPut(id,w.x,w.y,{n:raName(e.npc.who),look:raLook(e.npc.who),mark:'!',small:RA_KID.has(e.npc.who)});m.act=()=>raTalk(e,m)}
  /* the ones with nothing to tell you today */
  const T=W.townAt(S.x,S.y);if(T&&sgHas('c01.ash')){const busy=new Set(L.map(e=>e.npc.who)),d=Math.floor(S.steps/900),pool=RA_HANG.filter(w=>!busy.has(w)&&(w!=='ash'||S.end!=='hold'||sgHas('c57.dinner'))),h=hashStr(W.seed+T.id+d);for(let k=0;k<2;k++){const w=pool[(h>>>(k*4))%pool.length],id='raid_'+w;if(want.has(id))continue;const n=raList.get(id);if(n&&W.npcs.includes(n)&&Math.hypot(n.x-S.x,n.y-S.y)<70&&n.town===T.id&&n.dd===d+T.id){want.add(id);continue}
      if(n)raTake(id);let x0,y0;if(CT.on){const a=CT.at(CT.c,raAnchorNear()),l=a&&CT.local(a.x,a.y+6);if(!l)continue;x0=l.x+(k?7:-7);y0=l.y}else{const B=W.buildings.filter(b=>b.town===T.id&&['shop','smith','arcade','ranch','factory'].includes(b.k));if(!B.length)continue;const b=B[(h>>>(k*3+8))%B.length];x0=b.dx;y0=b.dy+1}const p=raStandNear(x0,y0,3,w+d);if(!p||Math.hypot(p.x-S.x,p.y-S.y)<7&&S.steps>50&&!raTick.on)continue;const m=raPut(id,p.x,p.y,{n:raName(w),look:raLook(w),small:RA_KID.has(w),dd:d+T.id});m.act=()=>raChat(w,m);want.add(id)}raTick.on=1}else raTick.on=0;
  if(raSum){const n=raSum.n;if(sgS().done[raSum.e.id]||!sgIf(raSum.e)||!W.npcs.includes(n)||Math.hypot(n.x-S.x,n.y-S.y)>48){raTake(n.id);raSum=null}else want.add(n.id)}
  for(const id of[...raList.keys()])if(!want.has(id))raTake(id);
  if(raTick.sg!==sg){raTick.sg=sg;hud()}
  /* small habits */
  for(const n of raList.values())if(!n.cue&&Math.random()<.1&&Math.hypot(n.x-S.x,n.y-S.y)<16)n.cue=[r1(RA_HABIT[n.look]||(n.mark?['wave','look','tap','yawn']:['look','scratch','tap','yawn'])),1500];
}
const RA_HABIT={rv_gus:['bow','shrug','yawn','cheer'],rv_ilse:['look','nod','point','tap'],rv_rook:['look','look','shrug'],rv_crust:['wave','sniff','facepalm','laugh'],rv_otto:['preen','no','look'],rv_hob:['yawn','scratch','wave'],rv_pim:['hop','cheer','wave'],ash:['wave','flexing','tap','laugh','hop'],vane:['wave','bow'],'Gaz Gasket':['flexing','preen','laugh'],'Ines Calder':['look','nod','tap']};
async function raTalk(e,n){if(!isFree()&&mode!=='talk')return;P.path=[];after=null;keys.clear();hold=null;raEv={n,npc:e};const ok=await sgPlay(e);if(sgS().done[e.id]){raS().T=S.steps;for(const k of Object.keys(raS().at))if(k===e.id||k.startsWith(e.id+'C'))delete raS().at[k];if(room){const i=room.npcs.indexOf(n);if(i>=0&&!e.stay){room.npcs.splice(i,1);room.solid[room.I(n.x,n.y)]=0}}else raTake(n.id);raT=0;save(true);hud()}return ok}

/* ---------- on the days when nothing is happening to them ---------- */
const RA_HANG=['gus','crust','ilse','rook','otto','hob','ash','pim'];
const RA_SAY={
  gus:[['',['I am practising standing in front. It is very exposed. How do you bear it?']],['',['I came second in a raffle. There was one ticket. I would rather not go into it.']],['c51.shoes',['I keep half a pie on me now. In case I see him.']],['c53.pie',['He ate nearly half. I have told everybody. I told the woman in the shop. She had only asked if I wanted a bag.']],['c56.stairs',['I have a sleeve at home. My mother is going to put it in the middle of the quilt.']]],
  crust:[['',['Try this. Do not ask what it is. I am going to watch your face, and then we will both know.']],['',['Up at four, bun, bun, bun, fight, cry, bun. I would not swap it.']],['c51.tin',['I made round ones today. No faces. I have gone right off a face on a biscuit.']],['c53.masks',['I went down to the cellar and I swept it. I put a chair out. It is only one chair. It is for whoever turns up.']]],
  ilse:[['',['No comment? You have a very loud way of saying nothing.']],['',['My editor cut a word. It was "not". I am now the subject of two lawsuits.']],['c52.map',['I have moved your pin again. You do walk a lot. Have you thought about a hobby where you sit down?']],['ra_press=1',['Eleven letters today, and all of them want to know if you are all right. One wants to know if you are single. I have kept that one back.']],['ra_press=2',['I have still got the page. I have not printed it. It is burning a hole in my good bag.']]],
  rook:[['',['I am not following you. I am walking in a direction that has you in it.']],['',['People keep saying good morning to me. What is the catch? There is a catch.']],['c50.coin',['Two more buttons this week. And a feather. The feather was on a win by one point. I have started to feel quite fond of whoever it is.']],['c55.book',['The tin is safe. I sleep with one hand on it. That is not a figure of speech, it has left a mark.']]],
  otto:[['',['Do not stand there, you are in my light. No. Stay. You are making a rather good shadow.']],['',['One does not SHOP. One is present while things are being bought.']],['c53.masks',['I have put a planter where the doctor used to be. It is a great deal less talkative.']]],
  hob:[['',['Do not get up. Oh, you are up. Well, do not sit down on my account.']],['',['Bramble has buried my hat. She has marked the place. It is very respectful.']],['c55.supper',['I have not been asked to stand on a stair in eleven years. I bought new laces.']]],
  pim:[['',['I am not lost. I am looking at this wall. I LIKE this wall.']],['',['Do you know how many legs there are in this town? I do. It is an odd number. I am going to count again.']],['c55.supper',['I am on hot drinks. For the stairs. It is the most important job. Bellamy said so, and he was not even using his kind voice.']]],
  ash:[['',['Oh, it is you. I was just telling Duck that you would turn up. He owes me a slug.']],['ra_duck',['Duck has learned to open doors. I have had to have a word with him about privacy.']],['c52.taken',['I tie a bit of string round Pickle at night now. One end on him and one end on me. We both fell down the stairs this morning.']],['c54.pond',['I asked my mother for a photograph of me as a baby. She has got four hundred. In every single one I am asleep, and you can see her shadow.']],['love',['I saw a cloud today that looked like you. It was a very smug cloud. I waved.']],['c57.dinner',['I have started having dreams. Did I say? They are RUBBISH. There was a horse, and it was also my landlady. I woke up and I told everybody. Nobody would listen. It was the best morning of my life.']]]
};
async function raChat(w,n){
  if(w==='ash'&&sgHas('c01.ash')&&S.end!=='hold'&&Math.random()<.35)return ashChat();const A=raS(),L=RA_SAY[w].filter(q=>raIf(q[0])),k=A.c['i'+w]=((A.c['i'+w]||0)+1)%997,t=L[L.length-1-(k-1)%L.length],[nm,look]=bdWho(w),c=await say(nm,sgTx(t[1]),look,w==='pim'?['Say goodbye']:['Say goodbye','Have a quick battle']);
  if(c===1){const fresh=S.steps-(A.c['b'+w]??-9999)>400,r=await sgFight({who:w,tm:1,count:3,d:0});mode='talk';if(r){const m=30+ribN()*35;if(fresh){A.c['b'+w]=S.steps;S.coins+=m}await say(nm,[fresh?`${r1(['Fair enough. Take it before I count it.','You have got better at that. I had hoped that you would not.'])} (You get ${m} coins.)`:'Nothing left to pay you with. I could sing something.'],look)}else await say(nm,[r1(['There. Now we are friends AND I won. That is a good day.','Do not look so glum. Have a bun. Have half a bun.'])],look)}mode='world';hud();save();
}
/* inside a Rest House */
{const o=makeRoom;makeRoom=b=>{const R=o(b);if(b.k==='rest'&&!CT.on&&raOkay())for(const e of raOpenList()){if(e.npc.spot!=='rest')continue;const w=raWhere(e);if(!w.room||w.room.id!==b.id)continue;const nm=raName(e.npc.who),i=R.npcs.findIndex(n=>n.n===nm);if(i>=0){R.solid[R.I(R.npcs[i].x,R.npcs[i].y)]=0;R.npcs.splice(i,1)}const s=[[6,4],[7,4],[5,4],[7,5],[6,5]].find(([x,y])=>!R.solid[R.I(x,y)]&&!R.npcs.some(n=>n.x===x&&n.y===y));if(!s)continue;const n={id:'ra_'+e.id,x:s[0],y:s[1],hx:s[0],hy:s[1],dir:0,n:nm,lines:[''],look:raLook(e.npc.who),mark:'!',ra:1};n.act=()=>raTalk(e,n);R.npcs.push(n);R.solid[R.I(...s)]=1}return R}}

/* ---------- the older scenes stop happening out of thin air: whoever wants to talk to you is standing there ---------- */
const RA_AUTO=new Set(['c01.ash','c02.road','c04.back']);
const raFirst=e=>{let w=null;for(const s of e.do){if(s[0]==='say'||s[0]==='ask'){if(s[1]&&s[1]!=='lead'&&raIsBody(s[1])){w=s[1];break}}else if(s[0]==='film'&&(s[3][0].at||[]).some(a=>a[0]==='van')){w='man';break}else if(s[0]==='film'&&(s[3][0].at||[]).some(a=>a[0]==='nell')){w='nell';break}}return w};
sgStep=()=>{
  if(room||S.steps%5||sneaking||!isFree()||nab||raSum||roam.some(r=>Math.hypot(r.x-S.x,r.y-S.y)<4))return false;const e=sgNext(['any',W.townAt(S.x,S.y)?'town':'road'],null);if(!e)return false;
  const w=RA_AUTO.has(e.id)?null:raFirst(e),p=w&&!CT.up?raAhead():null;if(w&&!CT.up&&!p)return false;
  if(p){const nm=raName(w),n=raPut('ras_'+e.id,p.x,p.y,{n:nm,look:raLook(w),mark:'!',small:RA_KID.has(w),raw:w});n.act=()=>raTalk(e,n);n.cue=['wave',1600];raSum={e,n};snd('chime');toast(w==='man'&&!S.vane?'Somebody is standing a little way off, very still.':`${nm} is a little way off, and wants a word with you.`,4600);return true}
  P.path=[];after=null;keys.clear();hold=null;mode='talk';setTimeout(()=>sgPlay(e),240);return true;
};
/* somewhere you could walk to, six to ten steps on, in front of you if that can be done */
function raAhead(){
  const D=new Map([[W.I(S.x,S.y),0]]),q=[[S.x,S.y]],[fx,fy]=DIRS[S.dir];let b=null,bs=1e9;for(let h=0;h<q.length&&h<700;h++){const[x,y]=q[h],d=D.get(W.I(x,y));if(d>12)break;if(d>=6){let f=0;for(const[u,v]of DIRS)f+=solidAt(x+u,y+v)?0:1;const s=Math.abs(d-7)-((x-S.x)*fx+(y-S.y)*fy)*.35+(4-f)*1.5+(W.obj[W.I(x,y)]?3:0)+(W.npcs.some(n=>Math.max(Math.abs(n.x-x),Math.abs(n.y-y))<2)?6:0);if(s<bs&&f>1&&!nearBy().buildings.some(q=>Math.abs(q.dx-x)<2&&y>q.dy&&y<q.dy+3)){bs=s;b={x,y}}}for(const[u,v]of DIRS){const X=x+u,Y=y+v,i=W.I(X,Y);if(D.has(i)||solidAt(X,Y))continue;D.set(i,d+1);q.push([X,Y])}}return b;
}

/* ---------- finding them: over the head, on the maps, in the goal box, in the journal ---------- */
{const o=drawStory;drawStory=function(t,dt){o(t,dt);if(room||RS)return;raTick(dt);if(!isStill.matches)for(const n of raList.values())if(n.mark&&Math.hypot(n.x-P.fx,n.y-P.fy)<20&&Math.random()<dt*5)glow.add({x:n.x+.5+(Math.random()-.5)*.4,y:heightAt(n.x+.5,n.y+.6)+(n.small?1.2:1.5)+Math.random()*.2,z:n.y+.6,vy:.5,life:.7,size:.26,cell:'star',col:[1,.86,.4]})}}
{const o=storyLabels;storyLabels=function(px,pz,py){o(px,pz,py);if(RS)return;for(const n of raList.values()){const d=Math.hypot(n.x-P.fx,n.y-P.fy);if(d>(n.mark?14:4))continue;const q=project(cam3,n.x+.5,heightAt(n.x+.5,n.y+.6)+(n.small?1.05:1.3),n.y+.6);if(q.x<0||q.x>lowW)continue;label(n.n,q.x,q.y-(n.mark?29+Math.round(Math.sin(performance.now()/260)*2):14),n.mark?'#8a5a10':'#3a3a5a')}}}
{const o=drawRoom;drawRoom=(now,dt)=>{o(now,dt);const R=room;if(R&&!RS)for(const n of R.npcs)if(n.ra&&n.mark){const q=project(cam3,n.x+.5,1.32,n.y+.6);label('!',q.x,q.y-28+Math.round(Math.sin(now/260)*2),'#ffcf2e','#200')}}}
const raPins=()=>raOkay()&&!RS?[...(raOpenNow||[]).map(e=>e._w).filter(w=>w&&!w.out).map((w,i)=>({x:w.x,y:w.y,c:'#ffcf2e',n:raOpenNow[i]&&raName(raOpenNow[i].npc.who)})),...(raSum?[{x:raSum.n.x,y:raSum.n.y,c:'#ffcf2e'}]:[])]:[];
{const o=typeof mapPins==='function'?mapPins:null;window.mapPins=()=>[...(o?o()||[]:[]),...raPins()]}
const raDir=w=>{const x=w.x-S.x,y=w.y-S.y,d=Math.round(Math.hypot(x,y));if(d<12)return'close by';const a=(y<-Math.abs(x)*.4?'north':y>Math.abs(x)*.4?'south':'')+(Math.abs(x)>Math.abs(y)*.4?(y<-Math.abs(x)*.4||y>Math.abs(x)*.4?'-':'')+(x>0?'east':'west'):'');return`${d} steps ${a}`};
/* the goal box belongs to game.js, which is read later, so this takes hold on the first tick */
let raHooked=0;function raHook(){raHooked=1;const o=hud;hud=()=>{o();if(!S||!W||room||!raOkay())return;const g=$('goal');if(raSum){g.append(el('div.raline',{style:'margin-top:5px;padding-top:4px;border-top:1px solid rgba(255,220,130,.4);color:#ffe08a'},`! ${raSum.n.n} wants a word. ${raDir(raSum.n)[0].toUpperCase()+raDir(raSum.n).slice(1)}.`));return}const e=raOpenNow&&raOpenNow.find(e=>!sgS().done[e.id]);if(!e)return;const w=e._w||raWhere(e);g.append(el('div.raline',{style:'margin-top:5px;padding-top:4px;border-top:1px solid rgba(255,220,130,.4);color:#ffe08a'},`! ${raName(e.npc.who)} is waiting ${w.n}${w.out?'':', '+raDir(w)}.`))}}
{const o=storyTab;storyTab=function(){const a=o(),q=sgS(),L=a[0],add=(h,t)=>L.append(el('div.item',el('div',el('b',h),el('small',t))));if(!L||!L.append)return a;
  for(const e of raOpenList()){const w=raWhere(e);L.prepend(el('div.item',el('div',el('b',{style:'color:#ffe08a'},'! '+raName(e.npc.who)),el('small',`${e.npc.hint} ${w.n[0].toUpperCase()+w.n.slice(1)}.`))))}
  const m=[['c53.masks','One, two and five'],['c54.goat','six'],['c56.stairs','four']].filter(k=>q.done[k[0]]).map(k=>k[1]);if(m.length)add('The masks',`${m.join(', ')}. ${m.length<3?'Seven people wore one, thirty years ago.':'One is at the bottom of the sea. One was never handed in.'}`);
  if(q.done['c52.map'])add('Ilse\'s map','Somebody only ever takes a monster from the people who are kind to you. It is always back by breakfast.');if(q.done['c50.coin'])add('The whisker','Somebody bets on you, every time, to win by a whisker. They pay in buttons.');return a}}

/* ---------- what the ending does to somebody who was a dream. The scene is as it always was; there is one more line in it ---------- */
{const o=goodEnding;goodEnding=async()=>{const L=S.got.strings?LORE.farewell2:LORE.farewell,on=sgHas('c56.door'),x=['',sgTx(['There is a yellow bag on the bottom step, sitting by itself. The strap is still warm.','There are crusts beside it. {He} always gave away the crusts.'])];if(on)L.splice(3,0,x);try{return await o()}finally{if(on)L.splice(L.indexOf(x),1)}}}
{const o=ashChat;ashChat=async()=>{if(sgHas('c54.pond')&&!raS().c.ashrest&&S.end!=='hold'){raS().c.ashrest=1;await say(ASHN,sgTx(['I have been sitting here looking at my own hand. It has a scar on it, from a tin of peaches. Who would bother to dream up a tin of peaches?']),LOOKS.ash)}return o()}}
