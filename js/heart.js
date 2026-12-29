/* Hearts. Two things live here: friendship with your own monsters (c.love, 0 to 500, a heart for every hundred), and
   comforting the ones you find crying in the grass. c.pal is the id of a best friend made that way. */
Object.assign(ITEMS,{
  berry:{n:'Moonberry',p:12,t:'A snack. Every monster likes it a little. Some like it a lot.',food:14},
  bun:{n:'Honey Bun',p:35,t:'Warm and sticky. Good for friendship, and restores 30% of one monster\'s health.',food:28,heal:.3},
  cake:{n:'Star Cake',p:110,t:'For birthdays, apologies, and monsters you would like to impress.',food:60}
});
Object.assign(V_MOOD,{sob:{p:1.34,t:1.25,bend:-.42,z:.1,i:.8,soft:1,v:.09,max:3}});
Object.assign(CLIPS,{
  hug:(p,o)=>{const e=K(p,0,0,.18,1,.84,1,1,0);o.aR+=-1.7*e;o.aL+=-1.7*e;o.oR+=-.35*e;o.oL+=-.35*e;o.rx+=.16*e;o.hx+=.12*e;o.rz+=Math.sin(p*13)*.07*e;o.s+=-.06*e;o.tail+=Math.sin(p*40)*.5*e;o.face='happy'},
  sob:(p,o)=>{const q=Math.abs(Math.sin(p*18.8));o.rx+=.26;o.hx+=.5-q*.22;o.s+=-.16+q*.07;o.y+=q*.018;o.aR+=-2.05;o.aL+=-2.05;o.oR+=-.3;o.oL+=-.3;o.jaw+=q*.35;o.face='hurt'}
});
const HEART_NAME=['New to you','Warming up','Fond of you','Loyal','Devoted','Inseparable'];
const PERK=['','All stats +2% a heart, and more critical hits','Gains 15% more experience','May hang on with 1 health instead of fainting','Hangs on more often than not','Always hangs on once a battle'];
const heartsOf=c=>Math.min(5,Math.floor((c.love||0)/100)),favOf=c=>['berry','bun','cake'][hashStr(c.id+'fav')%3];
const palOf=c=>c.pal&&S?everyone().find(q=>q.id===c.pal):null,palHere=c=>!!(S&&S.party&&S.party.some(q=>q.id===c.pal));
let loveNews=[];
function addLove(c,n){if(!c||n<=0)return 0;const a=heartsOf(c),was=c.love||0;c.love=Math.min(500,was+Math.round(n));const b=heartsOf(c);if(b>a)loveNews.push([c,b]);if(mode!=='battle')flushLove();return c.love-was}
function flushLove(){if(!loveNews.length||mode==='battle'||typeof S==='undefined'||!S)return;const L=loveNews;loveNews=[];for(const[c,h]of L)toast(`${nameOf(c)} has ${h} heart${h>1?'s':''} with you: ${HEART_NAME[h].toLowerCase()}. ${PERK[h]}.`,5200);snd('up');setTimeout(()=>{if(S)checkGoals()},0)}
/* a battle shared: called for every foe that goes down */
const battleLove=c=>addLove(c,5);

/* ---------- looking after one of yours ---------- */
const HUGGED=[
  ['It stands very straight and lets this happen.','It pats you once, on the elbow. That is a start.','It is not sure where its arms go. Neither are you.'],
  ['It leans in, then remembers itself, then leans in anyway.','It smells your jacket and approves of the jacket.'],
  ['It hugs back. Something in your shoulder goes click. Worth it.','It makes the small door noise. You have learned this means happy.'],
  ['It was already on its way over.','It rests its chin on your head and sighs like an old sofa.'],
  ['It does not let go. You had plans. You do not have plans now.','It hums while it holds on. Same tune every time. You know it by heart.'],
  ['Neither of you says anything. Neither of you needs to.','It holds on the way you hold on to something you walked a very long way for.']];
