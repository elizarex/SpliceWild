/* Deathblow, second half: three things that make one string different from the next. Prefix br. Only ever acts in Deathblow.
     OPENINGS  the other one covers one key and leaves another open. An open key gives an AP back and feeds the deathblow, a covered one takes from it.
               Trainers and bosses cover what you leaned on last. Wild ones guess.
     HOLD      V in the middle of a string keeps it for next turn, for 1 AP, with the guard up. It lands harder, cannot be broken, pulls 6 AP out of the reserve
               and runs on into another. A clean hit shakes it loose.
               They hold too: a turn of winding up, then the big one. A deathblow with the open key in it shakes that loose.
     LAST      once a fight, nearly beaten: C X Z. It takes up to 20 AP out of the reserve with it. Trainers and bosses have one as well, and say so a turn ahead.
   State lives on the fighters of one fight (brH held string, brG what is covered, brW what is wound up) and is never saved. The rules come first, the picture after. */
const brKeys=['z','x','c'],brLastS='cxz',brTakes=20,brPours=6;
const brRules=b=>!!b&&b.opt.bm==='death'&&!b.opt.spectate;
/* its own dice: the fight's stream stays as it was */
const brRnd=b=>(b.brRng||(b.brRng=makeRng('blood'+Math.random())))();
const brSharp=b=>!!(b.opt.smart||b.opt.boss||b.opt.duel||b.opt.trainer);
function brGuess(b){const i=Math.floor(brRnd(b)*3)%3,j=(i+1+Math.floor(brRnd(b)*2)%2)%3;return{cov:brKeys[i],open:brKeys[j]}}
/* what the foe covers right now. Trainers have seen nothing yet on the first turn */
function brRead(b){const D=b.a(1);if(!D.brG)D.brG=brSharp(b)?{cov:'',open:''}:brGuess(b);return D.brG}
/* what the marks do to a whole string: the number on its row */
function brMarks(b,s){const g=brRead(b);let o=0,c=0;for(const k of s){if(k===g.open)o++;else if(k===g.cov)c++}return 1+.07*Math.min(3,o)-.07*Math.min(3,c)}
const brWorth=(b,s)=>brMarks(b,s);
const brShakes=(b,s)=>{const g=brRead(b);return!!g.open&&s.includes(g.open)};
/* what automatic timing likes best */
const brAuto=d=>d.cost*brMarks(B.b,d.s);
/* one blow lands on a key: open gives an AP back, twice a turn at the most */
function brTouch(b,side,k){
  if(side)return'';b.brT=(b.brT||'')+k;const g=brRead(b);if(k===g.cov)return'cov';if(k!==g.open)return'';b.cxGuts(1,5);if((b.brBack||0)>=2)return'open';b.brBack=(b.brBack||0)+1;b.a(0).ap++;return'back'}
/* ---------- Hold ---------- */
function brTake(b,side){const A=b.a(side),s=A.brH||'';A.brH='';return s}
function brKeep(b,side,seq){const A=b.a(side);if(!seq||!(A.ap>=1))return false;A.ap--;A.brH=seq.slice(-6);/* its hands are up while it waits */A.guard=true;b.e('brHold',{side,seq:A.brH});b.msg(`${nameOf(A.c)} holds it right there.`);return true}
/* once it is out, the reserve flows into the bar, and more can follow */
function brPour(b,side){const A=b.a(side),n=Math.min(brPours,A.rs||0);if(!n)return;A.rs-=n;A.ap+=n;b.e('ap',{side,ap:A.ap,rs:A.rs,pour:n})}
/* ---------- the last string ---------- */
const brLastOn=(b,side)=>{const A=b.a(side);return brRules(b)&&!b.s[side].brL&&A.c.hp>0&&A.c.hp<=maxHp(A.c)/3};
const brLastP=A=>Math.min(190,90+5*Math.min(brTakes,A.rs||0));
function brMatch(b,side,seq){
  const A=b.a(side);if(side||!brLastOn(b,side)||!seq.endsWith(brLastS))return dbMatch(A.c,seq);const p=brLastP(A);b.s[side].brL=1;A.rs=Math.max(0,(A.rs||0)-brTakes);b.e('ap',{side,ap:A.ap,rs:A.rs});return{i:-1,m:{n:'Last String',p,t:[typesOf(A.c)[0]],fx:[],d:'slam',acc:100,c:0,x:0},s:brLastS,cost:6,last:1}}
