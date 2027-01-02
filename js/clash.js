/* Classic, one layer deeper. Three rules that lean on energy, guard, guts and types. Both sides play by all of them.
     TELL    you see what they are about to do before you choose. QUICK (cost 1 to 3) goes first and spoils a HEAVY or a SET-UP,
             GUARD wears out a HEAVY (cost 5 and up), a SET-UP is free against a GUARD.
     BORROW  up to 3 energy short? Take the move anyway. It comes out of your next breath, and your guard is down until then.
     SPLICE  lend your next attack the element of somebody on the bench, and what that element does. Shares its rest with the Striker.
   Only where opt.bm is 'classic' and somebody is really playing: Deathblow, Brawl and the betting fights never come in here.
   Nothing is saved except which tips were shown, and those live with the others in S.cx. */
const CL_CUT=.6,CL_LIM=3,CL_WEAR=45,CL_HOLD=.4,CL_PLUS=1.08;
const clOn=b=>!!b&&b.opt.bm==='classic'&&!b.opt.spectate;
const clKind=m=>!m?'call':!m.p?'setup':m.c>=5?'heavy':m.c<=3||m.fx.some(f=>f[0]==='first')?'quick':'hit';
const clKey=x=>!x?'':x.a==='move'?'move':x.a;
/* what an element does when it is lent out */
const CL_LEND={Fire:['burn',40],Water:['spdDn',50],Grass:['drain',25],Earth:['defDn',40],Wind:['spdDn',50],Metal:['shield',12],Melee:['crit',1],Mental:['atkDn',40],Cyber:['shock',35],Magic:['defDn',40],Dark:['leech',1],Normie:['heal',8],Electric:['shock',35],Bug:['venom',35],Mutant:['venom',35],Ice:['chill',35]};
/* ---------- borrow ---------- */
const clShort=(b,A,m)=>m?costOf(A,m)-A.en:0;
/* the guard is what you leave with the lender: no guard, no loan. turn counts finished turns while a menu is up */
const clDown=(b,A,at=b.turn+1)=>(A.qtCrush||0)>=at;
const clCanOwe=(b,A,at=b.turn+1)=>!A.clOwe&&!A.bk&&!clDown(b,A,at);
/* ---------- splice ---------- */
const clCanSp=(b,s)=>clOn(b)&&ixBench(b,s).length>0&&(b.tf&&b.tf.style==='strikers'?b.s[s].tfCalls>0:!(b.s[s].ac>0));
/* the partner lends the element of its own that suits the target best. A plain object: the move in the save is not touched */
function clFuse(b,s,m,i){
  const D=b.a(1-s),L=typesOf(b.s[s].team[i].c);let t=L[0],v=-1;for(const k of L){const e=effectiveness([k],typesOf(D.c))+(m.t.includes(k)?-.01:0);if(e>v){v=e;t=k}}
  const f=CL_LEND[t],q={...m,t:[t,...m.t.filter(k=>k!==t)],fx:m.fx.map(k=>k.slice()),p:Math.round(m.p*CL_PLUS),cl:t};if(f&&!q.fx.some(k=>k[0]===f[0]))q.fx.push(f.slice());return q}