const FED=[['It eats, watching you the whole time.','It takes one bite, thinks, and takes all of them.'],['It saves you the last bite. The last bite is damp.','It eats politely. There is some on its forehead.'],['It does a small lap of the area and comes back.','It breaks it in two and gives you the bigger half. Eventually.']];
const hugReady=c=>c.hugAt===undefined||S.steps-c.hugAt>=50,belly=c=>Math.max(0,(c.belly||0)-Math.floor((S.steps-(c.ateAt||0))/70));
function giveHug(c){const ok=hugReady(c);if(ok)c.hugAt=S.steps;const n=ok?addLove(c,18):0;S.made.hugs=(S.made.hugs||0)+1;cry(c,'love');save();return n}
function giveFood(c,k){if(!S.bag[k])return null;const b=belly(c);if(b>=3)return -1;S.bag[k]--;c.belly=b+1;c.ateAt=S.steps;const fav=favOf(c)===k,n=addLove(c,ITEMS[k].food*(fav?1.6:1));if(fav)c.favKnown=1;if(ITEMS[k].heal&&c.hp>0)c.hp=Math.min(maxHp(c),c.hp+Math.round(maxHp(c)*ITEMS[k].heal));snd('heal');cry(c,'love');save();return{n,fav}}
const heartRow=c=>{const h=heartsOf(c),f=((c.love||0)%100)/100;return el('div',{style:'display:flex;gap:5px;align-items:center',title:`${c.love||0} of 500`},Array.from({length:5},(_,i)=>{const p=i<h?1:i===h?f:0;return el('span',{style:`font-size:27px;line-height:1;background:linear-gradient(0deg,#a3222b ${p*100}%,rgba(10,10,40,.55) ${p*100}%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:1px #8d8f96`},'\u2665')}),el('b',{style:'margin-left:6px'},HEART_NAME[h]))};
function lovePanel(c,re){
  const p=palOf(c),b=belly(c),say_=el('p.tiny',{style:'min-height:1.4em;margin-top:6px'},c.favKnown?`Favourite food: ${ITEMS[favOf(c)].n}.`:'You have not found its favourite food yet.'),h=heartsOf(c);
  const done=t=>{re();const q=document.getElementById('lovesay');if(q)q.textContent=t};say_.id='lovesay';
  return el('div',el('h3','Friendship'),heartRow(c),el('p.tiny',{style:'margin-top:5px'},h?`${PERK.slice(1,h+1).filter((_,i)=>i!==2||h<4).filter((_,i,a)=>!(h>=5&&/more often/.test(a[i]))).join('. ')}.`:'Hugs, snacks, walks and battles together fill the hearts. Each one makes it stronger.'),
    p?el('p',{style:'margin-top:5px'},`Best friend: ${nameOf(p)}. ${palHere(c)&&S.party.includes(c)?'Together on the team, both get 4% better at everything.':'Put them on the team together.'}`):null,
    el('div.row',{style:'margin-top:8px;gap:7px'},el('button.sun',{onclick:()=>{const n=giveHug(c);done(n?r1(HUGGED[heartsOf(c)]):r1(['Still warm from the last one. It does not mind another.','It accepts this extra hug on credit.']))}},hugReady(c)?'Hug':'Hug again'),
      ...['berry','bun','cake'].map(k=>el('button',{disabled:!S.bag[k]||b>=3,onclick:()=>{const q=giveFood(c,k);if(q&&q!==-1)done(q.fav?`Its FAVOURITE. ${r1(FED[2])}`:r1(FED[Math.min(2,heartsOf(c)>>1)]))}},`${ITEMS[k].n} (${S.bag[k]||0})`))),b>=3?el('p.tiny','It is full. Go for a walk.'):null,say_);
}
/* swing round to the side so you can see both faces, and come in close. Choose the side with fewer trees in the way */
let camWas=null;
/* the camera comes in close on a short glide, never a jump */
let distRun=0;function easeDist(to){const id=++distRun,a=VW.dist,t0=performance.now();if(isStill.matches){VW.dist=to;return}const k=()=>{if(id!==distRun)return;const q=Math.min(1,(performance.now()-t0)/300);VW.dist=a+(to-a)*(1-(1-q)**3);if(q<1)requestAnimationFrame(k)};k()}
function sideCam(x,y){
  if(!camWas)camWas={to:VW.to,dist:VW.dist};const a=Math.atan2(x-P.fx,y-P.fy),free=t=>{let v=0;for(let i=1;i<=4;i++)for(const k of[-.5,.5]){const X=Math.round((x+P.fx)/2+Math.sin(t+k*.5)*i),Y=Math.round((y+P.fy)/2+Math.cos(t+k*.5)*i);if(W.inb(X,Y)&&W.solid[W.I(X,Y)])v-=5-i}return v-Math.abs(turnTo(VW.yaw,t))*.4};
  const t=[a+PI/2,a-PI/2].sort((p,q)=>free(q)-free(p))[0];VW.to=VW.yaw+turnTo(VW.yaw,t);easeDist(5);
}
function camBack(){if(!camWas)return;VW.to=VW.yaw+turnTo(VW.yaw,camWas.to);easeDist(camWas.dist);camWas=null}
/* out in the world, with the one who walks behind you */
const bondFx=(x,y,n=6)=>{for(let i=0;i<n;i++)setTimeout(()=>emote(emo,x+.5+(Math.random()-.5)*.8,heightAt(x+.5,y+.6)+1,y+.6,'heart',[1,.32,.5],{size:.26,vy:.9,vx:(Math.random()-.5)*.5}),i*150)};
async function hugLead(){
  const c=S.party[0],T=P.trail;if(!isFree()||P.t<1)return;if(!c||c.hp<=0||!T||room)return toast(c&&c.hp<=0?`${nameOf(c)} needs waking up before it needs a hug.`:'Step outside for a proper hug, or use the Team screen.');
  riding=false;P.path=[];after=null;keys.clear();hold=null;mode='talk';
  if(T.fx===P.fx&&T.fy===P.fy){const d=[0,1,2,3].find(k=>!solidAt(S.x+DIRS[k][0],S.y+DIRS[k][1]))??0;T.x=T.fx=S.x+DIRS[d][0];T.y=T.fy=S.y+DIRS[d][1];await wait(150)}
  const ox=T.fx,oy=T.fy,l=Math.hypot(ox-P.fx,oy-P.fy)||1,tx=P.fx+(ox-P.fx)/l*.62,ty=P.fy+(oy-P.fy)/l*.62;S.dir=Math.abs(ox-P.fx)>Math.abs(oy-P.fy)?ox>P.fx?2:1:oy>P.fy?0:3;
  const go=async(a,b,c_,d,ms)=>{const t0=performance.now();for(;;){const p=Math.min(1,(performance.now()-t0)/ms),q=p*p*(3-2*p);T.fx=a+(c_-a)*q;T.fy=b+(d-b)*q;if(p>=1)break;await wait(16)}};
  sideCam(ox,oy);await go(ox,oy,tx,ty,320);P.cue=['hug',1900];T.cue=['hug',1900];const n=giveHug(c);bondFx((tx+P.fx)/2,(ty+P.fy)/2,n?7:3);await wait(1750);await go(tx,ty,ox,oy,300);T.x=Math.round(ox);T.y=Math.round(oy);T.fx=T.x;T.fy=T.y;
  camBack();mode='world';toast(n?r1(HUGGED[heartsOf(c)]):'Still warm from the last one. It does not mind another.',3400);hud();
}
async function feedLead(){
  const c=S.party[0],have=['berry','bun','cake'].filter(k=>S.bag[k]);if(!have.length)return toast('No snacks in the bag. Shops sell them, and wild monsters drop them.');if(belly(c)>=3)return toast(`${nameOf(c)} is full. Go for a walk.`);
  const k=await say(nameOf(c),['It has noticed the bag. It has noticed the bag very much.'],c,[...have.map(k=>`${ITEMS[k].n} (${S.bag[k]})`),'Not now']);if(k>=have.length)return;const q=giveFood(c,have[k]);if(P.trail){P.trail.cue=[q.fav?'flip':'joy',1100];bondFx(P.trail.fx,P.trail.fy,q.fav?8:4)}toast(q.fav?`That is its favourite! ${r1(FED[2])}`:r1(FED[Math.min(2,heartsOf(c)>>1)]),3600);hud();
}

