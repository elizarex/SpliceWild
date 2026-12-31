/* How the plates of plates.css move. Prefix vq. Counted in frames of a thirtieth of a second (vqF): a screen is white, then things
   burst out of the vanishing point, go a little too far and sit; a word rolls in its slot; a door is a wall of tiles that turn over;
   a K.O. snaps on and folds shut, and the last one of a fight breaks like a window. Loaded after everything it wraps. */
const vqF=n=>n*1000/30,vqFx=el('div',{id:'vq-fx','aria-hidden':'true'});document.body.append(vqFx);
const vqDo=(e,k,ms,o={})=>e.animate(k,{duration:ms,fill:'backwards',...o});
const vqGone=(a,e)=>{a.onfinish=a.oncancel=()=>e.remove();return a};

/* ---------- arriving ---------- */
cbSlide=function(e,dx,dy,wait=0,time=260,ghosts=1){
  if(!e||!e.isConnected||!e.animate)return;
  if(cbCalm()){vqDo(e,[{opacity:0},{opacity:1}],140);return}
  const base=getComputedStyle(e).transform,b=base==='none'?'':' '+base,r=e.getBoundingClientRect();if(!r.width)return;
  /* small moves: the thing rolls in from the side it was pushed from */
  if(Math.abs(dx)<=130){vqDo(e,[{transform:`translate(${dx}px,${dy}px)${b}`,opacity:0},{transform:`translate(${dx*.55}px,${dy}px)${b}`,opacity:1,offset:.3},{transform:`translate(${-dx*.08}px,0)${b}`,offset:.8},{transform:b||'none',opacity:1}],vqF(5),{delay:wait});return}
  /* big ones: out of the middle of the screen, past the mark, and back */
  /* tabs hang outside the card and would lose their place if the card were moved: it opens from its middle instead */
  if(e.id==='pbody'&&e.querySelector('.tabs')){const c=(a,b)=>`inset(${a}px ${b}px)`,u=r.height/2,v=r.width/2;vqDo(e,[{clipPath:c(u,v)},{clipPath:c(u*.93,v*.9),offset:.2},{clipPath:c(u*.6,v*.6),offset:.5},{clipPath:c(-160,-420)}],vqF(8),{delay:vqF(4)+wait*.6});return}
  const x=innerWidth/2-(r.left+r.width/2),y=innerHeight*.46-(r.top+r.height/2),at=(k,s)=>`translate(${(x*k).toFixed(1)}px,${(y*k).toFixed(1)}px) scale(${s})${b}`;
  vqDo(e,[{transform:at(1,.03),opacity:0},{transform:at(.93,.09),opacity:1,offset:.2},{transform:at(.8,.24),offset:.5},{transform:at(-.16,1.17),offset:.76},{transform:at(.02,.985),offset:.9},{transform:b||'none',opacity:1}],vqF(9),{delay:vqF(4)+wait*.6,easing:'linear'});
};
/* the chosen bar: a hard snap and a white blink */
cbJump=function(a,b){if(!a||!b||a===b||cbCalm())return;vqDo(b,[{scale:'.9 .8',filter:'brightness(2.2)'},{scale:'1.05 1.1',filter:'brightness(1.4)',offset:.5},{scale:1,filter:'none'}],vqF(4))};
/* a word rolls through its slot: out to the left, the next one in from the right */
function vqRoll(slot,txt){const o=slot.firstElementChild,n=el('span.vq-roll',txt);if(!o||cbCalm()){slot.replaceChildren(n);return}
  const w=slot.clientWidth;o.style.position='absolute';vqGone(vqDo(o,[{transform:'none'},{transform:`translateX(${-w}px)`}],vqF(6),{fill:'both'}),o);slot.append(n);vqDo(n,[{transform:`translateX(${w}px)`},{transform:'none'}],vqF(6))}

