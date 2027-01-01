/* Battle screen: plays the event list from battle.js on a small 3D stage */
let B=null;   /* {b, resolve, disp, fx...} */
const arena={on:false,shake:0,pose:[{},{}],txt:[],focus:null,t0:0};
const isStill=matchMedia('(prefers-reduced-motion:reduce)');
function startBattle(pTeam,fTeam,opt){stHint('');
  return new Promise(async res=>{
    const bm=bmode(opt),b=new Battle(pTeam,fTeam,{species:SP,odds:captureOdds(),...opt,bm});
    B={b,opt,res,log:[],mode:bm};
    if(opt.trainer||opt.stadium)bpTimer(()=>snd('gong'),500);
    dbQ=[];dbAsk=null;arena.dbOn=0;arena.db=null;for(const c of fTeam)if(c.sp>=0)S.seen[c.sp]=1;
    arena.pose=[0,1].map(()=>({x:0,y:0,z:0,s:1,fade:0,flash:0}));arena.txt=[];arena.focus=null;arena.ring=null;arena.combo=0;arena.hits=0;arena.real=0;arena.vib=null;arena.slow=0;arena.next=null;press=null;
    $('toasts').replaceChildren();snd('alert');if(!isStill.matches){$('flash').classList.remove('go');void $('flash').offsetWidth;$('flash').classList.add('go')}
    await wait(isStill.matches?0:200);
    openStage(opt.biome||'meadow',!!opt.stadium,opt);arena.on=true;mode='battle';$('hud').hidden=true;$('battle').hidden=false;plates();$('acts').replaceChildren();
    const foe=b.a(1).c;arena.pose[0].fade=1;if(opt.trainer)arena.pose[1].fade=1;if(opt.ambush)b.a(1).crumbs=2;
    if(opt.spectate)specBar(opt);line(opt.spectate?`${opt.myName} against ${opt.foeName}!`:opt.trainer?`${opt.foeName} wants to battle!`:opt.queen?fTeam.length>1?`${nameOf(foe)} and the swarm close in!`:`You slip past the court. ${nameOf(foe)} is alone!`:opt.mates?`${nameOf(foe)} and its mate defend their nest!`:opt.ambush?`You catch ${nameOf(foe)} off guard! It will panic less in a ring.`:opt.story?`${nameOf(foe)} gets up. It looks embarrassed, which makes it worse.`:`A wild ${nameOf(foe)} looks up!`,1);
    if(opt.trainer){cut('crew',1,{again:1});crew(1,'point',900);crew(1,'laugh',900);await wait(S.fast?420:900);line(opt.beast?`${nameOf(foe)} puts her head down, and runs!`:`${opt.foeName} sends out ${nameOf(foe)}!`,1);await landing(1)}
    else{cut('hero',1,{again:1});act(1,'surprise',560);cry(foe,'ask');await wait(S.fast?180:330);act(1,'roar',900);cry(foe,'call');await wait(S.fast?200:400)}
    line(opt.spectate?`${opt.myName} sends out ${nameOf(b.a(0).c)}!`:`Go, ${nameOf(b.a(0).c)}!`,0);cut('crew',0);crew(0,'point',700);await wait(S.fast?160:opt.trainer?330:200);await landing(0);bm==='brawl'?brawl():menuBack();
  });
}
const line=(s,by)=>{$('line').textContent=s;const c=$('cmd');c.classList.toggle('mine',by===0);c.classList.toggle('foes',by===1);if(!$('acts').childElementCount&&c.animate&&!isStill.matches)c.animate([{clipPath:'inset(46% 34%)'},{clipPath:'inset(0 0)'}],{duration:110})};
function plates(){for(const s of[0,1])plate(s)}
function tickHp(s){const p=arena.pose[s],c=actor(s).c,q=$('plate'+s),f=clamp01((p.hpv??c.hp)/maxHp(c)),i=q.querySelector('.bar i'),n=q.querySelector('.hpn');if(i){i.style.transform=`scaleX(${f})`;i.style.transition='none';i.className=f<.25?'low':f<.5?'mid':''}if(n)n.textContent=`${Math.ceil(p.hpv??c.hp)}/${maxHp(c)}`}
function plate(s){
  const b=actor(s),c=b.c,p=arena.pose[s],hp=p.hpv??c.hp;p.hpv=hp;p.id=c.id;
  const f=hp/maxHp(c),team=B.b.s[s].team;
  $('plate'+s).replaceChildren(el('div.n',el('span',nameOf(c)),el('span','Lv '+c.lv)),el('div.bar',el('i'+(f<.25?'.low':f<.5?'.mid':''),{style:`transform:scaleX(${f})`}),p.sh?el('u',{style:`transform:scaleX(${clamp(p.sh/maxHp(c),0,1)})`}):null),el('div.hpn',`${Math.ceil(hp)}/${maxHp(c)}`),
    el('div.pips',{title:'Energy'},[...Array(EN_MAX)].map((_,i)=>el('i'+(i<(p.en??b.en)?'.on':'')))),
    s===0?el('div.sp'+((p.sp??b.sp)>=100||b.aw?'.full':''),{title:'Spirit'},el('i',{style:`transform:scaleX(${b.aw?b.aw/3:(p.sp??b.sp)/100})`})):'',
    el('div.sub',typesOf(c).map(ty),b.status?el('span.tag.st',STATUS_NAME[b.status]):null,b.aw?el('span.tag.r2','Awakened'):null,c.w?el('span.tag',SWORDS[c.w].n):null,STATS.filter(k=>b.st[k]).map(k=>el('span.tag',`${STAT_NAME[k]} ${b.st[k]>0?'+':''}${b.st[k]}`)),s===1&&!B.opt.trainer&&S.own[c.sp]?el('span.tag','Sealed before'):null,team.length>1?el('span.tag',`${team.filter(t=>t.c.hp>0).length} left`):null));
}
/* ---------- choices ---------- */
function menu(){
  const b=B.b,A=b.a(0),D=b.a(1);B.wait=true;home(0);home(1);cam.beat=0;arena.orb=null;cut('wide',0,{move:cam.k==='wide'?0:480,dim:1});
  if(isDeath())return dbMenu();
  const mv=el('div.moves',A.c.mv.map((m,i)=>{
    let note=null;if(m.p){const x=b.raw(A,D,m).x;note=x>1.2?el('small.hit-hard','Strong here'):x<.8?el('small.hit-soft','Weak here'):null}
    return moveCard(m,{off:A.en<costOf(A,m),cost:costOf(A,m),on:()=>go({a:'move',i}),note});}));
  const can=!B.opt.trainer&&!B.opt.story,court=B.opt.queen&&b.s[1].i<b.s[1].team.length-1;
  $('acts').replaceChildren(mv,el('div.cmds',A.sp>=100&&!A.aw?el('button.coral',{onclick:doAwaken},'Awaken'):null,
    el('button.sun',{onclick:()=>go({a:'guard'}),title:'Halves the next hit and restores 4 energy'},'Guard +4'),
    can?el('button.teal',{onclick:ringMenu,disabled:!!court,title:court?'Beat the court first':''},court?'Queen first':'Throw ring'):null,
    el('button',{onclick:()=>swapMenu(false),disabled:b.alive(0).length<2},'Swap'),
    el('button',{onclick:itemMenu},'Bag'),can?el('button',{onclick:()=>go({a:'run'})},'Run'):null,B.opt.trainer?el('button',{onclick:()=>{S.fast=!S.fast;menu()}},S.fast?'Speed: fast':'Speed: normal'):null));
  /* a move picked while the last blow was still landing goes straight in */
  const n=arena.next;arena.next=null;if(n&&bpNow()-n.t<900){const k=$('acts').querySelectorAll('.moves button')[n.i];if(k&&!k.disabled)k.click()}
}
addEventListener('keydown',e=>{if(mode==='battle'&&B&&!B.wait&&!e.repeat&&/^[1-4]$/.test(e.key))arena.next={i:+e.key-1,t:bpNow()}});
const gripOf=n=>n[2]<1.25?['Calm','#7dff9a']:n[2]<1.75?['Wary','#ffe27a']:n[2]<2.3?['Panicky','#ffab5c']:['Frantic','#ff7a8a'];
function ringMenu(){
  const b=B.b,ks=['ring','gring'].filter(k=>S.bag[k]);if(!ks.length)return line('You are out of rings. Shops sell them.');
  line(b.a(1).c.hp>maxHp(b.a(1).c)*.5?'It is still strong. Wear it down first and it panics less.':'Push to close three locks. Let the red bar fill and it escapes.');
  $('acts').replaceChildren(el('div.moves',{style:'grid-template-columns:repeat(2,minmax(0,1fr))'},ks.map(k=>{const[g,c]=gripOf(b.sealNeed(k));return el('button.ringpick',{onclick:()=>{S.bag[k]--;go({a:'ring',id:k})}},ringPic(k),el('span',`${ITEMS[k].n} × ${S.bag[k]}`,el('small',{style:`color:${c}`},g)))})),el('div.cmds',el('button',{onclick:menuBack},'Back')));
}
async function doAwaken(){if(!B.wait)return;B.wait=false;$('acts').replaceChildren();B.b.awaken(0);await play(B.b.flush());menuBack()}
const menuBack=()=>{if(B.opt.spectate)return void specTurn();line(`What should ${nameOf(B.b.a(0).c)} do?`);menu()};
function swapMenu(forced){
  const b=B.b;if(forced)line('Who goes in next?');
  $('acts').replaceChildren(...[el('div.moves',b.s[0].team.map((t,i)=>{const c=t.c;return el('button',{disabled:c.hp<=0||i===b.s[0].i,style:'display:flex;gap:8px;align-items:center;text-align:left;padding:4px 10px;line-height:1.2',onclick:()=>go({a:'swap',i,forced})},(()=>{const p=pic(c,110);p.style.cssText='width:48px;height:48px;flex:none';return p})(),el('span',el('b',{style:'font:400 16px var(--head);display:block'},nameOf(c)),`Lv ${c.lv}, ${c.hp}/${maxHp(c)}`))})),forced?null:el('div.cmds',el('button',{onclick:menuBack},'Back'))].filter(Boolean));
}
function itemMenu(){
  const b=B.b,out=[];
  for(const[i,t]of b.s[0].team.entries()){const c=t.c;if(S.bag.tonic&&c.hp>0&&c.hp<maxHp(c))out.push(['tonic',i]);if(S.bag.revive&&c.hp<=0)out.push(['revive',i])}
  line(out.length?'Use what, on whom?':'Nothing in the bag would help right now.');
  $('acts').replaceChildren(el('div.moves',out.map(([k,i])=>el('button',{onclick:()=>{S.bag[k]--;if(k==='revive')b.s[0].team[i].down=false;go({a:'item',id:k,on:i})}},`${ITEMS[k].n} (${S.bag[k]})`,el('small',{style:'display:block;font-size:14px'},'on '+nameOf(b.s[0].team[i].c))))),el('div.cmds',el('button',{onclick:menuBack},'Back')));
}
async function go(x){
  if(!B||!B.wait)return;B.wait=false;B.bpSide=0;$('acts').replaceChildren();const b=B.b;arena.dbOn=x.a==='chain'?1:0;
  if(x.forced){b.flush();b.swap(0,x.i,true);b.needSwap=false;await play(b.flush());return menuBack()}
  const g=b.turnOf(x);let n=g.next();while(!n.done){await play(b.flush());n=g.next(b.opt.spectate?specAct(n.value,b.opt.skill):await({def:defend,seal,chase:runAway,chain:dbInput,qtBreak:b.qtPrompt}[n.value.kind]||combo)(n.value))}arena.dbOn=0;
  await play(b.flush());
  if(b.over)return finish();
  if(b.needSwap&&b.opt.spectate){b.swap(0,b.s[0].team.findIndex(t=>t.c.hp>0),true);b.needSwap=false;await play(b.flush());return menuBack()}
  if(b.needSwap){B.wait=true;return swapMenu(true)}
  menuBack();
}
async function runAway(q){line('Run for it!',0);return{ok:S.quickRun?Math.random()<q.odds:await chaseRun(B.b)}}
async function finish(){
  const b=B.b,o=b.over,r=B.res;const spec=B.opt.spectate;if(spec)$('spec')?.remove();else battleXp({over:o,b},B.opt);noButtons();if(o==='win'&&!spec)snd('win');if(o==='lose'&&!spec)snd('lose');if(o==='tame')snd('up');home(0);
  if(spec&&B.skip){B=null;arena.on=false;sharp(0);GLC.classList.remove('soft');$('battle').hidden=true;arena.hoop=null;return r({over:o,b})}
  if(o==='win'){const R=rigOf(0);cut('hero',0,{dim:1,again:1});act(0,R&&R.persona==='cocky'?'flexing':R&&R.persona==='goofy'?'dance':'flip',1500);cry(b.a(0).c,'love',{vol:.8});crew(0,'cheer',1500);crew(1,'slump',1600,{keep:1});await wait(S.fast?400:950);if(arena.crew[1]){cut('crew',1);crew(1,'slump',1600,{keep:1});await wait(S.fast?250:520)}cut('crew',0);crew(0,'cheer',1300);await wait(S.fast?250:480)}
  if(o==='lose'){cut('crew',0,{dim:.7});crew(0,'slump',1600,{keep:1});crew(1,'cheer',1500);act(1,'laugh',1400);await wait(S.fast?300:900)}
  if(o==='tame'){act(0,'joy',1300);crew(0,'cheer',1300);cut('crew',0);await wait(S.fast?350:900)}
  if(o==='fled'){cut('wide',0,{move:400,dim:1});crew(0,'facepalm',1200);await wait(S.fast?300:800)}
  if(o==='run'&&S.quickRun){crew(0,'startle',500);await wait(S.fast?200:450)}
  B=null;arena.on=false;sharp(0);GLC.classList.remove('soft');$('battle').hidden=true;arena.hoop=null;r({over:o,b});
}
/* ---------- acting ---------- */
const rigOf=s=>arena.mon[s]&&arena.mon[s].m.userData.rig,actMs=ms=>ms*(S.fast&&!arena.real?.55:1);
const act=(s,n,ms,o)=>{const r=rigOf(s);if(r)r.play(n,actMs(ms||600),o)},crew=(s,n,ms,o)=>{const c=arena.crew&&arena.crew[s];if(c)c.m.userData.rig.play(n,actMs(ms||900),o)};
const pickOf=l=>l[Math.floor(Math.random()*l.length)];
/* a solid little symbol that floats up: note, zed, vein, drop, heart, star */
function emote(layer,x,y,z,cell,col,o={}){const q={x,y,z,vy:.9,life:.9,size:.36,cell,...o};layer.add({...q,z:z-.02,size:q.size*1.34,col:[.07,.04,.14]});layer.add({...q,col})}
function dust(s,n=8){const p=spot(s),P={x:0,z:0,...arena.pose[s]};if(isStill.matches)return;for(let i=0;i<n;i++){const a=i/n*6.283;arena.sol.add({x:p.x+P.x+Math.sin(a)*.35,y:.1,z:p.z+P.z+Math.cos(a)*.3,vx:Math.sin(a)*1.7,vz:Math.cos(a)*1.1,vy:.5,g:.6,life:.42,size:.3,grow:-.35,cell:'puff',col:arena.stadium?[.96,.86,.66]:[.95,.94,.88]})}}
const POW={hit:['POW','BAM','BONK','WHAM','SMACK','THWACK'],blade:['SLASH','SHING','SLICE','SWISH'],big:['KA-POW','KABOOM','WHAMMO'],block:['CLANG','NOPE','TINK'],magic:['ZAP','FWOOSH','ZOOM'],lock:['CLICK','CLINK','CLACK'],seal:['SEALED'],snap:['SNAP']};
function pow(side,kind,big){const m=mid(side);{const{n}=axes(side),b=body(side);const{u}=axes(side);m.x=b.x+u[0]*1.15;m.y=b.y;m.z=b.z+u[1]*1.15}arena.txt.push({x:m.x,y:m.y+.75,z:m.z,s:pickOf((themeDark?DPOW:POW)[kind])+'!',c:themeDark?(big?'#f6e6d0':'#e4e0d8'):big?'#fff04a':'#ffffff',l:big?.95:.7,pow:1,big,rot:(Math.random()-.5)*.3,bg:themeDark?(big?'#8c0f18':'#1b1c22'):big?'#e8283c':'#2a50d8'})}
/* ---------- playback ---------- */
const T=ms=>wait((S.fast?.45:1)*ms);
/* moves wait while the picture is frozen on a hit, and drag through slow motion. free ones keep real time, because the beat does */
const tween=(ms,f,free)=>new Promise(r=>{let last=bpNow(),used=0,held=0;const d=(S.fast&&!arena.real?.55:1)*ms;const k=()=>{const n=bpNow(),e=n-last;last=n;if(!free&&arena.stop>0&&held<400)held+=e;else used+=e*(!free&&arena.slow>0?.4:1);const p=Math.min(1,used/d);f(p);p<1?bpFrame(k):r()};k()});
/* resolves when the freeze is over */
const thaw=()=>new Promise(r=>{const t0=bpNow(),k=()=>arena.stop>0&&bpNow()-t0<400?bpFrame(k):r();k()});
/* one frame, everything at once: freeze, both bodies shudder, the picture goes with the blow */
function jolt(at,to,o){arena.stop=Math.max(arena.stop||0,o.stop);arena.vib={s:to,u:axes(at).u,a:o.vib??.06,d:o.stop};const P=arena.pose[to];P.hf=1;kickCam(axes(at).u,o.kick,o.up||0);arena.punch=Math.max(arena.punch||0,o.punch||0);if(!isStill.matches)arena.shake=Math.max(arena.shake,o.shake||0)}
/* after a blow the attacker springs back to its own mark */
function backOff(s){const P=arena.pose[s],x=P.x||0,z=P.z||0;if(Math.hypot(x,z)<.3)return home(s);const k=P.tok;act(s,'hop',250);snd('skid');tween(230,q=>{if(P.tok!==k)return;const e=1-(1-q)**2;P.x=x*(1-e);P.z=z*(1-e);P.y=Math.sin(q*3.1416)*.4;if(q===1)dustWall(spot(s).x,spot(s).z,.4,s)})}
/* mid: where a fighter belongs. body: where it is right now. muzzle: where its shots come from */
const mid=s=>{const p=spot(s),m=arena.mon&&arena.mon[s];return{x:p.x,y:(m?m.top:1)*.55,z:p.z}};
const body=s=>{const m=mid(s),P=arena.pose[s];return{x:m.x+(P.x||0),y:m.y+(P.y||0),z:m.z+(P.z||0)}};
const muzzle=s=>{const m=body(s),{u}=axes(s),r=.5+topOf(s)*.22;if(arena.rear===s)return{x:m.x+u[0]*r*1.15,y:m.y-topOf(s)*.17,z:m.z+u[1]*r*1.15};return{x:m.x+u[0]*r,y:m.y+.12,z:m.z+u[1]*r}};
const front=(m,d)=>{const x=cam.pos.x-m.x,y=cam.pos.y-m.y,z=cam.pos.z-m.z,l=Math.hypot(x,y,z)||1;return{x:m.x+x/l*d,y:m.y+y/l*d,z:m.z+z/l*d}};
const home=s=>{const P=arena.pose[s];P.x=P.y=P.z=0;P.tok=(P.tok||0)+1};
const reachOf=s=>{const{l}=axes(s);const w=armOf(s);return l-1.0-(topOf(s)+topOf(1-s))*.16-(w&&w.reach||0)};
const slide=(s,d,y=0)=>{const{u}=axes(s),P=arena.pose[s];P.x=u[0]*d;P.z=u[1]*d;P.y=y};
const tcol=t=>mixc(hex(TYPES[t].c),WHITE,.18);
const STORMY=/Storm|Bolt|Static|Skyfall|Thunder|Tempest|Lightning|Volt/,JAWS=/^(maw|croc|shark|tyrant|hippo|dragon)$/,jawed=s=>{const c=actor(s)&&actor(s).c;return!!c&&!c.w&&JAWS.test(show('head',c.g.head))},axeOf=s=>{const w=B&&B.b.a(s).c.w;return w&&(SWORDS[w].notes||SWORDS[w].far)?w:0},armed=s=>B&&!axeOf(s)&&B.b.a(s).c.w,isMelee=(s,m)=>!isBD(m)&&!axeOf(s)&&(m.d==='slam'||!!armed(s));
/* who is on screen, which can lag behind who the rules say is next */
const actor=s=>B.b.s[s].team[arena.pose[s].idx??B.b.s[s].i];
/* what is still to come for this fighter in this batch: decides whether it gets back up yet */
function coming(ev,i,s){for(let j=i+1;j<ev.length;j++){const e=ev[j];if(e.k==='attack')return null;if(e.side===s&&(e.k==='impact'||e.k==='faint'||e.k==='hp'&&e.amt<0))return e.k}return null}
const relaxed_=()=>S.timing==='relaxed';
async function play(ev){
  if(B&&B.skip)return;
  for(let i=0;i<ev.length;i++){
    const e=ev[i],P=arena.pose[e.side],on=(k,o)=>{if(cam.s!==e.side||!['hero','hit','drop'].includes(cam.k))cut(k,e.side,o)};
    if(B&&(e.k==='attack'||e.k==='msg'&&e.by!=null))B.bpSide=e.by??e.side;
    switch(e.k){
      case'msg':{const next=ev[i+1],who=e.by??(next&&next.k==='attack'?next.side:undefined);line(e.s,who);if(e.by!==undefined){home(0);home(1);dim(1);cut('hero',e.by,{move:cam.k==='wide'?430:0});act(e.by,'look',420);await T(relaxed_()?(e.by?430:300):e.by?270:130)}
        else if(relaxed_())await T(next&&next.k!=='msg'?260:520);
        else{/* small news shares a line, and never stands between two blows */
          let j=i+1,s=e.s;while(ev[j]&&ev[j].k==='msg'&&ev[j].by===undefined&&s.length+ev[j].s.length<62)s+=' '+ev[j++].s;if(j>i+1){line(s,who);i=j-1}
          const go_=(()=>{for(let q=j;q<ev.length;q++){if(ev[q].k==='impact')return true;if(ev[q].k==='msg'&&ev[q].by!==undefined)return false;if(ev[q].k==='attack')return true}return false})();if(!go_)await T(Math.min(640,210+s.length*6))}
        break}
      case'attack':if(e.res&&e.res.shown)break;await strike(e);break;
      case'arm':await armExtra(e);break;
      case'blow':await dbBlow(e);break;
      case'ap':break;
      case'deathblow':arena.dbOn=0;dbQ=[];arena.short=e.n>1||e.foe;await dbZoom(e.side,e.m,e.foe||e.n>1);break;
      case'chainEnd':arena.short=0;arena.combo=0;arena.real=0;noButtons();{const R=rigOf(e.side);if(R)R.next=R.t+3}if(Math.hypot(P.x||0,P.z||0)>.3){backOff(e.side);await T(200)}break;
      case'fail':{arena.orb=null;home(e.side);cut('wide',e.side);snd('boing');act(e.side,'stumble',850);crew(e.side,'facepalm',1300);if(!e.sup){await tween(230,u=>slide(e.side,reachOf(e.side)*u));act(1-e.side,'look',500);snd('tap');bpTimer(()=>B&&tween(320,u=>slide(e.side,reachOf(e.side)*(1-u))).then(()=>B&&home(e.side)),160)}await T(240);break}
      case'sp':P.sp=e.sp;plate(e.side);break;
      case'awaken':{const M=arena.mon[e.side];P.aw=e.on;if(e.on){snd('power');{const q=body(e.side);SPK.put('pillar',{x:q.x,y:1.9,z:q.z+.2},2.1,actor(e.side).types?.[0]||typesOf(actor(e.side).c)[0],{len:1.5})}cut('hero',e.side,{dim:.3,tint:[1,.8,.35]});act(e.side,'powerup',1300);crew(1-e.side,'gasp',1500);crew(e.side,'cheer',1300);arena.lines=.6;bpTimer(()=>{if(B){act(e.side,'roar',1000);cry(actor(e.side).c,'angry')}},actMs(1050));for(let r=0;r<3;r++){ring(e.side,[[.6,.5,.15],[.25,.45,.6],[.6,.25,.5]][r],true);await T(200)}burst(mid(e.side),'Magic',20);dustWall(spot(e.side).x,spot(e.side).z,1,e.side);arena.shake=.3;await T(650);dim(1)}plate(e.side);break}
      case'impact':{
        if(arena.filmed){P.hf=1;arena.air=Promise.resolve();break}
        const at=1-e.side,A=actor(at).c,rest=ev.slice(i+1),far=rest.findIndex(q=>q.k==='impact'||q.k==='attack'),hp=(far<0?rest:rest.slice(0,far)).find(q=>q.k==='hp'&&q.side===e.side),last=!rest.some(q=>q.k==='impact'&&q.side===e.side),multi=ev.slice(0,i).some(q=>q.k==='impact'&&q.side===e.side);
        const frac=hp?Math.min(1,-hp.amt/maxHp(actor(e.side).c)):0,ko=!!hp&&hp.hp<=0,perf=e.b===2,guard=e.b||actor(e.side).guard,fin=arena.fin&&last,big=ko||e.crit||e.x>1.2||fin;if(multi)await arena.air;
        const near=Math.hypot(arena.pose[at].x||0,arena.pose[at].z||0)>1,stay=near&&['duel','brace','read'].includes(cam.k);
        if(last)arena.fin=0;arena.orb=null;if(stay)dim(.42,mixc([.75,.8,1],tcol(e.t),.25));else cut('hit',e.side,{dim:.42,tint:mixc([.75,.8,1],tcol(e.t),.25)});if(!near)home(at);if(multi&&near)act(at,'headbutt',320,{at:.34});
        /* light blows snap, heavy ones hang in the air: 3 to 7 frames, 12 for the one that ends it */
        jolt(at,e.side,{stop:ko?.2:perf?.115:clamp(.045+frac*.2+(fin||e.crit?.03:0),.045,.125),vib:ko?.13:perf?.03:.04+frac*.12,kick:ko?.34:perf?.2:.08+frac*.3+(fin?.06:0),up:ko?.3:0,punch:ko?1.15:perf?.85:big?.95:.45,shake:ko?.3:big?.2:.1});
        snd(ko||big?'smash':'punch');if(near&&jawed(at))snd('bite');if(ko)snd('ko');if(big||Math.random()<.5)cry(actor(e.side).c,'hurt',{vol:big?.9:.6});burst.t=bpNow();boom(front(body(e.side),.45),e.t,ko?1.55:guard?.5:big?1.3:.78);burst(body(e.side),e.t,ko?26:big?20:10);if(arena.sig){SPK.finale(arena.sig,front(body(e.side),.2),e.t);snd('boom');arena.sig=0;arena.shake=isStill.matches?0:.4}
        if(ko||big)pow(e.side,'big',true);arena.lines=ko?.34:big?.2:0;crew(at,big?'cheer':'nod',900);crew(e.side,big?'gasp':'startle',900);act(e.side,guard?'guard':big&&last?'knock':'flinch',big&&last?1000:480,{at:.05});
        arena.air=(async()=>{await thaw();if(!B)return;if(ko)arena.slow=isStill.matches?0:.3;if(stay&&big&&!guard&&last)cut('hit',e.side,{move:110});if(last&&near)backOff(at);if(perf&&last)act(at,'stumble',620);await launch(e.side,guard?0:big&&last?ko?1.25:1:.5)})();break}
      case'hp':{
        const c=actor(e.side).c;
        if(e.why==='chain'){P.hpv=e.hp;tickHp(e.side);pop(e.side,String(e.amt),'#fff',.85);break}
        if(e.amt<0){
          if(!arena.air){on('hit',{dim:.6});act(e.side,'flinch',520);snd('hit2');burst(body(e.side),{burn:'Fire',venom:'Grass',thorns:'Grass',boom:'Fire'}[e.why]||'Normie',10)}
          const heavy=clamp01(-e.amt/maxHp(c)*2.2);if(!P.hf)P.hf=1;pop(e.side,String(e.amt),heavy>.75?'#fff04a':'#fff',1+heavy*.45);const from=P.hpv??e.hp-e.amt;
          await Promise.all([arena.air,tween(260,p=>{const v=Math.round(from+(e.hp-from)*p);if(v!==P.hpv){P.hpv=v;tickHp(e.side)}},1)]);P.flash=0;P.hpv=e.hp;plate(e.side);arena.air=null;
          const nx=coming(ev,i,e.side);if(!nx&&c.hp>0)await rise(e.side);
        }else{
          on('hero');snd('heal');act(e.side,'hop',600);pop(e.side,'+'+e.amt,'#7dff9a');for(let k=0;k<12;k++){const m=mid(e.side);arena.glow.add({x:m.x+(Math.random()-.5),y:Math.random()*.8,z:m.z+(Math.random()-.5)*.8,vy:1.3,life:.7,size:.24,cell:'star',col:[.5,1,.6]})}const from=P.hpv??e.hp-e.amt;await tween(360,p=>{const v=Math.round(from+(e.hp-from)*p);if(v!==P.hpv){P.hpv=v;tickHp(e.side)}});P.hpv=e.hp;plate(e.side);await T(140);
        }break}
      case'energy':P.en=e.en;plate(e.side);break;
      case'shield':P.sh=e.left;plate(e.side);if(e.left)on('hero');break;
      case'status':{const R=rigOf(e.side);if(R)R.status=e.s||null}plate(e.side);if(e.s){on('hero');act(e.side,'startle',600);burst(mid(e.side),{burn:'Fire',venom:'Grass',chill:'Magic',shock:'Cyber'}[e.s],14);await T(240)}break;
      case'stage':on('hero');act(e.side,e.n>0?'flexing':'no',e.n>0?900:700);plate(e.side);ring(e.side,e.n>0?[1,.88,.3]:[.55,.5,1],e.n>0);snd(e.n>0?'cast':'miss');await T(260);break;
      case'guard':cut('hero',e.side);act(e.side,'guard',900);ring(e.side,[.6,.9,1],true);snd('cast');await T(260);break;
      case'swap':{
        P.hpv=P.en=P.sp=undefined;P.sh=0;P.aw=0;P.fade=1.1;P.s=1;P.flash=0;home(e.side);home(1-e.side);P.idx=e.i;P.id=null;plate(e.side);const c=actor(e.side).c;if(e.side&&c.sp>=0)S.seen[c.sp]=1;
        if(arena.crew[e.side]){cut('crew',e.side,{dim:1});crew(e.side,'point',700);await T(330)}P.fade=1;setMon(e.side,c);await landing(e.side);break}
      case'faint':{
        const m=body(e.side);cut('high',e.side,{dim:.5});cry(actor(e.side).c,'faint');act(e.side,'ko',960,{keep:1});crew(e.side,'facepalm',1500);crew(1-e.side,'cheer',1300);await T(600);{const w=B&&B.b.over;if((w==='win'||w==='lose')&&!B.opt.spectate)musicCue(w)}snd('fall');SPK.put('puff',{x:m.x,y:.45,z:m.z+.3},1.1,'smoke');dustWall(m.x,m.z,.9,e.side);kickCam([0,0],.09,1);await T(180);dim(.3,[.5,.7,1]);
        for(let k=0;k<26;k++)arena.glow.add({x:m.x+(Math.random()-.5)*1.7,y:Math.random()*.5,z:m.z+(Math.random()-.5)*1.7,vy:.5+Math.random()*1.5,life:.7+Math.random()*.8,size:.16+Math.random()*.12,cell:'spark',col:[.75,1,.9]});
        await tween(260,q=>{P.flash=q});arena.glow.add({x:m.x,y:.5,z:m.z,life:.5,size:1.7,grow:-2,cell:'glow',col:[.5,.9,.85]});await tween(220,q=>{P.fade=q*1.05;P.s=1-q*.5});
        for(let k=0;k<12;k++)arena.glow.add({x:m.x+(Math.random()-.5)*.3,y:.3+k*.12,z:m.z,vy:1.6+Math.random(),life:.6+k*.03,size:.18,cell:'spark',col:[.5,1,.85]});await T(150);P.flash=0;P.s=1;dim(1);break}
      case'flee':{const p=spot(1),{u}=axes(1);cut('hit',1,{dim:1,again:1});act(1,'startle',300);snd('scamper');await T(260);snd('flee');act(1,'pounce',500);dustWall(p.x,p.z,1,1);cam.blur=.5;await tween(460,q=>{P.x=-u[0]*q*q*7;P.z=-u[1]*q*q*7;P.y=Math.sin(q*9.4)*.3*(1-q)});P.fade=1.1;break}
      case'xp':{const c=B.b.s[0].team[e.i].c;if(e.i===B.b.s[0].i){if(cam.k!=='hero'||cam.s)cut('hero',0,{dim:1});home(0);line(`${nameOf(c)} gains ${e.x} experience.`)}await T(e.i===B.b.s[0].i?430:0);break}
      case'level':{const c=B.b.s[0].team[e.i].c;snd('up');if(e.i===B.b.s[0].i){cut('hero',0,{dim:1});act(0,'powerup',1100);crew(0,'cheer',1200);arena.pose[0].hpv=undefined;ring(0,[1,.88,.3],true)}plate(0);line(`${nameOf(c)} reached level ${e.lv}!`);await T(620);for(const n of e.got){line(`${nameOf(c)} learned ${n}!`);await T(620)}for(const m of e.chip){S.chips.push(chipOf(m));line(`${nameOf(c)} worked out ${m.n}. It goes in your bag as a chip.`);await T(800)}break}
    }
  }
  await arena.air;arena.air=null;if(arena.filmed){arena.filmed=0;if(B)for(const s of[0,1])if(actor(s).c.hp>0&&Math.hypot(arena.pose[s].x||0,arena.pose[s].z||0)>.1)home(s)}
}
function pop(side,s,c,k=1){const m=body(side);arena.txt.push({x:m.x+(Math.random()-.5)*.3,y:m.y+.55+topOf(side)*.25,z:m.z,s,c,l:1,k,num:1})}
function burst(m,t,n){const col=tcol(t),cell=ELFX[t],f=front(m,.35);if(isStill.matches)n=Math.min(n,6);if(bpNow()-(burst.t||0)>90)SPK.put('star',f,.5+n*.022,t);burst.t=bpNow();SPK.grit(f,Math.round(n*.5),t,.8);for(let i=0;i<n*.4;i++){const a=Math.random()*6.3,v=1.4+Math.random()*3.4;arena.glow.add({x:f.x,y:f.y,z:f.z,vx:Math.cos(a)*v,vy:Math.sin(a)*v+.8,vz:Math.cos(a+1.3)*v*.7,g:5,life:.6,size:.2+Math.random()*.25,cell:i%3?cell:'spark',col:i%4?col:WHITE,spin:(Math.random()-.5)*12})}}
function ring(side,col,up){const p=body(side);for(let k=0;k<26;k++){const a=k/26*6.283;arena.glow.add({x:p.x+Math.sin(a)*.8,y:up?.05+(k%3)*.12:1.5,z:p.z+Math.cos(a)*.8,vy:up?2.2:-2,life:.6,size:.26,cell:'glow',col})}}
/* thrown off its feet: k 0 holds its ground, .5 staggers, 1 is sent flying */
async function launch(s,k){
  const P=arena.pose[s],{u}=axes(s),D=k>1?1.75:k===1?1.35:k?.5:.22,H=k>1?1.7:k===1?1.3:k?.22:0,x0=P.x,z0=P.z,room=Math.max(0,2.3-Math.hypot(x0,z0));const d1=Math.min(D,room);
  /* out fast, then it settles */
  await tween(k>1?520:k===1?430:k?210:190,q=>{const d=d1*(1-(1-q)**3);P.y=Math.sin(q*3.1416)*H;P.x=x0-u[0]*d;P.z=z0-u[1]*d;if(!k&&Math.random()<.5)arena.smk.add({x:spot(s).x+P.x+u[0]*.3,y:.1,z:spot(s).z+P.z+u[1]*.3,vy:.3,life:.4,size:.4,grow:.6,cell:'smoke',col:[.94,.94,.86]})});
  P.y=0;const p=spot(s);if(k>=1){snd(topOf(s)<1?'squeak':'thud');dustWall(p.x+P.x,p.z+P.z,1.25,s);kickCam([0,0],.12,1);if(!isStill.matches)arena.shake=.12;await tween(130,q=>{P.y=Math.sin(q*3.1416)*.18});P.y=0}else if(k)dustWall(p.x+P.x,p.z+P.z,.5,s);
}
/* back on its feet, and it has something to say about it */
async function rise(s){
  const P=arena.pose[s],x=P.x,z=P.z,R=rigOf(s),c=actor(s).c,low=c.hp<maxHp(c)*.25;dim(1);if(Math.hypot(x,z)>.1){act(s,'hop',220);await tween(160,q=>{const e=1-(1-q)**2;P.x=x*(1-e);P.z=z*(1-e)})}home(s);
  act(s,low?pickOf(['slump','shrug','look']):({fierce:'roar',cocky:'flexing',goofy:'wiggle',shy:'startle',sleepy:'yawn'})[R&&R.persona]||pickOf(['roar','no','stomp']),low?900:700);await T(60);
}
/* falls out of the sky onto its mark */
async function landing(s){
  const P=arena.pose[s],c=actor(s).c,p=spot(s);cut('drop',s,{dim:1,again:1});await T(60);P.fade=0;P.s=1;P.flash=0;home(s);act(s,'enter',1050);await T(355);dustWall(p.x,p.z,1.3,s);dust(s,10);snd('zip');snd('boom');SPK.put('ring',{x:p.x,y:.7,z:p.z+.4},1.7,'ice');SPK.chips({x:p.x,y:.6,z:p.z+.3},12,typesOf(c)[0],.9);cry(c,'call',{vol:.9});if(!isStill.matches)arena.shake=.2;kickCam([0,0],.16,1);arena.punch=.7;crew(s,'cheer',900);await T(330);
}
/* a shot on its way across the field, one frame at a time: q runs from 0 (leaving) to 1 (arriving) */
function flyShot(m,a,z,q){
  const K=i=>m.t[i%m.t.length],A=(t,o)=>arena.glow.add({cell:ELFX[t],col:tcol(t),life:.24,size:.5,...o}),L=(u,j=0)=>({x:a.x+(z.x-a.x)*u+(j?(Math.random()-.5)*j:0),y:a.y+(z.y-a.y)*u+(j?(Math.random()-.5)*j:0),z:a.z+(z.z-a.z)*u+(j?(Math.random()-.5)*j:0)}),p=L(q);
  if(SIG_LOOK[m.n]&&m.d!=='wave'||m.d==='bolt'){if(SIG_LOOK[m.n]==='orb')SPK.hold('shot','orb',L(q),null,.5+q*.5,m.t[0],.3);else SPK.hold('shot','comet',L(Math.max(0,q-.34)),p,SIG_LOOK[m.n]?.5:.3,m.t[0],.3);if(Math.random()<.5)SPK.chips(p,1,m.t[0],.4)}
  switch(m.d){
    case'swarm':for(let i=0;i<8;i++){const u=clamp01(q*1.3-i*.045),s=L(u);if(u>0&&u<1)A(K(i),{x:s.x+Math.cos(u*9+i*2)*.4,y:s.y+Math.sin(u*11+i*1.3)*.45,z:s.z+Math.sin(u*7+i)*.35,size:.46,life:.13,rot:u*12})}break;
    case'wave':for(let i=0;i<3;i++){const u=clamp01(q-i*.05);if(u>0&&u<1)for(let j=-3;j<=3;j++){const s=L(u),{n}=axes(0);A(K(i),{x:s.x+n[0]*j*.24,y:Math.max(.15,s.y-.35+Math.abs(Math.cos(j*.5))*.9*(.5+u*.6)),z:s.z+n[1]*j*.24,size:.62,life:.1})}}arena.smk.add({x:p.x,y:.15,z:p.z,vy:.4,life:.5,size:.5,grow:1,cell:'smoke',col:mixc(tcol(K(0)),WHITE,.6),a:.7});break;
    case'burst':for(let i=0;i<5;i++){const an=q*12+i*1.257,r=(1-q)*1.7+.15,f=front(z,.2);A(K(i),{x:f.x+Math.cos(an)*r,y:f.y+Math.sin(an)*r*.9,z:f.z+Math.sin(an)*.2,size:.6,life:.16})}break;
    case'aura':break;
    default:p.y+=Math.sin(q*3.14)*.3;A(K(0),{...p,size:.95,rot:q*10,life:.14});arena.glow.add({...p,life:.1,size:1.5,col:mulc(tcol(K(1)),.75)});for(let i=0;i<2;i++)arena.glow.add({...p,x:p.x+(Math.random()-.5)*.3,y:p.y+(Math.random()-.5)*.3,vy:.3,life:.32,size:.34,cell:'orb',col:mulc(tcol(K(i)),.8)});
  }
}
/* what hangs in the air around a Backdraft, and for a while after it */
const gasTrail=(a,z,r,dt)=>{if(isStill.matches)return 1;for(let i=0;i<5;i++){const u=Math.random()*r,k=.2+u*.5;arena.smk.add({x:a.x+(z.x-a.x)*u+(Math.random()-.5)*k,y:Math.max(.12,a.y+(z.y-a.y)*u+(Math.random()-.4)*k),z:a.z+(z.z-a.z)*u+(Math.random()-.5)*k,vx:(z.x-a.x)*.25,vz:(z.z-a.z)*.25,vy:.25+Math.random()*.5,life:.8+Math.random()*.9,size:.4+u*.5,grow:.9,cell:'smoke',col:Math.random()<.5?[.66,.86,.24]:[.86,.88,.34],rot:Math.random()*6,a:.62})}return 1};
/* a sustained beam: keeps pouring through the cut from the shooter to the victim */
function drawFlow(now,dt){
  const f=arena.flow;if(!f)return;const q=(now-f.t0)/f.ms;if(q>=1){arena.flow=null;return}const a=muzzle(f.s),z=body(1-f.s),r=Math.min(1,q*3.2),end=q>.82?(1-q)/.18:1,gas=isBD(f.m)&&gasTrail(a,z,r,dt),c0=tcol(f.m.t[0]),c1=tcol(f.m.t[1%f.m.t.length]),N=30;
  const tip={x:a.x+(z.x-a.x)*r,y:a.y+(z.y-a.y)*r,z:a.z+(z.z-a.z)*r},big=SIG_LOOK[f.m.n];SPK.hold('beam'+f.s,'beam',a,tip,(big?.62:.4)*(.94+.06*Math.sin(now/28)),f.m.t[0],q>.82?.34+(1-end)*.6:.3);if(Math.random()<.5)SPK.chips(tip,1,f.m.t[0],.6);
  arena.glow.add({...a,life:.05,max:.02,size:1.7*end,cell:'glow',col:c0});arena.glow.add({...a,life:.05,max:.02,size:.9*end,cell:'glow',col:WHITE});if(!isStill.matches){const h=css3(mixc(c0,[1,.9,.3],.4)),e={x:a.x+(z.x-a.x)*r,y:a.y+(z.y-a.y)*r,z:a.z+(z.z-a.z)*r};if(f.m.t[0]==='Cyber')zap(a,e,h,{life:.05,w:1,j:.5,n:14});if(cam.k==='hit'&&Math.random()<.6)for(let i=0;i<2;i++){const an=Math.random()*6.283;zap(e,{x:e.x+Math.cos(an)*2.6,y:e.y+Math.sin(an)*2.2+.4,z:e.z},h,{life:.05,w:1,j:.8,n:6})}}
}
/* the fighter's own move, from wind-up to contact. Takes ms; resolves on the hit */
async function assault(s,m,ms,o={}){
  const P=arena.pose[s],T0=arena.mon[s]&&arena.mon[s].m.userData.f.torso||'anthro',wp=armed(s),melee=isMelee(s,m),dirs=o.from??0;
  if(melee){
    const end=reachOf(s),st=Math.max(Math.hypot(P.x,P.z),dirs),near=st>end-.3;cam.blur=ms/1000+.05;
    const baseClip=wp&&armOf(s)?ARM_END[armOf(s).fam]||'leapSlash':wp?'leapSlash':pickOf(['queen','vixen','badonk'].includes(T0)?['overhead','uppercut','spin']:['anthro','biped','brute'].includes(T0)?['overhead','uppercut','kick']:T0==='quad'?['pounce','headbutt']:['slam','headbutt']),clip=maStrike(s,m,baseClip),motionKind=maPlan(m).kind,lead=HITP[clip]||.5;
    if(near){act(s,clip,ms/lead,{at:0,motionKind});await wait(ms);return}
    bpTimer(()=>B&&act(s,clip,ms*.65/lead,{at:0,motionKind}),ms*.35);if(ms>420)act(s,'hop',ms*.4);
    await tween(S.fast&&!arena.real?ms*1.8:ms,q=>{const e=q<.35?q*.5:.175+(q-.35)/.65*.825;slide(s,st+(end-st)*e,q>.35?Math.sin((q-.35)/.65*3.1416)*.55:0);if(Math.random()<.5&&P.y<.2){const b=body(s);arena.smk.add({x:b.x,y:.1,z:b.z,vy:.3,life:.4,size:.35,grow:.7,cell:'smoke',col:[.94,.94,.86],a:.7})}},1);return}
  act(s,isBD(m)?'backdraft':'release',isBD(m)?1500:620,{at:.1,motionKind:maPlan(m).kind});dustWall(spot(s).x,spot(s).z,.5,s);const a=muzzle(s),z=o.miss?{...mid(1-s),y:mid(1-s).y+1.3}:mid(1-s);
  if(!isBD(m)&&axeOf(s)&&armOf(s))return armVolley(s,m,ms,o);if(!isBD(m)&&axeOf(s)){act(s,'strum',ms+260);snd('riff',1);await tween(S.fast&&!arena.real?ms*1.8:ms,q=>flyNotes(m,a,z,q,7),1);return}
  if(m.d==='beam'){arena.flow={s,m,t0:bpNow(),ms:ms+(o.hold??330)};await wait(ms);return}
  await tween(S.fast&&!arena.real?ms*1.8:ms,q=>flyShot(m,a,z,q),1);
}
/* a finished move: camera on the attacker, then across to the victim just before it lands */
async function strike(e){
  const s=e.side,m=e.m;arena.rear=isBD(m)?s:null;arena.sig=m.p&&!e.miss?SIG_LOOK[m.n]:0;const P=arena.pose[s],wp=armed(s),ax=isBD(m)?0:axeOf(s),melee=isMelee(s,m),z=mid(1-s);arena.filmed=0;if(await stStrike(e))return;const weak=e.res&&m.p&&e.res.hits<e.res.n;arena.cast=!melee;arena.fin=e.res&&m.p&&e.res.hits===e.res.n&&!e.miss?1:0;crew(s,'point',800);
  if(!m.p){cut('hero',s,{dim:.7,tint:tcol(m.t[0])});act(s,maPlan(m).hit||'powerup',1000,{motionKind:maPlan(m).kind});snd('cast');ring(s,tcol(m.t[0]),true);if(m.t[1])ring(s,tcol(m.t[1]),true);await T(420);dim(1);return}
  if(melee){
    const near=Math.hypot(P.x,P.z)>1;cut('duel',1-s,{dim:.7});await thaw();snd('dash');const go=assault(s,m,near?165:300,{from:near?0:axes(s).l*.42});if(e.miss)bpTimer(()=>B&&(snd('zip'),act(1-s,'dodge',800)),near?40:140);await go;
    if(e.miss){act(s,'stumble',1100);act(1-s,'laugh',900);snd('miss');callOut(1-s,'MISS','#ff7a8a');crew(s,'facepalm',1200);crew(1-s,'laugh',1200);await T(430);home(s);dim(1);arena.orb=null}return}
  cut('gun',s,{dim:m.d==='beam'?.2:.45,tint:mixc([.8,.12,.1],tcol(m.t[0]),m.d==='beam'?.25:.6)});const orb=arena.orb;if(!orb){arena.orb={s,m,n:2,k:.2};act(s,isBD(m)?'backup':'charge',isBD(m)?900:240);snd(isBD(m)?'inflate':'gain');await T(190)}if(!ax){snd(isBD(m)?'blat':m.d==='beam'?m.p>=95||SIG_LOOK[m.n]?'bigbeam':'beam':'laser');if(STORMY.test(m.n))bpTimer(()=>snd('thunder'),260)}arena.punch=.6;if(isBD(m))bpTimer(()=>{if(B){arena.rear=null;act(1-s,'swoon',1300);crew(1-s,'facepalm',1400);crew(s,'laugh',1400)}},1250);const k=weak?.7:1;
  if(m.d==='beam'&&!ax){const t=S.fast?230:330,p=assault(s,m,t,{miss:e.miss,hold:e.miss?120:330});if(!e.miss)bpTimer(()=>{if(B)cut('hit',1-s,{dim:.42})},t*.62);await p;arena.orb=null}
  else{const t=S.fast?260:360,p=assault(s,m,t,{miss:e.miss});bpTimer(()=>{arena.orb=null;if(B)cut('hit',1-s,{dim:.5})},t*.45);if(e.miss)bpTimer(()=>B&&act(1-s,'dodge',800),t*.55);await p}
  if(e.miss){cut('hit',1-s,{dim:.8});if(m.d==='beam'&&!ax)act(1-s,'dodge',800);snd('miss');callOut(1-s,'MISS','#ff7a8a');await T(320);act(1-s,'laugh',900);dim(1);await T(120)}
}
/* a comic-book word on a jagged star */
function comic(q,p,h){
  const age=(q.big?.95:.7)-q.l,k=age<.07?age/.07*1.25:age<.13?1.12:1,f=q.big?(lowW>300?12:10):8;X.save();X.font=f+'px "Chakra Petch","Arial Narrow",sans-serif';const w=X.measureText(q.s).width,x=clamp(p.x,w*.68+12,lowW-w*.68-12),y=clamp(p.y,Math.min(h*.4,($('plate0').offsetHeight+34)/PXS+12),h-40);X.translate(Math.round(x),Math.round(y));X.rotate(q.rot);X.scale(k,k);
  const N=q.big?13:10,a=w*.62+8,b=f*1.5+4,star=(e,c)=>{X.fillStyle=c;X.beginPath();for(let i=0;i<N*2;i++){const r=(i%2?.68:1.06)*(1+((i*7)%5)*.03),t=i/N*3.1416;X.lineTo(Math.cos(t)*(a+e)*r,Math.sin(t)*(b+e)*r)}X.closePath();X.fill()};
  if(!themeDark){star(4,'#0b0820');star(1,'#fff');star(-2,q.bg)}else{const gash=(e,c)=>{X.fillStyle=c;X.beginPath();X.moveTo(-a-14-e,b*.5);X.lineTo(-a*.5,-b*.62-e);X.lineTo(a*.35,-b*.5-e);X.lineTo(a+18+e,-b*.62);X.lineTo(a*.55,b*.55+e);X.lineTo(-a*.4,b*.66+e);X.closePath();X.fill()};gash(2,'#050406');gash(0,q.bg)}X.textAlign='left';X.fillStyle='#0b0820';for(const[i,j]of[[-1,0],[1,0],[0,-1],[0,1],[2,2],[1,2],[2,1]])X.fillText(q.s,Math.round(-w/2)+i,f*.5+j);X.fillStyle=q.c;X.fillText(q.s,Math.round(-w/2),f*.5);X.restore();
}
/* ---------- timed combos ----------
   A big square spins and closes on a small one. Press when they meet. Every hit of the combo is its own square,
   and every move has its own rhythm. A red square is the enemy trying to counter: press the other button. */
