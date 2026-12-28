'use strict';
/* The Game Corner, second helping: a five-line slot machine with a jackpot, the bunny crew and their drinks,
   and behind the curtain the Bet-a-Battle Den, where trainers fight and everybody has money on it. Island coins only. */
const arc=()=>{const a=S.arc=S.arc||{net:0};if(!a.jack)a.jack=2000;return a};
/* Clover Soda: the next bet you lose gives half of it back */
function lostBet(n){const a=arc();if(!a.soda)return'';a.soda=0;const h=Math.floor(n/2);tally(h);return` The clover works: ${h} coins come back.`}

/* ---------- slots ---------- */
/* 0 1 2 monsters, 3 ring, 4 crown, 5 star. The star stands in for anything */
const SLW=[30,26,20,13,7,4],SLPAY=[5,6,11,30,90,300],SLINES=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]],SLNAME=['three alike','three alike','three alike','three rings','three crowns','three stars'];
const slotSym=()=>{let q=live()*100;for(let i=0;i<6;i++)if((q-=SLW[i])<0)return i;return 0},slotGrid=()=>[0,1,2].map(()=>[slotSym(),slotSym(),slotSym()]);
/* grid[reel][row]; returns coins won, the winning lines, and whether the jackpot or the egg round came up */
function slotScore(g,bet){
  const L=bet/5,hits=[];let win=0,jack=false;SLINES.forEach((l,i)=>{const s=l.map((y,x)=>g[x][y]),k=s.find(v=>v!==5)??5;if(s.every(v=>v===k||v===5)){hits.push({i,k,pay:Math.round(L*SLPAY[k])});if(k===5&&i===0)jack=true;else win+=Math.round(L*SLPAY[k])}});
  return{win,hits,jack,eggs:g.flat().filter(v=>v===4).length>=3};
}
let slotPics=null;
function slotArt(){
  if(slotPics)return slotPics;const G_=(k,f,o)=>propSnap(k,()=>{const g=new Geo();g.at(0,0,0);f(g);return g.build()},o);
  return slotPics=[SP[0],SP[8],SP[15]].map(s=>monSnap(s)).concat(
    G_('slring',g=>{for(let i=0;i<20;i++){const a=i/20*6.283,b=(i+1)/20*6.283;g.limb([Math.sin(a)*.5,.6+Math.cos(a)*.5,0],[Math.sin(b)*.5,.6+Math.cos(b)*.5,0],.13,.13,'gold',[.55,.95,1.05],{n:9})}},{y:.6,d:3.7,ry:.3}),
    G_('slcrown',g=>{g.limb([0,.12,0],[0,.5,0],.52,.6,'gold',WHITE,{n:16});for(let i=0;i<6;i++){const a=i/6*6.283;g.limb([Math.sin(a)*.54,.46,Math.cos(a)*.54],[Math.sin(a)*.68,1.02,Math.cos(a)*.68],.17,0,'gold',WHITE,{n:8});g.ellipsoid(Math.sin(a)*.68,1.04,Math.cos(a)*.68,.09,.09,.09,'white',i%2?[1,.3,.4]:[.4,.7,1],{seg:7,ring:5})}},{y:.58,d:4.1}),
    G_('slstar',g=>{for(let i=0;i<5;i++){const a=i/5*6.283,p=(q,r)=>[Math.sin(q)*r,.6+Math.cos(q)*r,0];for(const z of[-1,1])for(const s of[-1,1])g.tri([0,.6,.24*z],p(a,.72),p(a+s*.628,.32),'gold',[1.15,1.05,.7],{n:[s*.4,.3,z],hard:1})}},{y:.6,d:3.4,ry:.25}));
}
let slotM=null;
function slotsPanel(st){
  const A=arc();st=st&&st.bet?st:{bet:10,g:slotGrid(),r:[0,1,2].map(()=>({pos:0,to:0,s:[]})),busy:0,msg:'Five lines. Stars stand in for anything.',bits:[],hits:[],t:0};slotM=st;st.r.forEach((q,i)=>{if(!q.s.length){q.s=st.g[i].slice();q.pos=q.to=0}});
  const re=()=>{if($('slotcv'))slotsPanel(st)},cv=el('canvas',{id:'slotcv',width:720,height:432});
  const side=()=>el('div.slside',el('div.jack',el('small','Jackpot'),el('b',{id:'jackn'},String(A.jack))),el('p',{id:'slmsg','aria-live':'polite'},st.msg));
  openPanel('Lucky Paws','#a82458',()=>[el('div.slotwrap',cv,side()),
    st.eggs?el('div.eggs',el('p','Three crowns! Pick an egg.'),el('div.row',{style:'justify-content:center'},st.eggs.map((m,i)=>el('button.big.sun',{disabled:st.open!=null,onclick:()=>openEgg(i)},st.open!=null?`x${m}`:'?')))):
    el('div.row',{style:'justify-content:center;margin-top:12px'},bets(st,re),el('button.big.coral',{id:'slgo',onclick:e=>{e.currentTarget.blur();slotKey()}},'Pull',el('small','Space'))),
    el('p.tiny',{style:'margin-top:10px'},`Your bet covers all five lines. Per line: monsters pay x5, x6 or x11, rings x30, crowns x90, stars x300, and three stars across the middle take the jackpot. Three crowns anywhere open the egg round. Over many spins it returns about 93 coins for every 100.${A.soda?' Your Clover Soda is fizzing.':''}`),el('p',`${S.coins} coins`),netLine()],()=>{slotM=null});
  if(!st.loop){st.loop=1;let last=performance.now();const step=now=>{if(slotM!==st||!$('slotcv')){st.loop=0;return}slotDraw(st,now,Math.min(.05,(now-last)/1000));last=now;requestAnimationFrame(step)};requestAnimationFrame(step)}
  function openEgg(i){if(st.open!=null)return;st.open=i;const w=st.bet*st.eggs[i];tally(w);snd('win');rain(st,40);st.msg=`The egg holds ${w} coins!`;save();re();setTimeout(()=>{st.eggs=null;st.open=null;if(slotM===st)re()},1900)}
}
const rain=(st,n)=>{for(let i=0;i<n;i++)st.bits.push({x:Math.random()*720,y:-20-Math.random()*200,vx:(Math.random()-.5)*80,vy:120+Math.random()*200,r:8+Math.random()*7,a:Math.random()*6})};
/* one button: pull the lever, then stop the reels one by one if you cannot wait. Stopping early never changes the result */
function slotKey(){
  const st=slotM;if(!st||st.eggs)return;
  if(st.busy){const q=st.r.find(q=>q.on&&!q.cut);if(q){q.cut=1;q.t0=performance.now()-q.d+150;q.from=q.to-2.2;q.d0=150;snd('tap')}return}
  if(S.coins<st.bet){st.msg='Not enough coins for that bet.';const m=$('slmsg');if(m)m.textContent=st.msg;return}
  const A=arc();tally(-st.bet);A.jack+=Math.ceil(st.bet*.03);st.busy=1;st.hits=[];st.msg='';st.g=slotGrid();const now=performance.now(),still=isStill.matches;snd('dash');
  st.r.forEach((q,i)=>{const old=[0,1,2].map(k=>q.s[Math.round(q.to)+k]??0),n=still?4:16+i*9;q.s=old.concat(Array.from({length:n-3},slotSym),st.g[i]);q.from=0;q.to=n;q.pos=0;q.t0=now;q.d=still?120:850+i*480;q.d0=0;q.on=1;q.cut=0});
  const m=$('slmsg'),j=$('jackn'),b=$('slgo');if(m)m.textContent='';if(j)j.textContent=A.jack;if(b)b.firstChild.textContent='Stop';
}
function slotDone(st){
  const A=arc(),R=slotScore(st.g,st.bet);st.busy=0;st.hits=R.hits;let w=R.win;if(R.jack){w+=A.jack;A.jack=2000}
  if(w){tally(w);snd(w>=st.bet*4?'win':'up');rain(st,R.jack?160:Math.min(70,6+Math.round(w/st.bet*6)));st.msg=R.jack?`JACKPOT! ${w} coins!`:`${w} coins! ${R.hits.length>1?R.hits.length+' lines at once.':'That is '+SLNAME[R.hits[0].k]+'.'}`}
  if(R.eggs){const e=[2,4,9];st.eggs=live.shuffle?live.shuffle(e):e.sort(()=>live()-.5);snd('fuse')}
  if(!w&&!R.eggs){snd('miss');st.msg=r1(['Nothing this time.','So close to something.','The machine makes a sorry noise. It is not sorry.','The crown waves on its way past.','A line of three strangers.'])+lostBet(st.bet)}
  save();if($('slotcv'))slotsPanel(st);else if(w)toast(`The slots paid ${w} coins.`);
}
function slotDraw(st,now,dt){
  const cv=$('slotcv'),x=cv.getContext('2d'),W_=720,H_=432,art=slotArt(),cw=208,ch=124,x0=24,y0=30;st.t+=dt;
  x.fillStyle='#3a0d28';x.fillRect(0,0,W_,H_);for(let i=0;i<44;i++){const p=i/44*2*(W_+H_-24),q=p<W_-12?[p+6,9]:p<W_+H_-24?[W_-9,p-W_+18]:p<2*W_+H_-36?[2*W_+H_-30-p,H_-9]:[9,2*(W_+H_-24)-p+6],on=(Math.floor(st.t*(st.busy?12:3))+i)%3===0;x.fillStyle=on?'#ffe27a':'#7a2c4c';x.beginPath();x.arc(q[0],q[1],on?6:4.5,0,7);x.fill()}
  let run=0;st.r.forEach((q,i)=>{const X_=x0+i*(cw+16);
    if(q.on){const u=clamp01((now-q.t0)/(q.cut?q.d:q.d));let e;if(q.cut){const v=clamp01((now-(q.t0+q.d-150))/150);e=q.from+(q.to-q.from)*(1-(1-v)**2);if(v>=1)q.on=0}else{e=q.to*(u<.8?u*1.12:.896+(1-.896)*(1-(1-(u-.8)/.2)**2));if(u>=1)q.on=0}q.pos=q.on?e:q.to;if(!q.on){q.bump=1;snd('hit')}}
    q.bump=Math.max(0,(q.bump||0)-dt*5);if(q.on)run=1;
    x.save();x.beginPath();x.rect(X_,y0,cw,ch*3);x.clip();const G_=x.createLinearGradient(0,y0,0,y0+ch*3);G_.addColorStop(0,'#b9a7cf');G_.addColorStop(.5,'#fffaf0');G_.addColorStop(1,'#b9a7cf');x.fillStyle=G_;x.fillRect(X_,y0,cw,ch*3);
    const b=Math.floor(q.pos),f=q.pos-b,fast=q.on&&!q.cut;for(let k=-1;k<4;k++){const s=q.s[b+k];if(s==null)continue;const y=y0+(k-f)*ch+Math.sin(q.bump*3.1)*9;x.globalAlpha=fast?.55:1;if(fast)x.drawImage(art[s],X_+48,y-26,112,ch+48);x.drawImage(art[s],X_+46,y+4,116,116)}x.globalAlpha=1;
    const s1=x.createLinearGradient(0,y0,0,y0+ch*3);s1.addColorStop(0,'rgba(40,10,50,.55)');s1.addColorStop(.22,'rgba(40,10,50,0)');s1.addColorStop(.78,'rgba(40,10,50,0)');s1.addColorStop(1,'rgba(40,10,50,.55)');x.fillStyle=s1;x.fillRect(X_,y0,cw,ch*3);x.restore();x.lineWidth=5;x.strokeStyle='#ffd25a';x.strokeRect(X_,y0,cw,ch*3)});
  if(st.busy&&!run)return slotDone(st);
  const C=['#ff4a68','#2fc6ff','#7be05a','#ffb52e','#c77bff'];st.hits.forEach((h,n)=>{if(!isStill.matches&&Math.floor(st.t*3)%Math.max(2,st.hits.length+1)===(n+1)%Math.max(2,st.hits.length+1)&&st.hits.length>1)return;x.lineWidth=9;x.lineJoin='round';x.strokeStyle='#fff';const P_=()=>{x.beginPath();SLINES[h.i].forEach((r,i)=>x[i?'lineTo':'moveTo'](x0+i*(cw+16)+cw/2,y0+(r+.5)*ch))};P_();x.stroke();x.lineWidth=5;x.strokeStyle=C[h.i];P_();x.stroke();SLINES[h.i].forEach((r,i)=>{x.strokeStyle=C[h.i];x.lineWidth=5;x.strokeRect(x0+i*(cw+16)+7,y0+r*ch+5,cw-14,ch-10)})});
  st.bits=st.bits.filter(q=>q.y<H_+20);for(const q of st.bits){q.vy+=420*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=dt*8;x.save();x.translate(q.x,q.y);x.scale(Math.max(.15,Math.abs(Math.cos(q.a))),1);x.fillStyle='#b9770c';x.beginPath();x.arc(0,1.5,q.r,0,7);x.fill();x.fillStyle='#ffd84a';x.beginPath();x.arc(0,0,q.r-1,0,7);x.fill();x.restore()}
}
addEventListener('keydown',e=>{if(e.key!==' '||!slotM||!$('slotcv')||$('sheet').hidden)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)slotKey()},true);

