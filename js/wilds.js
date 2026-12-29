/* Life in the tall grass: wild monsters notice each other, make friends, fall out, fall in love, and nest.
   A nest has two parents who take turns looking around, dozing and fussing. Sneak in while neither is looking. */
let roam=[],roamT=0,bonds=[],nests=[],bondT=4,loveDry=20,nab=null,nestN=0;const past=new Map();   /* how each pair has got on so far */
const duo=(a,b)=>[a.c.id,b.c.id].sort().join();
function resetWilds(){roam=[];bonds=[];nests=[];nab=null;court_=null;queenDry=Math.min(queenDry,55);titanT=Math.min(titanT,40);bondT=3;loveDry=Math.max(loveDry,16)}
const wildAt=(x,y,me)=>roam.some(q=>q!==me&&q.x===x&&q.y===y)||nests.some(n=>n.x===x&&n.y===y&&!n.gone);
const mdist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),grassy=(x,y)=>W.inb(x,y)&&W.tall[W.I(x,y)]&&!solidAt(x,y);
const lookAt_=(r,o)=>{r.yaw=Math.atan2(o.x-r.x+.001,o.y-r.y)};
function stepTo(r,x,y,sp=2.4){r.sx=r.x;r.sy=r.y;r.x=x;r.y=y;r.t=0;r.sp=sp;r.yaw=Math.atan2(x-r.sx,y-r.sy)}
/* one tile closer to (or away from) somewhere, staying in the grass */
function creep(r,x,y,sp,away,loose){
  let best=null,bd=away?-1:mdist(r,{x,y});for(const[a,b]of DIRS){const X=r.x+a,Y=r.y+b;if(loose?solidAt(X,Y)||W.townAt(X,Y):!grassy(X,Y))continue;if(wildAt(X,Y,r)||X===S.x&&Y===S.y&&!loose)continue;const d=mdist({x:X,y:Y},{x,y})+live()*.4;if(away?d>bd:d<bd){bd=d;best=[X,Y]}}
  if(best)stepTo(r,...best,sp);return!!best;
}
const wildFx=(r,cell,col,o={})=>{if(!isStill.matches)emote(emo,r.fx+.5+(live()-.5)*.5,heightAt(r.fx+.5,r.fy+.6)+1.05,r.fy+.5,cell,col,{size:.26,life:1,...o})};
const heartAt=r=>wildFx(r,'heart',[1,.34,.52]);
const nearYou=(o,d)=>Math.hypot(o.x-P.fx,o.y-P.fy)<d;