/* ---------- the tunnel behind a screen: a small canvas, blown up ---------- */
const vqT={host:null,cv:null,t0:0,raf:0,last:0,old:'',c:'',ct:0};
function vqTunnel(host){
  if(vqT.host===host&&vqT.cv&&vqT.cv.isConnected)return;vqStop();
  const cv=el('canvas.vq-bg',{width:320,height:180,'aria-hidden':'true'});host.prepend(cv);Object.assign(vqT,{host,cv,t0:performance.now(),old:'',c:'',last:0});
  const step=n=>{if(vqT.cv!==cv)return;if(!cv.isConnected||host.hidden){vqStop();return}vqT.raf=requestAnimationFrame(step);if(n-vqT.last<30)return;vqT.last=n;vqDraw(cv.getContext('2d'),n)};
  vqDraw(cv.getContext('2d'),vqT.t0);if(!cbCalm())vqT.raf=requestAnimationFrame(step);else setTimeout(()=>cv.isConnected&&vqDraw(cv.getContext('2d'),performance.now()+5000),60)}
function vqStop(){cancelAnimationFrame(vqT.raf);if(vqT.cv)vqT.cv.remove();vqT.cv=vqT.host=null}
function vqDraw(x,n){
  const T=(n-vqT.t0)/1000,W_=320,H_=180,cx=160,cy=83,sc=getComputedStyle(vqT.host).getPropertyValue('--sc').trim()||'#ff8a1c';
  if(sc!==vqT.c){vqT.old=vqT.c;vqT.c=sc;vqT.ct=n}
  const g=x.createRadialGradient(cx,cy,4,cx,cy,190);g.addColorStop(0,'#fff');g.addColorStop(.25,'#eef3fb');g.addColorStop(.6,'#c9d1e2');g.addColorStop(1,'#a9b2c8');x.fillStyle=g;x.fillRect(0,0,W_,H_);
  /* eight-sided frames that keep coming */
  for(let i=0;i<7;i++){const k=((i/7+T*.11)%1),s=Math.pow(k,2.1)*215+5,q=s*.62,c=s*.24;x.beginPath();x.moveTo(cx-s+c,cy-q);x.lineTo(cx+s-c,cy-q);x.lineTo(cx+s,cy-q+c);x.lineTo(cx+s,cy+q-c);x.lineTo(cx+s-c,cy+q);x.lineTo(cx-s+c,cy+q);x.lineTo(cx-s,cy+q-c);x.lineTo(cx-s,cy-q+c);x.closePath();x.strokeStyle=`rgba(255,255,255,${(.85-.55*k).toFixed(2)})`;x.lineWidth=1.5+k*15;x.stroke()}
  /* two wedges in the section colour, thrown out of the middle */
  const wedge=(c,k,a)=>{if(k<=0)return;x.globalAlpha=a;x.fillStyle=c;for(const d of[-1,1]){const L=k*230;x.beginPath();x.moveTo(cx+d*16,cy);x.lineTo(cx+d*(16+L),cy-L*.62);x.lineTo(cx+d*(16+L),cy-L*.13);x.closePath();x.fill();x.beginPath();x.moveTo(cx+d*16,cy);x.lineTo(cx+d*(16+L),cy+L*.13);x.lineTo(cx+d*(16+L),cy+L*.62);x.closePath();x.fill()}x.globalAlpha=1},
    ch=clamp01((n-vqT.ct)/vqF(6)),en=vqT.old?1:clamp01((T-vqF(5)/1000)/(vqF(6)/1000));
  if(vqT.old&&ch<1)wedge(vqT.old,1,.8);wedge(sc,(vqT.old?ch:en),.8);
  const h=x.createLinearGradient(0,cy-3,0,cy+3);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.5,'#fff');h.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=h;x.fillRect(0,cy-3,W_,6);
  const v=x.createLinearGradient(cx-3,0,cx+3,0);v.addColorStop(0,'rgba(255,255,255,0)');v.addColorStop(.5,'#fff');v.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=v;x.fillRect(cx-3,0,6,H_);
  const w=1-clamp01((T-.03)/(vqF(8)/1000));if(w>0&&!cbCalm()){x.fillStyle=`rgba(255,255,255,${w})`;x.fillRect(0,0,W_,H_)}
}
/* the two strands that cross behind the name, drawn from the middle outwards */
const vqAt=e=>{let y=0,h=e.offsetHeight;for(let k=e;k;k=k.offsetParent)y+=k.offsetTop;return{top:y,bottom:y+h,height:h}};
function vqRails(host,y1,y2){const o=host.querySelector(':scope>.vq-rail');if(o)o.remove();const w=innerWidth,m=w*.6,k=Math.min(90,w*.06),d=[[y1,y2],[y2,y1]].map(([a,b])=>`M${m} ${(a+b)/2}C${m-k*.5} ${(a+b)/2} ${m-k*.5} ${a} ${m-k} ${a}H-20|M${m} ${(a+b)/2}C${m+k*.5} ${(a+b)/2} ${m+k*.5} ${b} ${m+k} ${b}H${w+20}`.split('|')).flat();
  const s=el('div',{'aria-hidden':'true'});s.innerHTML=`<svg class="vq-rail" aria-hidden="true">${d.map(p=>['a','b','c'].map(c=>`<path class="${c}" pathLength="1" d="${p}"/>`).join('')).join('')}</svg>`;const g=s.firstChild,cv=host.querySelector(':scope>.vq-bg');cv?cv.after(g):host.prepend(g)}

