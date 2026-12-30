/* What the new HUD needs that a stylesheet cannot do: the arc round the portrait, the lit row in the command list,
   the pills that slide in from the right, and the team down the right-hand side while you walk. */
const HK_NS='http://www.w3.org/2000/svg';
const hkSvg=(cls,vb,html)=>{const s=document.createElementNS(HK_NS,'svg');s.setAttribute('viewBox',vb);s.setAttribute('class',cls);s.setAttribute('aria-hidden','true');s.innerHTML=html;return s};
const HK_ARC='M16.800 111.700A84 84 0 1 1 171.200 144.500';
/* one set of colours for every arc on the page */
document.body.append(hkSvg('hkdefs','0 0 1 1',[['g','#b6ff7a','#35c321','#0a6312'],['m','#fff09a','#ffab17','#8f4a02'],['l','#ffb3a4','#f0302c','#720610'],['s','#e4fbff','#3fc8f5','#0b5a9c']].map(([k,a,b,c])=>`<linearGradient id="hk-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".3" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')));
const hkArc=()=>hkSvg('hkarc','0 0 200 200',`<circle class="rim" cx="100" cy="100" r="96"/><circle class="disc" cx="100" cy="100" r="72"/><path class="edge" d="${HK_ARC}"/><path class="bed" d="${HK_ARC}"/><path class="lag" pathLength="100" d="${HK_ARC}"/><path class="hp" pathLength="100" d="${HK_ARC}"/><path class="sh" pathLength="100" d="${HK_ARC}"/><path class="gloss" d="M22 108A78.500 78.500 0 0 1 158 47"/>`);
const HK_SPARK='<path d="M12 0c1.300 7.500 3.200 9.700 12 12-8.800 2.300-10.700 4.500-12 12-1.300-7.500-3.200-9.700-12-12C8.800 9.700 10.700 7.500 12 0z"/>';

/* ---------- battle plates ---------- */
const hkLow=f=>f<.25?'low':f<.5?'mid':'';
function hkHp(s,f){const p=$('plate'+s);p.style.setProperty('--hp',f.toFixed(4));p.dataset.hp=hkLow(f)}
{const o=tickHp;tickHp=function(s){o(s);hkHp(s,clamp01((arena.pose[s].hpv??actor(s).c.hp)/maxHp(actor(s).c)))}}
{const o=plate;plate=function(s){
  o(s);const p=$('plate'+s),a=arena.pose[s],b=actor(s),c=b.c;hkHp(s,clamp01((a.hpv??c.hp)/maxHp(c)));p.style.setProperty('--sh',clamp((a.sh||0)/maxHp(c),0,1));p.classList.toggle('aw',!!b.aw);
  if(s)return;const q=p.querySelector('.pips');q.dataset.n=q.querySelectorAll('.on').length;p.append(hkArc());hkBench(p)}}
/* small round portraits. The picture is painted once, in a quiet moment, and shared with the battle plates */
function hkFace(e,c){
  const k=monBuild(c).key+dread(),set=u=>e.style.setProperty('--face',`url(${u})`);if(plateFace.has(k))return set(plateFace.get(k));
  hkFace.q=(hkFace.q||Promise.resolve()).then(()=>wait(90)).then(()=>{if(!e.isConnected)return;if(!plateFace.has(k)){const v=document.createElement('canvas');v.width=v.height=176;v.getContext('2d').drawImage(monFace(c),0,0,176,176);plateFace.set(k,v.toDataURL('image/jpeg',.86))}set(plateFace.get(k))}).catch(()=>{})}
function hkMini(c,tag='span'){const f=clamp01(c.hp/maxHp(c)),e=el(tag+'.hkm'+(hkLow(f)?'.'+hkLow(f):'')+(c.hp<=0?'.out':''),{title:`${nameOf(c)}, level ${c.lv}, ${Math.ceil(c.hp)} of ${maxHp(c)}`,style:`--hp:${f}`});return e}
function hkBench(p){const T=B.b.s[0];if(T.team.length<2||B.opt.spectate)return;const w=el('div.hkbench');p.append(w);T.team.forEach((t,i)=>{if(i===T.i)return;const m=hkMini(t.c);w.append(m);hkFace(m,t.c)})}

/* ---------- the command list ---------- */
const hkTip=el('p',{id:'hktip',hidden:true});$('cmd').append(hkTip);
const HK_B='.moves>button,.cmds button,.ix-orders button',hkRows=()=>[...$('acts').querySelectorAll(HK_B)].filter(b=>!b.disabled&&b.offsetParent!==null);
/* hkX: the column up and down keep to. hkAt: when this list came up. hkPt: where the mouse last really was. hkMem: the row last used in a list */
let hkX=null,hkAt=0,hkPt='',hkMem={};
const hkKey=b=>b.closest('.moves')?'m'+[...$('acts').querySelectorAll('.moves>button')].indexOf(b):b.textContent.trim().split(/[ :]/)[0];
const HK_SAY={guard:'Halves the next hit and gives energy back.',throw:'Try to seal it in a ring. Easier when it is worn down.',swap:'Send in somebody else from the team.',change:'Send in somebody else from the team.',bag:'Use something you are carrying.',run:'Leave the fight.',back:'Back to the list.',awaken:'Spend a full spirit bar and fight awakened for three turns.',speed:'How fast the fight plays.',light:'A light blow. 1 AP.',medium:'A medium blow. 2 AP.',heavy:'A heavy blow. 3 AP.',combo:'Spend the reserve on several deathblows in a row.',finish:'Stop here and save the AP you have left.',unleash:'Let them go, in that order.',undo:'Take the last one off.',queen:'Beat the court first.',resume:'Back to the fight.'};
function hkSel(b){
  const A=$('acts');/* one arrow only: it leaves the last row when it moves on */for(const q of A.querySelectorAll('.hkpt'))if(q.parentNode!==b)q.remove();for(const q of A.querySelectorAll('.cur'))if(q!==b)q.classList.remove('cur');if(!b){hkTip.hidden=true;return}b.classList.add('cur');
  if(!b.querySelector('.hkpt'))b.append(el('i.hkpt',{'aria-hidden':'true'}));
  const t=b.closest('.moves')?[...b.querySelectorAll('small')].map(x=>x.textContent).filter(x=>!/^(Strong|Weak) here$/.test(x)).join('. '):b.closest('.ix-orders')&&b.textContent.trim()!=='Back'?b.title:b.title||HK_SAY[b.textContent.trim().split(/[ :]/)[0].toLowerCase()]||'';hkTip.textContent=t;hkTip.hidden=!t}
function hkDress(){
  const A=$('acts'),has_=q=>!!A.querySelector(q);if(!A.childElementCount){hkTip.hidden=true;delete A.dataset.h;return}
  hkAt=performance.now();hkX=null;
  A.dataset.h=has_('.ringpick')?'Pick a ring':has_('.ix-orders')?'Team-mates':has_('.dbk')?'Strike':has_(':scope>.moves>.dbr')?'Line up':has_('.mv')||has_('.dbl')?'Your move':has_(':scope>.moves canvas')?'Who is next':has_(':scope>p.tiny')?'Paused':'Bag';
  A.classList.toggle('hkpause',A.dataset.h==='Paused');
  if(has_('.beat')||has_('.seal')||has_('.bwh')||has_('.dbk')||A.classList.contains('hkpause')){hkTip.hidden=true;return}
  const R=hkRows(),k=B&&hkMem.B===B&&hkMem.id===B.b.a(0).c.id?hkMem[A.dataset.h]:null;hkSel(k&&R.find(b=>hkKey(b)===k)||R[0])}
new MutationObserver(hkDress).observe($('acts'),{childList:true});
const hkPoint=e=>{const b=e.target.closest&&e.target.closest(HK_B);if(b&&$('acts').contains(b)&&!b.disabled&&!b.closest('.dbk')&&!b.classList.contains('cur')){const t=document.activeElement;if(t&&t!==b&&$('acts').contains(t))t.blur();hkX=null;hkSel(b)}};
$('acts').addEventListener('focusin',hkPoint);
/* a list that opens under a mouse at rest does not take the cursor away from the keys */
$('acts').addEventListener('pointerover',e=>{if(!$('acts').classList.contains('keys')||e.clientX+','+e.clientY!==hkPt)hkPoint(e)});
addEventListener('pointermove',e=>{const at=e.clientX+','+e.clientY,A=$('acts');if(at===hkPt)return;hkPt=at;if(A.classList.contains('keys')){A.classList.remove('keys');hkPoint(e)}});
$('acts').addEventListener('click',e=>{const b=e.target.closest(HK_B),h=$('acts').dataset.h;if(!b||!B||!/^(Your move|Line up)$/.test(h))return;const id=B.b.a(0).c.id;if(hkMem.B!==B||hkMem.id!==id)hkMem={B,id};hkMem[h]=hkKey(b)},true);
/* the arrows go where they point: up and down by row, keeping the column, left and right along the row. Both wrap */
function hkGo(key){
  const R=hkRows();if(!R.length)return;const c=R.find(b=>b.classList.contains('cur'))||R[0],q=new Map(R.map(b=>[b,b.getBoundingClientRect()])),p=q.get(c),my=r=>r.top+r.height/2,d=/Down|Right/.test(key)?1:-1;let n;
  if(/Left|Right/.test(key)){hkX=null;const row=R.filter(b=>Math.abs(my(q.get(b))-my(p))<12).sort((a,b)=>q.get(a).left-q.get(b).left);n=row[(row.indexOf(c)+d+row.length)%row.length]}
  else{if(hkX===null)hkX=p.left;const off=b=>(my(q.get(b))-my(p))*d,on=R.filter(b=>off(b)>=12),L=on.length?on:R.filter(b=>off(b)<=-12),m=Math.min(...L.map(off));n=L.filter(b=>off(b)-m<12).sort((a,b)=>Math.abs(q.get(a).left-hkX)-Math.abs(q.get(b).left-hkX))[0]||c}
  $('acts').classList.add('keys');hkSel(n);n.focus({focusVisible:true})}
/* Enter or Space picks the lit row, whether or not it has the focus. Not in the first moment, for those who are still tapping */
addEventListener('keydown',e=>{
  if(mode!=='battle'||!B||!B.wait||BW||!$('sheet').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^Arrow(Up|Down|Left|Right)$/.test(e.key)){if(hkRows().length){e.preventDefault();hkGo(e.key)}return}
  if(e.key!=='Enter'&&e.key!==' ')return;
  const c=hkRows().find(b=>b.classList.contains('cur')),t=document.activeElement;if(!c||t===c||t&&t.matches('button,input')&&!$('acts').contains(t))return;
  e.preventDefault();if(!e.repeat&&performance.now()-hkAt>300)c.click()});

/* ---------- pills ---------- */
const HK_KIND=[[/reached level|level \d+!/i,'gold','Level up'],[/learned|worked out|teaches|new move|knows? .* now/i,'blue','New move'],[/sealed|tamed|hatch|joins? (you|the team)|leads the team|heart/i,'green','Team'],
  [/^(not |no |nobody|nothing|you (need|have no|cannot|can't|are out)|out of|that (code|does)|slow down|your team is worn|they noticed|beat the)|does not work|already knows|not enough/i,'red','Hold on'],[/coins|found|won |in your bag|gives? you|paid|ribbon|medal|record|best/i,'orange','Got it'],[/saved|copied|photo|sound|camera/i,'cyan','Done']];
function hkPill(s,ms=3200){
  const t=s instanceof Node?s.textContent:String(s),[,k,h]=HK_KIND.find(q=>q[0].test(t))||[0,'violet','News'];let who='',body=s;
  const m=typeof s==='string'&&/^(.{2,16}?) ((?:reached level|learned|worked out|leads|feels|wandered|already knows|has \d+ heart).*)$/.exec(s);if(m){who=m[1];body=m[2][0].toUpperCase()+m[2].slice(1)}
  const d=el('div.hkp',{'data-k':k},hkSvg('hksp','0 0 24 24',HK_SPARK),el('b',h),el('em',who),el('p',body)),T=$('toasts');T.append(d);while(T.children.length>4)T.firstChild.remove();setTimeout(()=>{d.classList.add('bye');setTimeout(()=>d.remove(),isStill.matches?0:200)},ms);return d}
toast=function(s,ms){hkPill(s,ms)};
/* the turn-based fights only say these things in the message line, so they get a pill as well */
new MutationObserver(()=>{const t=$('line').textContent;if(mode==='battle'&&B&&!B.opt.spectate&&/ (reached level \d+|learned .+)!$|soul is sealed in the ring/.test(t))hkPill(t,3600)}).observe($('line'),{childList:true});

/* ---------- walking about: the team on the right ---------- */
const hkTeam=el('button',{id:'hkteam',title:'Your team (T)','aria-label':'Your team',onclick:e=>{e.currentTarget.blur();if(isFree())teamPanel()}});$('hud').append(hkTeam);let hkSig='';
function hkStrip(){
  if(!S||!W||!S.party)return;const sig=S.party.map(c=>[c.id,c.lv,Math.ceil(c.hp),maxHp(c),nameOf(c)].join()).join('|')+dread();hkTeam.hidden=!S.party.length;if(sig===hkSig)return;hkSig=sig;const L=S.party[0];if(!L)return;
  const big=el('span.hkbig',hkArc()),f=clamp01(L.hp/maxHp(L));big.style.setProperty('--hp',f);big.dataset.hp=hkLow(f);
  hkTeam.replaceChildren(el('span.hkbench',S.party.slice(1).map(c=>{const m=hkMini(c);setTimeout(()=>hkFace(m,c),0);return m})),el('span.hkn',el('b',nameOf(L)),el('i','Lv '+L.lv)),big);hkFace(big,L)}
{const o=hud;hud=function(){o();hkStrip()}}
for(const b of $('menu').children){const k={team:'T',bag:'B',guide:'G',map:'M',snap:'P'}[b.textContent.trim().toLowerCase()];if(k)b.dataset.key=k}
/* while the list is up the camera comes round behind your own monster's shoulder: yours close and large beside the list, theirs facing you across the field */
{const o=SHOT.wide;let k=0,last=0;SHOT.wide=(s,t)=>{const q=o(s,t),n=bpNow(),dt=Math.min(.05,(n-last)/1000);last=n;const on=!BW&&B&&!!$('acts').dataset.h&&!$('cmd').classList.contains('bwc')&&innerWidth>innerHeight;k+=((on?1:0)-k)*Math.min(1,dt*(isStill.matches?60:5));if(k<.004)return q;
  const h0=Math.max(1.1,topOf(0)),h1=Math.max(1,topOf(1)),e=k*k*(3-2*k),w=isStill.matches?0:Math.sin(t*.35)*.22,r=3.3+h0*1.15,p=[-3.9-r*.72,.95+h0*.5,.35+r*.86+w],l=[-.35,.5+h0*.22+h1*.3,-.75+w*.3],mx=(a,b)=>a.map((v,i)=>v+(b[i]-v)*e);return{p:mx(q.p,p),l:mx(q.l,l),f:q.f+(43-q.f)*e}}}
