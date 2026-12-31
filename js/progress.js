/* Ribbons and progress. Prefix pg. One page for how far you have got: the eight ribbons, what stands between you and the League,
   and everything else that can be counted. It keeps counting while it is open, and the button in the corner always shows your ribbons.
   Nothing is stored: every number is read from where it already lives. It never says what is still to come in the story. */
const pgW=()=>CT.on&&CT.IW||UN.on&&UN.IW||W,pgT='Ribbons and progress';
const PG=[
  ['rib','Ribbons',()=>[Math.min(NEED,ribN()),NEED],'Any seven of the eight cities open the League.',30],
  ['story','Scenes you have lived through',()=>[SAGA.filter(e=>sgS().done[e.id]).length,SAGA.length],'Not everything happens to everybody.',20],
  ['goal','Goals',()=>[GOALS.filter(g=>S.goals[g[0]]).length,GOALS.length],'Each one pays for itself.',10],
  ['town','Towns and cities',()=>{const T=pgW().towns;return[T.filter(t=>S.visited[t.id]).length,T.length]},'Walk in once and you can travel back.',12],
  ['mark','Landmarks',()=>{const M=pgW().marks;return[M.filter(m=>S.marks&&S.marks[m.id]).length,M.length]},'Look at a view, and it is yours.',8],
  ['seen','Kinds of monster met',()=>[SP.filter((s,i)=>s&&S.seen[i]).length,SP.filter(Boolean).length],'Meeting them counts. So does running away.',8],
  ['own','Kinds you have had',()=>[SP.filter((s,i)=>s&&S.own[i]).length,SP.filter(Boolean).length],'Had, not kept.',12]];
const pgRow=r=>{const[a,b]=r[2]();return[a,Math.max(1,b),clamp(a/Math.max(1,b),0,1)]},pgAll=()=>{let s=0,n=0;for(const r of PG){s+=pgRow(r)[2]*r[4];n+=r[4]}return Math.floor(s/n*100)};
/* the nearest city whose ribbon you do not have */
function pgNext(){
  const w=pgW(),L=w.towns.filter(t=>isCity(t.id)&&!rib().won[t.id]);if(!L.length)return null;const x=CT.on||UN.on?null:S.x,at=t=>x===null?0:Math.hypot(t.x-S.x,t.y-S.y),known=L.filter(t=>S.visited[t.id]),T=(known.length?known:L).slice().sort((a,b)=>known.length?a.lv-b.lv:at(a)-at(b))[0];return T}