/* ---------- the bunny crew ---------- */
Object.assign(LOOKS,{bunA:{shirt:'#23203a',skin:'#f0c39a',hair:'#c8502e',hat:null,pants:'#3a3358',bag:'#23203a',long:1,bunny:'#ffffff'},bunB:{shirt:'#a8234e',skin:'#8a5a3a',hair:'#1d1626',hat:null,pants:'#3a2038',bag:'#a8234e',long:1,bunny:'#ffd9e6'},bunC:{shirt:'#1f5a7a',skin:'#dba577',hair:'#e9c14c',hat:null,pants:'#22364e',bag:'#1f5a7a',bunny:'#fff3c8'}});
const BUNNY=[['Clementine','bunA'],['Roxy','bunB'],['Barnaby','bunC']];
async function serve(n){
  n.dir=[3,2,1,0][S.dir];n.cue=['wave',1100];
  const k=await say(n.n,[r1(['Drinks? The ears are part of the uniform. The attitude is mine.','Thirsty? I have walked nine miles tonight and never left this room.','What can I get you? The tail is not on the menu.','Careful with the slots, hon. They bite slowly.']),'What will it be?'],LOOKS[n.look],['Carrot Fizz, 10','Clover Soda, 30','Moon Milk, 25','Got any tips?','Nothing, thanks']);
  const buy=p=>{if(S.coins<p){say(n.n,['Your purse says no. Tap water is free. It is also warm.'],LOOKS[n.look]);return false}S.coins-=p;snd('up');hud();save();return true};
  if(k===0&&buy(10)){P.cue=['cheer',1000];trainerXp(2);return say(n.n,[r1(['One Carrot Fizz. The orange part is mostly orange.','Drink it quickly. It gets ideas.'])],LOOKS[n.look])}
  if(k===1){if(arc().soda)return say(n.n,['One clover at a time. House rule. Also clover rule.'],LOOKS[n.look]);if(buy(30)){arc().soda=1;save();return say(n.n,['Clover Soda. The next bet you lose gives you half of it back. Do not ask how.'],LOOKS[n.look])}}
  if(k===2&&buy(25)){healAll();snd('heal');hud();save();return say(n.n,['Moon Milk for the whole team. They will be right as rain. Rain is also milk, on the moon.'],LOOKS[n.look])}
  if(k===3)return say(n.n,[r1(['The best odds in the house are behind the curtain, if you can fight.','Nobody beats a slot machine by being angry at it. I have watched.','In the Den, look at the types before you look at the size.','A long shot pays more because it mostly does not.','When you are ahead, buy a drink and go home. I say that to everyone. Nobody buys the drink.'])],LOOKS[n.look]);
}
/* called by makeRoom for every Game Corner */
function arcadeExtras(R,put,who,r){
  for(const[k,x,y]of[[0,6,6],[1,11,5]]){const[n,l]=BUNNY[k],w=who(x,y,n,[''],{look:l,wander:1});w.act=()=>serve(w)}
  put('curtain',15,1,2,1,{act:()=>enterDen(R.b)});
}
FURN.curtain=(g,f)=>{for(let i=0;i<10;i++){const x=-.95+i*.21;g.limb([x,0,-.36+(i%2)*.06],[x,1.75,-.38+(i%2)*.05],.13,.12,'fur',i%2?[.78,.1,.22]:[.6,.06,.17],{n:8})}g.limb([-1.05,1.8,-.36],[1.05,1.8,-.36],.05,.05,'gold',WHITE,{n:8,cap:1});g.box(-.8,1.86,-.44,.8,2.22,-.36,'white',[.16,.08,.3],{back:1});for(let i=0;i<9;i++)g.ellipsoid(-.72+i*.18,1.9,-.34,.03,.03,.03,'white',[1,.85,.4],{s:-1,seg:5,ring:3})};