let press=null;const hitKey=(k,ts)=>{if(press){press(k,bpStamp(ts));return true}return false};
const timing=()=>({relaxed:{win:1.75,gap:1.12},auto:{win:1,gap:.62,auto:1}}[S.timing]||{win:1,gap:.82});
function awaitPress(ringO,win,auto){
  pulseButton(ringO);
  return new Promise(res=>{let done=false;const end=v=>{if(done)return;done=true;press=null;bpClear(late);res(v)},due=ringO.t0+ringO.gap;
    const late=bpTimer(()=>end({k:null,d:999}),Math.max(0,due+win+24-bpNow()));
    press=(k,ts)=>{const d=ts-due;if(d<-win*2.6)return;const b=k==='c'?arena.btnC:arena.btnH;if(b&&b.animate&&!isStill.matches)b.animate([{transform:'scale(.93) translateY(5px)',filter:'brightness(1.9)'},{transform:'scale(1.03)',filter:'brightness(1.2)',offset:.55},{transform:'none',filter:'none'}],{duration:150});end({k,d})};
    if(auto)bpTimer(()=>end(Math.random()<.93?{k:ringO.red?'c':'h',d:Math.random()<.4?10:70}:{k:null,d:999}),Math.max(0,due-bpNow()))});
}
/* the button closes in with the square, so you can read the beat under your thumb */
function pulseButton(r){
  const on=r.red?arena.btnC:arena.btnH,off=r.red?arena.btnH:arena.btnC;if(off)off.classList.add('off');if(!on)return;on.classList.remove('off');if(!on.animate)return;
  const f=on.querySelector('u');if(f){f.getAnimations().forEach(a=>a.cancel());f.animate([{inset:'-26px',opacity:0},{inset:'-18px',opacity:1,offset:.25},{inset:'4px',opacity:1,offset:1}],{duration:Math.max(60,r.t0+r.gap-bpNow()),fill:'forwards'})}
}
const beatButtons=two=>{const mk=(c,t,k,h)=>el('button.big'+c,{onpointerdown:e=>{e.preventDefault();e.stopPropagation();hitKey(h,e.timeStamp)},onclick:e=>{if(e.detail===0)hitKey(h,e.timeStamp)}},el('u'),t,el('small',k));arena.btnH=mk('.sun',two==='def'?'Block':'Hit','space','h');arena.btnC=two===true?mk('.coral','Counter','C','c'):null;$('acts').replaceChildren(el('div.beat',arena.btnH,arena.btnC));cam.beat=1};
const noButtons=()=>{$('acts').replaceChildren();arena.btnH=arena.btnC=null;cam.beat=0};
const callOut=(side,s,c)=>{if(window.sf2Word)sf2Word(s);const m=body(side);arena.txt.push({x:m.x,y:m.y+.8,z:m.z,s,c,l:.7,sm:1,call:1})};
/* the instant a press lands: the square bursts, the picture kicks */
function snap_(at,col,great){arena.pops.push({at,col,t0:bpNow(),great});arena.stop=Math.max(arena.stop||0,great?.045:.03);arena.punch=Math.max(arena.punch,great?.5:.28);const f=front(at,.5);SPK.put('star',f,great?1:.7,great?'ice':'gold')}
async function combo(q){
  const m=q.m,b=B.b,me=b.a(0),foe=b.a(1),tm=timing(),sw=swordOf(me),sup=q.kind==='sup',beats=sup?beatsOf(m):armBeats(sw,m),n=beats.length,ax=!sup&&!isBD(m)&&axeOf(0),close=!sup&&isMelee(0,m),tgt=close?1:0,win=(134*(.68+.32*m.acc/100)+(sw.win||0))*tm.win,great=52*Math.sqrt(tm.win),P=arena.pose[0];
  const canCounter=!sup&&B.opt.trainer&&n>2;arena.real=1;crew(0,'point',800);{const R=rigOf(0);if(R)R.next=R.t+99}beatButtons(canCounter);line(sup?'Keep the beat.':ax&&sw.fam?ARM_SAY[sw.fam]||'Shoot on the beat.':ax?'Play it! Every beat fires a note.':close?'Hit when the squares meet.':'Charge it up on the beat.',0);
  if(close){const end=reachOf(0),st=axes(0).l*.4;cut('duel',1,{dim:.78});cam.blur=.32;act(0,'pounce',440);snd('dash');slide(0,st);tween(250,u=>{const e=1-(1-u)**2;slide(0,st+(end-st)*e,Math.sin(u*3.14)*.3)},1).then(()=>{const p=body(0);dustWall(p.x,p.z,.5,0)})}
  else if(sup){cut('hero',0,{dim:.85});act(0,'dance',beats.reduce((x,y)=>x+y,0)*tm.gap)}
  else if(ax){cut('gun',0,{dim:.6,tint:tcol(m.t[0])});act(0,sw.fam?ARM_FAR[sw.fam]?'look':'aim':'strum',beats.reduce((x,y)=>x+y,0)*tm.gap+500)}
  else{cut('hero',0,{dim:.55,tint:tcol(m.t[0])});arena.rear=isBD(m)?0:null;act(0,isBD(m)?'backup':'charge',9000);arena.orb={s:0,m,n:0,k:.05};snd('charge',0)}
  let hits=0,perfect=0,countered=false;arena.hits=0;arena.hitN=n;
  for(let i=0;i<n;i++){
    const red=canCounter&&i>0&&Math.random()<(B.opt.smart?.17:.09);arena.ring={tgt,orb:!close&&!sup,t0:bpNow(),gap:beats[i]*tm.gap,red};if(red)snd('alert');
    const r=await awaitPress(arena.ring,win,tm.auto),ok=r.k===(red?'c':'h')&&Math.abs(r.d)<=win,at=ringAt(arena.ring);arena.ring=null;
    if(!ok){callOut(tgt,r.k===null?'MISS':r.k!==(red?'c':'h')?'WRONG':r.d<0?'EARLY':'LATE','#ff7a8a');snd('miss');arena.shake=isStill.matches?0:.08;if(red){countered=true;crew(1,'laugh',1100);cut('hit',0,{dim:.6});await jab(1,foe.c.mv[0],1,true);act(0,'knock',900)}else if(sup)act(0,'stumble',900);else{act(0,'stumble',900);act(1,Math.random()<.5?'laugh':'dodge',900)}crew(0,'facepalm',1300);if(arena.orb&&!hits)arena.orb=null;await wait(red?300:230);break}
    hits++;arena.hits=hits;const pf=Math.abs(r.d)<=great;if(pf)perfect++;snap_(at,red?'#ff5068':pf?'#8cf4ff':'#ffe27a',pf);callOut(tgt,red?'COUNTER':pf?'PERFECT':'GOOD',red?'#ffd040':pf?'#8cf4ff':'#ffffff');arena.combo=1;
    if(sup){ring(0,tcol(m.t[i%m.t.length]),true);snd('beat',hits);act(0,hits===n?'flip':'hop',hits===n?900:420);emote(arena.sol,at.x+(i%2?.5:-.5),at.y+.6,at.z,'note',[1,.85,.3])}
    else if(ax&&sw.fam)armBeat(m,i,hits,n,pf);else if(ax)noteShot(m,i,hits,n,pf);
    else if(close){jab(0,m,i,false,hits,n);if(red)act(0,'parry',420)}
    else{arena.orb.n=hits/n*4;snd('charge',hits/n);burst(muzzle(0),m.t[i%m.t.length],6);if(hits===n){arena.lines=.16;act(0,isBD(m)?'backup':'charge',9000,{at:.05})}}
  }
  arena.real=0;noButtons();{const R=rigOf(0);if(R){R.next=R.t+3;if(R.clip&&['charge','backup'].includes(R.clip.n))R.stop()}}
  if(!hits&&close){await tween(200,u=>{slide(0,reachOf(0)*(1-u))},1);home(0)}await wait(hits===n?180:20);arena.combo=0;return{hits,n,perfect,countered};
}
/* one quick hit inside a combo. The blow lands on the same frame as the press */
async function jab(side,m,i,last,hits=1,n=9){
  const M=arena.mon[side],Q=arena.pose[1-side],P=arena.pose[side],z=body(1-side),t=m.t[i%m.t.length],wp=armed(side),{u}=axes(side);if(!M)return;
  const f=M.m.userData.f,grip=wp&&!['wings','fins','none'].includes(f.arms),aw=armOf(side),set=aw?ARM_CLIP[aw.fam]||BLADE:grip?BLADE:STRIKES[f.torso]||STRIKES.biped,cl=maStrike(side,m,arena.clipNext||set[(i+(arena.off||0))%set.length],i);
  act(side,cl,420,{at:HITP[cl]||.46,motionKind:maPlan(m).kind,beat:i});act(1-side,last?'knock':pickOf(['flinch','flinch','startle']),last?950:320,{at:.04});const w=hits/n,end=hits===n||last;snd(end?'big':i%2?'hit':'hit2');snd('beat',hits);jolt(side,1-side,{stop:end?.075:.03+w*.025,vib:end?.08:.035+w*.03,kick:end?.17:.05+w*.06,punch:end?.7:.3,shake:end?.14:.05});if(end)arena.lines=.1;
  const at=front(z,.45);burst.t=bpNow();boom(at,t,last?1:end?.84:.4+w*.25,{sword:!!wp&&(!aw||['waver','scythe','dagger','odd','spear'].includes(aw.fam)),rot:(i%2?2.4:-.7)+(i*.9)%1.4});
  if(aw){armTouch(side,at,t,end,i);if(ARM_SND[aw.fam])snd(ARM_SND[aw.fam])}
  const x0=Q.x||0,z0=Q.z||0;await tween(170,q=>{const e=q<.22?1-(1-q/.22)**2:(1-(q-.22)/.78)**2,d=e*(end?.3:.13+w*.08);Q.x=x0+u[0]*d;Q.z=z0+u[1]*d});Q.x=x0;Q.z=z0;
}
/* the enemy swings, you block */
async function defend(q){
  const m=q.m,tm=timing(),win=118*tm.win,great=48*Math.sqrt(tm.win),melee=isMelee(1,m),gap={slam:640,beam:700,swarm:700,wave:720,burst:760,bolt:660}[m.d]*(tm.gap<.7?.8:tm.gap>1?1.15:1);arena.real=1;
  /* its wind-up first, then straight to yours */
  cut('hero',1,{dim:.7,tint:tcol(m.t[0])});act(1,melee?'roar':'charge',420);cry(B.b.a(1).c,'angry',{vol:.5});if(!melee){arena.orb={s:1,m,n:3,k:.1};snd('charge',.5)}await wait(relaxed_()?300:220);
  beatButtons('def');line(`${nameOf(B.b.a(1).c)} attacks. Block!`,1);cut('brace',0,{dim:.7});crew(0,'gasp',700);arena.ring={tgt:0,t0:bpNow(),gap,red:false,def:1};
  const shot=assault(1,m,gap,{from:axes(1).l*.3,hold:260}),r=await awaitPress(arena.ring,win,tm.auto),at=ringAt(arena.ring);arena.ring=null;const ok=r.k!==null&&Math.abs(r.d)<=win,block=ok?(Math.abs(r.d)<=great?2:1):0;
  if(block){snap_(at,block===2?'#8cf4ff':'#fff',block===2);callOut(0,block===2?'PERFECT':'BLOCK',block===2?'#8cf4ff':'#fff');snd('block');const p=front(body(0),.6);SPK.guard(p,block===2);act(0,block===2?'parry':'guard',block===2?700:560);if(block===2){pow(0,'block',true);snd('lock',2);dustWall(p.x,p.z,.6,0);kickCam(axes(0).u,.12);arena.lines=.1}arena.stop=block===2?.08:.05;crew(0,'cheer',800)}else if(r.k!==null)callOut(0,r.d<0?'EARLY':'LATE','#ff7a8a');
  await shot;arena.orb=null;arena.real=0;noButtons();return{block,shown:1};
}
/* ---------- sealing a soul ----------
   The ring drops over the monster and has three locks. Two bars to watch: every push fills the lock, and every push
   also feeds the red one, its panic. Panic only drains while your hands are off. Fill the lock and it clicks shut;
   let the lock run dry and the ring slips; let the red one fill and it tears its way out. */