const pgWay=t=>{if(CT.on||UN.on)return'';const dx=t.x-S.x,dy=t.y-S.y,d=Math.round(Math.hypot(dx,dy)/10)*10;return d<20?' You are there.':` About ${d} steps ${['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(dy,dx)*4/PI)+8)%8]}.`};
const pgLeague=()=>{const n=ribN(),c=rib().lg.n;return c?`Champion of the Spliceleague${c>1?`, ${c} times over`:''}.`:n>=NEED?'The League is open. The stairs are in the middle of the island.':`${NEED-n} more ribbon${NEED-n===1?'':'s'}, and the League opens its doors.`};
function pgPanel(){
  const w=pgW(),cities=w.towns.filter(t=>isCity(t.id)),extra=w.towns.filter(t=>!isCity(t.id)&&rib().won[t.id]),cell=t=>{const on=!!rib().won[t.id],known=!!S.visited[t.id],L=LEAD[t.id];
    return el('div.pg-r'+(on?'.on':''),{'data-pg-r':t.id},ribbonPic(t.id,on,68),el('div',el('b',on?L.r:known?t.n:'Not found yet'),el('small',on?`${t.n}. From ${L.l}.`:known?`${L.l}${L.t?', '+L.t+' type':''}, around level ${ringBase(t.id)}.`:`A city ${t.lv<14?'not far from home':t.lv<26?'a good walk out':'a long way off'}.`)))};
  const nx=pgNext(),g=nextGoal();
  PG.f=1;openPanel(pgT,'#b8860b',()=>[el('div.pg-top',el('div.pg-all',el('b',{'data-pg':'all'},pgAll()+'%'),el('span','of the island'),el('i.pg-bar',el('i',{'data-pg-w':'all',style:`width:${pgAll()}%`}))),el('div.pg-say',el('p',{'data-pg':'lg'},pgLeague()),el('p.tiny',{'data-pg':'me'},pgMe()))),
    el('div.pg-rib',[...cities,...extra].map(cell)),
    nx||g?el('div.pg-next',nx?el('div',el('h3','Next ribbon'),el('p',(S.visited[nx.id]?`${nx.n}. ${LEAD[nx.id].l} takes entries around level ${ringBase(nx.id)}. Your best is level ${Math.max(0,...S.party.map(c=>c.lv))}.`:'You have not found the next city yet. Follow the road.')+(S.visited[nx.id]?pgWay(nx):''))):null,g?el('div',el('h3','Next goal'),el('p',el('b',tx(g[1])),' ',tx(g[2]))):null):null,
    el('h3','How far you have got'),el('div.pg-list',PG.map(r=>{const[a,b,u]=pgRow(r);return el('div.pg-l',{'data-pg-l':r[0]},el('b',r[1]),el('span.pg-n',`${a} / ${b}`),el('i.pg-bar',el('i',{style:`width:${u*100}%`})),el('small',r[3]))})),
    el('div.row',{style:'margin-top:14px'},el('button',{onclick:goalsPanel},'All the goals'),el('button',{onclick:()=>mapPanel()},'The map'),el('button',{onclick:()=>guidePanel()},'The field guide'))])}
{const o=SKM.fam;SKM.fam=function(...a){const f=PG.f;PG.f=0;return f?['cup','Champions',null,'It counts while you look.']:o.apply(this,a)}}
const pgMe=()=>{const d=1+Math.floor((S.clock||0)/1440);return`Trainer level ${tl().lv}. Day ${d}, ${S.steps.toLocaleString('en-GB')} steps, ${S.coins.toLocaleString('en-GB')} coins, ${S.made.tamed||0} tamed, ${S.made.fused||0} fused.`};
/* live: only what has changed is written again */
function pgLive(){
  const b=$('pgmenu');if(b&&S&&S.party){const t=`${Math.min(ribN(),99)}/${NEED}`;if(b.dataset.n!==t){if(b.dataset.n&&+t.split('/')[0]>+b.dataset.n.split('/')[0]&&!isStill.matches)b.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(1)'}],{duration:700});b.dataset.n=t;b.querySelector('span').textContent=t;b.setAttribute('aria-label',`Ribbons and progress, ${ribN()} of ${NEED} ribbons`)}}
  if($('sheet').hidden||$('ptitle').textContent!==pgT||!S)return;const P_=$('pbody'),put=(k,v)=>{const e=P_.querySelector(`[data-pg="${k}"]`);if(e&&e.textContent!==v)e.textContent=v},a=pgAll();put('all',a+'%');put('lg',pgLeague());put('me',pgMe());const w=P_.querySelector('[data-pg-w=all]');if(w)w.style.width=a+'%';
  for(const r of PG){const e=P_.querySelector(`[data-pg-l="${r[0]}"]`);if(!e)continue;const[x,y,u]=pgRow(r),n=e.querySelector('.pg-n'),t=`${x} / ${y}`;if(n.textContent!==t){n.textContent=t;e.querySelector('.pg-bar i').style.width=u*100+'%'}}
  for(const e of P_.querySelectorAll('[data-pg-r]:not(.on)'))if(rib().won[e.dataset.pgR]){pgPanel();break}}
setInterval(()=>{try{pgLive()}catch(e){}},500);
{const m=$('menu'),b=el('button',{id:'pgmenu',title:pgT,'data-key':'J',onclick:e=>{e.currentTarget.blur();isFree()&&S.party.length&&pgPanel()}},el('i'),el('span','0/7'));m.insertBefore(b,m.children[5]||null)}
addEventListener('keydown',e=>{if(e.key!=='j'&&e.key!=='J'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||gpTyping(e.target)||typeof mode==='undefined'||mode!=='world'||!isFree()||!S||!S.party.length)return;e.preventDefault();pgPanel()});
document.head.append(el('style',`#menu#menu{max-width:calc(100vw - 290px)!important}#menu #pgmenu{--c:#c8960c;--d:#5a3c02}#menu #pgmenu i{display:block;width:15px;height:18px;background:#fff;clip-path:polygon(50% 0,72% 7%,86% 24%,84% 45%,72% 58%,92% 100%,66% 90%,50% 100%,34% 90%,8% 100%,28% 58%,16% 45%,14% 24%,28% 7%)}#menu #pgmenu span{font-variant-numeric:tabular-nums}#menu button:nth-child(7){--c:#5b6078;--d:#23263a}
.pg-top{display:grid;grid-template-columns:minmax(180px,1fr) 2fr;gap:22px;align-items:center;margin-bottom:16px}.pg-all b{font:900 46px/1 var(--slant);color:#ffc23c;margin-right:8px;font-variant-numeric:tabular-nums}.pg-say p{margin:0 0 4px}
.pg-bar{display:block;height:9px;background:#3b3a46;margin-top:7px;clip-path:polygon(4px 0,100% 0,calc(100% - 4px) 100%,0 100%);overflow:hidden}.pg-bar i{display:block;height:100%;background:#ffc23c;transition:width .5s}
.pg-rib{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.pg-r{display:flex;gap:10px;align-items:center;background:#1d1a24;padding:8px 10px;min-width:0}.pg-r.on{background:#3a2f12}.pg-r canvas{flex:none}.pg-r b{display:block;line-height:1.15;overflow-wrap:anywhere}.pg-r small,.pg-l small{display:block;opacity:.8;line-height:1.25;margin-top:2px}.pg-r:not(.on) b{opacity:.85}
.pg-next{display:grid;grid-template-columns:1fr 1fr;gap:22px;margin-top:4px}.pg-top+.pg-rib+.pg-next h3{margin-top:16px}.pg-next p{margin:0}.pg-list{display:grid;grid-template-columns:1fr 1fr;gap:10px 22px}.pg-l{display:grid;grid-template-columns:1fr auto;column-gap:10px}.pg-l .pg-bar,.pg-l small{grid-column:1/3}.pg-n{font-weight:800;font-variant-numeric:tabular-nums}
@media (max-width:1180px){#menu#menu{max-width:calc(100vw - 250px);gap:5px}#menu#menu button{padding-left:8px;font-size:13.5px}#menu#menu button::before{margin-right:-2px}}@media (max-width:1100px){.pg-rib{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (prefers-reduced-motion:reduce){.pg-bar i{transition:none}}`));