/* ---------- leaving: everything flies past the camera, and the last thing you see is white ---------- */
function vqScatter(box,sel){if(cbCalm())return;const cx=innerWidth/2,cy=innerHeight*.46,L=[...box.querySelectorAll(sel)].filter(e=>e.getClientRects().length).slice(0,18),R=L.map(e=>e.getBoundingClientRect());
  L.forEach((e,i)=>{const r=R[i];if(r.top>innerHeight||r.bottom<0||r.width*r.height>4e5)return;const c=e.matches('canvas')?null:e.querySelector('canvas'),b=el('div.vq-bit',{style:`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`});document.body.append(b);
    if(c&&c.width&&c.width<600){const k=document.createElement('canvas');k.width=k.height=96;k.getContext('2d').drawImage(c,0,0,96,96);k.style.cssText='height:100%;aspect-ratio:1';b.append(k)}
    const x=r.left+r.width/2-cx,y=r.top+r.height/2-cy;vqGone(vqDo(b,[{transform:'none',opacity:1},{transform:`translate(${x*.5}px,${y*.5}px) scale(1.3) rotate(${i%2?9:-9}deg)`,opacity:1,offset:.4},{transform:`translate(${x*3+(x<0?-300:300)}px,${y*3}px) scale(2.6) rotate(${i%2?70:-70}deg)`,opacity:1}],vqF(8),{fill:'both',easing:'ease-in',delay:i%4*12}),b)});
  const f=el('div.vq-flash');document.body.append(f);vqGone(vqDo(f,[{opacity:.95},{opacity:0}],vqF(9),{fill:'both'}),f)}
cbWipe=function(box){vqScatter(box,'.cb-ladder button,.cb-head,.cb-ink,.cb-coin')};

