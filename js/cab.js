/* The arcade cabinet: how every menu arrives and leaves (js side of cab.css). Prefix cb.
   Whatever slides leaves three copies behind, late and in the colour of the section, that fade to nothing. */
const cbEase='cubic-bezier(.16,.9,.24,1)',cbLate=[40,80,120],cbDim=[.45,.28,.14],cbCalm=()=>isStill.matches||!!window.CB_STILL;
/* one thing slides in. dx, dy in pixels, from where; ghosts only if asked for */
function cbSlide(e,dx,dy,wait=0,time=260,ghosts=1){
  if(!e||!e.isConnected||!e.animate)return;
  if(cbCalm()){e.animate([{opacity:0},{opacity:1}],{duration:140,fill:'backwards'});return}
  const base=getComputedStyle(e).transform,b=base==='none'?'':' '+base,from=`translate(${dx}px,${dy}px)${b}`,to=b||'none';
  if(ghosts){const r=e.getBoundingClientRect();if(r.width&&r.height&&r.width*r.height<1.4e6)for(let i=2;i>=0;i--){const g=cbCopy(e,r);if(!g)break;(e.closest('dialog,.cb,#sheet')||document.body).append(g);
    const a=g.animate([{opacity:0,transform:`translate(${dx}px,${dy}px)`},{opacity:cbDim[i],offset:.25},{opacity:0,transform:'none'}],{duration:time+cbLate[i],delay:wait+cbLate[i],easing:cbEase,fill:'both'});a.onfinish=a.oncancel=()=>g.remove()}}
  e.animate([{transform:from,opacity:0},{opacity:1,offset:.5},{transform:to,opacity:1}],{duration:time,delay:wait,easing:cbEase,fill:'backwards'});
}
/* a ghost is cheap: a picture keeps its picture, anything else is its own outline in the section colour */
function cbCopy(e,r){
  let g;if(e.tagName==='CANVAS'){if(!e.width)return null;g=document.createElement('canvas');g.width=Math.min(256,e.width);g.height=Math.max(1,Math.round(g.width*e.height/e.width));const x=g.getContext('2d');x.drawImage(e,0,0,g.width,g.height);x.globalCompositeOperation='source-atop';x.globalAlpha=.72;x.fillStyle=getComputedStyle(e).getPropertyValue('--sc').trim()||'#f07a1c';x.fillRect(0,0,g.width,g.height)}
  else{g=document.createElement('div');const s=getComputedStyle(e);g.style.clipPath=s.clipPath;g.style.background=s.getPropertyValue('--sc').trim()||'#f07a1c'}
  g.className='cb-ghost';g.setAttribute('aria-hidden','true');Object.assign(g.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',right:'auto',bottom:'auto'});return g}
/* the chosen bar jumps: ghosts run from the old one to the new one */
function cbJump(a,b){if(!a||!b||a===b||cbCalm())return;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),host=b.closest('dialog,.cb,#sheet')||document.body;if(!p.width||!q.width)return;
  for(let i=2;i>=0;i--){const g=cbCopy(b,q);host.append(g);const n=g.animate([{transform:`translate(${p.left-q.left}px,${p.top-q.top}px)`,opacity:cbDim[i]},{transform:'none',opacity:0}],{duration:150+cbLate[i],delay:cbLate[i]/3,easing:cbEase,fill:'both'});n.onfinish=n.oncancel=()=>g.remove()}}
/* a screen leaves: a still copy slides away while the game already goes on */
function cbLeave(e){
  if(!e||!e.isConnected||!e.getClientRects().length)return;const old=document.getElementById('cb-gone');if(old)old.remove();
  const w=el('div',{id:'cb-gone','aria-hidden':'true'});w.inert=true;w.style.cssText='position:fixed;inset:0';const c=e.cloneNode(true);c.querySelectorAll('.cb-ghost').forEach(g=>g.remove());
  const A=[...e.querySelectorAll('canvas')].filter(k=>!k.classList.contains('cb-ghost')),Z=[...c.querySelectorAll('canvas')];if(A.length>60)return;A.forEach((k,i)=>{if(Z[i]&&k.width)try{Z[i].getContext('2d').drawImage(k,0,0)}catch(x){}});
  /* names must stay unique, so the copy keeps its looks through a class */
  w.append(c);document.body.append(w);w.animate([{opacity:1,transform:'none'},{opacity:0,transform:cbCalm()?'none':'translateX(-5vw)'}],{duration:160,easing:'ease-in',fill:'both'}).onfinish=()=>w.remove()}

/* ---------- the book of panels ---------- */
{
  let last='';const sheet=$('sheet'),pan=$('panel');
  const arrive=(whole)=>{const hd=pan.querySelector('header'),w=innerWidth;
    if(whole){sheet.animate([{opacity:0},{opacity:1}],{duration:110});cbSlide($('ptitle'),-w*.4,0,0);cbSlide(hd.querySelector('.skword'),-w*.4,0,50);cbSlide(hd.querySelector('.skcoin:not([hidden])'),w*.12,0,60);cbSlide($('pclose'),w*.12,0,90)}
    const two=$('pbody').querySelector(':scope>.cols:only-child'),pg=pan.querySelector('.skpic:not([hidden])');
    if(two){cbSlide(two.firstElementChild,-w*.16,0,40);cbSlide(two.lastElementChild,w*.2,0,80)}else{cbSlide(pg,-w*.16,0,40);cbSlide($('pbody'),w*(whole?.2:.05),0,60)}
    [...$('pbody').querySelectorAll('.item,.pick,.mv')].slice(0,14).forEach((e,i)=>cbSlide(e,70,0,110+i*24,220,0))};
  const o=openPanel;openPanel=function(title,...a){const was=!sheet.hidden;sheet.dataset.view=title==='Team'?'team':title==='Bag'?'bag':'';const r=o.call(this,title,...a);if(!was)arrive(1);else if(title!==last)arrive(0);last=title;return r};
  /* the picture page: the next monster slides over the last one */
  const pg=pan.querySelector('.skpic');if(pg)new MutationObserver(L=>{if(sheet.hidden||pg.hidden)return;for(const m of L)for(const n of m.addedNodes)if(n.tagName==='CANVAS')return cbSlide(n,90,0,0,220)}).observe(pg,{childList:true});
  const x=closePanel;closePanel=function(...a){const open=!sheet.hidden&&!$('pclose').hidden;if(open&&!cbCalm()&&!window.CB_FAST){sheet.animate([{opacity:1}],{duration:1});cbShut()}return x.apply(this,a)};
  /* closing: three slanted plates in the section colour run off to the left */
  function cbShut(){const sc=getComputedStyle(sheet).getPropertyValue('--sc').trim()||'#f07a1c';for(let i=0;i<3;i++){const g=el('div.cb-ghost',{'aria-hidden':'true',style:`left:-20vw;top:0;width:140vw;height:100vh;background:${i?sc:'#1b1922'};clip-path:polygon(14vw 0,100% 0,calc(100% - 14vw) 100%,0 100%)`});document.body.append(g);
    const n=g.animate([{transform:'none',opacity:i?.4/i:.96},{transform:'translateX(-120vw)',opacity:0}],{duration:190+i*45,easing:'cubic-bezier(.5,0,.8,.4)',fill:'both'});n.onfinish=n.oncancel=()=>g.remove()}}
}

/* the Team card: health and the four moves of the one you point at */
{const o=monPick;monPick=function(c,...a){const b=o.call(this,c,...a);if(b)b.cbMon=c;return b}}
function cbPage(pg,b){const cv=pg.querySelector('canvas');
  /* a soft glow would turn into a black disc under the ink outline: keep only what is solid */
  if(cv&&cv.width)try{const x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height),p=d.data;for(let i=3;i<p.length;i+=4)if(p[i]<150)p[i]=0;x.putImageData(d,0,0)}catch(e){}
  const c=b.cbMon;if(!c||$('sheet').dataset.view!=='team')return;const hp=Math.max(0,c.hp??maxHp(c)),mx=maxHp(c);
  pg.append(el('div.cbp',el('div.cbp-hp',el('small','Health'),el('b',`${Math.ceil(hp)} of ${mx}`),el('div.cb-bar',el('i'+(hp<=0?'.out':hp<=mx/2?'.low':''),{style:`width:${hp/mx*100}%`}))),
    el('div.cbp-mv',c.mv.slice(0,4).map(m=>el('div',{style:`--a:${TYPES[m.t[0]].c}`},el('b',m.n),el('small',m.t.join(' + ')+(m.p?` · power ${m.p}`:' · support')))))))}

