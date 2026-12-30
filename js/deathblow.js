/* Deathblows. Z, X and C are light, medium and heavy and cost 1, 2 and 3 AP. Every attack a monster knows is hidden at the end
   of a short string of them. Finish the string and the picture stops for a second. What you do not spend goes into a reserve,
   and a full reserve buys several deathblows in a row.
   The rules (first half) know nothing about the screen, like battle.js. */
const DB_COST={z:1,x:2,c:3},DB_MAX=9,DB_BANK=28,DB_K={z:.08,x:.17,c:.27};
const apBase=c=>Math.min(DB_MAX,5+Math.floor(c.lv/10));
function dbCost(s){let n=0;for(const k of s)n+=DB_COST[k];return n}
/* every string of light and medium that costs n, closed with a heavy */
function dbStrings(cost){const out=[],go=(s,left)=>{if(!left){if(s)out.push(s+'c');return}go(s+'z',left-1);if(left>1)go(s+'x',left-2)};if(cost>3)go('',cost-3);return out}
const dbMemo=new WeakMap();
/* a monster's deathblows: one string per attack, never two the same, dearer attacks cost more, and never more than it has AP for */
function dbList(c){
  const key=c.lv+'|'+c.mv.map(m=>m.n+m.p).join(),old=dbMemo.get(c);if(old&&old.key===key)return old.L;const cap=apBase(c),used=new Set(),L=[];
  c.mv.map((m,i)=>[m,i]).filter(q=>q[0].p>0).sort((a,b)=>a[0].p-b[0].p||a[1]-b[1]).forEach(([m,i])=>{let want=Math.min(cap,m.p<=45?4:m.p<=62?5:m.p<=80?6:m.p<=98?7:8),s=null;
    for(let d=0;d<9&&!s;d++)for(const w of d?[want+d,want-d]:[want]){if(w<4||w>cap)continue;s=makeRng('blow'+m.n).shuffle(dbStrings(w)).find(q=>!used.has(q));if(s)break}
    if(!s)s=['zzx','xzx','zx'].find(q=>!used.has(q));if(s){used.add(s);L.push({i,m,s,cost:dbCost(s)})}});
  L.sort((a,b)=>a.i-b.i);dbMemo.set(c,{key,L});return L;
}
/* the longest string the inputs end with */
const dbMatch=(c,seq)=>dbList(c).filter(d=>seq.endsWith(d.s)).sort((a,b)=>b.s.length-a.s.length)[0]||null;
Object.assign(Battle.prototype,{
  dbReset(side){const A=this.a(side);A.ap=apBase(A.c)+this.dbEdge(side)},
  /* quicker on its feet: one more AP, two if it is much quicker */
  dbEdge(side){const q=eff(this.a(side),'spd')/Math.max(1,eff(this.a(1-side),'spd'));return q>1.5?2:q>1.08?1:0},
  dbSave(side,n){const A=this.a(side);A.rs=Math.min(DB_BANK,(A.rs||0)+n);this.e('ap',{side,ap:A.ap||0,rs:A.rs})},
  /* one string of inputs, one key at a time */
  *dbChain(side){
    const A=this.a(side),r=this.rng;if(A.status==='shock'&&r.chance(.25)){this.e('status',{side,s:'shock'});this.msg(`${nameOf(A.c)} is locked up by the shock!`);return}
    if(A.status==='chill'&&r.chance(.15)){this.e('status',{side,s:'chill'});this.msg(`${nameOf(A.c)} is too cold to move!`);return}
    this.dbReset(side);/* openings, Hold and the last string live in js/bloodrush.js */const br=typeof brRules==='function'&&brRules(this);let seq=br?brTake(this,side):'',held=!!seq,run=held,hit=null,first=true,link=0,n=0;const D=this.a(1-side),unit=[typesOf(A.c)[0]];
    const startHp=D.c.hp;let cover=D.guard?.45:1;
    for(;;){
    while(seq.length<DB_MAX&&A.ap>0&&A.c.hp>0&&D.c.hp>0){
      const q=yield{kind:'chain',side,ap:A.ap,rs:A.rs||0,seq,first,held};first=false;if(!q||q.k==='end')break;if(br&&q.k==='hold'){if(brKeep(this,side,seq))break;continue}const cost=DB_COST[q.k];if(!cost||cost>A.ap)continue;/* keep the rhythm and every blow lands harder than the last */link=q.link?Math.min(5,link+1):0;
      const safe=run||br&&brSafe(this,side,seq+q.k);if(seq&&D.c.hp<startHp&&this.qtBreak&&!safe&&(yield*this.qtBreak(side)))break;
      A.ap-=cost;seq+=q.k;n++;const m={n:'Strike',p:50,t:unit,fx:[],d:'slam',acc:100,c:0};let d=this.raw(A,D,m).d*DB_K[q.k]*r.range(.92,1.08)*(1+.07*link);if(n===1&&this.qtGuard)cover=this.qtGuard(side,m,{},false);d*=cover;const crit=r.chance(.05+(swordOf(A).crit||0));if(crit)d*=1.5;const mark=br?brTouch(this,side,q.k):'';if(mark==='cov'){d*=.5;link=0}
      this.e('blow',{side,key:q.k,link,n:seq.length,seq,crit,ap:A.ap,mark});this.hurt(1-side,d,'chain');D.hitT=this.turn;A.sp=Math.min(100,A.sp+2+cost*2);this.e('sp',{side,sp:A.sp});if(D.c.hp<=0)break;
      hit=br?brMatch(this,side,seq):dbMatch(A.c,seq);
      if(hit){if(D.c.hp<startHp&&this.qtBreak&&!safe&&(yield*this.qtBreak(side)))hit=null;break}
    }
    if(!seq||held&&!n&&A.brH===''){if(seq)A.brH=seq;this.dbSave(side,A.ap);this.e('chainEnd',{side});return}
    if(hit&&D.c.hp>0){A.sp=Math.min(100,A.sp+14);hit.m.x=(hit.m.x||0)+2;this.e('deathblow',{side,m:hit.m,seq,held,last:!!hit.last});yield*this.useMove(side,hit.m,{free:1,death:1,s:hit.s,last:hit.last,k:.88*(held?1.25:1)*(1+.04*link)*(1+.05*(mastery(hit.m)-1))})
      /* a held string runs on, and opens the reserve */if(run&&A.c.hp>0&&D.c.hp>0&&!this.over){if(held)brPour(this,side);if(A.ap<1)break;held=false;hit=null;seq='';link=0;first=true;continue}}
    break}
    const left=A.ap;A.ap=0;if(left>0&&A.c.hp>0)this.dbSave(side,left);this.e('chainEnd',{side});
  },
  /* cash in the reserve */
  *dbCombo(side,list){
    const A=this.a(side),D=this.a(1-side),L=dbList(A.c);let n=0;
    const startHp=D.c.hp;
    for(const i of list){const d=L.find(q=>q.i===i);if(!d||d.cost>(A.rs||0)||D.c.hp<=0||A.c.hp<=0)continue;
      if(n&&D.c.hp<startHp&&this.qtBreak&&(yield*this.qtBreak(side)))break;
      A.rs-=d.cost;n++;this.e('ap',{side,ap:0,rs:A.rs});this.e('deathblow',{side,m:d.m,seq:d.s,n});yield*this.useMove(side,d.m,{free:1,death:1,s:d.s,k:.76+.05*n})}
    if(n>1)this.msg(`${n} deathblows in a row!`);this.e('chainEnd',{side});
  }
});