const brSafe=(b,side,seq)=>!side&&brLastOn(b,side)&&['c','cx','cxz'].some(q=>seq.endsWith(q));
{const o=CXP.dbReset;CXP.dbReset=function(side){o.call(this,side);if(brRules(this)&&!side&&brLastOn(this,0))this.a(0).ap=Math.max(6,this.a(0).ap)}}
/* ---------- deathblows feel the marks, and shake things loose ---------- */
{const o=CXP.useMove;CXP.useMove=function*(side,m,opt={}){
  if(!brRules(this))return yield*o.call(this,side,m,opt);
  const A=this.a(side),D=this.a(1-side),h0=D.c.hp,dead=!side&&opt.death&&opt.s;if(dead&&!opt.last)opt={...opt,k:(opt.k||1)*brMarks(this,opt.s)};
  const g=o.call(this,side,m,opt);let n=g.next(),res=null;while(!n.done){const q=n.value,r=yield q;if(q.kind==='def')res=r;n=g.next(r)}
  const hurt=D.c.hp<h0&&D.c.hp>0&&this.a(1-side)===D;
  if(dead&&hurt&&D.brW&&!D.brW.last&&brShakes(this,opt.s)){D.brW=null;D.focus=0;this.e('brShake',{side:1});this.msg(`${nameOf(D.c)} loses its grip!`)}
  if(side&&hurt&&D.brH&&res&&res.k!==0&&!res.block){D.brH='';this.e('brShake',{side:0});this.msg(`That shakes the string out of ${nameOf(D.c)}.`)}
  if(side&&A.brW&&A.brW.go&&!opt.echo&&!opt.boom){A.brW=null;A.focus=0}}}
{const o=CXP.swap;CXP.swap=function(side,i,forced){const b=this.a(side),r=o.call(this,side,i,forced);if(this.a(side)!==b){b.brH='';b.brW=null;b.brG=null}return r}}
/* ---------- what the other one does with it ---------- */
/* its best shot, and whether it wants to wait a turn for it */
function brBig(b){const A=b.a(1);let i=-1,v=0;A.c.mv.forEach((m,j)=>{if(!(m.p>=50)||m.fx.some(f=>f[0]==='bomb'))return;const d=b.raw(A,b.a(0),m).d*m.acc;if(d>v){v=d;i=j}});return i}
function brWill(b){
  const A=b.a(1),D=b.a(0),s=b.s[1];if(b.turn<2||b.turn<(s.brNext||0)||A.bk||A.focus||A.c.hp<maxHp(A.c)*.35||D.c.hp<maxHp(D.c)*.3||A.c.lv<8)return -1;
  if(brRnd(b)>=(brSharp(b)?.3:.18))return -1;return brBig(b)}
{const o=CXP.ai;CXP.ai=function(side=1){
  const a=o.call(this,side);if(side!==1||!brRules(this)||this.s[1].tfPending)return a;const A=this.a(1),w=A.brW;
  if(w){A.en=Math.max(A.en,costOf(A,A.c.mv[w.i]));w.go=1;return{a:'move',i:w.i}}
  if(a.a==='move'){const i=brWill(this);if(i>=0)return{a:'move',i:-1,brh:i,by:A}}return a}}
{const o=CXP.act;CXP.act=function*(side,x){
  if(x.brh==null||!brRules(this))return yield*o.call(this,side,x);const A=this.a(side);if(A.c.hp<=0||this.over)return;/* somebody new came in: it just hits */if(A!==x.by)return yield*o.call(this,side,{a:'move',i:x.brh});A.stance=0;
  this.s[side].brNext=this.turn+4;A.brW={i:x.brh,m:A.c.mv[x.brh]};A.focus=75;this.e('brHold',{side,m:A.brW.m});this.msg(`${nameOf(A.c)} is holding ${A.brW.m.n} back.`)}}
{const o=CXP.turnOf;CXP.turnOf=function*(p){
  if(!brRules(this))return yield*o.call(this,p);const t=this.turn,foe=this.a(1);brRead(this);this.brT='';this.brBack=0;yield*o.call(this,p);if(this.turn===t||this.over)return;
  const A=this.a(0),F=this.a(1);
  /* a wound up blow that never came is gone */
  if(F.brW&&F.brW.go){F.brW=null;F.focus=0}
  if(F===foe&&!F.guard)F.brG=brNext(this,A);
  if(F.c.hp>0&&F.c.hp<=maxHp(F.c)/3&&!this.s[1].brL&&!F.brW&&!F.bk&&brSharp(this)&&A.c.hp>0){const i=brBig(this);if(i>=0){this.s[1].brL=1;F.brW={i,m:F.c.mv[i],last:1};F.focus=50;this.e('brLast',{side:1});this.msg(`${nameOf(F.c)} is down to its last string.`)}}
}}
/* where it puts its hands next */
function brNext(b,A){
  if(!brSharp(b))return brGuess(b);
  /* it has seen what you are holding, and covers the key that you need */
  if(A.brH){const d=dbList(A.c).map(d=>[d,dbProg(d.s,A.brH)]).filter(q=>q[1]>0&&q[1]<q[0].s.length).sort((x,y)=>y[1]-x[1])[0];if(d){const k=d[0].s[d[1]];return{cov:k,open:k==='c'?(A.brH.endsWith('z')?'x':'z'):'c'}}}
  const n=k=>[...b.brT].filter(q=>q===k).length;if(!n('z')&&!n('x'))return brGuess(b);const cov=n('z')*1>=n('x')?'z':'x';return{cov,open:cov==='z'?'x':'z'}}