/* ---------- the Bet-a-Battle Den ---------- */
BUILD.den={n:'Bet-a-Battle Den',w:4,h:3};
const enterDen=b=>enterRoom({...b,id:b.id+'den',k:'den',den:b});
FURN.pit=(g,f)=>{const a=f.w/2-.1,b=f.h/2-.1;g.box(-a,0,-b,a,.16,b,'board',[.5,.3,.24],{back:1});g.quad([-a+.12,.17,b-.12],[a-.12,.17,b-.12],[a-.12,.17,-b+.12],[-a+.12,.17,-b+.12],'sand',[.98,.86,.6],{n:[0,1,0]});
  for(let i=0;i<24;i++){const q=i/24*6.283,w=(i+1)/24*6.283,p=(t,k)=>[Math.sin(t)*k*1.35,.18,Math.cos(t)*k];g.quad(p(q,1),p(w,1),p(w,.9),p(q,.9),'white',[1,.98,.9],{n:[0,1,0]})}
  const P_=[[-a,-b],[a,-b],[a,b],[-a,b]];P_.forEach(([x,z],i)=>{g.limb([x,.1,z],[x,.92,z],.09,.08,'gold',WHITE,{n:8,cap:1});g.ellipsoid(x,.98,z,.11,.11,.11,'white',i%2?[1,.3,.35]:[.35,.6,1],{seg:8,ring:5});const[X_,Z_]=P_[(i+1)%4];for(const h of[.45,.75])g.limb([x,h,z],[X_,h,Z_],.028,.028,'white',h>.6?[1,.3,.35]:[1,1,1],{n:5})})};