/* trees between a tile and the camera hide whatever happens there; courting pairs like a clearing */
function clearing(x,y){let v=0;for(let j=1;j<=3;j++)for(let i=-1;i<=1;i++){const X=x+i,Y=y+j;if(!W.inb(X,Y)||W.solid[W.I(X,Y)])v-=(4-j)*(i?1:2)}for(const[a,b]of DIRS)if(grassy(x+a,y+b))v+=1.2;return v}
/* steps through the grass from one tile to everywhere nearby */
function field(x,y,max=16){const f=new Map([[x+','+y,0]]),q=[[x,y]];for(let h=0;h<q.length&&h<420;h++){const[a,b]=q[h],d=f.get(a+','+b);if(d>=max)break;for(const[i,j]of DIRS){const X=a+i,Y=b+j,k=X+','+Y;if(!f.has(k)&&grassy(X,Y)){f.set(k,d+1);q.push([X,Y])}}}return f}
/* where a pair will meet: open ground both can reach, not too far off, never on top of you. null if they cannot reach each other */
function stageFor(a,b){const fa=field(a.x,a.y);if(!fa.has(b.x+','+b.y))return null;let best=null,bv=-99;for(const[k,d]of fa){const[x,y]=k.split(',').map(Number),away=Math.abs(x-S.x)+Math.abs(y-S.y);if(away<4||d>12||W.dist[W.I(x,y)]<0)continue;const v=clearing(x,y)*1.4-d*.35-mdist(b,{x,y})*.35-Math.max(0,Math.hypot(x-S.x,(y-S.y)*1.3)-6.5)*1.5-Math.max(0,Math.abs(x-S.x)-(vw<vh?2.4:7))*1.3;if(v>bv){bv=v;best={x,y}}}if(best)best.f=field(best.x,best.y,26);return best}
/* one step along such a field */
function trek(r,f,sp){let best=null,bd=f.get(r.x+','+r.y)??99;for(const[a,b]of DIRS){const X=r.x+a,Y=r.y+b,d=f.get(X+','+Y);if(d===undefined||d>=bd||wildAt(X,Y,r)||X===S.x&&Y===S.y)continue;bd=d;best=[X,Y]}if(best)stepTo(r,...best,sp);return!!best}
function updateRoam(dt){
  roamT-=dt;if(roamT<=0){roamT=.5;const keep=r=>Math.hypot(r.x-S.x,r.y-S.y)<(r.nest?30:19);
    nests=nests.filter(n=>{if(Math.hypot(n.x-S.x,n.y-S.y)<32)return true;for(const r of n.gs)r.nest=null;return false});roam=roam.filter(r=>r.court?Math.hypot(r.x-S.x,r.y-S.y)<30:keep(r));bonds=bonds.filter(b=>{if(roam.includes(b.a)&&roam.includes(b.b))return true;b.a.bond=b.b.bond=null;return false});
    for(let k=0;k<14&&roam.filter(r=>!r.nest&&!r.court).length<9;k++){const a=live()*6.3,d=live.range(6,13),x=Math.round(S.x+Math.cos(a)*d),y=Math.round(S.y+Math.sin(a)*d);if(!grassy(x,y)||W.dist[W.I(x,y)]<0||wildAt(x,y)||roam.some(r=>Math.hypot(r.x-x,r.y-y)<2.5))continue;
      const pool=wildPool(SP,W.biome(x,y)),c=spawn(SP[+live.weighted(pool)],clamp(W.lvAt(x,y)+live.int(-1,1),2,52));roam.push(mkRoamer(c,x,y))}}
  tickSad(dt);tickTitan(dt);tickQueen(dt);pairUp(dt);for(const b of[...bonds])tickBond(b,dt);for(const n of nests)tickNest(n,dt);tickNab(dt);
  for(const r of roam){
    if(r.t<1){r.t=Math.min(1,r.t+dt*(r.sp||2.4));r.fx=r.sx+(r.x-r.sx)*r.t;r.fy=r.sy+(r.y-r.sy)*r.t}
    else if(!r.sad&&!r.bond&&!r.nest&&!r.court&&(r.w-=dt)<0)wander(r);
    if(!r.sad&&isFree()&&performance.now()-r.born>500&&Math.hypot(r.fx-P.fx,r.fy-P.fy)<.8){
      if(!S.party.some(c=>c.hp>0)){roam=roam.filter(q=>q!==r);toast('Your team is worn out. Head for a Rest House.');break}
      if(r.court){queenFight(r.court,r===r.court.q);break}
      if(r.nest||r.mad){nestFight(r.nest||r.mad);break}
      const quiet=sneaking&&!r.seen;roam=roam.filter(q=>q!==r);wildFight(r.c,W.biome(r.x,r.y),{ambush:quiet});break}
  }
}
/* ---------- titans: one at a time, slow, enormous, and you feel it before you see it ---------- */
let titanT=26,titanStep=0;
function tickTitan(dt){
  const t=roam.find(r=>r.titan);
  if(!t){titanT-=dt;if(titanT>0||W.townAt(S.x,S.y))return;titanT=8;const b=W.biome(S.x,S.y),L=SP.filter(s=>s.titan&&s.home===b);if(!L.length)return;
    for(let k=0;k<40;k++){const a=live()*6.283,d=live.range(12,17),x=Math.round(S.x+Math.cos(a)*d),y=Math.round(S.y+Math.sin(a)*d);if(!grassy(x,y)||W.dist[W.I(x,y)]<0||wildAt(x,y)||W.biome(x,y)!==b||W.townAt(x,y))continue;
      const fresh=L.filter(s=>!S.seen[s.id]),sp=live.pick(fresh.length&&live.chance(.7)?fresh:L),r=mkRoamer(spawn(sp,clamp(W.lvAt(x,y)+3,8,54),live,{special:1}),x,y);r.titan=1;r.kind=live.chance(.5)?'bold':'calm';roam.push(r);titanT=70+live()*60;toast(live.pick(['The ground shakes. Something very large is nearby.','A flock of birds leaves all at once.','Your footprints fill with water, in rings.','Something enormous just sat down. Or stood up.']),4600);snd('boom');return}
    return}
  const d=Math.hypot(t.fx-P.fx,t.fy-P.fy);if(d>26){roam=roam.filter(r=>r!==t);return}
  if(t.t<1&&(titanStep-=dt)<0){titanStep=.42;const y=heightAt(t.fx+.5,t.fy+.55);for(let i=0;i<5;i++)glow.add({x:t.fx+.5+(live()-.5)*1.5,y:y+.15,z:t.fy+.55+(live()-.5)*1.2,vy:.5,vx:(live()-.5)*1.2,life:.6,size:.34,grow:.6,cell:'puff',col:[.24,.22,.18]});if(d<11){if(!isStill.matches)camKick=Math.max(camKick,.16*(1-d/11));if(d<8)snd('thud')}}
}
function mkRoamer(c,x,y){return{c,x,y,fx:x,fy:y,sx:x,sy:y,t:1,w:live()*2,f:1,born:performance.now(),yaw:live()*6,kind:show('eye',c.g.eye)==='fierce'?'bold':['shy','curious','curious','shy','calm'][hashStr(c.id)%5]}}
/* a lone monster: strolls, startles, flees, charges or comes over for a sniff */
function wander(r){
  const dx=S.x-r.x,dy=S.y-r.y,dist=Math.abs(dx)+Math.abs(dy),bold=r.kind==='bold'&&!myQueen(),ear=sneaking?2:5,to=Math.atan2(dx,dy);
  if(r.mad){r.madT-=.2;if(r.madT>0&&dist<11){r.w=.02;if(!creep(r,S.x,S.y,4.4,false,true))r.w=.3;return}r.mad=null;r.cue=['slump',1200];r.w=2;return}
  if(r.flee>0){r.flee--;r.w=.05;if(!creep(r,r.fx0??S.x,r.fy0??S.y,4,true))r.flee=0;else wildFx(r,'drop',[.5,.8,1],{life:.5});return}
  if(dist<ear&&!r.seen){r.seen=performance.now();r.cue=['surprise',700];r.yaw=to;r.w=.8;cryAt(r.c,bold?'angry':r.kind==='shy'?'hurt':'ask',r.x,r.y);return}
  if(dist>9)r.seen=0;
  if(dist<ear&&r.kind==='shy'){r.w=.35;if(!creep(r,S.x,S.y,2.6,true)){r.cue=['no',700];r.w=1}return}
  if(dist<ear&&r.kind==='curious'&&live.chance(.5)){r.w=live.range(.9,1.8);r.yaw=to;r.cue=[live.pick(['sniff','hop','wiggle','joy','look']),1000];if(live.chance(.3))cryAt(r.c,'ask',r.x,r.y);return}
  if(dist<ear+1&&bold&&r.seen){r.w=.12;creep(r,S.x,S.y,2.4,false,true);return}
  r.w=live.range(.5,2.2);if(live.chance(.05))cryAt(r.c,'call',r.x,r.y);
  const d=live.pick(DIRS),x=r.x+d[0],y=r.y+d[1];if(grassy(x,y)&&!wildAt(x,y,r))stepTo(r,x,y);
}