/* ---------- a big screen: ladder and card ---------- */
const cbRings=()=>{const d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 96 60" aria-hidden="true"><g fill="none" stroke-width="10"><circle cx="30" cy="30" r="22" style="stroke:var(--sc)"/><circle cx="64" cy="30" r="22" stroke="#fbf7ec"/><path d="M40 11A22 22 0 0 1 52 30" style="stroke:var(--sc)"/></g></svg>';return d.firstChild};
const cbBar=(n,f,k)=>el('button',{type:'button',onclick:f},el('b',n),k?el('small',k):null);
/* bars: buttons; card(bar index) gives [name, line, ...things on the colour] */
function cbFill(box,{title,line,bars,card,foot,coins}){
  const cd=el('div.cb-card'),L=el('div.cb-ladder',bars.map((b,i)=>{b.style.setProperty('--i',i);return b})),n=bars.length;if(n>6){L.style.setProperty('--gap',n>9?'.42em':n>8?'.62em':'.8em');L.style.setProperty('--bar',n>9?'3.02em':n>8?'3.3em':'3.4em')}
  box.classList.add('cb');box.replaceChildren(el('div.cb-head',cbRings(),el('h2',title)),el('div.cb-line',el('p',line)),coins===undefined?'':el('div.cb-coin',el('small','Coins'),el('b',String(coins))),L,cd,el('footer',foot.flatMap(([k,t])=>[el('kbd',k),el('span',t)])));
  let now=-1,key='';const show=(i,first)=>{const c=card(i);if(!c)return;const k=c[0]+'|'+c[1];if(k===key)return;key=k;cd.replaceChildren(el('div.cb-in',el('div.cb-paper',el('h3',c[0]),el('p',c[1])),el('div.cb-pic',c.slice(2))));
    if(!first){const p=cd.querySelector('.cb-paper');cbSlide(p,60,0,0,200,0);for(const e of cd.querySelectorAll('.cb-pic>*'))cbSlide(e,120,0,30,230)}};
  const pick=(i,quiet)=>{if(i===now)return;const a=bars[now];now=i;bars.forEach((b,j)=>b.classList.toggle('chosen',j===i));if(!quiet)cbJump(a,bars[i]);show(i,quiet)};
  bars.forEach((b,i)=>{b.addEventListener('focus',()=>pick(i));b.addEventListener('pointermove',()=>document.activeElement!==b&&b.focus({preventScroll:true}))});
  const enter=()=>{const w=innerWidth;box.animate([{opacity:0},{opacity:1}],{duration:110});cbSlide(box.querySelector('.cb-head'),-w*.4,0);cbSlide(box.querySelector('.cb-line'),-w*.4,0,50);cbSlide(box.querySelector('.cb-coin'),w*.12,0,60);bars.forEach((b,i)=>cbSlide(b,-w*.3,0,60+i*40));cbSlide(cd,w*.3,0,90);for(const e of cd.querySelectorAll('.cb-pic>*'))cbSlide(e,w*.12,0,200,260)};
  return {pick,enter,show:()=>{key='';show(now,1)}};
}
/* fight mode, chosen from the pause menu */
const CB_MODES=[['classic','Classic','Turns','Turns, and squares to hit on the beat. When it is their turn: Z jumps, X dodges, C counters.'],['death','Deathblow','Turns','String blows together. The right string sets off a deathblow.'],['brawl','Brawl','Real time','You are the monster. Walk, jump, guard, hit. The other one does not wait.']];
function cbModes(done){
  const was=mode;mode='pause';const box=el('div',{id:'cb-modes',role:'dialog','aria-modal':'true','aria-label':'Fight mode'});document.body.append(box);
  const leave=()=>{removeEventListener('keydown',key,true);cbWipe(box);box.remove();mode=was==='pause'?'world':was;if(done)done()};
  const set=k=>{S.bmode=k;save();leave()};
  const tf=()=>tfPrefs(),strik=()=>tf().style==='strikers';
  const row=(k,n,t)=>el('div.cb-row',el('kbd.k',k),Array.from({length:n},()=>el('i')),el('span',t));
  const bars=CB_MODES.map(([k,n,t])=>cbBar(n,()=>set(k),(S.bmode||'classic')===k?'Now':t));
  const F=cbFill(box,{title:'Fight mode',line:'Three ways to settle it. Change your mind whenever.',bars,coins:S.coins,foot:[['Arrows','Choose'],['Enter','Confirm'],['T','Tag or Strikers'],['Esc','Back']],card:i=>[CB_MODES[i][1],CB_MODES[i][3],el('div.cb-ink',{style:'left:2em;right:2em;bottom:2em;padding:1.8em'},[
    [row('Z',1,'Jump'),row('X',1,'Dodge'),row('C',1,'Counter'),el('p','Your own turn: press on the beat, hold for the big ones.')],
    [row('Z',1,'Light, 1 AP'),row('X',2,'Medium, 2 AP'),row('C',3,'Heavy, 3 AP'),el('p','AP you do not spend is saved, and buys several in a row.')],
    [row('Z',1,'Light'),row('X',2,'Medium'),row('C',3,'Heavy'),row('V',1,'Guard'),el('p','A full meter buys a super. A bad day buys a break.')]][i])]});
  const sw=el('div.cb-sw');const paint=()=>{const s=strik();sw.replaceChildren(el('span.cb-tag','Team fights'),el('div',[['Tag',0],['Strikers',1]].map(([n,v])=>el('button'+(!!v===s?'.on':''),{type:'button',tabindex:'-1',onclick:()=>flip(v)},n))),el('p',s?'Fight until you fall. Call for help a few times.':'Swap fighters and rest on the bench.'))};
  const flip=v=>{const q=tfPrefs();q.style=v?'strikers':'tag';S.tf=tfClean(q);save();paint();snd('tap')};
  paint();box.append(sw);
  const key=e=>{if(!box.isConnected)return;const k=e.key,d=e.key==='Tab'?e.shiftKey?-1:1:{ArrowUp:-1,w:-1,ArrowDown:1,s:1}[k];e.stopImmediatePropagation();if(d){e.preventDefault();const i=bars.indexOf(document.activeElement);bars[(i+d+3)%3].focus()}else if(k==='Escape'){e.preventDefault();if(!e.repeat)leave()}else if(k==='t'||k==='T'){e.preventDefault();flip(!strik())}else if(k!=='Enter'&&k!==' ')e.preventDefault()};
  addEventListener('keydown',key,true);const i=Math.max(0,CB_MODES.findIndex(m=>m[0]===(S.bmode||'classic')));F.pick(i,1);bars[i].focus({preventScroll:true});F.enter();cbSlide(sw,-innerWidth*.3,0,190);
}
/* leaving a big screen */
function cbWipe(box){if(cbCalm())return;const sc=getComputedStyle(box).getPropertyValue('--sc').trim()||'#f07a1c';for(let i=0;i<3;i++){const g=el('div.cb-ghost',{'aria-hidden':'true',style:`left:-20vw;top:0;width:140vw;height:100vh;background:${i?sc:'#1b1922'};clip-path:polygon(14vw 0,100% 0,calc(100% - 14vw) 100%,0 100%)`});document.body.append(g);const n=g.animate([{transform:'none',opacity:i?.4/i:.96},{transform:'translateX(-120vw)',opacity:0}],{duration:190+i*45,easing:'cubic-bezier(.5,0,.8,.4)',fill:'both'});n.onfinish=n.oncancel=()=>g.remove()}}

/* ---------- the anime light (js/ps1.js), a matter of taste, so it is kept with the machine and not with the save ---------- */
function toonSet(v,quiet){U.uToon.value=v?1:0;if(!quiet)try{localStorage.setItem('splicewild-anime',v?'1':'0')}catch(e){}}
{let v='1';try{v=localStorage.getItem('splicewild-anime')??'1'}catch(e){}toonSet(v!=='0',1)}