FURN.board=(g,f)=>{g.box(-f.w/2+.08,.7,-.42,f.w/2-.08,2.05,-.34,'board',[.3,.18,.14],{back:1});g.quad([-f.w/2+.18,.8,-.33],[f.w/2-.18,.8,-.33],[f.w/2-.18,1.95,-.33],[-f.w/2+.18,1.95,-.33],'white',[.14,.26,.2],{s:-1});for(let i=0;i<4;i++)for(const s of[-1,1])g.box(s*f.w*.24-.38,1.68-i*.24,-.325,s*f.w*.24+.1+((i*7)%4)*.1,1.75-i*.24,-.32,'white',[1,.96,.8],{s:-1})};
const FIGHTERS=[['Big Dot',5,.88],['Mister Fudge',7,.7],['The Accountant',6,.9],['Nana Crunch',1,.84],['Silent Kev',0,.76],['Twice Vera',4,.8],['Count Ham',2,.66],['Loud Lou',3,.72],['Duchess Pip',4,.86],['Rusty Olga',7,.78]];
const PUNTERS=['Edda','Old Tam','Bix','Marguerite','Flip','Doctor Nib'];
function denRoom(R,put,who,pet,r){
  Object.assign(R,{w:15,h:10,ex:8,n:'Bet-a-Battle Den',wall:[.3,.13,.2],cell:'brick',floor:'plank',fc:[.62,.44,.4]});
  put('board',6,1,4,1,{act:()=>denPanel()});put('pit',5,4,6,3,{act:()=>joinPanel()});put('counter',2,4,1,3);put('barrel',1,1);put('barrel',2,1);put('crate',15,1);put('plant',1,10);put('plant',15,10);put('sofa',13,8,2,1,{c:[.6,.16,.26],ry:PI});put('stool',12,3);put('stool',12,5);put('stool',5,8);put('stool',10,8);
  who(3,3,'Odds Magda',[''],{act:()=>denPanel(),look:4});who(12,7,'Pit Boss',[''],{act:()=>joinPanel(),look:6});
  const lines=[['I bet on the small one. The small one ate the big one\'s hat. I count that.'],['Never bet against Nana Crunch. She knows where you live. She brings soup.'],['I have a system. It is losing, but it is a system.'],['The Accountant wins by exactly as much as he needs to.'],['You look like you can fight. Get in the ring. I will bet on somebody.']];
  [[4,8],[9,8],[13,4],[4,3]].forEach(([x,y],i)=>{const w=who(x,y,PUNTERS[i],lines[(i+r.int(0,4))%5]);w.dir=y>6?3:x>10?1:0});
  const[bn,bl]=BUNNY[r.chance(.5)?2:r.int(0,1)],w=who(11,9,bn,[''],{look:bl,wander:1});w.act=()=>serve(w);
  /* a warm-up bout in the ring, just for show */
  const L=SP.filter(s=>s.rar<2&&!s.queen);for(const s of[0,1])pet(spawn(r.pick(L),10,r),s?9:6,5,{w:1e9,yaw:s?-PI/2:PI/2});let next=1;const M=R.mons.slice();
  R.tick=(t,dt)=>{if((next-=dt)>0)return;next=1.1+Math.random()*1.3;const a=Math.random()<.5?0:1;M[a].cue=[r1(['jab','headbutt','spin','kick']),620];setTimeout(()=>{M[1-a].cue=[r1(['flinch','dodge','hop','guard']),520]},230);if(Math.random()<.5)for(const n of R.npcs)if(!n.act&&Math.random()<.5)n.cue=[r1(['cheer','gasp','laugh','facepalm']),1100]};
}
/* how a CPU plays its side: hits most beats, blocks now and then */
const specAct=(q,sk)=>{if(q.kind==='def'){const x=Math.random();return{block:x<sk*.22?2:x<sk*.7?1:0}}const n=armBeats(B?swordOf(B.b.a(0)):{},q.m).length;let h=0,p=0;while(h<n&&Math.random()<.55+sk*.45){h++;if(Math.random()<sk*.4)p++}return{hits:h,n,perfect:p}};
const cloneTeam=T=>T.map(c=>{const q=JSON.parse(JSON.stringify(c));q.hp=maxHp(q);return q});
/* plays the match out many times, unseen, to set honest odds */
function winChance(A,B_,sk,n=40){
  let w=0;for(let i=0;i<n;i++){const b=new Battle(cloneTeam(A),cloneTeam(B_),{species:SP,trainer:1,smart:1,spectate:1});let t=0;
    while(!b.over&&t++<70){const g=b.turnOf(b.ai(0));let r=g.next();while(!r.done)r=g.next(specAct(r.value,sk));b.flush();if(b.needSwap&&!b.over){b.swap(0,b.s[0].team.findIndex(q=>q.c.hp>0),true);b.needSwap=false;b.flush()}}
    if(b.over==='win'||!b.over&&b.a(0).c.hp>b.a(1).c.hp)w++}
  return(w+1)/(n+2);
}
const denTeam=(lv,n,big)=>Array.from({length:n},()=>{const L=SP.filter(s=>s.rar<3&&!s.queen&&(big?s.titan:!s.titan)),c=spawn(live.pick(L),Math.max(4,lv+live.int(-1,1)),live);if(live.chance(.3))c.w=live.pick(['gladius','jian','shamshir','khopesh']);c.hp=maxHp(c);return c});
const denLv=()=>clamp(Math.max(8,...S.party.map(c=>c.lv)),8,52),rec=f=>{const a=arc();a.rec=a.rec||{};return a.rec[f[0]]=a.rec[f[0]]||[0,0]};
function makeMatch(){let m;for(let k=0;k<7;k++){const[a,b]=live.shuffle(FIGHTERS.slice()),lv=denLv()+live.int(-3,3),big=lv>=18&&live.chance(.22),n=big?1:live.int(1,2),A=denTeam(lv,n,big),B_=denTeam(lv+live.int(-1,2),n,big),p=winChance(A,B_,a[2]);m={a,b,A,B:B_,p,big};if(p>.16&&p<.84)break}return m}
const denOdds=p=>Math.max(1.1,Math.round(.92/clamp(p,.06,.94)*10)/10);
let denM=null;
function denPanel(st){
  st=st&&st.m?st:denM||{m:makeMatch(),bet:25,pick:0,busy:0};denM=st;const m=st.m,re=()=>denPanel(st),O=[denOdds(m.p),denOdds(1-m.p)];
  const card=(i)=>{const f=i?m.b:m.a,T_=i?m.B:m.A,r=rec(f);return el('button.dencard'+(st.pick===i?'.sel':''),{onclick:()=>{st.pick=i;re()}},el('b',f[0]),el('small',`${r[0]} won, ${r[1]} lost`),el('div.row',{style:'justify-content:center'},T_.map(c=>{const p=pic(c,150);p.style.cssText=`width:${T_.length>1?96:140}px;height:${T_.length>1?96:140}px`;return el('span',{style:'display:grid;justify-items:center;gap:2px'},p,el('small',`${nameOf(c)} Lv ${c.lv}`),el('span.row',{style:'gap:3px;justify-content:center'},typesOf(c).map(ty)))})),el('span.odds',`pays x${O[i]}`))};
  openPanel('Bet a battle','#7a1f3a',()=>[el('p',m.big?'Main event! Giants tonight. Mind the ropes.':'Next bout. Who takes it?'),el('div.denrow',card(0),el('span.vs','VS'),card(1)),
    el('div.row',{style:'justify-content:center;margin-top:12px'},bets(st,re,[25,50,100,250]),el('button.big.coral',{disabled:S.coins<st.bet,onclick:()=>watch(st,O)},'Place bet and watch')),
    el('div.row',{style:'justify-content:center;margin-top:8px'},el('button',{onclick:()=>{denM=null;denPanel()}},'Skip this bout'),el('button.sun',{onclick:()=>joinPanel()},'Step into the ring yourself')),
    el('p.tiny',{style:'margin-top:10px'},`The odds come from playing the match out forty times first. The house keeps about 8 coins in 100.${arc().soda?' Your Clover Soda is fizzing.':''}`),el('p',`${S.coins} coins`),netLine()]);
}
async function watch(st,O){
  if(S.coins<st.bet)return;const m=st.m,mine=st.pick,f=mine?m.b:m.a;closePanel();mode='talk';tally(-st.bet);save(true);denM=null;
  const r=await startBattle(cloneTeam(m.A),cloneTeam(m.B),{trainer:1,smart:1,stadium:1,spectate:1,skill:m.a[2],myName:m.a[0],myLook:LOOKS[m.a[1]],foeName:m.b[0],look:LOOKS[m.b[1]],stake:`${st.bet} on ${f[0]}`});
  const w=r.over==='win'?0:1,W_=w?m.b:m.a,L=w?m.a:m.b;rec(W_)[0]++;rec(L)[1]++;mode='world';$('hud').hidden=false;
  const ok=w===mine;if(ok){const c=Math.round(st.bet*O[w]);tally(c);snd('win');P.cue=['cheer',1300];toast(`${W_[0]} wins! You collect ${c} coins.`,4200)}else{snd('miss');P.cue=['facepalm',1300];toast(`${W_[0]} wins. Your ${st.bet} coins are gone.${lostBet(st.bet)}`,4200)}
  hud();save(true);
}
/* step in yourself: the regulars bet for you or against you, and if you win you take what the doubters put down */
let joinM=null;
function joinPanel(st){
  if(!S.party.some(c=>c.hp>0))return void toast('Your team can barely stand. Try a Moon Milk first.');
  if(!st)st=joinM&&joinM.lv===denLv()?joinM:{lv:denLv(),w:50,pick:0,opp:live.shuffle(FIGHTERS.slice()).slice(0,3).map((f,i)=>({f,T:denTeam(denLv()+[-2,0,2][i],Math.min(3,Math.max(1,S.party.length)),0)}))};joinM=st;
  const me=S.party.slice(0,3);for(const q of st.opp)if(q.p==null){q.p=winChance(me,q.T,.84,30);q.crowd=PUNTERS.map(n=>({n,yes:live()<clamp(q.p+live.range(-.25,.25),.08,.92),k:live.range(.35,.85)}));if(q.crowd.every(c=>c.yes))for(const i of[live.int(0,2),live.int(3,5)])q.crowd[i].yes=false}
  const q=st.opp[st.pick],a=arc(),boost=Math.min(2.2,Math.max(.8,.5/q.p)),stake=c=>Math.max(5,Math.round(st.w*c.k*boost/5)*5),pot=Math.round(q.crowd.filter(c=>!c.yes).reduce((s,c)=>s+stake(c),0)*(1+Math.min(.5,(a.streak||0)*.05))),re=()=>joinPanel(st);st.pot=pot;
  openPanel('Step into the ring','#7a1f3a',()=>[el('p',a.streak?`You have won ${a.streak} in a row. The purse is ${Math.min(50,a.streak*5)}% bigger.`:'Put your money down. If you win, you take what the doubters bet.'),
    el('div.denrow',st.opp.map((o,i)=>el('button.dencard'+(st.pick===i?'.sel':''),{onclick:()=>{st.pick=i;re()}},el('b',o.f[0]),el('small',o.p>.7?'You should win this':o.p>.45?'An even fight':o.p>.22?'A hard one':'A long shot'),el('div.row',{style:'justify-content:center'},o.T.map(c=>{const p=pic(c,110);p.style.cssText='width:72px;height:72px';return p})),el('small',o.T.map(c=>`Lv ${c.lv}`).join(', '))))),
    el('div.crowd',q.crowd.map(c=>el('span'+(c.yes?'.yes':'.no'),`${c.n} bets ${stake(c)} ${c.yes?'on you':'against you'}`))),
    el('div.row',{style:'justify-content:center;margin-top:12px'},[25,50,100,250].map(b=>el('button'+(st.w===b?'.sun':''),{disabled:S.coins<b,onclick:()=>{st.w=b;re()}},`Wager ${b}`)),el('button.big.coral',{disabled:S.coins<st.w,onclick:()=>fight(st)},`Fight for ${pot}`)),
    el('p.tiny',{style:'margin-top:10px'},'Win and you get your wager back plus everything bet against you. Lose and the wager is gone. Your first three monsters fight, and the den patches them up afterwards.'),el('p',`${S.coins} coins`)]);
}
async function fight(st){
  if(S.coins<st.w)return;const q=st.opp[st.pick],pot=st.pot,a=arc();closePanel();mode='talk';tally(-st.w);save(true);joinM=null;healAll();
  const r=await startBattle(S.party.slice(0,3),cloneTeam(q.T),{trainer:1,smart:1,stadium:1,foeName:q.f[0],look:LOOKS[q.f[1]]});healAll();mode='world';$('hud').hidden=false;
  if(r.over==='win'){tally(st.w+pot);a.streak=(a.streak||0)+1;a.wins=(a.wins||0)+1;rec(q.f)[1]++;snd('win');P.cue=['cheer',1400];for(const n of room?room.npcs:[])if(!n.act)n.cue=['cheer',1300];toast(`You win ${pot} coins from the doubters! ${a.streak>1?a.streak+' in a row.':''}`,4600)}
  else{a.streak=0;rec(q.f)[0]++;P.cue=['slump',1300];toast(`${q.f[0]} takes it. Your ${st.w} coins go round the room.`,4600)}
  hud();checkGoals();save(true);
}
/* ---------- watching a fight ---------- */
function specBar(o){const b=el('div',{id:'spec'},el('b',o.stake),el('button',{onclick:e=>{S.fast=!S.fast;e.currentTarget.textContent=S.fast?'Speed: fast':'Speed: normal'}},S.fast?'Speed: fast':'Speed: normal'),el('button.sun',{onclick:()=>{crew(0,'cheer',900);snd('up')}},'Cheer'),el('button',{onclick:e=>{if(B)B.skip=1;e.currentTarget.disabled=true}},'Skip to the end'));document.body.append(b)}
async function specTurn(){const b=B.b;B.wait=true;home(0);home(1);if(!B.skip){cut('wide',0,{move:cam.k==='wide'?0:480,dim:1});await wait(S.fast?160:420)}if(B&&B.b===b&&B.wait)go(b.ai(0))}