/* ---------- somebody is crying ----------
   One at a time, sitting still in a clearing. Read what it needs, twice; then one of your own goes over and does the rest. */
const COMFORT=['Say something kind','Offer a hug','Share a snack','Sit quietly'];   /* 0 to 3 */
const SORROW=[
  {o:['It is curled round a single feather. It keeps trying to put the feather back on.'],b:[[1,'It is shivering. It is not a cold sort of shivering.','It goes stiff, then soft. Then it holds on to your sleeve with everything it has.'],[3,'It opens its mouth, closes it, and looks at the ground.','You sit. It sits. After a while the feather goes down between you, carefully, like something shared.']],w:'Its flock left in the night. Nobody counted.'},
  {o:['It has dug a very small hole and is looking into it.'],b:[[0,'It pushes some dirt back in. It looks at you as if you might know the words.','You say something. It is not a clever something. It nods, slowly, and nods again.'],[2,'Its stomach makes a noise. It looks ashamed of its stomach.','It eats half. It puts the other half down by the hole. That is all right. That is just right.']],w:'It had a friend. It was a beetle, and it was a very good one.'},
  {o:['It is hiding its face, and its face is the part everyone runs from.'],b:[[0,'It peeks at you through its claws, waiting for you to scream.','"I like your teeth," you say. It has stopped crying. It is showing you ALL of the teeth.'],[1,'It holds its arms a little way out from its sides, as if it had only ever read about this.','It is like hugging a drawer of knives that has decided to be careful.']],w:'It only wanted to say hello. It has only ever wanted to say hello.'},
  {o:['It is sitting beside a ring, a broken one, turning it over and over.'],b:[[3,'You take a step and it flinches at your hands.','You sit down where you are, hands on your knees. It takes a long time. Then it takes a step.'],[0,'It holds the broken ring up to you. It wants to know what it did wrong.','"Nothing," you tell it. "Not one thing." You say it until it looks up.']],w:'Somebody let it go. They did not say why.'},
  {o:['It lost. You can tell. It has gone over the whole battle again in the dirt, with a stick.'],b:[[2,'It has not eaten since. It has been far too busy losing.','It chews. It rubs out the drawing with one foot. It draws a smaller, better one.'],[0,'It points at the place in the drawing where it fell over.','"I would have fallen over sooner," you say. It thinks about this. It draws you, falling over.']],w:'It promised everyone it would win.'},
  {o:['It is crying so quietly that you thought it was the wind.'],b:[[3,'It shakes its head before you can say a word.','So you do not. The grass moves. Somewhere a bird gets on with things. Its breathing slows down.'],[1,'It has shuffled closer. It is pretending it has not.','You pretend too, and then you both stop pretending.']],w:'It does not know why. Sometimes there is no why. That is allowed.'},
  {o:['It is much too big to be hiding behind that bush. It is hiding behind that bush.'],b:[[2,'It sniffs. It sniffs again, at your bag, with interest and despair.','It takes the snack with two enormous careful fingers and eats it in eleven tiny bites.'],[1,'It lowers its head until it is level with yours, and waits.','Your arms go about a fifth of the way round. It is enough. It is apparently exactly enough.']],w:'It stepped on somebody\'s nest. It did not see. It has not moved since, in case it does it again.'},
  {o:['It has a tiny scarf, and it is too tiny, and it is still wearing it.'],b:[[0,'It touches the scarf and looks up the road, and then down the road.','You tell it somebody made that with a lot of love, badly. It laughs. It is a wet sort of laugh.'],[3,'It lies down facing the road.','You look at the road together. Nobody comes. But nobody is watching it alone any more.']],w:'It was told to wait here. It has been waiting since it was small.'}
];
const FRIENDLY=[c=>`${c} walks straight over and sits down, as if there had been a space there all along.`,c=>`${c} brings its favourite stone. It has never shown anybody its favourite stone.`,c=>`${c} falls over on the way. On purpose, probably. It works.`,c=>`${c} says something in their language. It takes a while. Both of them look at you, and one of them giggles.`,c=>`${c} just leans on it, the way it leans on you.`];
let sadT=45,HS=null;
const sadNear=()=>room||HS?null:roam.find(r=>r.sad&&r.t>=1&&Math.max(Math.abs(r.x-S.x),Math.abs(r.y-S.y))<=1);
function tickSad(dt){
  const r=roam.find(r=>r.sad);
  if(!r){if(early()||W.townAt(S.x,S.y))return;sadT-=dt;if(sadT>0)return;sadT=5;
    for(let k=0;k<70;k++){const a=live()*6.283,d=live.range(6,12),x=Math.round(S.x+Math.cos(a)*d),y=Math.round(S.y+Math.sin(a)*d);if(!W.inb(x,y)||solidAt(x,y)||W.dist[W.I(x,y)]<0||isPaved(W.ground[W.I(x,y)])||wildAt(x,y)||W.townAt(x,y)||clearing(x,y)<-3)continue;
      const pool=wildPool(SP,W.biome(x,y)),c=spawn(SP[+live.weighted(pool)],clamp(W.lvAt(x,y)+1,2,50),live,{special:1}),q=mkRoamer(c,x,y);q.sad=1;q.kind='calm';q.st=live.int(0,SORROW.length-1);q.yaw=0;q.w=0;roam.push(q);sadT=110+live()*80;return}
    return}
  if(HS&&HS.r===r)return;const d=Math.hypot(r.fx-P.fx,r.fy-P.fy);
  if((r.w-=dt)<0){r.w=1.5;r.cue=['sob',1620];if(d<12){for(let i=0;i<3;i++)wildFx(r,'drop',[.55,.85,1],{size:.17,life:.8,vy:-.35,vx:(live()-.5)*.7});if(live.chance(.6))cryAt(r.c,'sob',r.x,r.y)}}
  if(d<9&&!S.tipSad){S.tipSad=1;toast('Somebody is crying. Walk up slowly and press Space.',5200)}
}
/* another of yours steps out from behind you */
function sendPal(c,r){
  const f=DIRS.map(([a,b])=>[r.x+a,r.y+b]).filter(([x,y])=>!solidAt(x,y)&&!(x===S.x&&y===S.y)&&!wildAt(x,y,r)).sort((a,b)=>Math.hypot(a[0]-S.x,a[1]-S.y)-Math.hypot(b[0]-S.x,b[1]-S.y))[0]||[r.x+(r.x>=S.x?.8:-.8),r.y+.1],lead=c===S.party[0]&&P.trail,x0=lead?P.trail.fx:P.fx,y0=lead?P.trail.fy:P.fy;
  HS.a={c,fx:x0,fy:y0,x0,y0,x1:f[0],y1:f[1],t0:performance.now(),ms:Math.max(700,Math.hypot(f[0]-x0,f[1]-y0)*420),yaw:0,noLook:1};HS.lead=lead;if(lead)Object.assign(P.trail,{fx:P.fx,fy:P.fy});return wait(HS.a.ms+80);
}
function drawHeart(t){
  if(!HS)return;const a=HS.a,r=HS.r;if(a){const p=clamp01((performance.now()-a.t0)/a.ms);a.fx=a.x0+(a.x1-a.x0)*p;a.fy=a.y0+(a.y1-a.y0)*p;const w=p<1?1:0,yaw=w?Math.atan2(a.x1-a.x0,a.y1-a.y0):Math.atan2(r.fx-a.fx,r.fy-a.fy+.001);ent('hs'+a.c.id,()=>monModel(a.c),a.fx+.5,a.fy+.55,yaw,t,w,{scale:.8,shadow:.85,actor:a});if(!w)r.yaw=Math.atan2(a.fx-r.fx,a.fy-r.fy+.001)}
}
async function comfort(r){
  if(!isFree())return;P.path=[];after=null;keys.clear();hold=null;riding=false;if(performance.now()<(r.hush||0))return toast('It has turned its back. Give it a minute.');
  mode='talk';HS={r,a:null};const st=SORROW[r.st],nm=nameOf(r.c);let good=0;face(r.x,r.y);sideCam(r.x,r.y);r.yaw=Math.atan2(S.x-r.x+.001,S.y-r.y);r.cue=['sob',4000];cry(r.c,'sob');S.seen[r.c.sp]=1;
  const ask=async(l,o)=>{mode='talk';const k=await say(nm,l,r.c,o);mode='talk';return k};
  for(let i=0;i<2;i++){
    const[want,cue,yes]=st.b[i],have=['berry','bun','cake'].find(k=>S.bag[k]),k=await ask([...(i?[]:st.o),cue],COMFORT.map((s,j)=>j===2&&!have?'Share a snack (you have none)':s));
    if(k===2&&!have){await ask(['You turn out your pockets. String, a coin, more string. It looks at the string. It is a little bit funny.']);continue}
    if(k===2){S.bag[have]--;r.cue=['nod',900]}if(k===1)P.cue=['hug',1500];
    if(k===want){good+=2;r.cue=[['nod','hug','joy','nod'][k],1500];heartAt(r);heartAt(r);cry(r.c,'ask');await ask([yes])}
    else{good+=k===2||k===3?1:0;r.cue=['sob',3000];await ask([[r1(['It listens. You are not sure the words were the right ones. It is glad there were words.','It nods, the way you nod when you want somebody to stop.']),'It steps back. Too soon. You put your arms down and say sorry, and mean it.',r1(['It takes the snack and holds it. It is not hungry. But it is holding it.']),r1(['You sit there. It keeps looking at you, waiting for you to say something. You stay, though. That counts.'])][k]])}
  }
  if(good<2){r.hush=performance.now()+20000;r.cue=['sob',3000];await ask(['It curls up smaller and turns away. It is not angry with you. It is only full up.','You could try again in a little while. It is listening to where you go.']);HS=null;camBack();mode='world';return}
  await ask([st.w,'It has nearly stopped crying. It is looking past you, at the ones you travel with.']);
  const T=S.party.filter(c=>c.hp>0).slice(0,4);if(!T.length){await ask(['They are all asleep on their feet. Bring them back rested, and it will still be here.']);HS=null;camBack();mode='world';return}
  const k=T.length>1?await ask(['Who goes over to sit with it?'],T.map(c=>nameOf(c))):0,f=T[k],fn=nameOf(f);await sendPal(f,r);const a=HS.a,kin=typesOf(f).some(t=>typesOf(r.c).includes(t));
  a.cue=['bow',900];cry(f,'ask');await wait(600);r.cue=['look',700];await ask([r1(FRIENDLY)(fn),kin?`They are the same sort of strange. You can see them both notice.`:`They have nothing in common at all. It does not seem to matter.`]);
  a.cue=['hug',2000];r.cue=['hug',2000];cry(r.c,'love');bondFx((a.fx+r.fx)/2,(a.fy+r.fy)/2,10);snd('win2');await wait(1700);a.cue=['joy',1200];r.cue=['joy',1200];
  S.made.comforted=(S.made.comforted||0)+1;trainerXp(25);const got=addLove(f,kin?45:35);
  const j=await ask([`${nm} and ${fn} are friends now. You did not do that. You only made the room for it.`,`${nm} looks at the road, and at ${fn}, and at you.`],['Come with us','This is your home. We will visit']);
  if(j===0){roam=roam.filter(q=>q!==r);r.c.love=160;r.c.pal=f.id;if(!f.pal||!palOf(f))f.pal=r.c.id;r.c.hp=maxHp(r.c);const inP=addMon(r.c);HS=null;camBack();mode='world';revealPanel('A new friend','var(--teal)',r.c,[],inP?`${nm} and ${fn} are best friends. While they are on the team together, both get 4% better at everything.`:`Your team is full, so ${nm} went to the ranch. Put it on the team with ${fn}: together, both get 4% better at everything.`)}
  else{const it=live.pick(['cake','gring','mutagen','revive']);S.bag[it]=(S.bag[it]||0)+1;S.bag.berry=(S.bag.berry||0)+2;addLove(f,40);r.cue=['wave',1500];await ask([`It digs something up and gives it to ${fn}. ${ITEMS[it].n}, and two Moonberries. It has been saving them for somebody.`]);r.sad=0;r.kind='curious';r.born=performance.now()+30000;r.seen=performance.now();r.w=2;if(HS.lead)Object.assign(P.trail,{x:Math.round(a.x1),y:Math.round(a.y1),fx:Math.round(a.x1),fy:Math.round(a.y1)});HS=null;camBack();mode='world'}
  checkGoals();hud();save(true);
}
/* walking together counts, slowly */
function walkLove(){if(S.omen&&!room&&S.steps%4===0)setTimeout(omen,60);if(S.steps%30===0&&!room){const c=S.party[0];if(c&&c.hp>0)addLove(c,2)}if(S.steps%240===0)S.party.slice(1).forEach(c=>c.hp>0&&addLove(c,3))}