const clPierce=(A,m)=>!!swordOf(A).pierce||m.fx.some(f=>f[0]==='pierce');
/* ---------- the plan: made once, before you choose, and kept ---------- */
{
  const ai=CXP.ai,act=CXP.act,move=CXP.useMove,turn=CXP.turnOf;
  /* what the ordinary head would do, and then the three things that it did not know about */
  function think(b){
    const A=b.a(1),D=b.a(0),r=b.rng,wise=!!(b.opt.smart||b.opt.boss||b.opt.duel||A.c.lv>=12),dmg=m=>b.raw(A,D,m).d*m.acc/100*(D.guard?.45:1);
    let x={...ai.call(b,1)};const M=A.c.mv,can=m=>costOf(A,m)<=A.en,m0=x.a==='move'?M[x.i]:null,base=m0&&m0.p?dmg(m0):0;
    if(x.a==='move'&&x.i<0)return x;
    const best=f=>{let v=0,j=-1;M.forEach((m,i)=>{if(!m.p||!f(m))return;const d=dmg(m);if(d>v){v=d;j=i}});return[j,v]};
    /* a loan: to finish it, to use an open guard, or because it cannot sit still */
    if(clCanOwe(b,A,b.turn)&&base<D.c.hp){const[j,v]=best(m=>{const n=clShort(b,A,m);return n>0&&n<=CL_LIM});
      if(j>=0&&(v>=D.c.hp?r.chance(wise?.9:.45):v>base*1.3&&(clDown(b,D,b.turn)&&r.chance(wise?.6:.25)||x.a==='guard'&&A.c.hp>maxHp(A.c)*.35&&r.chance(.25))))return{a:'move',i:j,owe:1}}
    /* the same move twice running is a habit, and habits get answered */
    const L=b.clLast&&b.clLast[0];if(wise&&L&&L.k>=2&&base<D.c.hp){
      if(L.w==='heavy'&&!clDown(b,A,b.turn)&&(A.qtMeter??3)>0&&A.en<EN_MAX-2&&r.chance(.6))return{a:'guard',exp:L.n};
      if(L.w==='setup'){const[j]=best(m=>can(m)&&clKind(m)==='quick');if(j>=0&&r.chance(.6))return{a:'move',i:j,exp:L.n}}}
    /* somebody on the bench has the better element */
    if(m0&&m0.p&&(b.opt.trainer||b.opt.boss)&&clCanSp(b,1)){let i=-1,v=1;for(const k of ixBench(b,1)){const g=b.raw(A,D,clFuse(b,1,m0,k)).d/Math.max(1,b.raw(A,D,m0).d);if(g>v){v=g;i=k}}if(i>=0&&r.chance(v>1.3?wise?.6:.2:.06))x.sp=i}
    return x}
  function make(b){
    const A=b.a(1),D=b.a(0),q=b.clPl;if(!clOn(b)||b.over||A.c.hp<=0||D.c.hp<=0)return null;if(q&&q.t===b.turn&&q.A===A&&q.D===D)return q;
    const tf=b.tfPlan&&b.tfPlan(1);let x;b.turn++;try{x=think(b)}finally{b.turn--}
    const m=x.a==='move'?A.c.mv[x.i]:null,k=tf?tf.a==='tag'?'tag':'call':x.a==='guard'?'guard':clKind(m);
    return b.clPl={t:b.turn,A,D,x,m,k,tf:!!tf}}
  CXP.clPlan=function(){return make(this)};
  CXP.ai=function(s=1){const q=this.clPl;return s===1&&clOn(this)&&q&&!q.tf&&q.A===this.a(1)&&q.t===this.turn-1?q.x:ai.call(this,s)};
  /* quick before the rest, heavy after it. Speed settles what is left */
  CXP.clPace=function(s,x){if(!clOn(this))return 0;const k=x.a==='move'?clKind(x.i>=0?this.a(s).c.mv[x.i]:null):x.a;if(this.clAct)this.clAct[s]=k;return k==='quick'?.5:k==='heavy'?-.5:0};
  CXP.turnOf=function*(p){
    if(!clOn(this))return yield*turn.call(this,p);
    const n=this.turn;make(this);this.clAct=[null,null];this.clDone=[0,0];this.clSpoil=null;
    yield*turn.call(this,p);
    if(this.turn===n)return;this.clPl=null;
    for(const s of[0,1])for(const a of this.s[s].team)if(a.clOwe){const v=Math.min(a.en,a.clOwe);a.en-=v;a.clOwe=0;if(a===this.a(s)&&a.c.hp>0&&!this.over)this.e('clPay',{side:s,n:v,en:a.en})}
  };
  CXP.act=function*(s,x){
    if(!clOn(this))return yield*act.call(this,s,x);
    const A=this.a(s),slot=this.s[s],L=this.clLast||(this.clLast=[{},{}]);if(this.clDone)this.clDone[s]=1;
    if(x.a==='move'&&x.i>=0){const m=A.c.mv[x.i],n=clShort(this,A,m);
      if(m){L[s]={n:m.n,w:clKind(m),k:L[s].n===m.n?L[s].k+1:1};
        if(x.owe&&n>0&&n<=CL_LIM&&clCanOwe(this,A,this.turn)&&A.c.hp>0){A.en+=n;A.clOwe=n;A.qtCrush=this.turn+1;A.guard=false;this.e('clOwe',{side:s,n,en:A.en});this.msg(`${nameOf(A.c)} borrows ${n} energy.`)}
        if(x.sp!=null)slot.clSp=x.sp}
    }else if(x.a==='guard')L[s]={};
    return yield*act.call(this,s,x)};
  CXP.useMove=function*(s,m,opt={}){
    if(!clOn(this)||opt.free||!m)return yield*move.call(this,s,m,opt);
    const v=1-s,A=this.a(s),D=this.a(v),k=clKind(m),slot=this.s[s],i=slot.clSp;if(A.c.hp<=0||D.c.hp<=0)return;
    /* somebody got there first */
    if(this.clSpoil===A){this.clSpoil=null;if(k==='setup'){this.e('clFizz',{side:s});this.msg(`${nameOf(A.c)} never gets to finish ${m.n}.`);return}opt={...opt,k:(opt.k||1)*CL_CUT}}
    let use=m;if(i!=null&&m.p){slot.clSp=null;if(clCanSp(this,s)&&ixValid(this,s,i)){
      use=clFuse(this,s,m,i);if(this.tf&&this.tf.style==='strikers')slot.tfCalls--;else slot.ac=4;if(!s)this.seen.add(i);
      this.e('clSplice',{side:s,i,t:use.cl,t2:m.t[0]});this.msg(`${nameOf(slot.team[i].c)} lends it ${use.cl}. Spliced!`)}}
    const all=b=>b.c.hp+(b.shield||0),h0=all(D),guarded=D.guard&&!clDown(this,D,this.turn)&&k==='heavy'&&!clPierce(A,m);if(guarded)opt={...opt,k:(opt.k||1)*CL_HOLD};const g=move.call(this,s,use,opt);let n=g.next(),clean=true;
    while(!n.done){const q=n.value,r=yield q;if(r&&q.kind==='atk')clean=r.hits===r.n;if(r&&q.kind==='def')clean=r.k!==0&&(r.block||0)<2;n=g.next(r)}
    if(use!==m)m.x=use.x;if(this.over||all(D)>=h0)return;
    if(k==='quick'&&clean&&D.c.hp>0&&this.clDone&&!this.clDone[v]&&/^(heavy|setup)$/.test(this.clAct[v]||'')){this.clSpoil=D;this.e('clCut',{side:s,w:this.clAct[v]});this.msg(this.clAct[v]==='setup'?`${nameOf(D.c)} loses its thread!`:`That knocks the wind out of ${nameOf(D.c)}!`)}
    if(guarded&&D.c.hp>0&&A.c.hp>0){D.en=Math.min(EN_MAX,D.en+1);A.qtOpen=this.turn+1;this.e('clHold',{side:v,en:D.en});this.msg(`${nameOf(D.c)} holds. ${nameOf(A.c)} wears itself out.`);this.cxGuts(s,CL_WEAR);A.hitT=this.turn;yield*this.cxAfter(v)}};
}
/* ---------- what you see: the word over its head ---------- */
const CL_WORD={quick:['Quick','#5fdcff','It gets in first'],hit:['Attack','#ffd84a','A plain one'],heavy:['Heavy','#ff6a4a','Guard, or be quick'],setup:['Set-up','#d0a4ff','Be quick, stop it'],
  guard:['Guard','#9ff0a0','A free turn for a set-up'],call:['Striker','#ffb04a','It calls a friend'],tag:['Tag','#ffb04a','It changes over'],hide:['?','#c9c6d6','It is not telling']};