/* ---------- the book ---------- */
{ const sheet=$('sheet'),word=sheet.querySelector('.skword');let tick=0,k=0,was='';
  const slot=()=>{if(!word)return;const w=word.textContent.trim();if(!word.querySelector('.vq-roll')&&w){was=w;word.replaceChildren(el('span.vq-roll',w))}};
  const o=openPanel;openPanel=function(...a){const fresh=sheet.hidden,r=o.apply(this,a);if(sheet.hidden)return r;if(fresh){vqTunnel(sheet);const h=vqAt($('ptitle'));vqRails(sheet,h.top+h.height*.5,h.bottom+h.height*.52)}slot();
    if(fresh){clearInterval(tick);k=0;tick=setInterval(()=>{if(sheet.hidden){clearInterval(tick);return}slot();if(!word||document.hidden)return;const t=$('place')&&$('place').textContent;k^=1;vqRoll(word,k&&t?t:was)},2400)}return r};
  const c=closePanel;closePanel=function(...a){const open=!sheet.hidden&&!$('pclose').hidden,f=window.CB_FAST;if(open&&!f)vqScatter(sheet,'#ptitle,.skword,#pclose,.skcoin:not([hidden]),.tabs button,.item,.pick,.mv,.skpic');window.CB_FAST=1;try{return c.apply(this,a)}finally{window.CB_FAST=f}};
  /* the picture page: the ones next in line stand behind, smaller and smaller, and shuffle up when you move on */
  const pg=sheet.querySelector('.skpic');let q=null;
  if(pg)new MutationObserver(L=>{if(sheet.hidden||pg.hidden||!L.some(m=>[...m.addedNodes].some(n=>n.tagName==='CANVAS'&&!n.classList.contains('vq-line'))))return;
    const at=$('pbody').querySelector('.at'),all=[...$('pbody').querySelectorAll('button.pick,.item:has(>canvas)')],i=all.indexOf(at);if(i<0||all.length<2)return;
    const pics=[];for(let j=1;j<Math.min(7,all.length);j++){const c_=all[(i+j)%all.length].querySelector('canvas');if(c_&&c_.width)pics.push(c_)}
    const cv=el('canvas.vq-line',{width:400,height:300,'aria-hidden':'true'});pg.append(cv);const x=cv.getContext('2d'),t0=performance.now();q=cv;
    const step=n=>{if(q!==cv||!cv.isConnected)return;const s=cbCalm()?0:1-clamp01((n-t0)/vqF(5));x.clearRect(0,0,400,300);for(let j=pics.length-1;j>=0;j--){const d=j+1+s,z=1/(1+d*.3),w=330*z;x.globalAlpha=Math.max(.12,.8-d*.1);x.drawImage(pics[j],300*z*z-10-w*.1,150-w/2,w,w)}x.globalAlpha=1;if(s>0)requestAnimationFrame(step)};step(t0)}).observe(pg,{childList:true});
}
/* the big screens (pause, fight mode and the rest) are all filled by one function */
{const o=cbFill;cbFill=function(box,...a){const r=o.call(this,box,...a),e=r.enter;r.enter=()=>{vqTunnel(box);const h=vqAt(box.querySelector('.cb-head'));vqRails(box,h.top+h.height*.5,h.bottom+h.height*.42);e()};return r}}

/* the pause in a fight and the wardrobe are dialogs of their own */
new MutationObserver(L=>{for(const m of L)for(const n of m.addedNodes)if(n.matches&&n.matches('dialog.bp-pause,#wr-room,dialog.slt'))requestAnimationFrame(()=>{if(!n.isConnected)return;const sl=n.classList.contains('slt');n.style.setProperty('--sc',n.id?'#ff8a1c':sl?'#2fd07a':'#e0303f');vqTunnel(n);const t=n.querySelector('.sk-title');if(t){const h=vqAt(t);vqRails(n,h.top+h.height*.5,h.bottom+h.height*.42)}
  const w=sl?'.sk-title,.slt-x,.slt-card,.slt-undo:not([hidden])':n.id?'h1,.wr-coins,.wr-glass,.wr-card,.wr-go,.wr-tabs,.wr-item':'.sk-title,.bp-rail button,.bp-info';[...n.querySelectorAll(w)].slice(0,16).forEach((e,i)=>cbSlide(e,300,0,i*12))})}).observe(document.body,{childList:true});

/* ---------- a door: a wall of tiles ---------- */
{const w=$('wipe');for(let r=0;r<4;r++)for(let c=0;c<7;c++){const d=Math.hypot((c-3)/3,(r-1.5)/1.5)/1.42;w.append(el('i',{style:`--d:${(d*.085+(r*3+c*5)%4*.004).toFixed(3)}s`}))}}

