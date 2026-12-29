/* Nightlife, part three: how it works. Sitting down to dinner, the bill, legging it, the fight at the door, pubs, and being drunk.
   S.nl: o[id]={v visits, f friendship, w wanted, d owed, k thrown, dy day of the last free thing}  d=[how drunk, clock then]  m[monster id]=[the same]  h hungover until  hm who else is
         b={id,s,p,n} what the last dinner is still doing  r[dish]=1 recipes learned here  q[pub]=day  pk the worst it got since you slept
   nlLv() is how drunk you are, 0 to 5, and it falls with the clock. nlMon(c) is the same for a monster. nlSober(n,c) takes some off. nlSlept() is the morning.
   nlEat(c,dish) is what a dish does to one monster. Another file may replace it: everything here goes through it. */
const nlS=()=>{const q=S.nl=S.nl&&typeof S.nl==='object'&&!Array.isArray(S.nl)?S.nl:{};for(const k of['o','m','r','q'])if(!q[k]||typeof q[k]!=='object'||Array.isArray(q[k]))q[k]={};if(!Array.isArray(q.d))q.d=[0,0];return q};
const nlO=id=>{const q=nlS().o;return q[id]=q[id]&&typeof q[id]==='object'?q[id]:{v:0,f:0,w:0,d:0,k:0,dy:-1}};
const NL_NEW={v:0,f:0,w:0,d:0,k:0,dy:-1},nlSee=id=>S&&S.nl&&S.nl.o&&S.nl.o[id]||NL_NEW; /* to look without leaving a mark in the save */
{const o=cleanSave;cleanSave=raw=>{const d=o(raw),q=d.nl;if(q!==undefined){const z={o:{},m:{},r:{},q:{},d:[0,0]};if(q&&typeof q==='object'&&!Array.isArray(q)){const pr=v=>Array.isArray(v)?[gdNum(v[0],0,5,0),gdNum(v[1],0,1e9,0)]:[0,0];z.d=pr(q.d);
  if(q.o&&typeof q.o==='object')for(const k in NL_ALL)if(gdHas(q.o,k)&&q.o[k]&&typeof q.o[k]==='object'){const v=q.o[k];z.o[k]={v:gdInt(v.v,0,9999,0),f:gdInt(v.f,0,99,0),w:v.w?1:0,d:gdInt(v.d,0,99999,0),k:gdInt(v.k,0,9999,0),dy:gdInt(v.dy,-1,1e6,-1)}}
  if(q.m&&typeof q.m==='object')for(const k of Object.keys(q.m).slice(0,12))z.m[gdText(k,60)]=pr(q.m[k]);if(q.r&&typeof q.r==='object')for(const k in DISHES)if(gdHas(q.r,k))z.r[k]=1;if(q.q&&typeof q.q==='object')for(const k in NLP)for(const g of['','d','a'])if(gdHas(q.q,k+g))z.q[k+g]=gdInt(q.q[k+g],-1,1e6,-1);
  z.pk=gdNum(q.pk,0,5,0);z.h=gdNum(q.h,0,1e9,0);z.hm=Array.isArray(q.hm)?q.hm.slice(0,4).map(s=>gdText(s,60)):[];z.hi=q.hi?1:0;const b=q.b;if(b&&typeof b==='object'&&['atk','def','spd','sp','crit','xp'].includes(b.s))z.b={id:gdText(b.id,60),s:b.s,p:gdNum(b.p,0,.3,0),n:gdInt(b.n,0,9,0)}}d.nl=z}return d}}

/* ---------- how drunk ---------- */
const NL_FALL=95,nlFade=v=>{if(!v)return 0;const c=S.clock||0;if(v[1]>c)v[1]=c;return Math.max(0,v[0]-(c-v[1])/NL_FALL)};
const nlLv=()=>S?nlFade(nlS().d):0,nlStep_=v=>v<=.05?0:Math.min(5,Math.ceil(v-.05)),nlLi=()=>nlStep_(nlLv());
const nlMon=c=>!c?0:c.nlF?Math.min(5,c.nlF):S&&S.nl&&S.nl.m&&S.nl.m[c.id]?nlFade(S.nl.m[c.id]):0;
function nlSober(n=1,c){const q=nlS(),t=S.clock||0;if(c){const v=nlMon(c)-n;if(v>0)q.m[c.id]=[v,t];else delete q.m[c.id]}else q.d=[Math.max(0,nlLv()-n),t]}
function nlSwig(n,c){const q=nlS(),t=S.clock||0,v=Math.min(5,(c?nlMon(c):nlLv())+n);if(c){for(const k of Object.keys(q.m))if(nlFade(q.m[k])<=0)delete q.m[k];q.m[c.id]=[v,t]}else{q.d=[v,t]}q.pk=Math.max(q.pk||0,v);return nlStep_(v)}
/* the morning after. Anything that puts you to bed may call this */
function nlSlept(){
  if(!S)return;const q=nlS(),bad=q.pk>=2.6,hm=S.party.filter(c=>nlMon(c)>1.6).map(c=>c.id);q.d=[0,S.clock||0];q.m={};q.pk=0;if(!bad){q.h=0;q.hm=[];return hud()}
  q.h=(S.clock||0)+300;q.hm=hm;hud();const go=n=>{if(!S||q.h<=S.clock)return;if(!isFree()){if(n<40)setTimeout(()=>go(n+1),500);return}const c=S.party.find(c=>hm.includes(c.id));say('The morning after',[r1(NL_MORN),...(c?[nlTx(r1(NL_MORNM),nameOf(c))]:[]),'You have a hangover. Water helps. A Full Hollow helps more. Time helps most, but it takes its time about it.'],null)};setTimeout(()=>go(0),1200)}
{const o=restHouse;restHouse=async()=>{const k=await o();if(k)nlSlept();return k}}
{const o=useFurn;useFurn=async(f,x,y)=>{
  if(f.mine){const was=S.rest;S.rest='_nl';try{await o(f,x,y)}finally{if(S.rest==='_nl')S.rest=was;else nlSlept()}return}
  if((f.k==='sink'||f.k==='tub')&&!f.act&&(nlLi()||nlHung())){const k=await say(f.k==='tub'?'A bath':'A tap',['It is dripping. It is the most beautiful sound that you have ever heard.'],null,['Drink from it','Leave it']);if(k===0){nlWater();toast(r1(['You drink for quite a long time. The room comes back, one wall at a time.','Cold, and it tastes of pipe. It is perfect.']))}return}
  return o(f,x,y)}}
const nlHung=()=>!!(S&&S.nl&&S.nl.h>(S.clock||0));
function nlWater(n=1.2){nlSober(n);const q=nlS();if(q.h)q.h=Math.max(0,q.h-150);for(const c of S.party.slice(0,1))nlSober(n*.7,c);snd('bubble');hud();save()}
/* a snack soaks up a little */
{const o=giveFood;giveFood=(c,k)=>{const r=o(c,k);if(r&&r!==-1){if(nlMon(c))nlSober(.7,c);if(k==='d_breakfast'&&nlHung()){nlS().h=0;hud()}}return r}}

/* ---------- the picture. It is done where the picture is finished, so it is the same indoors, outdoors and in a fight ---------- */
Object.assign(POST,{uNl:{value:0},uNlT:{value:0},uNlV:{value:1},uNlH:{value:0}});
postMat.fragmentShader=postMat.fragmentShader.replace('uniform vec2 uPix;','uniform vec2 uPix;uniform float uNl,uNlT,uNlV,uNlH;').replace(/vec2 fc=floor\((\w+)\/uPix\);/,`vec2 nq=$1;if(uNl>.001){float as=uPix.y/uPix.x,r=sin(uNlT*.55)*.1*uNl*uNl*uNlV;vec2 p=(nq-.5)*vec2(as,1.)*(1.-.1*uNl*uNl*uNlV);p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;p+=vec2(sin(uNlT*.8+p.y*5.)*.016,sin(uNlT*.63+p.x*4.)*.012)*uNl*uNlV;nq=clamp(p/vec2(as,1.)+.5,.001,.999);}vec2 fc=floor(nq/uPix);`).replace('vec3 c=texture2D(map,(fc+.5)*uPix).rgb;',`vec3 c=texture2D(map,(fc+.5)*uPix).rgb;
if(uNl>.001){float k=uNl;vec2 o=vec2(.005+.021*k*(.75+.25*sin(uNlT*.9)*uNlV),.006*sin(uNlT*1.3)*uNlV)*smoothstep(.0,.5,k);vec3 g2=texture2D(map,nq+o).rgb,g3=texture2D(map,nq-o).rgb;
c=mix(c,vec3(g2.r,c.g,g3.b),min(1.,k*1.2));c=mix(c,max((g2+g3)*.5,c*.55),k*.62);vec2 w=(nq-.5)*.02*k;vec3 bl=(texture2D(map,nq+w).rgb+texture2D(map,nq-w).rgb+texture2D(map,nq+w.yx*vec2(1.,-1.)).rgb+texture2D(map,nq-w.yx*vec2(1.,-1.)).rgb)*.25;c=mix(c,bl,smoothstep(.1,.45,length(nq-.5))*min(1.,k*1.3));
c*=mix(vec3(1.),vec3(1.16,1.0,.84),min(1.,k*1.1));}
if(uNlH>.001){float gy=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(gy)*vec3(1.04,1.06,.94)+.07,uNlH*.55);c*=1.-uNlH*(.1+.09*uNlV*pow(max(0.,sin(uNlT*3.6)),6.));}`);postMat.needsUpdate=true;
let nlK=0,nlHk=0,nlLast=0,nlClk=null;
{const o=draw;draw=function(s,c){const n=performance.now(),dt=Math.min(.1,(n-nlLast)/1000);nlLast=n;let k=0,h=0;if(S&&W&&mode!=='title'){k=Math.pow(nlLv()/5,1.15);h=nlHung()&&!k?1:0;/* somebody else put you to bed: the clock has jumped */const ck=S.clock||0;if(nlClk&&nlClk.s===S&&ck-nlClk.c>110)nlSlept();nlClk={s:S,c:ck}}
  if(typeof film!=='undefined'&&film)k*=.35;nlK+=(k-nlK)*Math.min(1,dt*1.6);nlHk+=(h-nlHk)*Math.min(1,dt);POST.uNl.value=nlK<.004?0:isStill.matches?nlK*.45:nlK;POST.uNlV.value=isStill.matches?0:1;POST.uNlT.value=(n/1000)%6283;POST.uNlH.value=nlHk<.004?0:nlHk;o(s,c)}}