/* a Lurker keeps every other turn to itself */
const clSeen=q=>q&&(q.t%2&&!q.tf&&(B.opt.smart||B.opt.boss||B.opt.duel||q.A.c.lv>=9)&&cxTemper()===CX_TEMPER.shy?'hide':q.k);
function clSay(q){
  const n=nameOf(q.A.c),k=clSeen(q),x=q.x;if(k==='hide')return`${n} is keeping it to itself. Typical.`;if(x.exp&&k==='guard')return`${n} expects ${x.exp} again. Do something else.`;
  if(x.owe&&k!=='guard')return`${n} borrows for this one. Its guard will be down.`;if(x.sp!=null&&!q.tf)return`${n} is about to splice its attack with a friend.`;
  return{quick:`${n} is going for something quick. It gets in first.`,hit:[`${n} is coming for you. Nothing fancy.`,`${n} squares up. An ordinary attack.`,`${n} has made up its mind, and it is about you.`][q.t%3],heavy:`${n} winds up a heavy one. Guard, or get in first.`,setup:`${n} is up to something. A quick hit stops it.`,guard:`${n} is going to guard. A good moment to set something up.`,call:`${n} is calling a friend.`,tag:`${n} wants to change over.`}[k]}
let clEl=null;
function clTell(q){
  if(!clEl){clEl=el('div',{id:'cltell','aria-hidden':'true',hidden:true});$('battle').append(clEl)}if(!q){clEl.hidden=true;return}
  const k=clSeen(q),[w,c,h]=CL_WORD[k],m=q.m,x=q.x,T=k==='hide'||q.tf||!m?[]:x.sp!=null&&m.p?clFuse(B.b,1,m,x.sp).t:m.t;
  clEl.style.setProperty('--c',c);clEl.dataset.k=k;clEl.replaceChildren(el('b',w,T.map(t=>{const i=el('i',{title:t,style:`--t:${TYPES[t].c}`});uiIcon(i,t);return i})),el('span',k==='hide'?h:x.sp!=null&&!q.tf?'Spliced':x.owe?'On loan. Its guard drops':x.exp?'It expects that again':h));clEl.hidden=false;clPut()}