/* ---------- words over a fight ---------- */
/* a tag slides in from its owner's side of the screen, waits, and is gone in two frames */
function vqTag(s,t,c){let b=vqFx.querySelector('.tags.s'+s);if(!b)vqFx.append(b=el('div.tags.s'+s));while(b.children.length>2)b.firstChild.remove();
  const g=el('div.tag',{style:`--w:${c||'#fff'}`},t),out=s?110:-110;b.append(g);if(cbCalm()){setTimeout(()=>g.remove(),900);return}
  vqGone(vqDo(g,[{transform:`translateX(${out}%)`},{transform:`translateX(${-out*.05}%)`,offset:.09},{transform:'none',offset:.12},{transform:'none',offset:.93},{transform:`translateX(${out}%)`}],1000,{fill:'both'}),g)}
/* K.O.: small, too big, there; it holds, and folds shut from both sides */
function vqKO(t='K.O.'){vqFx.querySelectorAll('.big').forEach(e=>e.remove());const g=el('div.big',t),m='translate(-50%,-50%)';vqFx.append(g);if(cbCalm()){setTimeout(()=>g.remove(),700);return}
  vqGone(vqDo(g,[{transform:m+' scale(.36)'},{transform:m+' scale(1.08)',offset:.12},{transform:m+' scale(1)',offset:.2},{transform:m+' scale(1)',offset:.66},{transform:m+' scale(0,1)'}],vqF(19),{fill:'both'}),g)}
/* the last one: ink lines on white, it cracks, and falls out of the frame */
function vqBreak(t='K.O.'){if(cbCalm())return vqKO(t);vqFx.querySelectorAll('.big,canvas').forEach(e=>e.remove());
  const W_=innerWidth>>1,H_=innerHeight>>1,cv=el('canvas',{width:W_,height:H_}),x=cv.getContext('2d'),pic=document.createElement('canvas');pic.width=W_;pic.height=H_;const p=pic.getContext('2d');
  /* a pane of glass, not a lamp: you go on seeing the blow that did it */
  p.fillStyle='rgba(238,242,249,.3)';p.fillRect(0,0,W_,H_);p.fillStyle='rgba(255,255,255,.88)';p.font=`900 ${Math.round(H_*.5)}px "Cab Wide","Arial Black",sans-serif`;p.textAlign='center';p.textBaseline='middle';p.lineJoin='round';p.lineWidth=H_*.03;p.strokeStyle='#09090d';p.strokeText(t,W_/2,H_*.5,W_*.8);p.fillText(t,W_/2,H_*.5,W_*.8);vqFx.append(cv);x.drawImage(pic,0,0);vqDo(cv,[{opacity:0},{opacity:1}],vqF(5));
  const C_=9,R_=6,P=[],B_=[];for(let r=0;r<=R_;r++)for(let c=0;c<=C_;c++)P.push([(c+(c&&c<C_?(Math.random()-.5)*.75:0))*W_/C_,(r+(r&&r<R_?(Math.random()-.5)*.75:0))*H_/R_]);
  for(let r=0;r<R_;r++)for(let c=0;c<C_;c++){const i=r*(C_+1)+c,q=[P[i],P[i+1],P[i+C_+2],P[i+C_+1]],mx=q.reduce((a,k)=>a+k[0],0)/4,my=q.reduce((a,k)=>a+k[1],0)/4,d=Math.hypot(mx-W_/2,my-H_/2);B_.push({q,mx,my,vx:(mx-W_/2)*(1.5+Math.random()),vy:(my-H_/2)*1.4-60-Math.random()*90,r:(Math.random()-.5)*7,t:d/W_*.16})}
  const t0=performance.now(),HOLD=.42,CR=.54,path=b=>{x.beginPath();b.q.forEach((k,i)=>i?x.lineTo(k[0],k[1]):x.moveTo(k[0],k[1]));x.closePath()};
  const step=n=>{const T=(n-t0)/1000;if(T>1.35||!cv.isConnected){cv.remove();return}requestAnimationFrame(step);if(T<HOLD)return;x.clearRect(0,0,W_,H_);
    for(const b of B_){const k=Math.max(0,T-CR-b.t);x.save();if(k){x.translate(b.mx+b.vx*k*1.7,b.my+b.vy*k*1.7+620*k*k);x.rotate(b.r*k);const s=1+k*1.5;x.scale(s*Math.max(.1,Math.abs(Math.cos(k*b.r*1.3))),s);x.translate(-b.mx,-b.my)}path(b);x.save();x.clip();x.drawImage(pic,0,0);x.restore();x.strokeStyle='rgba(9,9,13,.7)';x.lineWidth=k?1:Math.min(1.5,(T-HOLD)*16);x.stroke();x.restore()}};requestAnimationFrame(step)}