/* will it cut into a string this turn? The same sum as in counterturn.js, so that it can be read off the plate */
function brCuts(b){
  const s=b.s[1],a=s.team[s.i],i=b.tf?b.cxBench(1):-1,n=b.turn+1;if(a.c.hp<=0||a.bk||a.qtCrush>=n||(a.gt||0)>=CX_GUT_MAX||s.qtNext>n||a.en<(b.tf?.style==='tag'&&i>=0?6:4)||b.tf?.style==='strikers'&&(!s.tfCalls||i<0))return false;return!!b.opt.smart||a.c.hp<=maxHp(a.c)*.55}

/* ---------- screen ---------- */
Object.assign(CX_TIPS,{
  brRead:'OPENINGS: they cover one key and leave another open. The open one gives an AP back and feeds the deathblow. The covered one takes from it.',
  brHold:'HOLD: V in the middle of a string keeps it for next turn, for 1 AP. Your guard goes up, it lands harder, nobody can break it, and the reserve opens behind it.',
  brFoe:'They are holding a blow back. Shake it loose with a deathblow that has the open key in it, or guard.',
  brLast:'LAST STRING: once a fight, when you are nearly beaten. C X Z, and it takes the reserve along.',
  brCuts:'BREAK READY: they will cut into your next string after the first blow. Hold it, or send one deathblow from the reserve.'});