/* ---------- getting to know each other ---------- */
function pairUp(dt){
  if(!bonds.some(b=>b.k==='love')&&nests.length<2&&!court_&&queenDry<80)loveDry+=dt;
  bondT-=dt;if(bondT>0||bonds.length>=3)return;bondT=live.range(2,4.5);
  const ok=roam.filter(r=>!r.sad&&!r.bond&&!r.nest&&!r.court&&!r.mad&&!r.flee&&r.t>=1&&(r.rest||0)<performance.now()&&nearYou(r,14)&&!(nearYou(r,sneaking?2:4.5)));let best=null,bd=9;
  for(const a of ok)for(const b of ok)if(a!==b){const d=mdist(a,b)+live()*2;if(d<bd){bd=d;best=[a,b]}}
  if(!best)return;const[a,b]=best,roll=live(),room4=!bonds.some(q=>q.k==='love')&&nests.length<(court_||queenDry>70?1:2),fight=(a.kind==='bold')+(b.kind==='bold');
  const h=past.get(duo(a,b))||0;   /* friends grow fonder, rivals stay rivals */
  const k=h<0&&roll<.75?'rival':room4&&(loveDry>32&&h>=0||roll<.3+h*.22)?'love':h<1&&roll>(fight?.56:.76)?'rival':'pals';  const at=stageFor(a,b);if(!at)return;const B={k,a,b,st:'meet',t:k==='love'?15:10,n:0,at};if(k==='love')loveDry=0;a.bond=b.bond=B;bonds.push(B);
  for(const r of[a,b]){r.cue=['look',700];wildFx(r,k==='rival'?'vein':k==='love'?'heart':'note',k==='rival'?[1,.3,.25]:k==='love'?[1,.34,.52]:[1,.85,.3])}cryAt(a.c,k==='rival'?'angry':'ask',a.x,a.y);
}
function endBond(b,rest=15000){for(const r of[b.a,b.b]){r.bond=null;r.w=live.range(.4,1.4);r.rest=performance.now()+rest}bonds=bonds.filter(q=>q!==b)}
function tickBond(b,dt){
  const{a,b:c}=b,still=a.t>=1&&c.t>=1;b.t-=dt;b.n-=dt;
  /* come crashing in and you break the spell */
  if(b.k!=='rival'&&!sneaking&&(nearYou(a,3)||nearYou(c,3))){for(const r of[a,c]){r.seen=performance.now();r.cue=['startle',600];r.yaw=Math.atan2(S.x-r.x,S.y-r.y)}cryAt(a.c,'hurt',a.x,a.y);if(b.k==='love'&&b.st!=='meet'&&!S.tipLove){S.tipLove=1;toast('You startled the pair. Sneak to watch without scaring them off.',4600)}endBond(b,9000);return}
  if(b.st==='meet'){
    if(mdist(a,c)<=1&&still&&(!b.at||mdist(a,b.at)<=1||b.t<3)){b.st='greet';b.t=b.k==='rival'?1.5:2.3;b.n=0;lookAt_(a,c);lookAt_(c,a);return}
    if(b.t<0)return endBond(b,5000);const run=b.k==='rival'?3.4:2.6;let mv=false;const go=b.at&&b.t>3?b.at:null;
    if(go){if(a.t>=1&&mdist(a,go)>0)mv=trek(a,go.f,run)||mv;if(c.t>=1&&mdist(c,go)>1)mv=trek(c,go.f,run)||mv}
    if(!mv&&mdist(a,c)>1){if(a.t>=1)mv=creep(a,c.x,c.y,run)||mv;if(c.t>=1)mv=creep(c,a.x,a.y,run)||mv}if(still&&!mv)b.t-=dt*3;return}
  if(b.k!=='pals'||b.st!=='tag'){if(still){lookAt_(a,c);lookAt_(c,a)}}
  if(b.k==='love')return court(b,a,c,still);
  if(b.k==='pals'){
    if(b.st==='greet'){if(b.n<=0){b.n=1;const r=live.chance(.5)?a:c;r.cue=[live.pick(['sniff','wave','nod','hop']),900];cryAt(r.c,'ask',r.x,r.y)}if(b.t<0){b.st='tag';b.t=7;b.it=a}return}
    if(b.st==='tag'){const it=b.it,o=it===a?c:a;if(o.t>=1&&mdist(it,o)<=2)creep(o,it.x,it.y,3.4,true);if(it.t>=1){if(mdist(it,o)<=1&&o.t>=1){it.cue=['laugh',700];o.cue=['surprise',500];wildFx(o,'star',[1,.88,.3]);b.it=o;o.w=0;cryAt(it.c,'love',it.x,it.y);lookAt_(it,o)}else creep(it,o.x,o.y,3.2)}if(b.t<0){b.st='rest';b.t=2.4;b.n=0}return}
    if(b.n<=0){b.n=1.1;const r=live.chance(.5)?a:c;r.cue=[live.pick(['joy','laugh','nod','yawn']),1000];wildFx(r,'note',[1,.85,.3])}if(b.t<0){past.set(duo(a,c),(past.get(duo(a,c))||0)+1);endBond(b)}return}
  /* rivals */
  if(b.st==='greet'){if(b.n<=0){b.n=.7;const r=live.chance(.5)?a:c;r.cue=['roar',700];wildFx(r,'vein',[1,.3,.25]);cryAt(r.c,'angry',r.x,r.y)}if(b.t<0){b.st='scuffle';b.t=3;b.n=0}return}
  if(b.st==='scuffle'){if(b.n<=0){b.n=.42;b.flip=!b.flip;const[r,o]=b.flip?[a,c]:[c,a];r.cue=[live.pick(['jab','headbutt','bite','kick']),380];o.cue=['flinch',360];if(!isStill.matches){const x=(a.fx+c.fx)/2+.5,z=(a.fy+c.fy)/2+.5,y=heightAt(x,z);for(let i=0;i<5;i++)emo.add({x,y:y+.3,z,vx:(live()-.5)*2.4,vy:live(),vz:(live()-.5)*1.4,life:.4,size:.3,cell:'puff',col:[.95,.94,.88]});emote(emo,x,y+.7,z,'star',[1,.88,.3],{vx:(live()-.5)*3,vy:1.6,g:5,life:.5,size:.22})}if(nearYou(a,8))snd('hit2')}
    if(b.t<0){past.set(duo(a,c),-1);const pw=r=>r.c.lv*10+stat(r.c,'atk')+live()*30,[w,l]=pw(a)>pw(c)?[a,c]:[c,a];w.cue=['flexing',1400];cryAt(w.c,'call',w.x,w.y);l.cue=['startle',400];l.flee=5;l.fx0=w.x;l.fy0=w.y;endBond(b,20000);w.w=1.6;l.w=.3}}
}
function court(b,a,c,still){
  const pick=()=>live.chance(.5)?a:c;
  if(b.st==='greet'){if(b.n<=0){b.n=.8;const r=pick();r.cue=[live.pick(['sniff','bow','wave','nod']),800];heartAt(r);cryAt(r.c,'ask',r.x,r.y)}
    if(b.t<0){b.st='dance';b.t=6.5;b.n=0;if(!S.tipPair&&nearYou(a,9)){S.tipPair=1;toast(`${nameOf(a.c)} and ${nameOf(c.c)} have taken a liking to each other. Keep your distance and watch.`,5200)}}return}
  if(b.st==='dance'){if(b.n<=0){b.n=1.05;b.i=(b.i||0)+1;const m=['dance','hop','wiggle','dance','flip','joy'][b.i%6];a.cue=[m,980];c.cue=[b.i%2?m:'joy',980];heartAt(a);heartAt(c);wildFx(pick(),'note',[1,.85,.3]);if(b.i%2){const r=pick();cryAt(r.c,'love',r.x,r.y)}}
    if(b.t<0&&still){b.st='nuzzle';b.t=2.2;b.n=0}return}
  if(b.st==='nuzzle'){if(b.n<=0){b.n=.5;heartAt(a);heartAt(c);a.cue=['bow',900];c.cue=['bow',900]}if(b.t<0)layEgg(b,a,c)}
}
function layEgg(b,a,c){
  let s=null,sv=-99;for(const r of[a,c])for(const[x,y]of DIRS){const X=r.x+x,Y=r.y+y,v=grassy(X,Y)?clearing(X,Y):-999;if(v>sv&&v>-99&&!wildAt(X,Y)&&!(S.x===X&&S.y===Y)){sv=v;s=[X,Y]}}
  if(!s)return endBond(b,5000);const k=breed(a.c,c.c,live,.12);k.c.lv=Math.max(2,Math.min(k.c.lv,a.c.lv));k.c.hp=maxHp(k.c);
  const n={id:++nestN,x:s[0],y:s[1],egg:k,gs:[a,c],sus:0,born:performance.now()};bonds=bonds.filter(q=>q!==b);
  a.bond=c.bond=null;a.nest=c.nest=n;guardState(a,'look');guardState(c,'fuss');nests.push(n);questEvent('egg',n);a.cue=['joy',1200];c.cue=['joy',1200];for(let i=0;i<4;i++){heartAt(a);heartAt(c)}cryAt(c.c,'love',c.x,c.y);if(nearYou(n,9))snd('up');
  if(nearYou(n,12))toast(S.made.stolen?`${nameOf(a.c)} and ${nameOf(c.c)} laid an egg.`:`${nameOf(a.c)} and ${nameOf(c.c)} laid an egg! Sneak up while neither parent is looking and you can take it.`,5600);
}