/* before the first blow: names roll through one long plate */
function vqCall(...L){vqFx.querySelectorAll('.call').forEach(e=>e.remove());const c=el('div.call'),each=vqF(17),all=each*L.length;vqFx.append(c);if(cbCalm()){c.append(el('b',L.at(-1)));setTimeout(()=>c.remove(),900);return}
  const Q=L.map(t=>{const b=el('b',t);c.append(b);return b});
  /* the plate grows for a long name, up to most of the screen. Longer still, and the letters shrink to fit */
  const big=Math.max(...Q.map(b=>b.offsetWidth)),W_=Math.min(innerWidth*.86,Math.max(innerWidth*.44,big+40));c.style.width=W_+'px';c.style.marginLeft=-W_/2+'px';
  Q.forEach((b,i)=>{const w=b.offsetWidth,k=Math.min(1,(W_-40)/w),go=(W_+w*k)/2+12,at=x=>`translate(-50%,-50%) translateX(${x.toFixed(1)}px) scale(${k.toFixed(3)})`;
    vqDo(b,[{transform:at(go)},{transform:at(-W_*.02),offset:.24},{transform:at(0),offset:.32},{transform:at(0),offset:.8},{transform:at(i<Q.length-1?-go:0)}],each,{delay:i*each,fill:'both'})});
  vqGone(vqDo(c,[{transform:'scaleX(0)'},{transform:'scaleX(1.04)',offset:.1},{transform:'none',offset:.14},{transform:'none',offset:.9},{transform:'scaleY(0)'}],all+vqF(3),{fill:'both'}),c)}
/* the held breath: for half a second the last blow all but stands still and the two of them leave themselves behind in the air. Then the word.
   Everything that waits on the fight's clock waits too (it is the freeze of battlepause.js). Enter, Escape or a click cuts it short */
const VQ_HOLD=.55;
function vqHold(s,word){
  if(cbCalm()||bpHold||!arena.on||window.GFX_LOW&&!window.VQ_TEST)return word();
  const own=B,t0=performance.now(),now=bpNow(),stop=arena.stop;let last=t0,k=0,done=0;
  const end=()=>{if(done)return;done=1;removeEventListener('pointerdown',end,true);vqFx.classList.remove('hold');if(bpHold===h)bpResume();arena.stop=stop;if(B===own&&B)word()};
  const h={at:t0,owner:B,box:{close(){},remove(){}},animations:[],audio:null,frames:[],page:'main',index:0,buttons:[{click:end,focus(){},classList:{toggle(){}}}]};
  bpHold=h;for(const j of bpJobs)clearTimeout(j.id);vqFx.classList.add('hold');addEventListener('pointerdown',end,true);
  const step=n=>{if(done)return;const T=(n-t0)/1000,dt=Math.min(.05,Math.max(0,(n-last)/1000));last=n;if(bpHold!==h||B!==own||!arena.on||T>=VQ_HOLD)return end();requestAnimationFrame(step);
    /* the flash of the blow burns out first, then time stops */const slow=BW?(T<.2?.85:.05):1;if(T>.2+k*.1&&T<VQ_HOLD-.1){k++;const a=body(1-s),v=body(s),l=Math.hypot(v.x-a.x,v.z-a.z)||1,u=[(v.x-a.x)/l,(v.z-a.z)/l],d=.22+(k%4)*.17;
      afterImage(s,k%2?[.62,.14,.16]:[.5,.36,.2],1.2*slow,[u[0]*d,.02,u[1]*d]);if(k%2)afterImage(1-s,[.12,.34,.6],1.2*slow,[-u[0]*d,.02,-u[1]*d])}
    if(!BW)arena.stop=.5;try{drawArena(now,dt*slow)}catch(e){end()}};requestAnimationFrame(step)}
