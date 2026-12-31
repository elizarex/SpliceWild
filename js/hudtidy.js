/* The Brawl's guard gauges and hints as small ink plates (they were big canvas lettering), so that nothing covers anything. Prefix ht.
   counterroll.js and fightcraft.js hand their words over when window.htBars / window.htTip exist. S.ht remembers which hints were seen. */
const htRoot=el('div',{id:'ht',hidden:true}),htTop=el('div.ht-top'),htG=[0,1].map(v=>el('div.ht-g',{hidden:true},el('b'),el('span',el('i')))),htMsg=['warn','brk','hint'].map(k=>el('p.ht-p.ht-'+k,{hidden:true}));
htTop.append(...htMsg);htRoot.append(htTop,...htG);document.body.append(htRoot);
let htAt=0,htFight=null,htSeen={},htLay=0;
const htSet=(e,t)=>{if(e.hidden!==!t)e.hidden=!t;if(t&&e.textContent!==t)e.textContent=t};
/* a hint: six seconds in a fight, in the first four fights that show it */
const HT_FIGHTS=4,HT_TIME=6000;
function htTip(t){
  if(!t||!S||!BW)return htSet(htMsg[2],'');
  const k=/COUNTER/.test(t)?'counter':/DUCK/.test(t)?'duck':'';
  if(k){const n=(S.ht=S.ht||{n:{}}).n;let h=htSeen[k];
    if(!h){h=htSeen[k]={t:performance.now(),old:(n[k]||0)>=HT_FIGHTS};n[k]=Math.min(99,(n[k]||0)+1)}
    if(h.old||performance.now()-h.t>HT_TIME)return htSet(htMsg[2],'')}
  htSet(htMsg[2],t)}
function htPlace(){
  for(const v of[0,1]){const p=$('plate'+v),g=htG[v];if(!p)continue;const r=p.getBoundingClientRect();if(!r.width)continue;
    g.style.left=Math.round(r.left)+'px';g.style.top=Math.round(v?r.bottom+8:r.top-30)+'px'}}
function htBars(w,warn,brk){
  const now=performance.now();if(htFight!==w){htFight=w;htSeen={};htLay=0}htAt=now;htRoot.hidden=false;
  if(now-htLay>500){htLay=now;htPlace()}
  for(const f of w.f){const g=htG[f.s],u=clamp(1-(f.gg||0)/100,0,1),a=Math.round(u*100);g.hidden=false;
    if(g.dataset.v!==String(a)){g.dataset.v=a;g.lastChild.firstChild.style.width=a+'%';g.classList.toggle('low',u<.3)}
    const t=f.s?'GUARD':gpT('V','fight')+' GUARD';if(g.firstChild.textContent!==t)g.firstChild.textContent=t}
  htSet(htMsg[0],warn);htSet(htMsg[1],brk)}
window.htBars=htBars;window.htTip=htTip;
setInterval(()=>{if(htRoot.hidden)return;if(!BW||!$('sheet').hidden||performance.now()-htAt>3000||(typeof ST!=='undefined'&&ST.on)||document.querySelector('.bp-pause'))htRoot.hidden=true},250);
/* ---------- saves ---------- */
{const o=cleanSave;cleanSave=function(raw){const d=o(raw),v=raw&&raw.ht&&raw.ht.n,n={};for(const k of['duck','counter'])if(v&&v[k]>0)n[k]=Math.min(99,v[k]|0);d.ht={n};return d}}