/* ---------- the nest ---------- */
const SEE=4.6,CONE=.62;
function guardState(r,g){r.g=g;r.gt={look:live.range(2.6,4),doze:live.range(4,6.5),fuss:live.range(2,3),walk:3.5}[g];r.aim=live()*6.283;r.w=0}
function tickNest(n,dt){
  if(n.gone||!n.gs.length)return;let sees=0,hears=0;const d=Math.hypot(n.x-P.fx,n.y-P.fy);
  for(const r of n.gs){
    r.gt-=dt;const o=n.gs.find(q=>q!==r),dp=Math.hypot(r.fx-P.fx,r.fy-P.fy),toYou=Math.atan2(P.fx-r.fx,P.fy-r.fy);
    if(r.gt<0){const both=o&&o.g==='doze';guardState(r,r.g==='look'?live.pick(['doze','fuss','walk','doze']):r.g==='doze'?live.pick(['look','fuss']):live.pick(['look','look','doze']));if(both&&r.g==='doze'&&live.chance(.35))guardState(r,'fuss')}
    if(r.t>=1){
      if(r.g==='walk'){if((r.w-=dt)<0){r.w=.25;const far=mdist(r,n)>2;if(far)creep(r,n.x,n.y,1.8);else{const l=DIRS.map(([a,b])=>[r.x+a,r.y+b]).filter(([x,y])=>grassy(x,y)&&!wildAt(x,y,r)&&!(x===S.x&&y===S.y)&&mdist({x,y},n)<=2);if(l.length)stepTo(r,...live.pick(l),1.8)}}}
      else if(r.g==='look')r.yaw=r.aim+Math.sin(performance.now()/760+n.id)*.85;
      else if(r.g==='fuss'){r.yaw=Math.atan2(n.x-r.x+.001,n.y-r.y);if((r.w-=dt)<0){r.w=1.1;r.cue=[live.pick(['sniff','nod','bow']),900];heartAt(r)}}
      else if((r.w-=dt)<0){r.w=1.25;wildFx(r,'zed',[1,1,1],{size:.24,life:1.4,vy:.5,vx:.2})}
    }
    r.sees=false;if(d>9)continue;
    /* loud feet carry; a crouch only shows inside the cone */
    if(!sneaking&&P.t<1&&dp<(r.g==='doze'?3:4.6))hears+=r.g==='doze'?1.2:2;else if(!sneaking&&dp<3)hears+=.9;
    if(r.g==='look'||r.g==='walk'){let q=toYou-r.yaw;while(q>PI)q-=2*PI;while(q<-PI)q+=2*PI;if(Math.abs(q)<CONE&&dp<SEE){r.sees=true;sees+=(sneaking?1.05:2.2)*(1.35-dp/SEE)}}
  }
  if(performance.now()-n.born>(court_||queenDry>70?120000:240000)&&d>3.5&&!nab)return hatchWild(n);
  if(performance.now()<(n.calm||0)){n.sus=0;return}
  const was=n.sus;n.sus=clamp01(n.sus+(sees||hears?(sees+hears)*dt*.95:-dt*.3));if(was<.12&&n.sus>=.12){const r=n.gs.find(r=>r.sees)||n.gs[0];cryAt(r.c,'ask',r.x,r.y);r.cue=['look',700];if(r.g==='doze'){guardState(r,'look');r.aim=Math.atan2(P.fx-r.fx,P.fy-r.fy)}}
  if(n.sus>=1&&isFree())nestFight(n);
}
/* left alone, the egg hatches out here and the little one tags along */
function hatchWild(n){
  n.gone=1;nests=nests.filter(q=>q!==n);const k=mkRoamer(n.egg.c,n.x,n.y);k.baby=1;k.kind='curious';k.cue=['joy',1200];roam.push(k);for(const r of n.gs){r.nest=null;r.w=2;r.cue=['joy',1200];r.rest=performance.now()+30000;heartAt(r);past.set(duo(r,k),2)}wildFx(k,'star',[1,.9,.4]);cryAt(k.c,'baby',k.x,k.y);if(nearYou(n,10))toast('A wild egg just hatched.');
}
const nestNear=()=>room?null:nests.find(n=>!n.gone&&mdist(n,S)<=1);
function reachEgg(){
  const n=nestNear();if(!n||nab)return;if(S.eggs.length>=4)return toast('You carry four eggs already. Hatch one first.');
  P.path=[];after=null;keys.delete(0);keys.delete(1);keys.delete(2);keys.delete(3);if(n.x!==S.x||n.y!==S.y)face(n.x,n.y);nab={n,t:0,x:S.x,y:S.y};P.cue=['sniff',1000];
}
function tickNab(dt){
  if(!nab)return;const n=nab.n;if(P.t<1||S.x!==nab.x||S.y!==nab.y||n.gone){nab=null;return}
  nab.t+=dt/(n.gs.length?1.15:.5);if(nab.t<1)return;nab=null;n.gone=performance.now();n.sus=0;
  const[a,b]=n.gs,k=n.egg,names=n.names||[a,b].filter(Boolean).map(r=>nameOf(r.c)),e={c:k.c,notes:k.notes,myth:k.myth,steps:0,need:80,label:`Wild egg${names.length>1?` of ${names.join(' and ')}`:''}`};S.eggs.push(e);S.made.stolen=(S.made.stolen||0)+1;n.loot=e;
  snd('up');cry(k.c,'baby',{vol:.7});P.cue=['cheer',900];if(P.trail)P.trail.cue=['joy',1000];toast(n.gs.length?'You have the egg! Get clear before they notice.':'You take the egg. Walk 80 steps and it hatches.',4200);checkGoals();save(true);if(n.gs.length)setTimeout(()=>missEgg(n),3200);else nests=nests.filter(q=>q!==n);
}
/* a parent looks down and the nest is empty */
function missEgg(n){
  if(!nests.includes(n))return;nests=nests.filter(q=>q!==n);const near=nearYou(n,10)&&!room&&mode!=='title';
  for(const r of n.gs){r.nest=null;r.rest=performance.now()+40000;r.cue=['surprise',800];wildFx(r,'vein',[1,.3,.25]);cryAt(r.c,'angry',r.x,r.y);r.w=.9;if(near&&(!sneaking||nearYou(r,3))){r.mad=n;r.madT=5;r.seen=performance.now()}}
  if(near&&n.gs.some(r=>r.mad))toast('They noticed! Run!',2600);
}
async function nestFight(n){
  if(mode!=='world')return;nab=null;P.path=[];after=null;keys.clear();hold=null;mode='talk';const gs=n.gs.filter(r=>roam.includes(r)&&r.c.hp>0),took=n.gone&&S.eggs.includes(n.loot);if(!gs.length){mode='world';return}
  for(const r of gs){r.cue=['roar',800];r.yaw=Math.atan2(S.x-r.x+.001,S.y-r.y);r.seen=performance.now();cry(r.c,'angry',{vol:.7})}P.cue=['startle',650];snd('alert');await wait(700);
  if(!S.party.some(c=>c.hp>0)){mode='world';n.sus=0;n.calm=performance.now()+4000;for(const r of gs)r.mad=null;return toast('They chase you off. Your team is too worn out to fight.')}
  const o=await wildFight(gs.map(r=>r.c),W.biome(n.x,n.y),{mates:1});
  if(n.gone){nests=nests.filter(q=>q!==n);for(const r of n.gs){r.nest=r.mad=null;r.rest=performance.now()+40000}}
  if(o==='lose'){if(took){S.eggs=S.eggs.filter(e=>e!==n.loot);toast('The parents took their egg back.',4200);save(true)}return}
  if(o==='run'){n.sus=0;n.calm=performance.now()+4500;for(const r of gs){r.mad=null;r.born=performance.now()+4000;if(n.gone)r.cue=['slump',1200]}return}
  n.names=n.names||n.gs.map(r=>nameOf(r.c));roam=roam.filter(r=>!n.gs.includes(r));n.gs=[];
  if(!n.gone)toast(o==='tame'?'Its mate bolts into the grass. Nobody is watching the egg now.':'The parents limp away. Nobody is watching the egg now.',4600);
}