UI_IC.hold='M5 3h5v18H5zM14 3h5v18h-5z';UI_IC.finish='M4 4h16v16H4z';UI_IC.combo='M2 4l9 8-9 8zM11 4l9 8-9 8z';UI_IC.striker=UI_IC.assist;CMD_KEY.change='E';CMD_KEY.combo='A';
/* the string itself, large, in the middle: what you typed, what is still missing, and how long the link stays open */
const brTray=el('div',{id:'brtray',hidden:true,'aria-live':'off'});$('cmd').prepend(brTray);
function brDraw(seq,ap,o={}){
  const b=B.b,A=b.a(0),L=dbList(A.c).map(d=>({s:d.s,n:d.m.n,v:d.m.p*brMarks(b,d.s)}));if(brLastOn(b,0))L.push({s:brLastS,n:'Last String',v:999});
  const T=L.map(d=>({...d,k:dbProg(d.s,seq)})).filter(d=>d.k&&dbCost(d.s.slice(d.k))<=ap).sort((x,y)=>y.k-x.k||y.v-x.v)[0],any=L.some(d=>dbCost(d.s)<=ap);
  const keys=el('div.brk',[...seq].map(k=>el('i.k'+k+'.in',DBKEY[k])),T?[...T.s.slice(T.k)].map(k=>el('i.k'+k+'.to',DBKEY[k])):null);keys.classList.add('dseq');
  brTray.replaceChildren(o.held?el('b.brh','Held'):'',keys,el('b.brn'+(T?'':'.no'),T?T.n:any?'Something new':'Nothing fits. Hold or finish'),o.link>1?el('b.brl','Link '+o.link):'',el('i.brbeat'));brTray.hidden=false;
  const ms=o.beat||0,bar=brTray.lastChild;if(ms>40&&!isStill.matches&&bar.animate)bar.animate([{transform:'scaleX(1)',opacity:1},{transform:'scaleX(0)',opacity:1}],{duration:ms,fill:'forwards'})}
/* a key shows at once, even while the last blow is still landing */
function brPress(k){
  const K=brTray.querySelector('.brk');if(!K||brTray.hidden||!DBKEY[k])return;const to=K.querySelector('.to');if(to&&to.classList.contains('k'+k)){to.classList.remove('to');to.classList.add('in');return}
  for(const q of K.querySelectorAll('.to'))q.remove();K.append(el('i.k'+k+'.in',DBKEY[k]))}