const SEAL={gain:[.1,.085,.072],panic:[.082,.096,.11],yank:[.04,.065,.09],cool:.78};
async function seal(q){
  const c=B.b.a(1).c,P=arena.pose[1],M=arena.mon[1],a=body(0),z=mid(1),gold=q.id==='gring',tm=S.timing||'normal',ez=tm==='relaxed'?.8:1,still=isStill.matches,wide=clamp((M?M.top:1)*.62,.62,1.05),hue=gold?[1,.85,.35]:[.55,.9,1],V=axes(1);
  const H=arena.hoop={k:q.id,x:a.x,y:a.y,z:a.z,r:.2,rx:0,ry:0,rz:0,th:1,sh:0};arena.real=1;arena.lock=0;cut('crew',0,{dim:1});crew(0,'point',700);await wait(260);if(window.szWind)await szWind(q,H,a,z);cut('ring',1,{dim:.8});snd('dash');act(1,'look',500);
  await tween(420,u=>{H.x=a.x+(z.x-a.x)*u;H.y=a.y+(z.y+.9-a.y)*u+Math.sin(u*3.14)*1.5;H.z=a.z+(z.z-a.z)*u;H.rx=u*12.566;H.r=.2+u*.25});
  await tween(190,u=>{H.r=.45+(wide+.12-.45)*u;H.y=z.y+.9*(1-u)});snd('block');cry(c,'hurt');act(1,'startle',600);burst(z,'Magic',12);arena.punch=.8;dustWall(z.x,z.z,.7,1);
  let v=.4,red=0,lv=0,last=bpNow(),t0=last,yank=last+1700,pull=0,lastPush=0,alive=true,rest=false;const rk=q.panic*(tm==='relaxed'?.8:1);
  const gems=[0,1,2].map(()=>el('i')),fill=el('u'),bar=el('div.sbar',fill,el('b','LOCK')),heat=el('u'),hot=el('div.sbar.hot',heat,el('b','PANIC'));
  const push=()=>{const n=bpNow();if(!alive||n-lastPush<38)return;lastPush=n;v+=SEAL.gain[lv];red+=SEAL.panic[lv]*rk;H.th=1.6;snd('push',v+lv*.35);if(!still)arena.shake=Math.max(arena.shake,.03+red*.05);if(btn.animate&&!still)btn.animate([{transform:'scale(.95) translateY(4px)',filter:'brightness(1.6)'},{transform:'none',filter:'none'}],{duration:90})};
  let held=false;const btn=el('button.big.teal',{onpointerdown:e=>{e.preventDefault();e.stopPropagation();held=true;push()},onclick:e=>{if(e.detail===0)push()}},el('span','Push!'),el('small',capSet().on&&tl().lv>1?`space, in bursts · odds ${oddsText()}`:'space, in bursts'));
  const up=()=>held=false;addEventListener('pointerup',up);addEventListener('pointercancel',up);
  $('acts').replaceChildren(el('div.seal',btn,el('div.gems',gems),bar,hot));press=push;const SAY=['First lock. Push, but watch the red bar!','Second lock. It panics faster now.','Last lock! Quick bursts!'];line(SAY[0],0);let said='';const tell=s=>{if(said!==s){said=s;$('line').textContent=s}};
  const how=await new Promise(res=>{const step=now=>{
    const dt=Math.min(.05,(now-last)/1000),since=(now-lastPush)/1000;last=now;
    if(tm==='auto'){if(red>.68)rest=true;if(red<.3)rest=false;if(!rest&&since>1/7.5)push()}if(tm==='relaxed'&&held&&since>1/6)push();
    if(now-t0>300)v-=q.need[lv]*ez*SEAL.gain[lv]*dt;red=Math.max(0,red-SEAL.cool*dt*clamp01((since-.09)/.15)*(since>.35?1.5:1));
    if(now>yank-330&&!pull){pull=1;bar.classList.add('pull');H.sh=still?0:.09;act(1,pickOf(['headbutt','stumble','no','startle']),520)}
    if(now>yank){v-=SEAL.yank[lv]*ez;red+=.04;pull=0;bar.classList.remove('pull');H.sh=0;yank=now+1300+Math.random()*1300-lv*150;snd('hit2');if(Math.random()<.6)cry(c,red>.5?'angry':'hurt',{vol:.7});if(!still)arena.shake=.12}
    const g=clamp01(v),h=clamp01(red),w=lv+g,hotNow=h>.68;H.th+=(1-H.th)*Math.min(1,dt*14);H.r=(wide+.12)*(1-w*.19)*(1+Math.sin(now/90)*.012+h*Math.sin(now/22)*.05);H.x=z.x+(hotNow&&!still?(Math.random()-.5)*.1:0);H.z=z.z;H.y=z.y*(1-w*.1)+Math.sin(now/320)*.05;H.ry+=dt*(1.5+w*2.4);H.rz=Math.sin(now/420)*.14;H.rx=.2+Math.cos(now/510)*.1;
    P.s=1-w*.13+(hotNow?Math.sin(now/26)*.03:0);P.flash=.1+g*.2+lv*.07;fill.style.transform=`scaleX(${g})`;fill.className=g<.22?'low':g>.78?'near':'';heat.style.transform=`scaleX(${h})`;hot.classList.toggle('pull',hotNow);dim(.82-h*.45,[1,.12,.12]);if(hotNow)tell('Ease off! It is about to break out!');else if(h<.4)tell(SAY[Math.min(2,lv)]);
    if(!still&&Math.random()<dt*(6+w*5)){const r=Math.random()*6.283,R=H.r;arena.glow.add({x:z.x+Math.sin(r)*.2,y:z.y+(Math.random()-.3)*.5,z:z.z+Math.cos(r)*.2,vx:Math.sin(r)*R*2.4,vz:Math.cos(r)*R*2.4,vy:.4,life:.4,size:.3,cell:'orb',col:hue})}
    if(hotNow&&!still&&Math.random()<dt*9){const f=front(z,.4);emote(arena.sol,f.x+(Math.random()-.5)*.8,f.y+.5,f.z,'vein',[1,.25,.2],{size:.24,life:.4,vy:1.2})}
    if(v>=1){gems[lv].className='on';lv++;arena.lock=lv;snd('lock',lv);arena.stop=.07;arena.punch=.9;ring(1,hue,true);red*=.4;if(lv<3){pow(1,'lock',false);v=.4;t0=now+200;yank=now+1500;said='';cry(c,lv===1?'hurt':'angry');act(1,'flinch',500);crew(0,'nod',500)}else return res('ok')}
    if(red>=1)return res('panic');if(v<=0)return res('dry');bpFrame(step)};bpFrame(step)});
  alive=false;press=null;removeEventListener('pointerup',up);removeEventListener('pointercancel',up);$('acts').replaceChildren();H.sh=0;if(window.szBeats)await szBeats(how,z,H);
  if(how==='ok'){
    pow(1,'seal',true);line('Sealed!',0);dim(.35,hue);arena.lines=.3;crew(0,'cheer',1500);cry(c,'faint',{vol:.6});act(1,'spin',620);const s0=P.s,r0=H.r,y0=H.y;
    await tween(620,u=>{P.s=Math.max(.02,s0*(1-u*u));P.flash=.4+u*.6;H.r=r0+(.17-r0)*u*u;H.th=1+u*.5;H.y=y0+u*.35;H.ry+=.35;H.rz=0;H.rx=0});P.fade=1.1;burst({x:z.x,y:H.y,z:z.z},'Magic',26);snd('boom');arena.shake=still?0:.25;const y1=H.y;cut('high',1,{dim:.6,tint:hue});
    await tween(560,u=>{const b=u<.5?1-(u/.5)**2:Math.sin((u-.5)/.5*3.14)*.26;H.y=.06+(y1-.06)*Math.max(0,b);H.rx=u*6.283});H.rx=0;snd('lock',2);dust(1,6);await T(200);
    for(let i=0;i<8;i++)emote(arena.sol,z.x,.4,z.z,'star',hue,{vx:(Math.random()-.5)*2.4,vz:(Math.random()-.5)*2,vy:1.4+Math.random(),g:3,life:.9,size:.22});snd('up');cry(c,'love');await T(300);dim(1);
  }else{
    const wild=how==='panic';line(wild?'It tears itself free!':'The ring slips off!',1);snd('snap');if(wild)snd('boom');arena.punch=1;arena.shake=still?0:wild?.42:.25;dim(1);pow(1,'snap',true);if(wild)boom(front(body(1),.4),'Fire',.9);for(let i=0;i<18;i++){const r=i/18*6.283;arena.sol.add({x:H.x+Math.sin(r)*H.r,y:H.y,z:H.z+Math.cos(r)*H.r,vx:Math.sin(r)*(wild?4.4:2.6),vz:Math.cos(r)*(wild?4.4:2.6),vy:1.6+Math.random()*2,g:7,life:.7,size:.22,cell:'shard',col:gold?[1,.82,.3]:[.82,.88,1],spin:9})}
    arena.hoop=null;crew(0,wild?'startle':'facepalm',1100);act(1,'roar',900);cry(c,'angry');const s0=P.s;await tween(220,u=>{P.s=s0+((wild?1.22:1.1)-s0)*u;P.flash=.5*(1-u)});const s1=P.s;await tween(150,u=>{P.s=s1+(1-s1)*u});P.s=1;P.flash=0;await T(340);
  }
  arena.real=0;arena.lock=0;return{ok:how==='ok',lv:Math.min(2,lv),panic:how==='panic'};
}
/* on a tall screen the nameplates span the top, so words start below them */
const underPlates=()=>($('plate0').offsetHeight+18)/PXS;
/* where the closing square sits, as a point in the world */
const ringAt=r=>{if(r.orb)return muzzle(0);const b=body(r.tgt);if(r.def){const{u}=axes(0);return{x:b.x+u[0]*.35,y:b.y,z:b.z+u[1]*.35}}return b};
/* the closing square itself, drawn on the pixel overlay */
function drawRing(C,dt){
  const now=bpNow(),sq=(x,y,s,a,col,w)=>{X.save();X.translate(x,y);X.rotate(a);X.strokeStyle=col;X.lineWidth=w;X.strokeRect(-s,-s,s*2,s*2);X.restore()};
  const r=arena.ring;if(r){const m=ringAt(r),c=project(C,m.x,m.y,m.z),p=(now-r.t0)/r.gap,x=Math.round(c.x),y=Math.round(c.y),S0=14,close=Math.abs(p-1)*r.gap,near_=close<80,main=r.red?'#ff3048':r.def?'#58d8ff':'#ffd23f',pop=1+.5*Math.pow(1-clamp01((now-r.t0)/110),2);
    X.fillStyle='rgba(8,6,28,.42)';X.fillRect(x-S0,y-S0,S0*2,S0*2);if(near_){X.fillStyle=main;X.globalAlpha=.75;X.fillRect(x-S0+3,y-S0+3,S0*2-6,S0*2-6);X.globalAlpha=1}
    sq(x,y,(S0+1)*pop,0,'#0b0820',5);sq(x,y,(S0+1)*pop,0,near_?'#fff':r.red?'#ff9aa8':'#dfe6ff',2);
    for(let g=3;g>=0;g--){const q=p-g*.035;if(q<0)continue;const s=S0+Math.max(-S0+2,(1-q)*52),a=(1-q)*2.6;X.globalAlpha=[1,.5,.28,.14][g];sq(x,y,s,a,'#0b0820',6-g);sq(x,y,s,a,main,3.4-g*.6);X.globalAlpha=1}
    if(r.red){X.font=LB;X.fillStyle='#0b0820';X.fillRect(x-33,y-38,66,13);X.fillStyle='#ff8090';X.textAlign='left';X.fillText('COUNTER',x-28,y-27)}}
  arena.pops=arena.pops.filter(q=>now-q.t0<230);for(const q of arena.pops){const c=project(C,q.at.x,q.at.y,q.at.z),u=(now-q.t0)/230,x=Math.round(c.x),y=Math.round(c.y),e=1-(1-u)**3;X.globalAlpha=1-u;sq(x,y,15+e*(q.great?40:24),e*.8,q.col,4*(1-u)+1);if(q.great)sq(x,y,15+e*22,-e*.5,'#fff',2);X.globalAlpha=1;if(u<.28){X.fillStyle='#fff';X.fillRect(x-13,y-13,26,26)}}
  if(arena.combo&&arena.hits){X.font='700 16px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='left';const s=window.vqHits?'':arena.hits+' HIT',x=lowW-Math.max(X.measureText(s).width,arena.hitN*11)-10,y=Math.round(tallView()?underPlates()+20:lowH*.36);X.fillStyle='#0b0820';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[2,2]])X.fillText(s,x+a,y+b);X.fillStyle='#ffd23f';X.fillText(s,x,y);for(let i=0;i<arena.hitN;i++){X.fillStyle='#0b0820';X.fillRect(x+i*11,y+5,10,7);X.fillStyle=i<arena.hits?'#ffd23f':'#46508c';X.fillRect(x+i*11+1,y+6,8,5)}}
}
/* power gathering in front of a fighter */
function drawOrb(now,dt){
  const o=arena.orb;if(!o)return;if(o.n>=3||SIG_LOOK[o.m.n])SPK.hold('orb'+o.s,'orb',muzzle(o.s),null,Math.max(.12,o.k*.55),o.m.t[0],.3);o.k+=((.26+o.n*.14)-o.k)*Math.min(1,dt*12);const m=muzzle(o.s),K=i=>tcol(o.m.t[i%o.m.t.length]),k=o.k*(1+Math.sin(now/45)*.05);
  arena.glow.add({...m,life:.04,max:.02,size:1.7*k,cell:'glow',col:mulc(K(0),.8)});arena.glow.add({...m,life:.04,max:.02,size:.8*k,cell:'glow',col:WHITE});arena.glow.add({...m,life:.04,max:.02,size:1.5*k,cell:'halo',col:mulc(K(1),.8),rot:now/300});
  if(!isStill.matches&&Math.random()<dt*(26+o.n*14)){const a=Math.random()*6.283,b=Math.random()*3-1.5,R=1.1+Math.random()*.5,d=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)];arena.glow.add({x:m.x+d[0]*R,y:m.y+d[1]*R,z:m.z+d[2]*R,vx:-d[0]*R*3.6,vy:-d[1]*R*3.6,vz:-d[2]*R*3.6,life:.26,size:.24,cell:Math.random()<.5?ELFX[o.m.t[0]]:'spark',col:K(Math.random()<.5?0:1)})}
  if(o.n>2.5&&!isStill.matches&&Math.random()<dt*9){const a=Math.random()*6.283;zap(m,{x:m.x+Math.cos(a)*.9*k,y:m.y+Math.sin(a)*.9*k,z:m.z},css3(K(0)),{w:1,j:.4,n:5})}
}
/* ---------- the stage ---------- */
const stage={cam:new THREE.PerspectiveCamera(40,1.4,.1,140),cache:{}};arena.glow=new Glow(1100);arena.sol=new Glow(320,(()=>{const m=fxMat(fxTex,'solid');m.depthTest=false;return m})());arena.smk=new Glow(220,softMat);arena.smk.mesh.renderOrder=4;arena.mon=[null,null];arena.crew=[null,null];arena.clock=0;arena.zaps=[];arena.pops=[];
function openStage(biome,stadium,opt={}){
  const hall=stadium&&opt.hall?HALL(opt.hall):null,k=stadium?'cup'+(opt.hall||''):biome;arena.hall=hall;arena.biome=biome;arena.stadium=stadium;sharp(1);GLC.classList.add('soft');
  if(!stage.cache[k]){const s=new THREE.Scene();s.add(fieldOf(biome,stadium,hall));stage.cache[k]=s}
  // Cache only the scenery before actors and particles are attached.
  const scene=stage.cache[k];
  if(!scene.userData.scenery){
    const scenery=new THREE.Group();
    scenery.add(...scene.children.slice());
    scene.add(scenery);scene.userData.scenery=scenery;
  }
  scene.userData.scenery.scale.set(1,1,1);
  if(scene.userData.boundary)scene.userData.boundary.visible=false;
  if(stage.scene)stage.scene.remove(arena.smk.mesh,arena.sol.mesh,...arena.crew.filter(Boolean).map(c=>c.g),arena.glow.mesh,...arena.mon.filter(Boolean).map(m=>m.g));stage.scene=stage.cache[k];SPK.attach(stage.scene);stage.scene.add(arena.glow.mesh,arena.smk.mesh,arena.sol.mesh);arena.glow.list=[];arena.sol.list=[];arena.smk.list=[];arena.zaps=[];arena.pops=[];arena.stop=arena.punch=arena.lines=0;arena.orb=arena.flow=arena.air=null;arena.fin=0;arena.lock=0;arena.off=Math.floor(Math.random()*9);
  const cast=(l,sd)=>{const g=new THREE.Group(),m=personModel(l,sd);g.add(m,shadowMesh(.75));stage.scene.add(g);return{g,m}};arena.crew=[cast(opt.myLook||HERO,opt.myLook?hashStr(opt.myName):1),opt.look?cast(opt.look,hashStr(opt.foeName||'x')):null];
  for(const s of[0,1]){if(arena.mon[s])freeModel(arena.mon[s].m);arena.mon[s]=null;setMon(s,B.b.a(s).c);arena.pose[s].idx=B.b.s[s].i}
  if(!stage.bub){const g=new Geo();g.map=fxUv;g.quad([-1,-.1,0],[1,-.1,0],[1,1.9,0],[-1,1.9,0],'orb',[.25,.55,.7],{s:-1});const m=new THREE.Mesh(g.build(),glowMat);m.renderOrder=4;stage.bub=[m,m.clone()]}
  arena.hoop=null;Object.assign(cam,{k:'wide',s:0,t0:bpNow(),from:null,shift:0,cmd:0,beat:0,blur:0});dim(1,WHITE,1);
}
function setMon(s,c){const o=arena.mon[s];if(o){stage.scene.remove(o.g);freeModel(o.m)}const m=monModel(c),g=new THREE.Group(),big=c.sp>=0&&SP[c.sp].rar===3?1.35:1.08;g.add(m,shadowMesh(1.35));{const R=m.userData.rig;R.status=B&&B.b.a(s).status||null}m.scale.setScalar(big);stage.scene.add(g);arena.mon[s]={g,m,id:c.id,big,top:m.userData.top*big}}
/* daylight for the battlefield: a little cooler in the shade, brighter in the sun than the overworld */
function arenaLight(){const mk=arena.stadium?'meadow':arena.biome;for(const q of['fog','amb','sun'])mood[q]=MOOD[mk][q];if(arena.stadium){mood.fog=arena.hall?arena.hall.fog:[.16,.12,.32];mood.amb=[.62,.58,.7];mood.sun=[.6,.55,.45]}const nt=arena.stadium?0:nightness()*.86,gd=arena.stadium?0:goldness()*.8;applyMood(arena.stadium?22:24,arena.stadium?70:62,nt,gd);if(nt>.02){const a=U.uAmb.value,q=U.uSunC.value;a.x+=.13*nt;a.y+=.12*nt;a.z+=.1*nt;q.x+=.2*nt;q.y+=.22*nt;q.z+=.26*nt}if(R3){const c=arena.stadium?arena.hall?mulc(arena.hall.fog,.75):[.1,.08,.22]:mixc(hex(BIOMES[mk].sky[0]),[.02,.03,.11],nt),d=U.uDim.value;R3.setClearColor(new THREE.Color(c[0]*d.x,c[1]*d.y,c[2]*d.z),1)}}
function drawArena(now,dt){
  if(chase)return drawChase(now,dt);if(BW&&B)return drawBrawl(now,dt);
  const asp=lowW/lowH,t=now/1000,still=isStill.matches,busy=$('acts').childElementCount>0;cam.cmd=busy?Math.min(.62,$('cmd').offsetHeight/vh):0;arenaLight();U.uTime.value=t;
  /* hit stop: the whole cast freezes for a few frames on impact */
  if(arena.stop>0){arena.stop-=dt;arena.clock+=dt*.04}else if(arena.slow>0){arena.slow-=dt;arena.clock+=dt*.35}else arena.clock+=dt;arena.punch=Math.max(0,(arena.punch||0)-dt*4.4);
  const vib=arena.stop>0&&!still&&arena.vib?arena.vib:null,vj=vib?Math.sin(now*.17)*vib.a*(.35+.65*clamp01(arena.stop/vib.d)):0;
  if(B)for(const s of[0,1]){
    const M=arena.mon[s],P=arena.pose[s],p=spot(s);if(!M)continue;const{u,n}=axes(s),c=actor(s).c,R=M.m.userData.rig;
    M.g.visible=!(cam.k==='crew'&&cam.s===s)&&!(cam.k==='death'&&cam.s!==s);{const j=vib?vj*(vib.s===s?1:-.4):0;M.g.position.set(p.x+(P.x||0)+(vib?vib.u[0]*j:0),0,p.z+(P.z||0)+(vib?vib.u[1]*j:0))}if(P.hf>0)P.hf=Math.max(0,P.hf-dt*13);M.m.position.y=P.y||0;const turn=cam.k==='hero'&&cam.s===s?.34:.16;P.turn=(P.turn??turn)+(turn-(P.turn??turn))*Math.min(1,dt*5);M.m.rotation.y=P.sf??Math.atan2(u[0]+n[0]*P.turn,u[1]+n[1]*P.turn);
    R.low=c.hp>0&&c.hp<maxHp(c)*.25;M.m.userData.tick(arena.clock,0);const z=P.fade<.2&&(R.faceNow==='dizzy'||R.low),q=body(s);
    if(z&&!still&&Math.random()<dt*8){const a=arena.clock*5+s;emote(arena.sol,q.x+Math.sin(a)*.4,M.top*1.02+(P.y||0),q.z+Math.cos(a)*.3,R.low&&R.faceNow!=='dizzy'?'drop':'star',R.low&&R.faceNow!=='dizzy'?[.5,.8,1]:[1,.88,.3],{vy:R.low?-.5:.1,life:.35,size:.2})}
    if(R.persona==='sleepy'&&P.fade<.2&&!R.low&&R.faceNow==='shut'&&!R.clip&&Math.random()<dt*1.4)emote(arena.sol,q.x+.3,M.top,q.z,'zed',[1,1,1],{size:.26,life:1.3,vy:.5,vx:.2});
    M.m.scale.setScalar(M.big*(P.aw?1.13:1)*Math.max(.01,P.s));if(P.aw&&!still)for(let k=0;k<2;k++){const a=Math.random()*6.3;arena.glow.add({x:q.x+Math.sin(a)*.6,y:.1+Math.random()*M.top,z:q.z+Math.cos(a)*.6,vy:1.5,life:.5,size:.34,cell:k?'glow':'spark',col:[[.5,.36,.1],[.2,.32,.5],[.5,.2,.4]][k+(s?1:0)]})}
    const w=M.m.userData.mat.uniforms;w.uFlash.value=Math.max(P.flash,(P.hf||0)*.9);w.uFade.value=Math.max(M.m.userData.base,P.fade);if(M.m.userData.aura){M.m.userData.aura.visible=P.fade<.3;M.m.userData.aura.rotation.y=-M.m.rotation.y+Math.atan2(cam.pos.x-q.x,cam.pos.z-q.z)}const sh=M.g.children[1];sh.visible=P.fade<.6;sh.scale.set(1.35/(1+(P.y||0)*.35),1,.95/(1+(P.y||0)*.35));M.m.visible=P.fade<1&&!P.sv;if(P.sv)sh.visible=false;
    if(M.sword===undefined){M.sword=[];M.m.traverse(o=>{if(o.isMesh&&o.material!==M.m.userData.mat&&o!==M.m.userData.aura)M.sword.push(o)})}for(const o of M.sword)o.visible=P.fade<.35&&!(B&&B.b.a(s)&&B.b.a(s).wOff&&B.wdS&&B.wdS[s]);
    const b=stage.bub[s];if(P.sh>0){b.position.set(q.x+n[0]*.5,0,q.z+n[1]*.5);b.rotation.y=Math.atan2(cam.pos.x-q.x,cam.pos.z-q.z);b.scale.setScalar(.85+Math.sin(t*3)*.02);if(!b.parent||b.parent!==stage.scene)stage.scene.add(b)}else if(b.parent)b.parent.remove(b)}
  for(const s of[0,1]){const c=arena.crew[s];if(!c)continue;const p=crewSpot(s),{u,n}=axes(s);c.g.position.set(p.x,0,p.z);c.m.rotation.y=Math.atan2(u[0]+n[0]*.35,u[1]+n[1]*.35);c.m.scale.setScalar(.98);c.m.userData.tick(arena.clock,0);c.g.visible=cam.k!=='gun'&&!(cam.k==='hero'&&cam.s!==s)}
  {const h=arena.hoop;for(const k of['ring','gring']){const m=stage[k]=stage[k]||new THREE.Mesh(torusGeo(k),plainMat),on=h&&h.k===k;if(on){m.position.set(h.x+(Math.random()-.5)*(h.sh||0),h.y,h.z);m.rotation.set(h.rx||0,h.ry||0,h.rz||0);m.scale.set(h.r,h.r*(h.th||1),h.r);if(m.parent!==stage.scene)stage.scene.add(m)}else if(m.parent)m.parent.remove(m)}}
  const C=stage.cam;runCam(now,dt,C,asp);if(B){drawOrb(now,dt);drawFlow(now,dt)}
  if(arena.stadium&&Math.random()<dt*7&&!still){const a=1.9+Math.random()*2.5,r=8.8+Math.random()*6;arena.glow.add({x:Math.sin(a)*r*1.2,y:1.5+(r-8.5)*.78,z:Math.cos(a)*r,life:.14,size:1,cell:'spark',col:WHITE})}
  ghostTick(dt);arena.glow.update(dt,C);arena.smk.update(dt,C);arena.sol.update(dt,C);SPK.tick(dt,C);draw(stage.scene,C);
  X.clearRect(0,0,lowW,lowH);ghost(dt);const h=lowH;
  if(arena.lines>0&&!still){arena.lines-=dt;const cx=lowW*.5,cy=h*.5;X.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<34;i++){const a=i/34*6.283+Math.random()*.12,r0=Math.max(lowW,h)*(.36+Math.random()*.16),r1=Math.max(lowW,h),w=.012+Math.random()*.02;X.beginPath();X.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*.8);X.lineTo(cx+Math.cos(a-w)*r1,cy+Math.sin(a-w)*r1);X.lineTo(cx+Math.cos(a+w)*r1,cy+Math.sin(a+w)*r1);X.fill()}}
  drawZaps(C,dt);arena.txt=arena.txt.filter(q=>(q.l-=dt*1.1)>0);
  for(const q of arena.txt){const p=project(C,q.x,q.y+(q.pow?0:(1-q.l)*.6),q.z,h);if(p.w>1)continue;if(q.pow){comic(q,p,h);continue}const pop=(q.call?1+.6*Math.pow(clamp01((q.l-.6)/.1),2):q.num?1+.7*Math.pow(clamp01((q.l-.88)/.12),2):1)*(q.k||1);X.font=Math.round((q.sm?8:16)*pop)+'px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='left';const w=X.measureText(q.s).width,x=Math.round(clamp(p.x-w/2,4,lowW-w-4)),y=Math.round(clamp(p.y,tallView()?underPlates()+(q.sm?50:60):34,h-60));X.fillStyle='#14082c';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[2,2]])X.fillText(q.s,x+a,y+b);X.fillStyle=q.c;X.fillText(q.s,x,y)}
  drawRing(C,dt);dbTitle();
}