/* ---------- queens ----------
   A queen wanders in, sings, and every wild monster in earshot falls in behind her. With enough of a court she gives
   orders: lay eggs, or, if she catches you looking, get you. Creep past the court and you can face her alone. */
let court_=null,queenDry=30;
const isQueen=c=>c&&c.sp>=0&&SP[c.sp]&&SP[c.sp].queen,myQueen=()=>S.party[0]&&S.party[0].hp>0&&isQueen(S.party[0]);
const quip=(k,c,n)=>{const l=typeof LINES!=='undefined'&&LINES[k];return l&&l.length?live.pick(l).replaceAll('{q}',nameOf(c)).replaceAll('{n}',n||''):''};
const voiced=(k,c,n)=>{const t=quip(k,c,n);return t?`${nameOf(c)}: "${t}"`:''};
const COURT_MAX=6;
/* the swarm finds its way round trees: steps to you from everywhere near, refreshed as you move */
function huntMap(){const f=new Map([[S.x+','+S.y,0]]),q=[[S.x,S.y]];for(let h=0;h<q.length&&h<700;h++){const[a,b]=q[h],d=f.get(a+','+b);for(const[i,j]of DIRS){const X=a+i,Y=b+j,k=X+','+Y;if(!f.has(k)&&!solidAt(X,Y)&&!W.townAt(X,Y)){f.set(k,d+1);q.push([X,Y])}}}return f}
function hunt(r,f,sp){let best=null,bd=f.get(r.x+','+r.y)??999;for(const[a,b]of DIRS){const X=r.x+a,Y=r.y+b,d=f.get(X+','+Y);if(d===undefined||d>=bd||wildAt(X,Y,r))continue;bd=d;best=[X,Y]}if(best)stepTo(r,...best,sp);return!!best}
function tickQueen(dt){
  if(!court_){queenDry+=dt;if(queenDry>110&&nests.length<2&&!W.townAt(S.x,S.y)&&!bonds.some(b=>b.k==='love')){queenDry=95;callQueen()}return}
  const Q=court_,q=Q.q;if(!roam.includes(q)){for(const r of Q.gs)if(r.court){r.court=null;r.w=1}court_=null;queenDry=0;return}
  Q.gs=Q.gs.filter(r=>roam.includes(r)&&r.court===Q);Q.t-=dt;Q.n-=dt;const d=Math.hypot(q.fx-P.fx,q.fy-P.fy);
  if(d<6)Q.near=1;if(Q.near&&!Q.past&&d>9.5&&Q.st==='hold'&&!Q.seen){Q.past=1;const t=quip('queenIgnored',q.c);if(t)toast(t,4600)}
  if(!Q.met&&d<9){Q.met=1;toast(quip('queenSeen',q.c)||`${nameOf(q.c)} is holding court. Every wild thing nearby is listening.`,5200)}
  if(Q.st!=='swarm'){
    /* she looks about slowly; loud feet give you away long before that */
    if(q.t>=1&&Q.st==='hold')q.yaw=Q.aim+Math.sin(performance.now()/1300)*1.1;let a=Math.atan2(P.fx-q.fx,P.fy-q.fy)-q.yaw;while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;q.sees=d<5.2&&Math.abs(a)<.66;
    const loud=!sneaking&&d<6;Q.sus=clamp01((Q.sus||0)+(performance.now()<(Q.calm||0)?-1:loud?.95:q.sees?.6*(1.4-d/5.2):-.25)*dt);
    if(Q.sus>=1&&isFree())return orderSwarm(Q)}
  if(Q.st==='come'){if(q.t>=1&&!trek(q,Q.at.f,1.9)){Q.st='hold';Q.t=3;Q.n=.4;Q.aim=live()*6.28}return}
  if(Q.st==='hold'){
    if(Q.n<=0){Q.n=3.4;q.cue=['beckon',1300];cryAt(q.c,'love',q.x,q.y);Q.pulse=performance.now();for(let i=0;i<5;i++)wildFx(q,i%2?'note':'heart',i%2?[1,.85,.3]:[1,.4,.7],{vx:(live()-.5)*1.6,vy:1+live()*.6});recruit(Q)}
    if(Q.t<0&&Q.gs.filter(r=>r.t>=1&&mdist(r,q)<=3).length>=4){if(nests.length<3)orderEggs(Q);else Q.t=6}}
  if(Q.st==='eggs'&&Q.t<0){Q.st='hold';Q.t=26;Q.aim=live()*6.28}
  if(Q.st==='swarm'&&(Q.hx!==S.x||Q.hy!==S.y||!Q.hm)){Q.hx=S.x;Q.hy=S.y;Q.hm=huntMap()}
  Q.gs.forEach((r,i)=>{
    if(r.t<1)return;if(Q.st==='swarm'){if(!hunt(r,Q.hm,4.3)&&(r.w-=dt)<0){r.w=1;r.cue=['roar',700]}return}
    const n=Math.max(4,Q.gs.length),an=i/n*6.283+.4,tx=Math.round(q.x+Math.sin(an)*2.1),ty=Math.round(q.y+Math.cos(an)*2.1);
    if(mdist(r,{x:tx,y:ty})>1&&mdist(r,q)>1){if((r.w-=dt)<0){r.w=.05;if(!creep(r,tx,ty,2.8))r.w=.7}}
    else{lookAt_(r,q);if((r.w-=dt)<0){r.w=2+live()*2.5;r.cue=[live.pick(['bow','dance','joy','wiggle','nod']),1000];if(live.chance(.5))heartAt(r)}}
  });
  if(Q.st==='swarm'){if(q.t>=1&&Q.t<8.6)hunt(q,Q.hm,2.1);if(Q.t<0||d>15){Q.st='hold';Q.t=9;Q.sus=0;Q.calm=performance.now()+2500;q.cue=['laugh',1100];toast('The court loses interest and drifts back to its queen.',3000)}}
}
function callQueen(){
  const b=W.biome(S.x,S.y),qs=SP.filter(s=>s.queen),sp=qs.find(s=>s.home===b)||live.pick(qs);if(!sp)return;
  for(let k=0;k<60;k++){const a=live()*6.283,R=live.range(7,11),x=Math.round(S.x+Math.cos(a)*R),y=Math.round(S.y+Math.sin(a)*R);if(!grassy(x,y)||W.dist[W.I(x,y)]<0||wildAt(x,y))continue;const f=field(x,y,14);if(f.size<34)continue;
    let at=null,bv=-99;for(const[k2,d]of f){const[X,Y]=k2.split(',').map(Number),away=Math.hypot(X-S.x,Y-S.y);if(away<4.5||away>9)continue;const v=clearing(X,Y)-d*.15-Math.max(0,Math.abs(X-S.x)-(vw<vh?2.6:5.6))*1.6-Math.max(0,S.y-Y-4)*2.2-Math.max(0,Y-S.y-3)*2.2;if(v>bv){bv=v;at={x:X,y:Y}}}if(!at)continue;at.f=field(at.x,at.y,26);
    const c=spawn(sp,clamp(W.lvAt(x,y)+1,5,53),live,{special:1}),q=mkRoamer(c,x,y);q.kind='queen';court_={q,gs:[],st:'come',t:0,n:0,sus:0,at,aim:0};q.court=court_;roam.push(q);return}
}
/* nearby strays fall in line, and a few more come out of the tall grass */
function recruit(Q){
  const q=Q.q,join=r=>{r.court=Q;r.seen=performance.now();r.w=live()*.4;r.cue=['surprise',500];heartAt(r);Q.gs.push(r)};
  for(const r of roam){if(Q.gs.length>=COURT_MAX)return;if(r.sad||r.court||r.nest||r.bond||r.mad||r.baby||mdist(r,q)>9)continue;join(r);if(live.chance(.5))cryAt(r.c,'love',r.x,r.y);return}
  if(Q.gs.length>=COURT_MAX)return;for(const[k,d]of field(q.x,q.y,9)){if(d<5)continue;const[x,y]=k.split(',').map(Number);if(wildAt(x,y)||nearYou({x,y},4)||!live.chance(.2))continue;const pool=wildPool(SP,W.biome(x,y)),r=mkRoamer(spawn(SP[+live.weighted(pool)],clamp(W.lvAt(x,y)-1,2,50)),x,y);roam.push(r);join(r);return}
}
function orderEggs(Q){
  const q=Q.q,l=Q.gs.filter(r=>r.t>=1).slice(0,4);q.cue=['command',1100];cryAt(q.c,'call',q.x,q.y);Q.st='eggs';Q.t=2;if(nearYou(q,11))toast(voiced('orderEggs',q.c)||`${nameOf(q.c)} points at the grass. Eggs, now.`,4200);
  setTimeout(()=>{if(court_!==Q||Q.st!=='eggs')return;for(let i=0;i+1<l.length;i+=2){const[a,b]=[l[i],l[i+1]];if(!roam.includes(a)||!roam.includes(b)||a.court!==Q||b.court!==Q||nests.length>=3)continue;a.court=b.court=null;const n0=nests.length;layEgg({k:'love',a,b,royal:1},a,b);if(nests.length>n0)nests[nests.length-1].royal=Q;else{a.court=b.court=Q}}Q.gs=Q.gs.filter(r=>r.court===Q)},1000);
}
function orderSwarm(Q){
  const q=Q.q;Q.seen=1;Q.st='swarm';Q.t=10;Q.sus=0;q.yaw=Math.atan2(S.x-q.x+.001,S.y-q.y);q.cue=['command',1000];q.seen=performance.now();cry(q.c,'angry');snd('alert');P.cue=['startle',650];
  toast(voiced('orderSwarm',q.c,Q.gs.length)||`${nameOf(q.c)} points at you. The whole court turns around.`,4200);for(const r of Q.gs){r.seen=performance.now();r.w=.35;r.cue=['roar',600];wildFx(r,'vein',[1,.3,.25])}
}
async function queenFight(Q,face){
  if(mode!=='world')return;const q=Q.q,alone=face&&Q.st!=='swarm'&&sneaking;nab=null;P.path=[];after=null;keys.clear();hold=null;mode='talk';
  const lv=q.c.lv,gs=alone?[]:Q.gs.slice().sort((a,b)=>mdist(a,S)-mdist(b,S)).slice(0,Q.gs.length>3?3:2);for(const r of[q,...gs]){r.yaw=Math.atan2(S.x-r.x+.001,S.y-r.y);r.cue=['roar',800]}
  cry(q.c,'angry');snd('alert');P.cue=['startle',650];await wait(650);if(!S.party.some(c=>c.hp>0)){mode='world';Q.st='hold';Q.calm=performance.now()+4000;Q.sus=0;for(const r of Q.gs)r.born=performance.now()+4000;q.born=performance.now()+4000;return toast('The queen looks your team over and decides you are not worth the trouble.')}
  await say(nameOf(q.c),[quip('queenNotice',q.c)||'You there. Kneel, or be knelt.'],q.c);for(const r of gs){r.c.lv=clamp(Math.min(r.c.lv,lv-3),2,50);r.c.hp=maxHp(r.c)}
  const o=await wildFight([...gs.map(r=>r.c),q.c],W.biome(q.x,q.y),{queen:1,boss:1,mates:1,smart:lv>7,ambush:alone});
  const says=k=>voiced(k,q.c);
  if(o==='lose'){court_=null;queenDry=0;const t=says('queenWins');if(t)toast(t,5200);return}
  if(o==='run'){Q.st='hold';Q.t=8;Q.sus=0;Q.calm=performance.now()+5000;for(const r of[q,...Q.gs])r.born=performance.now()+4500;return}
  /* she is beaten or sealed: the spell breaks */
  roam=roam.filter(r=>r!==q&&!gs.includes(r));for(const r of Q.gs){r.court=null;r.flee=6;r.fx0=S.x;r.fy0=S.y;r.w=live()*.4;r.cue=['startle',500]}court_=null;queenDry=0;
  if(Q.gs.filter(r=>roam.includes(r)).length>1)setTimeout(()=>mode==='world'&&toast(quip('courtScared',q.c,Q.gs.filter(r=>!gs.includes(r)).length),4600),5400);
  if(o==='win'){const it=live.pick(['mutagen','gring','revive']),k=40+12*lv;S.bag[it]=(S.bag[it]||0)+1;S.coins+=k;S.made.queens=(S.made.queens||0)+1;toast((says('queenLoses')||`${nameOf(q.c)} leaves with her chin up.`)+` She drops a ${ITEMS[it].n} and ${k} coins.`,5200);hud();save(true)}
  else if(o==='tame'){S.made.queens=(S.made.queens||0)+1;toast(says(live.pick(['queenJoins','queenSealed']))||`${nameOf(q.c)} agrees to travel with you. On conditions.`,5200);checkGoals();save(true)}
}