/* ---------- screen ---------- */
const bmode=opt=>opt?.spectate?'classic':['death','brawl'].includes(S&&S.bmode)?S.bmode:'classic';
const isDeath=()=>!!B&&B.mode==='death';
const DBKEY={z:'Z',x:'X',c:'C'};
const dbSeqEl=(s,done=0)=>el('span.dseq',[...s].map((k,i)=>el('i.k'+k+(i<done?'.hot':''),DBKEY[k])));
let dbAsk=null,dbQ=[];
/* how far along each deathblow the inputs so far are */
const dbProg=(s,seq)=>{for(let n=Math.min(s.length,seq.length);n>0;n--)if(seq.endsWith(s.slice(0,n)))return n;return 0};
function dbPanel(seq,ap,live){
  const A=B.b.a(0),L=dbList(A.c),cap=Math.max(ap,apBase(A.c)+B.b.dbEdge(0)),sup=A.c.mv.map((m,i)=>[m,i]).filter(q=>!q[0].p);
  const pips=el('div.apb',el('b','AP'),[...Array(cap)].map((_,i)=>el('i'+(i<ap?'.on':''))),el('span.res',{title:'Saved AP. Spend it on a combo.'},`Reserve ${A.rs||0}/${DB_BANK}`),el('span.typed',seq?dbSeqEl(seq,seq.length):live?'Z  X  C':''));
  const rows=el('div.dbl',L.map(d=>{const n=live?dbProg(d.s,seq):0,off=d.cost-dbCost(d.s.slice(0,n))>ap;return el('div.dbr'+(n?'.go':'')+(off?'.off':'.can'),{style:`--a:${TYPES[d.m.t[0]].c}`},dbSeqEl(d.s,n),el('b',d.m.n),el('small',`${d.m.t.join(' + ')} · power ${d.m.p} · ${d.cost} AP`))}));
  return{pips,rows,sup,L,A};
}
function dbMenu(){
  const b=B.b,kept=b.a(0).brH||'',{pips,rows,sup,L,A}=dbPanel(kept,apBase(b.a(0).c)+b.dbEdge(0),!!kept);const can=!B.opt.trainer&&!B.opt.story,court=B.opt.queen&&b.s[1].i<b.s[1].team.length-1,low=Math.min(...L.map(d=>d.cost)),start=k=>{dbQ=k?[k]:[];go({a:'chain'})};
  $('acts').replaceChildren(pips,rows,sup.length?el('div.moves.sup',sup.map(([m,i])=>moveCard(m,{off:A.en<costOf(A,m),cost:costOf(A,m),on:()=>go({a:'move',i})}))):'',
    el('div.cmds',[['z','Light Z'],['x','Medium X'],['c','Heavy C']].map(([k,t])=>el('button.sun.db'+k,{onclick:()=>start(k)},t)),(A.rs||0)>=low?el('button.coral.dbgo',{onclick:dbComboMenu},`Combo ${A.rs}`):null,A.sp>=100&&!A.aw?el('button.coral',{onclick:doAwaken},'Awaken'):null,
      el('button',{onclick:()=>go({a:'guard'}),title:'Halves the next hit, restores 4 energy and saves 3 AP'},'Guard'),can?el('button.teal',{onclick:ringMenu,disabled:!!court},'Throw ring'):null,el('button',{onclick:()=>swapMenu(false),disabled:b.alive(0).length<2},'Change'),el('button',{onclick:itemMenu},'Bag'),can?el('button',{onclick:()=>go({a:'run'})},'Run'):null));
}
function dbComboMenu(){
  const A=B.b.a(0),L=dbList(A.c),pick=[];const re=()=>{const left=A.rs-pick.reduce((s,i)=>s+L.find(d=>d.i===i).cost,0);line(pick.length?`${pick.map(i=>L.find(d=>d.i===i).m.n).join(', then ')}. ${left} AP left in reserve.`:'Which deathblows, in what order?');
    $('acts').replaceChildren(el('div.moves',L.map(d=>el('button.dbr',{disabled:d.cost>left||pick.length>=6,style:`--a:${TYPES[d.m.t[0]].c}`,onclick:()=>{pick.push(d.i);snd('tap');re()}},dbSeqEl(d.s,0),el('b',d.m.n),el('small',`${d.cost} AP${pick.filter(i=>i===d.i).length?` · ×${pick.filter(i=>i===d.i).length}`:''}`)))),
      el('div.cmds',el('button.coral.dbgo',{disabled:!pick.length,onclick:()=>go({a:'combo',list:pick.slice()})},'Unleash'),pick.length?el('button',{onclick:()=>{pick.pop();re()}},'Undo'):null,el('button',{onclick:menuBack},'Back')))};re();
}
/* wait for the next key of the string. Keys pressed while a blow is still landing are kept */
async function dbInput(q){
  const A=B.b.a(0),far=axeOf(0);
  if(q.first){arena.real=1;arena.dbn=0;const R=rigOf(0);if(R)R.next=R.t+99;crew(0,'point',800);
    cut('blows',1,{dim:.85});if(far){;act(0,swordOf(A).fam?'aim':'strum',1200)}else{const end=reachOf(0),st=axes(0).l*.4;cam.blur=.3;act(0,'pounce',420);snd('dash');slide(0,st);tween(170,u=>{const e=1-(1-u)**2;slide(0,st+(end-st)*e,Math.sin(u*3.14)*.3)},1)}}
  const{pips,rows}=dbPanel(q.seq,q.ap,1);line(q.first?'Light, medium, heavy. Keep the rhythm to link them.':q.ap?`${q.ap} AP left.`:'');
  const give=k=>{if(dbAsk)dbAsk(k)};
  $('acts').replaceChildren(pips,rows,el('div.cmds.dbk',[['z','Light Z'],['x','Medium X'],['c','Heavy C']].map(([k,t])=>el('button.sun.db'+k,{disabled:DB_COST[k]>q.ap,onclick:()=>give(k)},t)),el('button',{onclick:()=>give('end')},'Finish')));cam.beat=1;
  if(S.timing==='auto'&&!dbQ.length){const cap=q.ap+dbCost(q.seq),T=dbList(A.c).filter(d=>d.cost-dbCost(d.s.slice(0,dbProg(d.s,q.seq)))<=q.ap).sort((a,b)=>typeof brAuto==='function'?brAuto(b)-brAuto(a):b.cost-a.cost)[0];if(T)dbQ.push(T.s[dbProg(T.s,q.seq)]);else dbQ.push('end');await wait(110)}
  const link=t=>!q.first&&(S.timing==='auto'||t-(arena.dbHit||0)<(relaxed_()?620:400));while(dbQ.length){const k=dbQ.shift();if(k==='end'||k==='hold'&&q.seq||DB_COST[k]<=q.ap)return{k,link:link(bpNow())};snd('miss')}
  return new Promise(res=>{dbAsk=k=>{if(k!=='end'&&!(k==='hold'?q.seq:DB_COST[k]<=q.ap)){snd('miss');line(k==='hold'?'Nothing to hold yet. Type something first.':'Not enough AP for that.');return}dbAsk=null;if(typeof brPress==='function')brPress(k);res({k,link:link(bpNow())})}});
}
/* Z X C belong to this system while it is on, and nothing else may have them */
addEventListener('keydown',e=>{
  if(defAsk||!isDeath()||mode!=='battle'||!$('sheet').hidden||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase(),A=$('acts');
  if(dbAsk||arena.dbOn){if(k in DB_COST){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(dbAsk)dbAsk(k);else if(dbQ.length<3){dbQ.push(k);if(typeof brPress==='function')brPress(k)}}else if(k==='enter'||k===' '){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&dbAsk)dbAsk('end')}return}
  if(B.wait&&k in DB_COST){const b=A.querySelector('.db'+k);e.stopImmediatePropagation();if(b&&!e.repeat){e.preventDefault();b.click()}}
},true);
/* what a blow looks like. It lands on the key, and the next key can be pressed at once */
async function dbBlow(e){
  const s=e.side,w='zxc'.indexOf(e.key),P=arena.pose[1-s],m={n:'Strike',p:50,t:[typesOf(actor(s).c)[0]],fx:[],d:'slam',acc:100,c:0},heavy=w===2,f=arena.mon[s]&&arena.mon[s].m.userData.f.torso;arena.combo=1;arena.hits=e.n;arena.hitN=DB_MAX;
  if(axeOf(s)&&swordOf(B.b.a(s)).fam){await armBeat(m,1,heavy?3:e.n,heavy?3:99,heavy)}
  else if(axeOf(s))await noteShot(m,e.n,heavy?3:e.n,heavy?3:99,heavy);
  else{const set=(STRIKES[f]||STRIKES.biped),want=[['jab','cross','bite','pounce'],['kick','uppercut','headbutt','tailwhip'],['overhead','slam','spin','coil']][w];if(!armed(s))arena.clipNext=want.filter(k=>set.includes(k))[e.n%2]||want.find(k=>set.includes(k))||set[w%set.length];await jab(s,m,e.n,false,heavy?3:w+1,heavy?3:5);arena.clipNext=null}
  arena.dbHit=bpNow();if(e.crit)callOut(1-s,'CRITICAL','#fff04a');else if(e.link>1)callOut(s,'LINK ×'+e.link,'#8cf4ff');
}
/* ---------- one second of silence, more or less ---------- */
const dbGhosts=[];
/* a coloured copy of the fighter as it is right now, left behind to fade */
function afterImage(s,col,life=.6,off=[0,0,0]){
  const M=arena.mon[s];if(!M||isStill.matches)return;const src=M.g.children[0],g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:new THREE.Color(...col.map(v=>Math.min(1,v))),transparent:true,opacity:.2,depthWrite:false,blending:THREE.AdditiveBlending});src.updateWorldMatrix(true,true);
  const whole=M.m&&M.m.userData.body;src.traverse(o=>{if((o.isMesh||o.geometry)&&o!==whole&&o.visible&&!(o.userData&&(o.userData.aura||o.userData.cast))){const q=new THREE.Mesh(o.geometry,mat);q.matrixAutoUpdate=false;q.matrix.copy(o.matrixWorld);g.add(q)}});g.position.set(...off);stage.scene.add(g);dbGhosts.push({g,mat,l:life,d:life,v:off});if(dbGhosts.length>6)dbDrop(0);
}
function dbDrop(i){const q=dbGhosts[i];if(q.g.parent)q.g.parent.remove(q.g);q.mat.dispose();dbGhosts.splice(i,1)}
function ghostTick(dt){for(let i=dbGhosts.length-1;i>=0;i--){const q=dbGhosts[i];q.l-=dt;if(q.l<=0||!arena.on){dbDrop(i);continue}q.mat.opacity=.2*(q.l/q.d)**1.4;q.g.position.x+=q.v[0]*dt*1.5;q.g.position.z+=q.v[2]*dt*1.5}}
SHOT.death=(s,t)=>{const{a,u,n}=axes(s),h=topOf(s),P=arena.pose[s],x=a.x+(P.x||0),z=a.z+(P.z||0),e=1-(1-Math.min(1,t/1.0))**3,r=(5.6-3.0*e)*Math.max(.85,h/1.6),q=-.55+.8*e;return{p:[x+(u[0]*Math.cos(q)+n[0]*Math.sin(q+.9))*r,.55+h*(.2+.32*e),z+(u[1]*Math.cos(q)+n[1]*Math.sin(q+.9))*r],l:[x,h*(.52+.2*e)+(P.y||0),z],f:44-9*e}};
/* side on and well back, with the lower third left for the panel */
SHOT.blows=(s,t)=>{const q=SHOT.duel(s,t),G=Math.max(topOf(0),topOf(1));const k=1.3*Math.max(1,G/1.5);q.p=[q.l[0]+(q.p[0]-q.l[0])*k,q.p[1]+.1,q.l[2]+(q.p[2]-q.l[2])*k];q.l=[q.l[0],G*.5+.5,q.l[2]];return q};
async function dbZoom(s,m,short){
  const c1=tcol(m.t[0]),c2=tcol(m.t[1]||m.t[0]),{u}=axes(s);arena.stop=0;$('acts').replaceChildren();line(short&&s?`${nameOf(actor(s).c)} winds up!`:`${nameOf(actor(s).c)} finds the opening!`);cam.beat=0;cut('death',s,{again:1,dim:.22,tint:mixc([.7,.6,1],c1,.6)});snd('timp');snd(isBD(m)?'inflate':m.d==='beam'?'gain':'charge',0);cry(actor(s).c,'angry');arena.rear=isBD(m)?s:null;act(s,isBD(m)?'backup':'powerup',isBD(m)?3000:1050);arena.lines=.9;arena.db={s,n:m.n,t0:bpNow(),c:c1};const M=arena.mon[s];ring(s,c1,true);
  let k=0;await tween(short?480:760,q=>{if(q*7>k){k++;const d=(k%2?1:-1)*(.28+k*.13);afterImage(s,k%2?c1:c2,.5,[u[0]*d,0,u[1]*d]);if(k===5)snd('snap')}const P=arena.pose[s];P.flash=.12+.2*Math.max(0,Math.sin(q*22))},1);
  arena.pose[s].flash=0;/* a shot is fired from its own mark, where the next camera is looking */if(!isMelee(s,m))home(s);arena.punch=1.1;snd('power');arena.db=null;while(dbGhosts.length)dbDrop(0);dim(1);
}
/* the name, set large, under the zoom */
function dbTitle(){const q=arena.db;if(!q)return;const u=clamp01((bpNow()-q.t0)/180),w0=lowW;X.save();X.font='italic 700 26px "Chakra Petch","Arial Narrow",sans-serif';X.textAlign='left';const s=q.n.toUpperCase(),w=X.measureText(s).width,x=Math.round(w0/2-w/2+(1-u)*(q.s?90:-90)),y=Math.round(lowH*.7);X.globalAlpha=u;X.fillStyle='rgba(8,4,20,.72)';X.beginPath();X.moveTo(x-34,y-26);X.lineTo(x+w+46,y-26);X.lineTo(x+w+30,y+10);X.lineTo(x-50,y+10);X.fill();X.fillStyle=css3(q.c);X.fillRect(x-46,y+10,(w+76)*u,3);X.fillStyle='#0b0820';for(const[a,b]of[[-2,0],[2,0],[0,-2],[0,2],[2,2]])X.fillText(s,x+a,y+b);X.fillStyle='#fff';X.fillText(s,x,y);X.restore()}