/* it follows the head. One transform a frame, and only while you are choosing */
function clPut(){if(!clEl||clEl.hidden)return;if(!B||!arena.on||!clOn(B.b)){clEl.hidden=true;return}if(!B.wait||!$('acts').childElementCount){clEl.style.opacity=0;return}
  const p=stBody(1),z=project(stage.cam,p.x,(arena.mon[1]?arena.mon[1].top:1)+.35,p.z);if(z.w>1){clEl.style.opacity=0;return}clEl.style.opacity=1;clEl.style.transform=`translate(${Math.round(clamp(z.x*PXS,innerWidth*.42,innerWidth-130))}px,${Math.round(clamp(z.y*PXS,96,innerHeight*.6))}px) translate(-50%,-100%)`}
{const o=ghostTick;ghostTick=dt=>{o(dt);clPut()}}
/* ---------- the menu ---------- */
Object.assign(CX_TIPS,{
  clTell:'The word over its head is what it will do. QUICK goes first and spoils a HEAVY or a SET-UP. GUARD wears out a HEAVY.',
  clOwe:'BORROW: up to three energy short? Take the move anyway. It comes out of your next breath, and your guard is down until then.',
  clSplice:'SPLICE: C lends your next attack the element of a friend on the bench. Then you both need a rest, like after a Striker.'});