/* small news, beside the body and under the numbers */
const brSay=(s,t,c)=>{const m=body(s),{u}=axes(s);arena.txt.push({x:m.x-u[0]*1.1,y:m.y+.1,z:m.z-u[1]*1.1,s:t,c,l:.8,sm:1,call:1})};
const brHide=()=>{brTray.hidden=true};
/* every list of strings that comes up gets the marks and the sums */
function brDress(){
  const A=$('acts'),bt=$('battle');if(!isDeath()||!B||!B.b){delete bt.dataset.bropen;delete bt.dataset.brcov;brHide();return}
  const b=B.b,g=brRead(b);if(bt.dataset.bropen!==g.open)bt.dataset.bropen=g.open;if(bt.dataset.brcov!==g.cov)bt.dataset.brcov=g.cov;if(!A.childElementCount){brHide();return}
  const box=A.querySelector('.dbl'),R=[...A.querySelectorAll('.dbl>.dbr,.moves>.dbr')],L=dbList(b.a(0).c);if(!R.length||R[0].dataset.br)return;
  R.forEach((r,i)=>{const d=L[i];if(!d)return;r.dataset.br=1;const m=Math.round((brMarks(b,d.s)-1)*100),x=b.raw(b.a(0),b.a(1),d.m).x,s=r.querySelector('small');if(!s)return;
    if(x>1.2||x<.8)s.append(el('em.brx'+(x>1.2?'.up':'.dn'),x>1.2?'Strong':'Weak'));if(m)s.append(el('em.brx'+(m>0?'.up':'.dn'),(m>0?'+':'')+m+'%'))});
  if(box&&brLastOn(b,0)){const seq=A.querySelector('.dbk')?B.brSeq||'':'',ap=A.querySelectorAll('.apb>.on').length,n=dbProg(brLastS,seq);
    box.append(el('div.dbr.brlast'+(n?'.go':'')+(dbCost(brLastS.slice(n))>ap?'.off':'.can'),{style:'--a:#ffb11f'},dbSeqEl(brLastS,n),el('b','Last String'),el('small',`Once · power ${brLastP(b.a(0))} · takes ${Math.min(brTakes,b.a(0).rs||0)} reserve`)))}
}
new MutationObserver(brDress).observe($('acts'),{childList:true});
{const o=menu;menu=function(){
  const r=o();if(!isDeath()||!B.wait)return r;
  const b=B.b,A=b.a(0),w=b.a(1).brW,C=$('acts').querySelector('.cmds'),q=C&&[...C.children].find(e=>/^(Striker|Call|Assist)/.test(e.textContent.trim())),c=C&&C.querySelector('.dbc');if(q&&c)c.after(q);
  plate(1);const g=brRead(b);if(A.brH)brDraw(A.brH,apBase(A.c)+b.dbEdge(0),{held:1});else brHide();
  if(w)line(w.last?`${nameOf(b.a(1).c)} is down to its last string. Guard, or finish it now.`:`It is holding ${w.m.n} back. ${g.open?`A deathblow with ${DBKEY[g.open]} in it shakes it loose. Or guard.`:'Guard.'}`,1);
  else if(brLastOn(b,0))line('Nearly beaten. The last string is C X Z.',0);
  if(w)cxTip('brFoe');else if(brLastOn(b,0))cxTip('brLast');else if(g.open)cxTip('brRead');else if(brCuts(b))cxTip('brCuts');return r}}
{const o=plate;plate=function(s){
  o(s);if(s!==1||!isDeath()||!B.b||!brRules(B.b))return;const b=B.b,sub=$('plate1').querySelector('.sub');if(!sub||actor(1)!==b.a(1))return;const g=brRead(b),w=b.a(1).brW,L=[];
  if(w)L.push(el('span.tag.brt.wind',w.last?'Last string':'Holding '+w.m.n));if(g.open)L.push(el('span.tag.brt.open','Open',dbSeqEl(g.open)));if(g.cov)L.push(el('span.tag.brt.cov','Covers',dbSeqEl(g.cov)));if(brCuts(b))L.push(el('span.tag.brt.cut',{title:'It will cut into your next string'},'Break ready'));
  if(L.length)sub.after(el('div.brs',L))}}
{const o=dbInput;dbInput=function(q){
  if(isDeath()){if(q.first)arena.dbOn=1;B.brSeq=q.seq;if(q.first&&S.timing==='auto'&&!q.seq&&q.ap>=6&&brLastOn(B.b,0))dbQ=[...brLastS]}const r=o.call(this,q);if(!isDeath())return r;
  const C=$('acts').querySelector('.dbk');if(C){const f=C.lastChild;f.textContent=`Finish, save ${q.ap}`;f.before(el('button.brhold',{disabled:!q.seq,title:'Keep the string for next turn. Costs 1 AP',onclick:()=>{if(dbAsk)dbAsk('hold')}},'Hold',el('span.chain-price',gpT('V','fight'))));f.classList.add('brend');uiIcon(f,'finish');uiIcon(f.previousSibling,'hold')}
  const win=relaxed_()?620:400,left=q.first||S.timing==='auto'?0:win-(bpNow()-(arena.dbHit||0));brDraw(q.seq,q.ap,{held:q.held,link:q.first?0:B.brLink||0,beat:left});return r}}
{const o=dbBlow;dbBlow=async function(e){
  await o.call(this,e);if(!B||!isDeath())return;B.brLink=e.link||0;if(!e.mark)return;
  if(e.mark==='cov'){brSay(1,'COVERED','#c3c6d2');snd('block');if(!isStill.matches)SPK.guard(front(body(1),.5),false)}else{brSay(1,e.mark==='back'?'OPEN  +1 AP':'OPEN','#a8ff5a');snd('lock',2)}}}