document.head.append(el('style',`#nlchip{display:none;margin:3px 18px 6px;font:italic 800 13px/1.2 var(--slant,inherit);color:#ffd98a;align-items:center;gap:7px}#nlchip.on{display:flex}#nlchip i{display:inline-block;width:11px;height:15px;border:2px solid #ffe9b8;border-top:0;border-radius:0 0 3px 3px;background:linear-gradient(0deg,#f0a020 var(--f,50%),transparent var(--f,50%))}#nlchip.h{color:#c8cfb0}#nlchip.l5{color:#ff8ad0}
.nlrow{display:flex;gap:12px;align-items:center}.nlrow>canvas{flex:none}.nlrow>div{flex:1;min-width:0}.nlrow .bt{flex:none;display:flex;flex-direction:column;gap:6px}.tag.nlt{background:#c9762a!important;color:#fff!important}`));

/* ---------- out in the world ---------- */
const nlQuiet={n:0},nlSlur=(s,l)=>{if(!s||l<2||s[0]==='(')return s;const p=(l-1)*.2;let t=s.split(' ').map(w=>{if(Math.random()<p*.55)w=w.replace(/s(?![h'])/g,'sh').replace(/S(?!h)/g,'Sh');if(Math.random()<p*.4)w=w.replace(/^th/,'d').replace(/^Th/,'D');if(Math.random()<p*.3)w=w.replace(/([aeiou])/,'$1$1$1');return w});if(l>2&&t.length>4&&Math.random()<p)t.splice(1+Math.floor(Math.random()*(t.length-2)),0,'(hic)');if(l>4&&t.length>6){const i=1+Math.floor(Math.random()*(t.length-3));[t[i],t[i+1]]=[t[i+1],t[i]]}return t.join(' ')};
{const o=say;say=async function(who,lines,look,opts,...x){const l=S&&S.nl&&mode!=='title'?nlLi():0;if(l<2||sgBusy||nlQuiet.n)return o(who,lines,look,opts,...x);
  const L=[].concat(lines).map(s=>who?nlSlur(String(s),l):s);if(l<3||!opts||!who||opts.length>4||Math.random()>.32+l*.09)return o(who,L,look,opts,...x);
  const q=r1(NL_ODD),k=await o(who,L,look,[...opts,q[0]],...x);if(k!==opts.length)return k;P.cue=['nlsway',1400];await o('',[q[1]],null);return o(who,[L[L.length-1]],look,opts,...x)}}
/* game.js has not been read yet when this file is: these take hold once everything has */
addEventListener('DOMContentLoaded',()=>{
  {const o=tryStep;tryStep=function(d,no){const l=nlLi();if(l>1&&!no&&!P.path.length&&isFree()&&!riding&&Math.random()<.035*l){const s=Math.random()<.5?1:0,e=d===0||d===3?[1,2][s]:[0,3][s],x=S.x+DIRS[e][0],y=S.y+DIRS[e][1];if(!solidAt(x,y)&&!(CT.on&&!room&&ctStepNo(x,y,e))&&!(room&&(y>=room.h&&x===room.ex||y<1))){const r=o(e,true);if(Math.random()<.4)P.cue=['nlsway',700];if(l>3&&Math.random()<.2)emote(emo,P.fx+.6,1.4,P.fy+.6,'note',[1,.7,.4],{size:.2});return r}}return o(d,no)}}
  $('where').append(el('div',{id:'nlchip'},el('i'),el('span')));
  {const o=hud;hud=()=>{o();if(!S||!S.nl)return;const l=nlLi(),h=nlHung(),c=$('nlchip');c.className=l?'on l'+l:h?'on h':'';if(l){c.firstChild.style.setProperty('--f',Math.round(nlLv()*20)+'%');c.lastChild.textContent=NL_LV[l]}else if(h){c.firstChild.style.setProperty('--f','0%');c.lastChild.textContent='Hungover'}}}
  setInterval(()=>{if(S&&S.nl&&mode==='world'&&(nlLv()>0||S.nl.h)){hud();if(S.nl.h&&S.nl.h<=S.clock){S.nl.h=0;hud();toast('Your head stops. It is like somebody has turned off a mill.')}if(nlLv()<=0)S.nl.d=[0,S.clock]}},3000);
  {const o=bootWorld;bootWorld=w=>{o(w);nlNames();if(!(ribN()===0&&!S.visited.b&&!S.visited.c))nlHello()}}
  {const o=CT.enter;CT.enter=(...a)=>{const r=o(...a);if(r)nlHello();return r}}
});
const nlHello=()=>{if(!CT.on||nlS().hi)return;nlS().hi=1;setTimeout(()=>toast('Hungry? Thirsty? The city map (M) lists every kitchen and pub in town, at the bottom.',6000),5200)};
/* the poster is in the window, so the sign over the door says so */
function nlNames(){for(const V of Object.values(NL_ALL))BUILD['nl_'+V.id].n=V.n+(nlSee(V.id).w?' (your face is in the window)':'')}
const nlHeat=c=>S?Object.values(NL_ALL).filter(V=>V.c===c&&S.nl&&S.nl.o&&S.nl.o[V.id]&&S.nl.o[V.id].w).length+(Object.keys(S.shops||{}).some(k=>S.shops[k]&&S.shops[k].fine&&(k.startsWith('C'+c)||W.buildings.some(b=>b.id===k&&b.town===c)))?1:0):0;
/* shopkeepers read the notices as well */
{const o=clerkTalk;clerkTalk=async()=>{const R=room,c=R&&(R.b.city||R.b.town),h=Object.values(NL_ALL).find(V=>V.c===c&&nlSee(V.id).w);if(h&&!R.nlT_&&!R.basket.length){R.nlT_=1;const n=R.clerk.n;await say(n.n,[`${h.o} from ${h.n} was in. You ran out on ${h.g==='f'?'her':h.g==='m'?'him':'them'}. I have moved the good things up a shelf.`],LOOKS[n.look])}return o()}}

/* ---------- what a dish does ---------- */
const NL_BF={atk:'Attack',def:'Defense',spd:'Speed',sp:'starting Spirit',crit:'critical hits',xp:'experience'};
const nlFx=k=>{const f=DISHES[k].fx,t=[`+${f.love} friendship`];if(f.heal)t.push(`heals ${Math.round(f.heal*100)}%`);if(f.buff)t.push(`${NL_BF[f.buff[0]]} +${Math.round(f.buff[1]*100)}% for ${f.buff[2]} fight${f.buff[2]>1?'s':''}`);return t.join(', ')};
let nlEat=function(c,k){const f=DISHES[k].fx,q=nlS();const n=addLove(c,f.love);if(f.heal&&c.hp>0)c.hp=Math.min(maxHp(c),c.hp+Math.round(maxHp(c)*f.heal));if(f.buff)q.b={id:c.id,s:f.buff[0],p:f.buff[1],n:f.buff[2]};nlSober(1.1,c);return n};
const nlPrice=(V,k)=>{const D=DISHES[k],o=nlSee(V.id);let p=D.use.reduce((s,q)=>s+FOODS[q].p,0)*(V.st==='cloth'||V.st==='roof'?2.1:V.st==='cafe'||V.st==='spoon'?1.1:1.5);if(nlHeat(V.c))p*=1.2;if(o.f>=4)p*=.85;return Math.max(8,Math.round(p/2)*2)};
const nlNm=s=>{const m={Puddlehollow:'a',Highcrown:'c','Gullwing Quay':'e',Lanternmoor:'i',Ribbury:'m'};for(const k in m)if(s.includes(k)){const t=(CT.on?CT.IW:W).towns.find(t=>t.id===m[k]);if(t)s=s.replaceAll(k,t.n)}return s};
const nlSay=async(V,l,opts,m)=>{const n=room&&room.npcs.find(q=>q.n===V.o);if(n){n.dir=n.y>S.y?3:n.y<S.y?0:n.x>S.x?1:2;talkNpc=n}const k=await say(V.o,[].concat(l).map(s=>nlNm(nlTx(s,S.party[0]?nameOf(S.party[0]):'your monster'))),LOOKS['nl_'+V.id],opts);mode=m||'world';return k};

/* ---------- at the counter ---------- */
async function nlTalk(id){
  const V=NLR[id],o=nlO(id);if(!isFree())return;if(o.w)return nlSettle(V,o);
  const C=S.chat=S.chat||{},n=C['nl'+id]=((C['nl'+id]||0)+1)%997,l=nlHeat(V.c)&&n%2?r1(NL_COLD):n===1||n%3===0?V.hi:V.chat;
  const k=await nlSay(V,l,['A table, please',o.f>=4?'What is that you are making?':'How is trade?','Goodbye']);if(k===0)return nlSit(id);
  if(k===1){if(o.f>=4||o.v>=3)return nlTeach(V,1);await nlSay(V,l===V.chat?V.hi:V.chat);await nlSay(V,o.v?`You have eaten here ${o.v} time${o.v>1?'s':''}. I keep count. ${o.v<3?'Come a bit more often, and I may show you something.':'That is nearly a job.'}`:'Eat something, and then we will be friends. It has to be in that order.')}
}
async function nlWait(id){const V=NLR[id];if(nlO(id).w)return say('Waiter',['I have been told not to talk to you. I have been told it in capitals.'],LOOKS['nlw'+hashStr(id)%6]);const r=live.shuffle?live.shuffle(V.d.slice()):V.d;await say('Waiter',[r1([`The ${DISHES[r[0]].n} is good. I have seen it made. The ${DISHES[r[1]].n} is also good. I have not seen it made.`,'Your table is the one in the middle. Everybody can see you there. That is what it is for.',`Do not have the ${DISHES[r[0]].n} if you are planning to talk to anybody afterwards. Have the ${DISHES[r[1]].n}.`,'I am an actor. This is a part. I am playing somebody who is about to be tipped.',`${V.o} shouts because of love. That is what we have agreed to tell people.`])],LOOKS['nlw'+hashStr(id)%6]);mode='world'}
async function nlTeach(V,ask){const o=nlO(V.id),q=nlS(),D=DISHES[V.t];if(q.r[V.t]&&typeof fdLearn!=='function'||q.r[V.t]&&ask){return nlSay(V,[`You know how to do the ${D.n} already. If anybody asks, you were born knowing it.`])}
  o.f=Math.max(o.f,4);q.r[V.t]=1;if(typeof fdLearn==='function')try{fdLearn(V.t)}catch(e){}snd('up');await nlSay(V,[V.pal,`(${V.o} teaches you ${D.n}: ${D.use.map(k=>FOODS[k].n).filter((s,i,a)=>a.indexOf(s)===i).join(', ')}.)`]);toast(`Recipe learned: ${D.n}.`,4600);save(true)}
/* somebody who owes comes back */
async function nlSettle(V,o){
  const due=Math.max(o.d||0,30),k=await nlSay(V,[r1(NL_YOU),`It is ${due} coins now. Or there is a tower of plates in the back that is older than I am.`],[`Pay ${due}, and say sorry`,'Do the plates','Fight about it','Leave']);
  if(k===0){if(!pay(due))return;return nlClear(V,o)}
  if(k===1){mode='talk';const g=await vnGo('nlDish',Math.min(2,1+(o.k>1?1:0)));mode='world';if(g.won)return nlClear(V,o);return nlSay(V,'That is not clean. That is just WET. Come back when you mean it.')}
  if(k===2){const w=await nlFight(V);if(w===null)return;if(w){await nlSay(V,V.beat);toast('You have won. You still cannot get a table.')}else{await nlSay(V,V.back);const p=Math.min(S.coins,due);S.coins-=p;hud();save(true);await nlSay(V,`That was ${p} coins out of your pocket, while you were asleep. Call it settled.`);return nlClear(V,o,1)}}
}
async function nlClear(V,o,q){o.w=0;o.d=0;nlNames();snd('up');save(true);if(!q)await nlSay(V,r1(NL_PAID));if(room&&room.b.k==='nl_'+V.id){const b=room.b;enterRoom(b,R=>[8,6])}}

/* ---------- dinner ---------- */
const nlLead=()=>S.party[0];
function nlMenuPanel(V){return new Promise(res=>{let done=0;const end=v=>{if(done)return;done=1;closePanel();res(v)},o=nlO(V.id),c=nlLead();
  SKM.next='dine';openPanel(V.n,'#'+NL_COL[V.st][1].map(v=>Math.round(clamp01(v)*255).toString(16).padStart(2,'0')).join(''),()=>[el('p',`Dinner for two${c?`: you and ${nameOf(c)}`:''}. You have ${S.coins} coins.`),el('div.list',V.d.map(k=>el('div.item.nlrow',nlDishPic(k),el('div',el('b',DISHES[k].n+(k===V.t?' ★':'')),el('small',DISHES[k].t),el('small',{style:'display:block;opacity:.85'},nlFx(k))),el('button.sun',{onclick:()=>end(k)},`${nlPrice(V,k)} coins`)))),el('p.tiny',`★ The house dish. ${nlS().r[V.t]?'You know how to make it.':o.f>=2?`${V.o} is nearly ready to show you how it is done.`:'Eat here a few times, and somebody may show you how it is done.'}`)],()=>{if(!done){done=1;res(null)}})})}
/* the picture comes down to the table and goes back up again */
const NL_SHOT={table:[8,2.5,9.7,8,.86,5.2,34],door:[10.9,2.1,12.9,8.7,.18,8.1,36]};
function nlCamTo(R,on,k='table'){R.nlC=R.nlC||{u:0,to:0};R.nlC.to=on;if(on)R.nlC.k=k;if(R.nlT)return;R.nlT=(t,dt)=>{const C=R.nlC;C.u+=clamp(C.to-C.u,-dt*1.9,dt*1.9);const u=C.u*C.u*(3-2*C.u);if(u>.001){const p=cam3.position,k=(a,b)=>a+(b-a)*u,Q=NL_SHOT[C.k||'table'],fx=Q[0]+(isStill.matches?0:Math.sin(t*.4)*.14);cam3.position.set(k(p.x,fx),k(p.y,Q[1]),k(p.z,Q[2]));const d=new THREE.Vector3();cam3.fov=k(R.cam.fov,Q[6]);cam3.updateProjectionMatrix();d.set(k(p.x,Q[3]),k(.9,Q[4]),k(p.z-10.6,Q[5]));cam3.lookAt(d);cam3.updateMatrixWorld()}
  if(R.nlSat){nlHold(ents.get('me'),R.nlSat);const c=nlLead(),e=c&&ents.get('lead'+c.id+(c.w||''));if(e){e.o.position.y=.44;e.o.position.x=9.36}const m=ents.get('me');if(m)m.o.position.z=5.56}}}
function nlSeatMe(R,on){const T=P.trail;if(on){R.nlWas=[S.x,S.y,S.dir];P.path=[];keys.clear();P.t=1;P.fx=6;P.fy=5;T.fx=9;T.fy=5;S.dir=2;R.nlSat='nlsit';nlCamTo(R,1);if(nlLead()&&T.x===S.x&&T.y===S.y){T.x=9;T.y=5}}
  else{R.nlSat=0;const e=ents.get('me');if(e&&e.m.userData.rig)e.m.userData.rig.stop();const[x,y]=R.nlWas;S.x=x;S.y=y;P.fx=x;P.fy=y;P.t=1;Object.assign(T,{x,y,fx:x,fy:y,ox:x,oy:y});S.dir=R.nlWas[2];nlCamTo(R,0);nlPlates(R)}}
function nlPlates(R,k,eaten){if(R.nlF){roomScene.remove(R.nlF);R.nlF.geometry.dispose();R.nlF=null}if(!k)return;const g=new Geo();g.at(0,0,0);nlFood(g,k,7.42,NL_TOP+.012,5.58,.95,eaten);nlFood(g,k,8.58,NL_TOP+.012,5.58,.95,eaten);R.nlF=mtMesh(R,g.build());R.nlF.userData.own=1}
async function nlSit(id){
  const V=NLR[id],o=nlO(id),R=room;if(!isFree()||!R)return;if(o.w)return nlSettle(V,o);if(!S.party.length)return nlSay(V,'On your own? No, no. Go and find somebody. The tables get lonely.');
  mode='talk';snd('creak');if(!(S.x===8&&S.y===6))0;nlSeatMe(R,1);await wait(520);const c=nlLead(),ow=R.npcs.find(n=>n.n===V.o);
  const cold=nlHeat(V.c);await nlSay(V,cold?r1(NL_COLD):o.v?r1([V.hi,`The usual? You do not have a usual. Have a usual. It makes me feel settled.`,`Back again. ${nlTx('{m}',nameOf(c))} has got fatter. It suits it.`]):V.hi,null,'talk');
  const k=await nlMenuPanel(V);mode='talk';if(!k){nlSeatMe(R,0);mode='world';return toast('You put the menu down, and you get up again. The waiter watches you do it.')}
  const price=nlPrice(V,k);let paid=0;if(cold){const q=await nlSay(V,`${price} coins, first. Then you get a fork.`,[`Pay ${price}`,'Then no'],'talk');if(q!==0||!pay(price)){nlSeatMe(R,0);mode='world';return}paid=1}
  /* it comes, and it goes */
  const w=R.npcs.find(n=>n.n==='Waiter');if(w){w.cue=['nod',700]}$('hud').hidden=true;await wait(500);nlPlates(R,k);snd('ding');R.nlPuff=1;P.cue=null;for(let i=0;i<5;i++)glow.add({x:7.4+Math.random()*1.2,y:1,z:5.5,vy:.5,life:1.3,size:.3,grow:.4,cell:'puff',col:[.16,.16,.17]});toast(`${DISHES[k].n}. ${DISHES[k].t}`,3600);await wait(700);R.nlSat='nleat';if(P.trail)P.trail.cue=['joy',900];cry(c,'love');
  for(let i=0;i<4;i++){await wait(560);snd(i%2?'tap':'joint');if(P.trail)P.trail.cue=[r1(['bite','nod','wiggle','sniff']),520]}nlPlates(R,k,1);R.nlSat='nlsit';if(c.hp>0&&Math.random()<.5)snd('burp');
  const lv=nlEat(c,k);nlSober(1.1);if(nlHung()&&k==='breakfast'){nlS().h=0}for(let i=0;i<5;i++)emote(emo,9.4+(Math.random()-.5)*.7,1.2,5.6,'heart',[1,.32,.5],{size:.24});hud();$('hud').hidden=true;
  await say(nameOf(c),[r1([`(${nameOf(c)} has licked the plate, the table, and part of the menu.)`,`(${nameOf(c)} eats with its eyes shut. It hums. You do not say anything, in case it stops.)`,`(${nameOf(c)} has pushed the last bite over to your side. It is looking at the ceiling, as if it had nothing to do with it.)`,`(${nameOf(c)} wears the sauce with some pride.)`])],c);
  toast(`${nameOf(c)}: ${nlFx(k)}.`,4200);mode='talk';if(paid){o.v++;o.f++;nlSeatMe(R,0);$('hud').hidden=false;mode='world';hud();save(true);return nlAfter(V,o)}
  return nlBill(V,o,k,price)}
async function nlAfter(V,o){if(!nlS().r[V.t]&&(o.v>=3||o.f>=4))await nlTeach(V);mode='world'}
async function nlBill(V,o,k,price){
  const R=room;let hag=0,p=price;$('hud').hidden=false;hud();
  for(;;){
    const O=[['pay',`Pay ${p}`],['tip',`Pay ${p}, and leave ${Math.max(4,Math.round(p*.15))} on the table`],...(hag?[]:[['hag','Haggle']]),['wash','Offer to wash up'],['run','Do a runner']].filter(q=>!(q[0]==='pay'&&S.coins<p)&&!(q[0]==='tip'&&S.coins<Math.round(p*1.15)));
    const l=hag?`${p}, then. That is my last word, and I have got a rolling pin for punctuation.`:S.coins<p?`That will be ${p} coins. Why are you patting your pockets? Do not pat your pockets.`:r1([`That will be ${p} coins. The mint is free. There is one mint.`,`${p}, please. I have not charged you for the stain.`,`All eaten! ${p} coins, and no harm done.`]);
    const a=O[await nlSay(V,l,O.map(q=>q[1]),'talk')]||O[O.length-1],kk=a[0];
    if(kk==='pay'||kk==='tip'){S.coins-=p+(kk==='tip'?Math.max(4,Math.round(p*.15)):0);snd('up');o.v++;o.f+=kk==='tip'?2:1;nlSeatMe(R,0);mode='world';hud();save(true);if(kk==='tip')await nlSay(V,r1(['For ME? I am going to put this in the jar. There is no jar. I am going to go and buy a jar.','You did not have to do that. You did, a bit. But thank you.']));return nlAfter(V,o)}
    if(kk==='hag'){hag=1;const m=nameOf(nlLead()),i=await nlSay(V,'Oh, it is like THAT, is it? Go on, then. Convince me.',NL_HAG.map(h=>nlTx(h[0],m)),'talk'),h=NL_HAG[clamp(i,0,2)],ok=Math.random()<.42+Math.min(.3,o.f*.07)+((hashStr(V.id)%3)===i?.25:0);p=ok?Math.max(4,Math.round(p*.7)):Math.round(p*1.1);snd(ok?'up':'miss');await nlSay(V,h[ok?1:2].replaceAll('{d}',DISHES[k].n),null,'talk');continue}
    if(kk==='wash'){nlSeatMe(R,0);mode='talk';const g=await vnGo('nlDish',0);o.v++;if(g.won){o.f+=2;mode='world';await nlSay(V,r1(['I can see my face in that. I wish that I had not looked. We are square.','You missed a career. We are square, love. Go home.']))}else{const h=Math.min(S.coins,Math.ceil(p/2));S.coins-=h;mode='world';await nlSay(V,`Three of those were my mother's. I will take ${h} coins, and you will take your hands off my sink.`)}hud();save(true);return nlAfter(V,o)}
    return nlRun(V,o,p)}
}

/* ---------- leaving without paying ---------- */
const nlBio=V=>({shack:'reef',roof:'gloom',grill:'badlands',curry:'ember',pizza:'badlands',pancake:'meadow',parlor:'meadow',cafe:'meadow',diner:'storm'})[V.st]||'gloom';
async function nlFight(V){
  if(!S.party.some(c=>c.hp>0)){await nlSay(V,'Look at the state of your lot. I do not hit people who are already lying down. Sit. Wash.');return null}
  const lv=clamp(Math.max(5,...S.party.map(c=>c.lv)),5,50),T=themeTeam('nl'+V.id,V.ty,lv,clamp(ribN()>>1,0,2)).slice(-Math.max(1,Math.min(3,S.party.filter(c=>c.hp>0).length)));const a=T[T.length-1];if(V.w&&SWORDS[V.w])a.w=V.w;if(V.pub)T.forEach(c=>c.nlF=2);for(const c of T){c.learn=[];c.hp=maxHp(c)}
  mode='talk';const r=await startBattle(S.party,T,{trainer:1,smart:1,noScar:1,foeName:V.o,look:LOOKS['nl_'+V.id],biome:BIOMES[nlBio(V)]?nlBio(V):'gloom'});mode='talk';$('hud').hidden=false;music('auto');if(r.over!=='win')healAll();return r.over==='win'}
async function nlRun(V,o,p){
  const R=room,ow=R.npcs.find(n=>n.n===V.o);$('hud').hidden=true;R.nlSat=0;nlCamTo(R,0);const e=ents.get('me');if(e&&e.m.userData.rig)e.m.userData.rig.stop();
  S.x=8;S.y=6;S.dir=0;Object.assign(P,{fx:8,fy:6,t:1,path:[]});Object.assign(P.trail,{x:8,y:6,fx:8.6,fy:5.6,ox:8,oy:6});P.cue=['look',420];await wait(440);snd('dash');
  const step=async()=>{mode='talk';tryStep(0,true);for(let i=0;i<60&&P.t<1;i++)await wait(16)};await step();snd('alert');
  /* over the counter, and there first */
  if(ow){ow.alert=performance.now();ow.cue=['hop',420];const x0=ow.x,y0=ow.y,t0=performance.now();R.solid[R.I(x0,y0)]=0;for(;;){const u=Math.min(1,(performance.now()-t0)/420);ow.fx=x0+(8-x0)*u;ow.fy=y0+(8-y0)*u;if(u>=1)break;await wait(16)}ow.x=8;ow.y=8;ow.dir=3;ow.t=1;snd('thud');R.shake=performance.now()+260;ow.cue=['stomp',900]}P.cue=['startle',700];nlCamTo(R,1,'door');await wait(620);$('hud').hidden=false;
  const can=S.party.some(c=>c.hp>0),O=[...(can?['Go through']:[]),`Give up and pay ${p}`,'Give up and wash up'],k=await nlSay(V,V.block,O,'talk'),a=can?k:k+1,b=R.b;
  if(a===1&&S.coins>=p){S.coins-=p;o.v++;hud();save(true);await nlSay(V,'There. Was that so hard? You have got spinach on your chin.');return enterRoom(b,()=>[8,6])}
  if(a!==0){mode='talk';const g=await vnGo('nlDish',1);mode='world';await nlSay(V,g.won?'That will do. Do not do that again. My knees are not what they were.':'I have seen cleaner plates come out of the GROUND. Go. Go, before I change my mind.');if(!g.won)o.f=0;save(true);return enterRoom(b,()=>[8,6])}
  nlCamTo(R,0);const w=await nlFight(V);
  if(w){o.w=1;o.k++;o.f=0;o.d=Math.round(p*3);S.made.lifted=(S.made.lifted||0)+1;nlNames();await nlSay(V,V.beat,null,'talk');save(true);wipe(()=>{closeRoom();mode='world';hud();save(true);toast(`A free dinner. ${V.o} is drawing your picture, and has started with the chin.`,5600)});return}
  const due=p*2,had=Math.min(S.coins,due);S.coins-=had;hud();await nlSay(V,[V.back,`That was ${had} coins.${had<due?' You did not have the rest of it. The sink takes the rest of it.':''} Now. Plates.`],null,'talk');await vnGo('nlDish',1);mode='world';o.v++;save(true);enterRoom(b,()=>[8,6]);
}

/* ---------- the pub ---------- */
async function nlBar(id){
  const V=NLP[id],o=nlO(id);if(!isFree())return;const C=S.chat=S.chat||{},n=C['nl'+id]=((C['nl'+id]||0)+1)%997,day=mtDay(),l=nlLi();
  const first=!Object.keys(nlS().q).length;if(first){nlS().q[id]=-1;await nlSay(V,'Have you got something with your age on it? Twenty-one. So it is. You have got the face of somebody who has only just stopped being told to go to bed.')}
  const quiz=nlS().q[id]!==day,O=[['d','What have you got?'],['c',n%2?'Tell me about the name':'How is trade?'],...(quiz?[['q','A quiz, for money']]:[]),...(l>2?[['f','Pick a fight with somebody']]:[]),['x','Goodbye']];
  const k=await nlSay(V,l===5?r1(NL_CUT):n%2?V.hi:r1(['What is it to be? Do not say "surprise me". The last one who said that has still not come down.','You look as though you have walked here. Sit. Everybody here has walked here, one way or another.',V.chat]),O.map(q=>q[1])),a=(O[k]||['x'])[0];
  if(a==='d')return nlDrinks(V,o);if(a==='c')return nlSay(V,[n%2?V.hi:V.chat,r1(NL_GOS[Math.min(7,ribN())])]);if(a==='q')return nlQuizNight(V);if(a==='f')return nlBrawl(V)
}
const nlPay=p=>!p||pay(p);
async function nlDrinks(V,o){
  const c=nlLead(),L=[{...V.sp,h:1},...NL_DRINK.map((d,i)=>({...d})),...NL_SOFT];
  const pick=await new Promise(res=>{let done=0;const end=v=>{if(!done){done=1;closePanel();res(v)}};SKM.next='bar';openPanel(V.n,'#4a2a1c',()=>[el('p',`You are ${NL_LV[nlLi()].toLowerCase()}.${c?` ${nameOf(c)} is ${NL_LV[nlStep_(nlMon(c))].toLowerCase()}.`:''} You have ${S.coins} coins.`),el('div.list',L.map(d=>el('div.item.nlrow',copyOf(propSnap('nld'+d.n,()=>{const g=new Geo();g.at(0,0,0);const r=makeRng(d.n);if(d.food)g.box(-.3,.1,-.12,.3,.9,.12,'white',[.86,.3,.24],{back:1});else nlMug(g,0,.1,0,d.p?[r.range(.3,1),r.range(.2,.8),r.range(.05,.6)]:[.76,.92,1],4.4);return g.build()},{y:.5,d:2.7,ry:.3}),'width:64px;height:64px'),el('div',el('b',d.n+(d.h?' (house special)':'')),el('small',d.t),el('small',{style:'display:block;opacity:.85'},d.s>0?'Strength '+'●'.repeat(Math.max(1,Math.round(d.s*2)))+'○'.repeat(Math.max(0,6-Math.round(d.s*2))):'Sobers you up a bit')),el('div.bt',el('button.sun',{disabled:S.coins<d.p,onclick:()=>end([d,0])},`Me, ${d.p||'free'}`),c?el('button.teal',{disabled:S.coins<d.p,onclick:()=>end([d,1])},`${nameOf(c)}`):null,c?el('button.coral',{disabled:S.coins<d.p*2,onclick:()=>end([d,2])},`Both, ${d.p*2||'free'}`):null)))),el('p.tiny','A drunk monster hits harder, moves slower, and has ideas. It wears off by the clock. Water, food and a night in a bed all help.')],()=>{if(!done){done=1;res(null)}})});
  if(!pick)return;const[d,w]=pick,me=w!==1,it=w>0;
  if(d.s>0&&me&&nlLv()>=4.7)return nlSay(V,r1(NL_CUT));if(d.s>0&&it&&nlMon(c)>=4.7)return nlSay(V,r1(NL_CUTM));if(!nlPay(d.p*(me&&it?2:1)))return;
  mode='talk';snd('bubble');P.cue=[me?'nldrink':'cheer',1500];if(it&&P.trail)P.trail.cue=['roar',1100];await wait(1250);snd(d.s>0?'burp':'heal');
  const a0=nlLi(),b0=nlStep_(nlMon(c)),T=[];if(d.s<=0){if(me){nlSober(-d.s);const q=nlS();if(q.h)q.h=Math.max(0,q.h-150)}if(it)nlSober(-d.s,c);T.push(d.food?'It is like eating a very small, very salty sofa. It helps.':'The room sits down again.')}
  else{o.f=Math.min(99,o.f+1);if(me){const l=nlSwig(d.s);T.push(l>a0?r1(NL_UP[l-1]):'That one went to join the others. You can hear them all talking.')}if(it){const l=nlSwig(d.s,c);T.push(l>b0?nlTx(r1(NL_MUP[l-1]),nameOf(c)):`${nameOf(c)} has finished it, and is holding the glass out.`)}}
  hud();save(true);const up=nlLi()>a0&&d.s>0;if(up){P.cue=['nlsway',1500];toast(nlLi()===5?'You are ALGEZIRIOUS.':`You are ${NL_LV[nlLi()].toLowerCase()}.`,3000)}mode='talk';await say('',T,null);mode='world';if(d.s>0&&me&&nlLi()===5&&a0<5){snd('bell');P.cue=['dance',1900]}
  if(d.s>0){const k=await nlSay(V,r1(['Same again?','Another? I only ask because of the way that you are holding the glass.','There. That has got your ears on straight.']),['Go on, then','That will do']);if(k===0)return nlDrinks(V,o)}}
async function nlReg(id,i){const V=NLP[id],q=V.reg[i],C=S.chat=S.chat||{},n=C['nr'+id+i]=((C['nr'+id+i]||0)+1)%997,look=LOOKS['nl_'+id+i],G=S.end==='hold'?NL_AFTER:NL_GOS[Math.min(7,ribN())];
  const k=await say(q.n,[nlNm(n%3===0?r1(G):q.l[(n-1)%2])],look,['Buy them a drink, 10 coins','Listen','Leave them to it']);mode='world';
  if(k===0){if(!pay(10))return;snd('bubble');const L=Object.values(NLR).filter(R=>!nlS().r[R.t]),R=L.length?r1(L):null,t=(CT.on?CT.IW:W).towns;const T=R&&t.find(t=>t.id===R.c);await say(q.n,[r1(['Well. Now I am going to have to tell you something.','You are a good one. I said so, before you came in. I said, somebody good is going to come in.']),R&&n%2?`Eat at ${R.n}, over in ${T?T.n:'the next town'}. Eat there a few times. ${R.o} will show you how to make ${DISHES[R.t].n}. ${R.g==='f'?'She':R.g==='m'?'He':'They'} will say no. Eat there again.`:nlNm(r1(G))],look);nlO(id).f++;save()}
  else if(k===1)await say(q.n,[nlNm(q.l[n%2])],look);mode='world'}
async function nlJuke(){const L=[['Something slow','soft'],['Something daft','corner'],['Something with elbows','rally'],['The sad one','farewell'],['Turn it off','auto']],k=await say('Something to play',['It takes coins, buttons, and on one occasion a tooth. All of the labels have been swapped round by somebody who thought that it was funny. It was.'],null,L.map(q=>q[0]));mode='world';if(L[k]){music(L[k][1]);snd('tap')}}
async function nlQuizNight(V){const Q=makeRng(S.seed+mtDay()+V.id).shuffle(NL_QUIZ).slice(0,3);let n=0;nlS().q[V.id]=mtDay();nlQuiet.n++;try{await nlSay(V,'Three questions. Two right pays out. My decision is final, and it is often wrong.',null,'talk');for(const[q,a,i]of Q){const k=await nlSay(V,q,a,'talk'),ok=k===i;if(ok)n++;snd(ok?'ding':'miss');await nlSay(V,ok?r1(['CORRECT! I am as surprised as you are.','Yes. Damn. Yes.']):`No. "${a[i]}". It is on the card. I wrote the card.`,null,'talk')}
  mode='world';if(n>1){const c=40+ribN()*15;S.coins+=c;snd('win2');await nlSay(V,`${n} out of three. ${c} coins, and your name goes up on the wall, over the damp.`)}else await nlSay(V,`${n} out of three. You get the wooden spoon. I need the spoon back.`)}finally{nlQuiet.n--}hud();save(true)}
async function nlBrawl(V){const big=room.npcs.find(n=>LOOKS[n.look]&&String(n.look).startsWith('nlbig'))||{n:'Somebody large',look:'nlbig0'};const k=await say(big.n,['You have been looking at my pint. I have been looking at you, looking at it.'],LOOKS[big.look],['Say something about its mother','Buy them another one, 10 coins']);mode='world';if(k===1){if(pay(10))await say(big.n,['Oh. That is the nicest thing that anybody has done all day. I was going to put you through that wall.'],LOOKS[big.look]);return}
  const T=themeTeam('nlb'+V.id+mtDay(),V.ty,clamp(Math.max(4,...S.party.map(c=>c.lv)),4,50),clamp(ribN()>>1,0,2)).slice(-Math.max(1,Math.min(2,S.party.length)));for(const c of T){c.nlF=3;c.hp=maxHp(c)}if(!S.party.some(c=>c.hp>0))return;mode='talk';const r=await startBattle(S.party,T,{trainer:1,noScar:1,foeName:big.n,look:LOOKS[big.look],biome:'gloom'});healAll();mode='world';$('hud').hidden=false;music('auto');
  if(r.over==='win'){const c=60+ribN()*30;S.coins+=c;toast(`The room passes a hat round. ${c} coins, and somebody's bus ticket.`,4600);await say(big.n,['I love you. No, I mean it. Come here. You have broken my nose, and I love you.'],LOOKS[big.look])}else await say(big.n,['There you go. Mind the step. That is not the step. That is the floor. You are on the floor.'],LOOKS[big.look]);hud();save(true)}
async function nlArmTalk(id){const V=NLP[id],big=room.npcs.find(n=>String(n.look).startsWith('nlbig')),day=mtDay(),q=nlS().q,k=await say(big.n,[r1(['Elbow on the pad. Loser buys. I have never bought.','I once lost to a woman of eighty. She cheated. She was stronger than me.'])],LOOKS[big.look],['Arm-wrestle','Not today']);mode='world';if(k!==0)return;nlCtx={look:big.look,n:big.n};mode='talk';const t=clamp(ribN()>>1,0,2),g=await vnGo('nlArm',t);mode='world';if(g.quit)return;if(g.won){const f=q[id+'a']!==day,c=f?40+t*30:0;q[id+'a']=day;S.coins+=c;hud();save(true);await say(big.n,[`You have got a grip like a sad divorce. ${f?`${c} coins. Take it. Take it quickly.`:'I have only the one wallet. That one was for honour.'}`],LOOKS[big.look])}else await say(big.n,['Your arm is all right. It is just that it is attached to you.'],LOOKS[big.look]);mode='world'}
async function nlDarts(id){const V=NLP[id],day=mtDay(),q=nlS().q,k=await say('The dartboard',['Nine darts. The chalk says that somebody called "Mum" holds the record. The chalk is quite old.'],null,['Throw','Leave it']);mode='world';if(k!==0)return;mode='talk';const t=clamp(ribN()>>1,0,2),g=await vnGo('nlDarts',t);mode='world';if(g.quit)return;if(g.won){const f=q[id+'d']!==day,c=f?40+t*30:0;q[id+'d']=day;S.coins+=c;hud();save(true);toast(f?`${g.score}. The room bangs on the tables, and you get ${c} coins.`:`${g.score}. You have had your coins today. This one is for the wall.`,4400)}else toast(`${g.score}. One of them is in the piano.`,3600)}

/* ---------- three small games, in the same frame as the ones in the venues ---------- */
let nlCtx=null;
const nlDr=()=>S?nlLv():0;
Object.assign(VNG,{
  nlDish:{n:'The Washing Up',rules:['There is a tower of plates, and there is you.','Scrub with Left and Right, one and then the other. When it shines, press Space to rack it. If you keep on scrubbing a clean plate, it breaks, and you will hear about it.'],keys:[['← →','scrub'],['Space','rack it']],goal:t=>`Rack ${[5,7,9][t]} plates.`,
    make(t,r,A){const N=[5,7,9][t],D=()=>[...Array(9)].map(()=>[r.range(-120,120),r.range(-90,90),r.range(20,52),r.pick(['#7a4a20','#b8641c','#5a7a2a','#8a2a1c','#c89a2a'])]).filter(q=>Math.hypot(q[0],q[1]*1.2)<130);let d=1,last='',fly=0,x0=0,sh=0;let spots=D();const g={time:[30,32,34][t],max:[30,32,34][t],lives:3,score:0,label:()=>`${g.score} of ${N}`,
      tick(dt){fly=Math.max(0,fly-dt*3.4);sh=Math.max(0,sh-dt*6);x0*=Math.pow(.001,dt)},
      key(k,dn){if(!dn||fly>0)return;if(k==='left'||k==='right'){if(k===last)return;last=k;x0=k==='left'?-44:44;snd('step');if(d<=0){sh+=1.7;if(sh>4){g.lives--;snd('smash');A.shake(12);A.msg('Crack!','#ff8a9a');d=1;spots=D();sh=0;if(g.lives<=0)A.lose('That was the last of the good plates.')}else A.pop(480,190,'It is CLEAN','#8cf4ff');return}d-=.085-(nlDr()*.004);if(d<=0){d=0;snd('ding');A.pop(480,170,'Shiny!','#8cf4ff')}}
        else if(k==='act'){if(d>0){A.pop(480,190,'That still has dinner on it','#ff8a9a');snd('miss');return}g.score++;snd('up');fly=1;d=1;spots=D();sh=0;if(g.score>=N)A.win(g.score*100+Math.round(g.time)*10)}},
      draw(x){x.fillStyle=vnGr(x,0,540,'#4a6a72','#2a3a44');x.fillRect(0,0,960,540);for(let i=0;i<14;i++)for(let j=0;j<5;j++){x.fillStyle=(i+j)%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)';x.fillRect(i*70,j*60,68,58)}vnBox(x,130,330,700,260,vnGr(x,330,540,'#c4ccd4','#7c8a96'),26);x.fillStyle='#8fd4e4';x.fillRect(160,372,640,170);for(let i=0;i<34;i++){const a=(i*97)%640+160,b=372+Math.sin(i*2+performance.now()/900)*7+(i%3)*8;vnDisc(x,a,b,10+(i*7%16),'rgba(255,255,255,.86)','rgba(120,170,190,.5)',2)}
        for(let i=0;i<Math.min(9,N-g.score-1);i++){x.save();x.translate(90,470-i*17);x.scale(1,.25);vnDisc(x,0,0,70,'#efe8dc','#4a3a34',5);x.restore()}for(let i=0;i<g.score;i++){x.save();x.translate(850+i*7,300);x.scale(.24,1);vnDisc(x,0,0,64,'#fff','#4a5a64',5);x.restore()}
        const px=480+fly*390,py=300-Math.sin(fly*3.1)*90+Math.sin(performance.now()/200)*2;x.save();x.translate(px-(sh>0?Math.sin(performance.now()*.08)*sh*3:0),py);if(fly>0)x.globalAlpha=fly;vnDisc(x,0,0,150,'#fbf7ee','#4a3a34',6);vnDisc(x,0,0,104,'#f1eadc','#d8ccb8',4);x.globalAlpha*=d;for(const[a,b,s,c]of spots){vnDisc(x,a*.82,b*.9,s,c,null)}x.globalAlpha=1;if(d<=0&&fly<=0){vnTx(x,'✦',-60,-60,44,'#fff');vnTx(x,'✦',74,30,30,'#fff')}x.restore();
        if(fly<=0){x.save();x.translate(480+x0+Math.sin(performance.now()/90)*0,300);vnBox(x,-54,-34,108,60,'#ffd23f',12);vnBox(x,-54,10,108,18,'#4a9a5a',8);x.restore()}vnKey(x,'←',392,508,last==='right'&&d>0);vnKey(x,'→',452,508,last!=='right'&&d>0);vnKey(x,'Space',560,508,d<=0)}};return g}},
  nlDarts:{n:'Nine Darts',rules:['The hand swings about on its own. It has been a long day, and it may have been a long bar.','Lean it with the arrows, and press Space when it is over something good. The red eye is 50.'],keys:[['Arrows','lean'],['Space','throw']],goal:t=>`Score ${[110,170,230][t]} with nine darts.`,
    make(t,r,A){const G=[110,170,230][t],cx=480,cy=268,R=205,am=[62,78,94][t]*(1+nlDr()*.26),f=r.range(.9,1.2);let T=0,ox=0,oy=0,fl=null;const D=[];const g={score:0,label:()=>`${g.score} / ${G}   ${'➶'.repeat(9-D.length-(fl?1:0))}`,
      at(){return[cx+ox+Math.sin(T*1.9*f)*am+Math.sin(T*3.3)*am*.24,cy+oy+Math.sin(T*2.6*f+1)*am*.82+Math.cos(T*4.1)*am*.18]},
      tick(dt){T+=dt;const s=230*dt;if(A.down.has('left'))ox-=s;if(A.down.has('right'))ox+=s;if(A.down.has('up'))oy-=s;if(A.down.has('down'))oy+=s;ox=clamp(ox,-170,170);oy=clamp(oy,-150,150);if(nlDr()>2){ox+=Math.sin(T*.7)*dt*30;oy+=Math.cos(T*.9)*dt*24}
        if(fl&&(fl.t+=dt)>.2){const[a,b]=fl.p,d=Math.hypot(a-cx,b-cy),p=d<13?50:d<34?25:d<84?15:d<124?10:d<R-28?6:d<R?12:0;D.push({a,b,c:D.length%3});fl=null;g.score+=p;snd(p?'thud':'miss');A.pop(a,b-20,p?p===50?'BULLSEYE':String(p):'The wall',p>24?'#ffd23f':p?'#fff':'#ff8a9a',p>24?34:26);if(p===50){A.shake(8);snd('win2')}if(g.score>=G)A.win(g.score+(9-D.length)*20);else if(D.length>=9)A.lose(`You needed ${G}. The board is fine. The wall is not.`)}},
      key(k,dn){if(dn&&k==='act'&&!fl&&D.length<9){fl={t:0,p:g.at()};snd('zip')}},
      draw(x){x.fillStyle=vnGr(x,0,540,'#4a2c20','#22130e');x.fillRect(0,0,960,540);for(let i=0;i<12;i++){x.fillStyle=i%2?'rgba(0,0,0,.14)':'rgba(255,200,140,.04)';x.fillRect(i*80,0,80,540)}vnGlow(x,480,60,420,'rgba(255,190,100,.32)');vnDisc(x,cx,cy,R+26,'#17100e','#0a0605',6);
        for(const[q,c,e]of[[R,'#2a7a4a','#c8302a'],[R-28,'#f1e4c4','#1d1a1c'],[124,'#c8302a','#2a7a4a'],[104,'#f1e4c4','#1d1a1c']])for(let i=0;i<20;i++){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,q,(i-.5)*PI/10,(i+.5)*PI/10);x.closePath();x.fillStyle=i%2?c:e;x.fill()}vnDisc(x,cx,cy,34,'#2a7a4a','#c8c0b0',2);vnDisc(x,cx,cy,13,'#e02a2a','#c8c0b0',2);
        for(const d of D){x.strokeStyle='#d8dce4';x.lineWidth=5;x.beginPath();x.moveTo(d.a,d.b);x.lineTo(d.a+14,d.b+18);x.stroke();x.fillStyle=['#3ab0ff','#ffd23f','#ff5aa0'][d.c];x.beginPath();x.moveTo(d.a+10,d.b+14);x.lineTo(d.a+34,d.b+26);x.lineTo(d.a+22,d.b+40);x.fill()}
        if(fl){const u=fl.t/.2,[a,b]=fl.p;x.strokeStyle='#fff';x.lineWidth=5+20*(1-u);x.beginPath();x.moveTo(a+(1-u)*180,b+(1-u)*260);x.lineTo(a+(1-u)*220+10,b+(1-u)*310+14);x.stroke()}else{const N=nlDr()>2?2:1;for(let i=0;i<N;i++){const[a,b]=g.at(),o=i*(14+nlDr()*6);x.globalAlpha=i?.5:1;x.strokeStyle='#fff6c8';x.lineWidth=4;x.beginPath();x.arc(a+o,b,20,0,7);x.moveTo(a+o-30,b);x.lineTo(a+o-10,b);x.moveTo(a+o+10,b);x.lineTo(a+o+30,b);x.moveTo(a+o,b-30);x.lineTo(a+o,b-10);x.moveTo(a+o,b+10);x.lineTo(a+o,b+30);x.stroke();x.globalAlpha=1}}}};return g}},
  nlArm:{n:'Arm-Wrestling',rules:['Elbow down. Look them in the eye. Regret it.','A needle swings across the gauge. Press Space while it is in the green, and you push. Miss, and they do.'],keys:[['Space','push']],goal:t=>'Put their hand on the pad before they do it to you.',
    make(t,r,A){let p=0,n=0,v=1,z=.5,w=[.24,.19,.15][t]*(1-nlDr()*.05),hit=0,run=0;const pull=[.075,.1,.125][t],sp=[1.15,1.4,1.65][t];const g={score:0,time:45,max:45,label:()=>p>0?'You are winning':p<-.4?'Your thumb has gone white':'Hold on',timeUp(){p>0?A.win(500+p*500):A.lose('Time. They had you by a knuckle.')},
      tick(dt){n+=v*dt*sp*(1+run*.05+(nlDr()>2?Math.sin(performance.now()/260)*.4:0));if(n>1){n=1;v=-1}if(n<0){n=0;v=1}p-=pull*dt;hit=Math.max(0,hit-dt*3);if(p<=-1)A.lose('There is a noise like a small door. It was your wrist.');if(p>=1)A.win(1000+g.time*10)},
      key(k,dn){if(!dn||k!=='act')return;if(Math.abs(n-z)<w){const q=.16+(1-Math.abs(n-z)/w)*.1+nlDr()*.016;p+=q;run++;hit=1;snd('hit');A.shake(5);A.pop(480,150,Math.abs(n-z)<w*.3?'HNNGH!':'Push!','#9df0c0');z=r.range(.2,.8)}else{p-=.13;run=0;snd('miss');A.pop(480,150,'Slip!','#ff8a9a')}},
      draw(x){x.fillStyle=vnGr(x,0,540,'#5a3322','#24130d');x.fillRect(0,0,960,540);vnGlow(x,480,120,480,'rgba(255,180,90,.34)');vnBox(x,110,400,740,150,vnGr(x,400,540,'#a86a3e','#5e3620'),18);vnBox(x,180,388,150,26,'#b8323c',10);vnBox(x,630,388,150,26,'#3266b8',10);
        const h=nlCtx&&LOOKS[nlCtx.look];vnFace(x,HERO,150,190+(p<-.3?8:0),150,'#7a4a3a',1);if(h)vnFace(x,h,810,190+(p>.3?8:0),150,'#3a4a6a',1);vnTx(x,'You',150,290,24);vnTx(x,(nlCtx&&nlCtx.n)||'Them',810,290,24);
        const a=p*1.25,ex=480,ey=398,hx=ex+Math.sin(a)*150,hy=ey-Math.cos(a)*150-14,j=isStill.matches?0:Math.sin(performance.now()*.05)*(2+hit*3),L=(x0,y0,x1,y1,w,c)=>{x.lineCap='round';x.strokeStyle='#1a0f16';x.lineWidth=w+10;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke()};
        L(330,300,400,392,48,HERO.shirt);L(400,392,hx+j,hy,40,HERO.skin);L(630,300,560,392,64,h?h.shirt:'#444');L(560,392,hx+j,hy,54,h?h.skin:'#c98d62');vnDisc(x,hx+j,hy,38,HERO.skin,'#1a0f16',6);vnDisc(x,hx+j+12,hy-6,30,h?h.skin:'#c98d62','#1a0f16',5);
        vnBox(x,230,448,500,40,'#1a0f16',12);x.fillStyle='#3a9a5a';x.fillRect(236+(z-w)*488,454,w*2*488,28);x.fillStyle='#9df0c0';x.fillRect(236+(z-w*.3)*488,454,w*.6*488,28);x.fillStyle='#fff';x.fillRect(232+n*488,444,9,48);vnBox(x,330,28,300,20,'#1a0f16',8);x.fillStyle=p>0?'#9df0c0':'#ff8a9a';x.fillRect(p>0?480:480+p*146,32,Math.abs(p)*146,12);x.fillStyle='#fff';x.fillRect(478,24,4,28)}};return g}}
});

/* ---------- drunk, in a fight. All three kinds of fight ask stat() how strong and how fast a monster is, so that is where most of it happens ---------- */
const nlFighting=()=>mode==='battle'||arena.on;
{const o=stat;stat=function(c,k){let v=o(c,k);if(k==='hp'||!nlFighting()||!S)return v;const D=nlMon(c);if(D>0)v*=k==='atk'?1+.07*D:k==='spd'?1-.075*D:1-.015*D;const q=S.nl;if(q){if(q.b&&q.b.n>0&&q.b.id===c.id){if(q.b.s===k)v*=1+q.b.p;else if(q.b.s==='crit'&&k==='atk')v*=1+q.b.p*.5}if(q.h>S.clock&&q.hm&&q.hm.includes(c.id))v*=k==='spd'?.92:.97}return Math.max(1,Math.round(v))}}
{const o=mkBattler;mkBattler=function(c){const b=o(c),q=S&&S.nl;if(q&&q.b&&q.b.n>0&&q.b.id===c.id&&q.b.s==='sp')b.sp=Math.min(100,b.sp+Math.round(q.b.p*200));return b}}
{const o=Battle.prototype.reward;Battle.prototype.reward=function(f){const q=S&&S.nl&&S.nl.b,b=q&&q.n>0&&q.s==='xp'&&!this.opt.spectate&&this.s[0].team.find(b=>b.c.id===q.id);const x0=b&&[b.c.lv,b.c.xp];o.call(this,f);if(b&&b.c.hp>0&&b.c.lv===x0[0]){const m=Math.round((b.c.xp-x0[1])*q.p);if(m>0&&b.c.xp+m<xpNeed(b.c.lv))b.c.xp+=m}}}
{const o=startBattle;startBattle=async function(p,f,opt){const r=await o(p,f,opt);for(const c of f)delete c.nlF;const q=S&&S.nl;if(q&&q.b&&q.b.n>0&&!(opt&&opt.spectate)&&p.some(c=>c.id===q.b.id)&&--q.b.n<=0)q.b=null;return r}}
const nlTag=c=>{const l=nlStep_(nlMon(c));return l?NL_LV[l]:''};
{const o=plate;plate=function(s){o(s);const c=actor(s).c,t=nlTag(c),e=$('plate'+s).querySelector('.sub');if(!e)return;if(t)e.append(el('span.tag.nlt',t));if(s===0&&S.nl&&S.nl.b&&S.nl.b.n>0&&S.nl.b.id===c.id)e.append(el('span.tag','Well fed'));if(!t&&nlHung()&&(S.nl.hm||[]).includes(c.id))e.append(el('span.tag.nlt','Hungover'))}}
/* turn fights: now and then it has a better idea */
const nlIdea=(D,r)=>{const k=r();return D>=4&&k<.18?'nap':k<.45?'hug':k<.76?'pole':'sing'};
{const o=Battle.prototype.act;Battle.prototype.act=function*(side,x){
  const A=this.a(side),F=this.a(1-side),D=nlMon(A.c);if(D<1.6||!['move','chain','combo'].includes(x.a)||this.opt.spectate||A.c.hp<=0||F.c.hp<=0||this.over||!this.rng.chance(.05+D*.03))return yield*o.call(this,side,x);
  const k=window.NL_IDEA||nlIdea(D,this.rng),m=nameOf(A.c),f=nameOf(F.c);this.msg(nlTx(r1(NL_DUMB[k]),m,f));this.e('nlfx',{side,kind:k});
  if(k==='hug'){this.heal(side,maxHp(A.c)*.06);this.heal(1-side,maxHp(F.c)*.04);this.stage(1-side,'atk',-1);return}
  if(k==='pole'){this.hurt(side,maxHp(A.c)*.04,'recoil');if(A.c.hp>0)this.stage(side,'atk',1);return}
  if(k==='nap'){this.heal(side,maxHp(A.c)*.12);A.en=Math.min(EN_MAX,A.en+4);this.e('energy',{side,en:A.en});return}
  this.stage(side,'atk',1);return yield*o.call(this,side,x)}}
{const o=play;play=async function(ev){let i;while((i=ev.findIndex(e=>e.k==='nlfx'))>=0){const e=ev[i];await o(ev.slice(0,i));ev=ev.slice(i+1);if(!(B&&B.skip))await nlShow(e)}return o(ev)}}
async function nlShow(e){const s=e.side,q=1-s,m=body(s);cut('wide',0,{move:200});
  if(e.kind==='hug'){const end=reachOf(s);act(s,'hop',420);await tween(360,u=>slide(s,(end+.35)*u,Math.sin(u*PI)*.2),1);act(s,'hug',1300);act(q,'surprise',500);await wait(420);act(q,'hug',900);const z=body(q);for(let i=0;i<8;i++)emote(arena.sol,z.x+(Math.random()-.5),z.y+.5+Math.random()*.4,z.z,'heart',[1,.36,.5],{size:.34});snd('chime');await wait(900);await tween(300,u=>slide(s,(end+.35)*(1-u)),1);home(s)}
  else if(e.kind==='pole'){act(s,'pounce',480);await tween(240,u=>{const P=arena.pose[s];P.z=-1.5*u;P.y=Math.sin(u*PI)*.3},1);snd('thud');arena.shake=isStill.matches?0:.2;const p=body(s);dustWall(p.x,p.z,1,s);callOut(s,'BONK','#ffb04a');act(s,'knock',800);await tween(420,u=>{arena.pose[s].z=-1.5*(1-u)},1);home(s)}
  else if(e.kind==='nap'){act(s,'slump',1400);for(let i=0;i<4;i++)setTimeout(()=>emote(arena.sol,m.x+.3,m.y+.9,m.z,'zed',[1,1,1],{size:.3,life:1.3,vy:.6}),i*240);await wait(1200)}
  else{act(s,'dance',1300);snd('riff');for(let i=0;i<5;i++)setTimeout(()=>emote(arena.sol,m.x+(i%2?.6:-.6),m.y+.7,m.z,'note',[1,.85,.3],{size:.34}),i*180);await wait(1100)}}
/* its sense of time goes: no two beats of a combo are quite the length that they look */
{const o=awaitPress;awaitPress=function(R,win,auto){const D=B&&B.b?nlMon(B.b.a(0).c):0;if(D>.5&&!auto)R.gap*=1+(Math.random()-.42)*.075*D;return o(R,win*(D>3?1.08:1),auto)}}
/* Deathblow: the wrong fist, sometimes, and it only finds out half way */
{const o=dbInput;dbInput=async function(q){const r=await o(q),D=nlMon(B.b.a(0).c);if(D>2.4&&r&&S.timing!=='auto'&&r.k!=='end'&&Math.random()<D*.03){const k=r.k==='z'?'x':r.k==='x'?(Math.random()<.5?'z':'c'):'x';if(DB_COST[k]<=q.ap){callOut(0,'WRONG PAW','#ffb04a');return{...r,k}}}return r}}
/* Brawl: it does not run straight, its hands are late, and it has ideas in the middle of everything */
{const o=bwInput;bwInput=function(){o();if(!BW)return;const D=nlMon(B.b.a(0).c),I=BW.f[0].in;if(D>.8&&(I.mx||I.mz)){const a=Math.sin(BW.t*1.9)*.13*D,c=Math.cos(a),s=Math.sin(a),x=I.mx,z=I.mz;I.mx=x*c-z*s;I.mz=x*s+z*c}}}
{const o=bwPress;bwPress=function(f,k){const D=nlMon(B.b.a(f.s).c);if(D>1.6&&k!=='roll'&&Math.random()<.07*D){const w=BW;setTimeout(()=>{if(BW===w&&BW.f[f.s]===f)o(f,k)},50+Math.random()*28*D);return}return o(f,k)}}
{const o=bwTick;bwTick=function(dt){o(dt);const w=BW;if(!w||w.pause||w.cine||w.ko||w.over||w.wait>0||w.stop>0)return;for(const s of[0,1]){const c=B.b.a(s).c,D=nlMon(c);if(D<1.6)continue;const f=w.f[s],v=w.f[1-s];f.nlN=(f.nlN??5+Math.random()*4)-dt;if(f.nlN>0||!['idle','run'].includes(f.st)||f.y>.05||c.hp<=0)continue;f.nlN=(window.NL_IDEA?3:15-D*1.6)+Math.random()*4;nlBwIdea(s,f,v,D)}}}
function nlBwIdea(s,f,o,D){
  const d=Math.hypot(o.x-f.x,o.z-f.z),pr=BW.props.some(p=>!p.dead),q=window.NL_IDEA||(d<2.5&&['idle','run'].includes(o.st)&&o.y<.05&&Math.random()<.45?'hug':pr&&d>2.2&&Math.random()<.5?'pole':Math.random()<.35?'sing':'hic');
  if(q==='hug'&&o.y<.05){const a=bwFace(f,o);f.x=o.x-Math.sin(a)*(.7+bwBig(0)+bwBig(1));f.z=o.z-Math.cos(a)*(.7+bwBig(0)+bwBig(1));for(const g of[f,o]){g.st='hurt';g.t=0;g.stun=.95;g.atk=null;g.tl=null;g.buf=null;g.guard=0;g.vx=g.vz=0;g.inv=Math.max(g.inv,.95)}f.face=a;o.face=bwFace(o,f);act(s,'hug',980);act(1-s,'hug',980);callOut(s,'HUG','#ff9ac0');snd('chime');for(let i=0;i<7;i++)emote(arena.sol,(f.x+o.x)/2+(Math.random()-.5),1+Math.random()*.6,(f.z+o.z)/2,'heart',[1,.36,.5],{size:.36});for(const g of[0,1])B.b.heal(g,maxHp(B.b.a(g).c)*.03);bwEvents();return}
  if(q==='pole'&&pr){callOut(s,'TAKE THAT, BOX','#ffb04a');bwKickProp(f);return}
  if(q==='sing'){callOut(s,'LA LA LA','#ffe27a');act(s,'dance',760);bwGain(s,16);snd('riff');emote(arena.sol,f.x,topOf(s)+.4,f.z,'note',[1,.85,.3],{size:.4});return}
  callOut(s,'HIC','#ffb04a');f.st='hurt';f.t=0;f.stun=.26;f.vy=2.6;f.y=.02;act(s,'startle',320);snd('squeak')}

/* ---------- the city map tells you where to eat ---------- */
{const o=ctMapPanel;ctMapPanel=function(){o();const c=CT.c,L=(nlHere[c]||[]).map(V=>({V,d:nlDoorOf(V)})).filter(q=>q.d);if(!L.length)return;const row=({V,d})=>{const q=nlSee(V.id),f=ctFare(d.x,d.y),km=Math.hypot(d.x-S.x-CT.ox,d.y-S.y-CT.oy);return el('div.item.nlrow',{style:'padding:8px 12px'},el('div',el('b',V.n),el('small',`${V.pub?'Pub':{spoon:'Fry-up and mugs',pizza:'Pizza',grill:'Grill',cloth:'White tablecloths',diner:'Diner',roof:'Roof terrace',curry:'Curry house',noodle:'Noodle counter',shack:'Fish and chips',pancake:'Pancakes',parlor:'Puddings'}[V.st]}, by ${d.by}, ${km<1000?Math.round(km/10)*10+' steps':(km/1000).toFixed(1)+' km'}.${q.w?' You are not welcome.':q.f>=4?' They like you.':''}`)),el('button',{onclick:()=>ctCab(d.x,d.y,V.n)},f?`Cab, ${f}`:'Cab'))};
  $('pbody').append(el('h3','Food and drink'),el('div.list',L.map(row)))}}