CMD_KEY.splice='C';CMD_KEY.rest='G';UI_IC.rest=UI_IC.guard;UI_IC.splice='M3 4c6 0 7 4 9 8s3 8 9 8v-3c-4 0-5-3-6-6 1-2 2-4 6-4V4c-4 0-6 2-7.500 4.500C12 6 9 4 3 4zM3 17v3c4 0 6-2 7.500-4L9 13c-1 2-2 4-6 4z';
HK_SAY.splice='Lends your next attack the element of a team-mate. Again for the next one, or to let go.';HK_SAY.rest='Your guard is on loan. You only get the energy back.';
/* the attack as it would go in, friend and all */
const clMove=(b,i)=>{const m=b.a(0).c.mv[i],j=b.s[0].clSp;return m&&m.p&&j!=null?clFuse(b,0,m,j):m};
/* a full combo, against what it is about to do */
const clGuess=(b,m,k)=>{if(!m.p)return 0;const A=b.a(0),D=b.a(1);return b.raw(A,D,m).d*.95*1.17*(1+.05*(mastery(m)-1))*(k==='guard'&&!clPierce(A,m)?clKind(m)==='heavy'?.45*CL_HOLD:.45:1)};
function clFirst(b,m,q){
  if(!q||q.tf||clSeen(q)==='hide')return'';
  if(q.k==='guard')return'Guard goes first. ';
  if(!q.m)return'';
  const v=(k,n,a)=>(n.fx.some(f=>f[0]==='first')?10:0)+(k==='quick'?.5:k==='heavy'?-.5:0)+eff(a,'spd')/1e4;
  const a=b.a(0),d=b.a(1),delta=v(clKind(m),m,a)-v(q.k,q.m,d);
  if(has(a,'warp')||has(d,'warp'))return'Warp may change the order. ';
  if(Math.abs(delta)<1e-6)return'Initiative tied. ';
  return delta>0?'You go first. ':'It goes first. ';
}
function clDress(){
  const b=B.b,A=b.a(0),D=b.a(1),q=b.clPlan(),k=q?clSeen(q):'hide',slot=b.s[0],T=(c,s)=>el('span.'+c,s);if(slot.clSp!=null&&!(clCanSp(b,0)&&ixValid(b,0,slot.clSp)))slot.clSp=null;
  const rows=[...$('acts').querySelectorAll('.moves>button.mv')];
  rows.forEach((e,i)=>{const m=clMove(b,i);if(!m)return;const w=clKind(m),n=clShort(b,A,m),x=m.p?b.raw(A,D,m).x:1,N=[];e.querySelector('small.hit-hard,small.hit-soft')?.remove();
    if(n>0&&n<=CL_LIM&&clCanOwe(b,A)){e.disabled=false;e.classList.add('cl-owe');N.push(T('bad','Borrow '+n))}
    if(m.p&&w!=='hit')N.push(T('k',w==='quick'?'Quick':'Heavy'));if(m.p&&(x>1.2||x<.8))N.push(T(x>1.2?'good':'soft',x>1.2?'Strong here':'Weak here'));
    if(w==='quick'&&(k==='heavy'||k==='setup'))N.push(T('good',k==='setup'?'Stops it':'Spoils it'));if(w==='heavy'&&k==='guard'&&!clPierce(A,m))N.push(T('bad','It will hold'));if(w==='setup'&&k==='quick')N.push(T('bad','It gets in first'));if(w==='setup'&&k==='guard')N.push(T('good','Free turn'));
    if(m.cl){const t=m.t.map(y=>TYPES[y].c);e.classList.add('cl-sp');e.style.setProperty('--a',t[0]);e.style.setProperty('--b',t[1]||t[0])}
    if(N.length)e.append(el('div.cl-note',N))});
  const cmd=$('acts').querySelector('.cmds'),g=[...cmd.children].find(e=>/^Guard\b/.test(e.textContent));
  if(g){if(clDown(b,A)){g.textContent='Rest +4';g.title=HK_SAY.rest}else{g.title='Halves the next hit. Shrugs off a heavy one and wears it out. Recover 4 energy.';g.classList.toggle('sun',k==='heavy')}}
  if(ixBench(b,0).length&&g){const j=slot.clSp,on=j!=null,e=el('button'+(on?'.cl-on':''),{onclick:clNext,disabled:!clCanSp(b,0),title:on?'':HK_SAY.splice},'Splice');g.before(e);if(on)e.title=`With ${nameOf(slot.team[j].c)}. Again for the next one, or to let go.`}
  const t=$('line').textContent;if(slot.clSp!=null){const m=rows.map((_,i)=>clMove(b,i)).find(m=>m.cl);if(m){const f=CL_LEND[m.cl];line(`Spliced with ${nameOf(slot.team[slot.clSp].c)}: ${m.cl}, ${FX[f[0]].t(f[1])}.`,0)}}
  else if(q&&!/heavy hit/i.test(t))line(clSay(q));
  clTell(q);cxTip('clTell');if(rows.some(e=>e.classList.contains('cl-owe')))cxTip('clOwe');else if(clCanSp(b,0))cxTip('clSplice')}
{const o=menu;menu=function(){const r=o();if(B&&B.wait&&clOn(B.b)&&$('acts').querySelector('.cmds'))clDress();return r}}
/* C: the one whose element bites hardest comes first, then the others, then nobody */
function clNext(){
  if(!B||!B.wait||!clCanSp(B.b,0))return;const b=B.b,s=b.s[0],A=b.a(0),D=b.a(1),M=A.c.mv.filter(m=>m.p),v=j=>Math.max(0,...M.map(m=>b.raw(A,D,clFuse(b,0,m,j)).d)),L=ixBench(b,0).map(j=>[v(j),j]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
  const at=s.clSp==null?-1:L.indexOf(s.clSp);s.clSp=at+1<L.length?L[at+1]:null;snd(s.clSp==null?'tap':'cast');menuBack()}
/* short of energy: picking it is agreeing to the loan */
{const o=go;go=function(x){if(B&&B.wait&&clOn(B.b)&&x.a==='move'&&x.i>=0){const b=B.b,A=b.a(0),n=clShort(b,A,A.c.mv[x.i]);if(n>0&&n<=CL_LIM&&clCanOwe(b,A))x={...x,owe:1}}return o(x)}}
/* the lit move says what it would do, on its bar as well */
{const o=hkSel;hkSel=function(b){
  o(b);document.querySelector('#plate1 .cl-pv')?.remove();if(!b||!B||!B.wait||!clOn(B.b)||!b.matches('.mv'))return;const i=[...b.parentNode.children].indexOf(b),g=B.b,m=clMove(g,i);if(!m)return;
  const q=g.clPlan(),d=clGuess(g,m,q?clSeen(q):''),D=g.a(1).c,bar=document.querySelector('#plate1 .bar'),mx=maxHp(D),v=Math.min(D.hp,d);
  hkTip.textContent=(m.p?`About ${Math.max(1,Math.round(d))}. `:'')+clFirst(g,m,q)+hkTip.textContent;hkTip.hidden=false;
  if(bar&&v>0)bar.append(el('b.cl-pv'+(v>=D.hp?'.ko':''),{style:`left:${(D.hp-v)/mx*100}%;width:${v/mx*100}%`}))}}
/* ---------- the plates ---------- */
function clMeter(g,b,a,open){
  if(!clOn(b))return false;const at=b.turn+(B&&B.wait?1:0),n=a.qtMeter??3,o=(a.qtOpen||0)>=at,d=clDown(b,a,at);g.removeAttribute('style');g.className='qt-meter cl-g'+(o?' o':d?' d':'');g.title='Guard points. A guard with none left does nothing';
  g.replaceChildren(el('b',o?'Wide open':d?'Guard down':'Guard'),...[0,1,2].map(i=>el('i'+(i<n?'.on':''))));return true}
{const o=plate,SH={Attack:'Atk',Defense:'Def',Defence:'Def',Speed:'Spd'};plate=function(s){
  o(s);if(!B||!B.b)return;const on=clOn(B.b)&&!BW;$('battle').classList.toggle('cl',on);if(!on||s)return;
  for(const t of $('plate0').querySelectorAll('.sub .tag')){const m=/^(\w+) ([+-]\d)$/.exec(t.textContent);if(m&&SH[m[1]])t.textContent=SH[m[1]]+' '+m[2];else if(/^\d+ left$/.test(t.textContent))t.remove()}
  $('plate0').querySelector('.n').classList.toggle('cl-long',nameOf(actor(0).c).length>13)}}
/* ---------- the new events ---------- */
Object.assign(CX_PLAY,{
  async clCut(e){const v=1-e.side;callOut(v,e.w==='setup'?'STOPPED':'SPOILED','#5fdcff');snd('snap');act(v,'stumble',620);fxRing(front(body(v),.3),1.5,[.4,.85,1]);await T(300)},
  async clFizz(e){cut('hero',e.side);snd('boing');act(e.side,'shrug',700);crew(e.side,'facepalm',900);callOut(e.side,'TOO LATE','#d0a4ff');await T(380)},
  async clHold(e){const P=arena.pose[e.side];P.en=e.en;plate(0);plate(1);callOut(e.side,'HELD','#9ff0a0');snd('lock',1);SPK.guard(front(body(e.side),.6),true);act(1-e.side,'stumble',800);await T(320)},
  async clOwe(e){const P=arena.pose[e.side];P.en=e.en;plate(e.side);cut('hero',e.side);callOut(e.side,'BORROW '+e.n,'#ffb04a');snd('gain');act(e.side,'powerup',600);ring(e.side,[1,.6,.2],true);await T(320)},
  async clPay(e){const P=arena.pose[e.side];P.en=e.en;plate(e.side);if(e.n)callOut(e.side,'PAID '+e.n,'#ffb04a');await T(120)},
  /* the friend drops in beside it, the two colours meet, and off again */
  async clSplice(e){
    const s=e.side,A=tcol(e.t),Z=tcol(e.t2),{u,n}=axes(s),p=stBody(s),k=.95+topOf(s)*.2;noButtons();home(0);home(1);cut('hero',s,{dim:.5,tint:A});snd('zip');
    const R=cxAllyOn(s,e.i),X0=p.x+n[0]*k-u[0]*.2,Z0=p.z+n[1]*k-u[1]*.2;let hit=0,off=0;R.x=X0;R.z=Z0;R.y=4;R.face=Math.atan2(u[0],u[1]);act(2,'flip',300);cry(R.c,'call',{vol:.6});const f=S.fast?1.6:1;
    await new Promise(res=>{const end=()=>{if(off===2)return;off=2;if(cxAl===R)cxAllyOff();res()};bpTimer(end,1600);
      R.step=(a,dt)=>{const t=a.t*f;if(t<.2)a.y=4*(1-t/.2);else if(t<.72){a.y=0;if(!hit){hit=1;snd('power');act(2,'powerup',600);act(s,'powerup',600);dustWall(X0,Z0,.6,s);const q=body(s);fxRing(q,2,A);fxRing(q,1.4,Z);burst(q,e.t,14);burst(q,e.t2,8);callOut(s,'SPLICE','#ffd84a')}}
        else{if(!off){off=1;act(2,'backflip',300);snd('leap')}const v=(t-.72)/.28;a.y=Math.sin(Math.min(1,v)*PI*.8)*2;a.x=X0-u[0]*3*v;a.z=Z0-u[1]*3*v;a.fade=clamp01(v*1.3-.3);if(v>=1)end()}}})}
});
{const o=finish;finish=async function(){if(clEl)clEl.hidden=true;return await o()}}
/* ---------- the help ---------- */
{const o=cxGuide;cxGuide=function(){
  const P=o(),L=[['The word over its head','Classic only. What it is going to do, before you choose. A *quick* attack (cost 1 to 3) goes first, and a clean one takes the sting out of a *heavy* one (cost 5 and up) or stops a *set-up* altogether.','*Guard* shrugs off a heavy one: it wears them out, leaves them wide open, and you get a breath back. But a guard does nothing about a set-up. The bigger ones notice if you do the same thing twice.'],
    ['Borrow','Up to three energy short? Take the move anyway. It comes out of your next breath, and your guard is down until then. They do it too: that is when you hit them.'],
    ['Splice','*C* lends your next attack the element of a friend on the bench, and what that element does: Fire burns, Ice chills, Grass drinks. It shares its rest with the Striker, or costs one call.']];
  P.prepend(...L.flatMap(([h,...p])=>[el('h3',h),...p.map(s=>el('p',...s.split('*').map((q,i)=>i%2?el('b',q):q)))]));return P}}
{const o=bpMenu;bpMenu=function(page,index){o(page,index);if(page==='help'&&B&&clOn(B.b)){const h=document.querySelector('.bp-help');if(h){const s=[...h.querySelectorAll('strong')].find(e=>e.textContent==='Capture');s?.before(el('strong','The word over its head'),el('p','Quick goes first and spoils a heavy or a set-up. Guard wears out a heavy.'),el('strong','Borrow and splice'),el('p','Three energy short is close enough, but your guard drops. C lends your attack a friend\'s element.'))}}}}