/* the reserve says what it got */
CX_PLAY.ap=async e=>{if(e.side||!B)return;const was=B.brRs||0;B.brRs=e.rs;if(e.rs>was)brSay(0,`+${e.rs-was} RESERVE`,'#ffd84a')};
CX_PLAY.brHold=async e=>{
  const s=e.side;if(!s){callOut(0,'HELD','#8cf4ff');snd('charge',.5);ring(0,[.4,.85,1],true);await wait(isStill.matches?120:200);return}
  noButtons();arena.orb=null;home(1);cut('hero',1,{dim:.4,tint:tcol(e.m.t[0]),again:1});act(1,'powerup',1100);snd('charge',.5);cry(actor(1).c,'angry',{vol:.6});ring(1,tcol(e.m.t[0]),true);callOut(1,'HOLDING','#ffb04a');plate(1);await T(620);dim(1)};
CX_PLAY.brShake=async e=>{const s=e.side;callOut(s,s?'SHAKEN LOOSE':'DROPPED IT',s?'#a8ff5a':'#ff7a8a');snd(s?'snap':'miss');if(s)act(1,'stumble',500);plate(s);await T(260)};
CX_PLAY.brLast=async e=>{noButtons();home(0);home(1);cut('hero',1,{dim:.3,tint:[1,.35,.3],again:1});snd('heart');act(1,'powerup',1100);ring(1,[1,.4,.2],true);callOut(1,'LAST STRING','#ff8a4a');plate(1);await T(640);dim(1)};
/* V keeps the string. The guard key is free while you type */
addEventListener('keydown',e=>{
  if(e.key.toLowerCase()!=='v'||defAsk||!isDeath()||mode!=='battle'||!$('sheet').hidden||bpPaused()||e.ctrlKey||e.metaKey||e.altKey||!(dbAsk||arena.dbOn&&$('acts').querySelector('.dbk')))return;
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(dbAsk)dbAsk('hold');else if(dbQ.length<3)dbQ.push('hold')},true);
{const o=finish;finish=async function(){brHide();try{return await o()}finally{brDress()}}}
/* ---------- in words ---------- */
BM_SAY.death+=' Look for the open key, hold a string with V, and keep C X Z for when it gets bad.';
const brHelp=()=>[
  ['Openings','They cover one key and leave another open. An *open* key gives an AP back, twice a turn, and makes the deathblow stronger. A *covered* key makes it weaker and ends your link. Trainers cover what you leaned on last. Wild ones guess.'],
  ['Hold',`Press *${gpT('V','fight')}* in the middle of a string to keep it for next turn. It costs 1 AP and puts your guard up. A held string lands a quarter harder and cannot be broken. Then 6 AP come out of the reserve, and you can type another. A clean hit shakes it loose. If they hold one, shake it with a deathblow that has the open key in it, or guard.`],
  ['The last string',`Once a fight, with a third of your health left or less: *${['C','X','Z'].map(k=>gpT(k,'fight')).join(' ')}*. It takes up to 20 AP from the reserve, and every one of them counts. Trainers and bosses have one too. They say so a turn before.`],
  ['The beat','Press the next key while the bar under your string is still there, and the blows link. It is a bonus. Nobody needs it to win.']];
const brBold=s=>s.split('*').map((q,i)=>i%2?el('b',q):q);
{const o=cxGuide;cxGuide=function(){const p=o();p.append(el('h3','Deathblow: reading and typing'),...brHelp().map(([t,s])=>el('p',el('b',t+'. '),...brBold(s))));return p}}
{const o=bpMenu;bpMenu=function(page='main',index=0){const r=o(page,index);if(page==='help'&&isDeath()){const h=document.querySelector('.bp-help');if(h){h.classList.add('brhelp');h.append(...brHelp().flatMap(([t,s])=>[el('strong',t),el('p',...brBold(s))]))}}return r}}