/* ---------- drawing ---------- */
const nestGeo=(()=>{const g=new Geo();g.at(0,0,0);for(let i=0;i<11;i++){const a=i/11*6.283,b=(i+1.25)/11*6.283,h=.1+.05*(i%3);g.limb([Math.sin(a)*.36,h*.6,Math.cos(a)*.36],[Math.sin(b)*.38,h,Math.cos(b)*.38],.1,.08,'hay',i%2?[1,.86,.5]:[.86,.68,.36],{n:4});g.limb([Math.sin(a)*.4,.05,Math.cos(a)*.4],[Math.sin(b)*.44,.09,Math.cos(b)*.44],.08,.06,'hay',[.74,.56,.3],{n:4})}return g.build()})();
function nestMesh(n){const g=new THREE.Group();g.add(new THREE.Mesh(nestGeo,plainMat));const e=new THREE.Mesh(eggGeo(n.egg.c),plainMat);e.scale.setScalar(.62);e.position.y=.06;g.add(e);g.userData.egg=e;return g}
function mkCone(){const p=new THREE.BufferGeometry(),N=12;for(const[k,s,v]of[['position',3,0],['normal',3,1],['uv',2,0],['color',3,1],['sway',1,-1]])p.setAttribute(k,new THREE.BufferAttribute(new Float32Array(N*3*s).fill(v),s));const u=fxUv('glow',.5,.5);for(let i=0;i<N*3;i++){p.attributes.uv.array[i*2]=u[0];p.attributes.uv.array[i*2+1]=u[1]}const c=new THREE.Mesh(p,glowMat);c.frustumCulled=false;c.renderOrder=2;return c}
let cones=null;
function drawCone(c,r,far,half,col){const p=c.geometry.attributes.position.array,q=c.geometry.attributes.color.array,N=12,x=r.fx+.5,z=r.fy+.55,y0=heightAt(x,z)+.2;c.visible=true;let pr=null;for(let i=0;i<=N;i++){const a=r.yaw-half+2*half*i/N,X=x+Math.sin(a)*far,Z=z+Math.cos(a)*far,v=[X,heightAt(X,Z)+.2,Z];if(pr){const o=(i-1)*9;p.set([x,y0,z,...pr,...v],o);q.set([...col,...mulc(col,.3),...mulc(col,.3)],o)}pr=v}c.geometry.attributes.position.needsUpdate=c.geometry.attributes.color.needsUpdate=true;return 1}
function drawWilds(t){
  if(!cones){cones=[0,1,2,3].map(mkCone);worldScene.add(...cones)}let ci=0;
  for(const n of nests){if(Math.hypot(n.x-S.x,n.y-S.y)>17)continue;const e=ent('nest_'+n.id,()=>nestMesh(n),n.x+.5,n.y+.5,.4,t,0,{shadow:.8});const g=e.m.userData.egg;g.visible=!n.gone;if(!isStill.matches)g.rotation.z=Math.max(0,Math.sin(t*1.1+n.id)-.8)*Math.sin(t*26)*.5;
    if(!nearYou(n,10)||n.gone)continue;
    for(const r of n.gs){if(r.g!=='look'&&r.g!=='walk'||ci>3)continue;const c=cones[ci++],p=c.geometry.attributes.position.array,q=c.geometry.attributes.color.array,N=12,x=r.fx+.5,z=r.fy+.55,col=r.sees?[.8,.12,.1]:[.36,.32,.06],y0=heightAt(x,z)+.2;c.visible=true;let pr=null;
      for(let i=0;i<=N;i++){const a=r.yaw-CONE+2*CONE*i/N,X=x+Math.sin(a)*SEE,Z=z+Math.cos(a)*SEE,v=[X,heightAt(X,Z)+.2,Z];if(pr){const o=(i-1)*9;p.set([x,y0,z,...pr,...v],o);q.set([...col,...mulc(col,.3),...mulc(col,.3)],o)}pr=v}c.geometry.attributes.position.needsUpdate=c.geometry.attributes.color.needsUpdate=true}}
  if(court_&&court_.st==='hold'&&nearYou(court_.q,12)&&ci<4)ci=drawCone(cones[ci],court_.q,5.2,.66,court_.q.sees?[.8,.12,.1]:[.42,.16,.38])+ci;
  if(court_&&!isStill.matches){const q=court_.q,u=(performance.now()-(court_.pulse||0))/1100;if(u<1&&nearYou(q,14))for(let i=0;i<20;i++){const a=i/20*6.283,R=u*7,x=q.fx+.5+Math.sin(a)*R,z=q.fy+.55+Math.cos(a)*R;glow.add({x,y:heightAt(x,z)+.25,z,life:.07,max:.05,size:.42,cell:'glow',col:[.6*(1-u),.22*(1-u),.5*(1-u)]})}}
  for(;ci<4;ci++)cones[ci].visible=false;
}
function wildLabels(px,pz,py){
  const at=(r,h)=>project(cam3,r.fx+.5,heightAt(r.fx+.5,r.fy+.6)+h,r.fy+.6);
  for(const n of nests)if(!n.gone&&n.gs.length&&nearYou(n,9))for(const[i,r]of n.gs.entries()){const q=at(r,1.35);q.y-=i*14*(Math.abs(n.gs[0].fx-r.fx)<2.2&&i?1:0);if(n.sus>.12)label(n.sus>.6?'!?':'?',q.x,q.y-12,n.sus>.6?'#c02440':'#ffcf2e',n.sus>.6?'#fff':'#200');else if(r.g==='doze')label('Zz',q.x,q.y-12,'#1c6b3a');else if(r.g==='fuss')label('busy',q.x,q.y-12,'#1c6b3a')}
  for(const r of roam)if(r.sad&&!HS&&nearYou(r,11)){const q=at(r,1.45);label(nearYou(r,1.7)?'Space: comfort':'*sob*',q.x,q.y-12,'#2a5f9e')}
  const n=nests.reduce((m,q)=>!q.gone&&q.sus>(m?m.sus:.03)?q:m,null);
  if(court_&&nearYou(court_.q,12)){const q=at(court_.q,1.75),s=court_.sus||0;label(court_.st==='swarm'?'!':s>.12?'?':'Queen',q.x,q.y-14,court_.st==='swarm'?'#c02440':s>.12?'#ffcf2e':'#8a2f8f',s>.12&&court_.st!=='swarm'?'#200':'#fff')}
  if(!n&&!nab&&court_&&(court_.sus||0)>.03){const u=project(cam3,px,py+1.45,pz);X.fillStyle='#0b0820';X.fillRect(Math.round(u.x)-17,Math.round(u.y)-10,34,6);X.fillStyle='#ff4fa0';X.fillRect(Math.round(u.x)-16,Math.round(u.y)-9,Math.round(32*clamp01(court_.sus)),4)}
  if(n||nab){const u=project(cam3,px,py+1.45,pz),bar=(y,v,col)=>{X.fillStyle='#0b0820';X.fillRect(Math.round(u.x)-17,y,34,6);X.fillStyle=col;X.fillRect(Math.round(u.x)-16,y+1,Math.round(32*clamp01(v)),4)};if(n)bar(Math.round(u.y)-10,n.sus,'#ff4050');if(nab)bar(Math.round(u.y)-18,nab.t,'#60e080')}
}