/* every short shout in a fight (they are pushed as {call:1}) becomes a tag; the big ones get the big treatment */
{let last=['',0],hp=[1,1],id=[0,0];const o=drawArena;const take=q=>{if(!B||!q||q.call!==1)return;q.call=2;q.k=.001;const n=performance.now();if(q.s==='FIGHT!'){if(B.opt.trainer&&B.opt.foeName)vqCall(B.opt.foeName,'FIGHT!');else vqCall('FIGHT!');return}if(q.s==='K.O.')return;
    const D=[0,1].map(s=>{const m=body(s);return Math.hypot(m.x-q.x,m.z-q.z)}),s=D[0]<=D[1]?0:1,k=s+q.s;if(k===last[0]&&n-last[1]<260)return;last=[k,n];vqTag(s,q.s,q.c)};
  /* they are caught as they are pushed, so not one frame of the old lettering shows */
  const push=function(...L){L.forEach(take);return Array.prototype.push.apply(this,L)};let txt=arena.txt||[];
  Object.defineProperty(arena,'txt',{configurable:true,enumerable:true,get:()=>txt,set:v=>{txt=v;if(v)Object.defineProperty(v,'push',{value:push,configurable:true,writable:true})}});arena.txt=txt;
  window.vqHits=1;const was=[0,0];
  const hits=s=>{const n=B&&arena.on?BW?BW.combo[s]:s||!arena.combo?0:arena.hits:0;if(n===was[s])return;const old=was[s];was[s]=n;let h=vqFx.querySelector(`.hits.s${s}:not([data-off])`);
    if(n<2){if(h&&old>1){const g=h.firstChild;if(cbCalm())h.remove();else vqGone(vqDo(g,[{transform:'none'},{transform:`translateX(${s?110:-110}%)`}],vqF(3),{fill:'both',delay:vqF(12)}),h);h.dataset.off=1}return}
    const t=n+' HITS';if(h){h.firstChild.textContent=t;if(!cbCalm())vqDo(h.firstChild,[{scale:'1.16'},{scale:'1'}],vqF(3))}else{h=el('div.hits.s'+s,el('div.tag',{style:`--w:${s?'#ff8a72':'#ffdd1c'}`},t));vqFx.append(h);if(!cbCalm())vqDo(h.firstChild,[{transform:`translateX(${s?110:-110}%)`},{transform:'none'}],vqF(3))}};
  drawArena=function(...a){hits(0);hits(1);
  if(B&&arena.on)for(const s of[0,1]){const p=arena.pose[s],h=BW?B.b.a(s).c.hp:p.hpv,i=p.id;if(h===undefined)continue;if(i===id[s]&&hp[s]>0&&h<=0&&!B.opt.spectate){const all=B.b.s[s].team.every(t=>t.c.hp<=0);vqHold(s,()=>{snd('kobreak');all?vqBreak():vqKO()})}hp[s]=h;id[s]=i}
  if(B&&B.opt.trainer&&!BW&&!B.vqC&&B.mode!=='brawl'&&$('acts').childElementCount){B.vqC=1;vqCall(B.opt.foeName||'Round one','FIGHT!')}
  return o.apply(this,a)}}
{const o=openStage;openStage=function(...a){vqFx.replaceChildren();return o.apply(this,a)}}
