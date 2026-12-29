/* Venues, part one: the frame that every one of the sixteen games stands in.
   VNG[id]={rules:[lines],keys:[[caps,what]],goal:t=>text,make(t,r,A)} where t is the tier (0,1,2), r a seeded generator and A the frame:
     A.win(score) A.lose(why) A.msg(text,colour) A.pop(x,y,text,colour) A.shake(n) A.down(Set of held keys)
   make gives back {tick(dt),draw(x),key(k,down),time,max,lives,score,bar}. The frame draws the clock, the hearts and the score, and always listens for Esc. */
const VN_W=960,VN_H=540,VNG={},VN_T=['Gentle','Proper','Wicked'];
let vnG=null;
const vnS=()=>{const q=S.vn=S.vn&&typeof S.vn==='object'&&!Array.isArray(S.vn)?S.vn:{};if(!q.v||typeof q.v!=='object'||Array.isArray(q.v))q.v={};return q};
const vnV=id=>{const q=vnS().v;let v=q[id];if(!v||typeof v!=='object'||!Array.isArray(v.b))v=q[id]={t:0,b:[0,0,0],d:-1,c:0,cd:-1};return v};
{const o=cleanSave;cleanSave=raw=>{const d=o(raw),q=d.vn;if(q!==undefined){const out={v:{}};if(q&&typeof q==='object'&&q.v&&typeof q.v==='object')for(const V of VENUES)if(gdHas(q.v,V.id)){const v=q.v[V.id];if(v&&typeof v==='object')out.v[V.id]={t:gdInt(v.t,0,3,0),b:[0,1,2].map(i=>gdInt(Array.isArray(v.b)?v.b[i]:0,0,99999,0)),d:gdInt(v.d,-1,1e6,-1),c:v.c?1:0,cd:gdInt(v.cd,-1,1e6,-1),h:typeof v.h==='string'?gdText(v.h,2):''}}d.vn=out}return d}}

/* ---------- looks ---------- */
document.head.append(el('style',`
#vn{position:fixed;inset:0;z-index:30;display:grid;place-items:center;background:radial-gradient(rgba(12,6,22,.72),rgba(4,2,10,.94));user-select:none}
#vn .fr{width:min(960px,96vw,calc((100vh - 118px)*16/9));background:#1a0f26;border:3px solid #fff;outline:3px solid #2a1235;border-radius:16px;overflow:hidden;box-shadow:0 14px 50px rgba(0,0,0,.6);position:relative}
#vn .hd{display:flex;align-items:center;gap:14px;padding:6px 14px;background:linear-gradient(#5a3270,#3a1d4c);min-height:44px}
#vn .hd b{font:400 23px/1 var(--head);text-shadow:0 2px 0 #1a0f26;white-space:nowrap}#vn .hd .t{color:var(--sun);font-weight:700;font-size:15px;white-space:nowrap}
#vn .hd .vsp{flex:1}#vn .hd .h{color:#ff5c7a;font-size:22px;letter-spacing:2px;text-shadow:0 2px 0 #1a0f26}#vn .hd .s{font:400 22px/1 var(--head);color:#fff6c8;white-space:pre}
#vn .tm{height:8px;background:#0c0614}#vn .tm i{display:block;height:100%;background:var(--sun);width:100%}#vn .tm.low i{background:#ff4f5e}
#vn canvas.g{display:block;width:100%;height:auto;image-rendering:auto;background:#0c0614}
#vn .kb{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 18px;padding:7px 12px;background:#24132f;font-size:15px;color:#e6d4f0}
#vn kbd{display:inline-block;font:700 14px/1 "Baloo 2","Trebuchet MS",sans-serif;background:#fff;color:#2a1235;border-radius:6px;padding:4px 8px;margin-right:6px;box-shadow:0 3px 0 #a98bb8}
#vn .cd{position:absolute;inset:0;display:grid;place-items:center;background:rgba(14,6,24,.66)}
#vn .cd>div{width:min(600px,86%);background:linear-gradient(170deg,#6a3f80,#3a1d4c);border:3px solid #fff;outline:3px solid #2a1235;border-radius:18px;padding:20px 26px;text-align:center;box-shadow:0 10px 0 rgba(0,0,0,.35);max-height:96%;overflow:auto}
#vn .cd h2{font-size:34px;margin-bottom:8px;color:var(--sun)}#vn .cd p{margin:7px 0;font-size:17.5px;text-align:left}#vn .cd p.c{text-align:center}#vn .cd .goal{color:#9df0c0;text-align:center}
#vn .cd .big2{font:400 46px/1 var(--head);color:#fff6c8;margin:8px 0;text-shadow:0 3px 0 #2a1235}#vn .cd .row{justify-content:center;margin-top:12px}`));

/* ---------- small helpers for drawing ---------- */
const vnCol=(c,a=1)=>`rgba(${c.map(v=>Math.round(clamp01(v)*255)).join()},${a})`;
const vnTx=(x,s,px,py,size=20,col='#fff',al='center',o='#1a0f26',head=1)=>{x.font=`${head?400:700} ${size}px ${head?'"Lilita One","Baloo 2","Trebuchet MS",sans-serif':'"Baloo 2","Trebuchet MS",sans-serif'}`;x.textAlign=al;x.textBaseline='middle';if(o){x.lineJoin='round';x.lineWidth=Math.max(3,size*.2);x.strokeStyle=o;x.strokeText(s,px,py)}x.fillStyle=col;x.fillText(s,px,py)};
const vnWrap=(x,s,px,py,w,lh,size,col,al='left',o=null)=>{x.font=`700 ${size}px "Baloo 2","Trebuchet MS",sans-serif`;const L=[];let l='';for(const q of String(s).split(' ')){const n=l?l+' '+q:q;if(x.measureText(n).width>w&&l){L.push(l);l=q}else l=n}L.push(l);L.forEach((t,i)=>vnTx(x,t,px,py+i*lh,size,col,al,o,0));return L.length};
const vnRR=(x,a,b,w,h,r=10)=>{x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath()};
const vnBox=(x,a,b,w,h,f,r=10,o='#1a0f26',lw=4)=>{vnRR(x,a,b,w,h,r);x.fillStyle=f;x.fill();if(o){x.lineWidth=lw;x.strokeStyle=o;x.stroke()}};
const vnGr=(x,y0,y1,...c)=>{const g=x.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g};
const vnDisc=(x,a,b,r,f,o='#1a0f26',lw=4)=>{x.beginPath();x.arc(a,b,Math.max(.1,r),0,7);x.fillStyle=f;x.fill();if(o){x.lineWidth=lw;x.strokeStyle=o;x.stroke()}};
const vnKey=(x,s,a,b,on)=>{const w=Math.max(34,16+s.length*12);vnBox(x,a-w/2,b-17,w,34,on?'#ffcb47':'#fff',8,'#2a1235',3);vnTx(x,s,a,b+1,18,'#2a1235','center',null)};
const vnGlow=(x,a,b,r,c)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)};
/* a portrait, framed; a monster, not framed */
const vnFace=(x,look,a,b,s,col='#6a3f80',talk)=>{const l=LOOKS[look]||look;x.save();vnRR(x,a-s/2,b-s/2,s,s,12);x.fillStyle=col;x.fill();x.clip();try{x.drawImage(personSnap(l,talk?'talk':''),a-s/2,b-s/2,s,s)}catch(e){}x.restore();vnRR(x,a-s/2,b-s/2,s,s,12);x.lineWidth=4;x.strokeStyle='#1a0f26';x.stroke()};
const vnMon=(x,c,a,b,s,flip,al=1)=>{x.save();x.globalAlpha*=al;x.translate(a,b);if(flip)x.scale(-1,1);x.drawImage(monSnap(c),-s/2,-s/2,s,s);x.restore()};
/* a whole person, flat, made of bones. p: {lean,hip,armA,armB,foreA,foreB,legA,legB,shinA,shinB,head,sq}; angles from straight down, plus is towards the way he faces */
function vnMan(x,px,py,h,p,c,flip){
  const k=h/100,L=(a,b,w,col)=>{x.lineCap='round';x.strokeStyle='#1a0f26';x.lineWidth=(w+5)*k;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();x.strokeStyle=col;x.lineWidth=w*k;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke()},at=(a,g,l)=>[a[0]+Math.sin(g)*l*k,a[1]+Math.cos(g)*l*k];
  x.save();x.translate(px,py);if(flip)x.scale(-1,1);x.fillStyle='rgba(10,4,18,.35)';x.beginPath();x.ellipse(0,2,26*k,6*k,0,0,7);x.fill();
  const sq=p.sq||0,hip=[(p.hip||0)*k,-(44-sq)*k],le=p.lean||0,sh=[hip[0]+Math.sin(le)*30*k,hip[1]-Math.cos(le)*30*k],nk=[sh[0]+Math.sin(le)*3*k,sh[1]-3*k];
  const leg=(a,b,s)=>{const kn=at(hip,a,22),ft=at(kn,b,21);L(hip,kn,10,s?c.pants2||c.pants:c.pants);L(kn,ft,9,s?c.pants2||c.pants:c.pants);L([ft[0]-1*k,ft[1]],[ft[0]+7*k,ft[1]],6,c.shoe||'#3a2418')},arm=(a,b,s)=>{const el_=at(sh,a,16),hd=at(el_,b,15);L(sh,el_,8,s?c.top2||c.top:c.top);L(el_,hd,7,c.sleeve||(s?c.top2||c.top:c.top));x.beginPath();x.arc(...hd,(c.glove?8:4.6)*k,0,7);x.fillStyle='#1a0f26';x.fill();x.beginPath();x.arc(...hd,(c.glove?6:3)*k,0,7);x.fillStyle=c.glove||c.skin;x.fill();return hd};
  arm(p.armB??-.3,p.foreB??-.1,1);leg(p.legB??-.2,p.shinB??-.3,1);leg(p.legA??.2,p.shinA??.05);L(hip,sh,17,c.top);if(c.belt)L([hip[0]-6*k,hip[1]-2*k],[hip[0]+6*k,hip[1]-2*k],4,c.belt);
  const hc=[nk[0]+Math.sin(le+(p.head||0))*11*k,nk[1]-11*k];x.beginPath();x.arc(...hc,12.6*k,0,7);x.fillStyle='#1a0f26';x.fill();x.beginPath();x.arc(...hc,10.4*k,0,7);x.fillStyle=c.skin;x.fill();
  if(c.hair){x.beginPath();x.arc(hc[0]-1*k,hc[1]-1*k,10.6*k,PI*.86,PI*1.98);x.fillStyle=c.hair;x.fill();if(c.bun){x.beginPath();x.arc(hc[0]-7*k,hc[1]-10*k,4.6*k,0,7);x.fill()}}if(c.band)L([hc[0]-9*k,hc[1]-3*k],[hc[0]+9*k,hc[1]-3*k],3,c.band);
  x.fillStyle='#1a0f26';if(c.straw){x.font=`700 ${12*k}px sans-serif`;x.textAlign='center';x.fillText('x x',hc[0]+2*k,hc[1]+3*k)}else for(const q of[1.6,7]){x.beginPath();x.ellipse(hc[0]+q*k,hc[1]+1*k,1.3*k,(p.blink?.4:2)*k,0,0,7);x.fill()}
  const hd=arm(p.armA??.3,p.foreA??.4);x.restore();return hd}
const vnMix=(a,b,u)=>{const o={};for(const k in {...a,...b})o[k]=(a[k]||0)+((b[k]||0)-(a[k]||0))*u;return o};
/* one clear note, for bells and dials */
function vnTone(f,d=.5,type='sine',v=.08){if(S&&S.mute||!AC||AC.state!=='running')return;const t=AC.currentTime;for(const[k,a]of type==='bell'?[[1,1],[2.01,.5],[2.76,.32],[5.4,.12]]:[[1,1]]){const o=AC.createOscillator(),g=AC.createGain();o.type=type==='bell'?'sine':type;o.frequency.value=f*k;g.gain.setValueAtTime(v*a,t);g.gain.exponentialRampToValueAtTime(.0001,t+d/(k*.6+.4));o.connect(g).connect(aOut());o.start(t);o.stop(t+d)}}

/* ---------- running one ---------- */
const VN_KEY={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',' ':'act',Enter:'act',Backspace:'back',e:'e',q:'q',x:'x',n:'n'};
/* one go. Gives back {won,score,quit,why} */
function vnGo(id,t){
  return new Promise(res=>{
    const V=VENUES.find(v=>v.id===id),D=VNG[id],r=makeRng(window.VN_SEED||S.seed+id+t+Math.floor(live()*1e9)),cv=el('canvas.g'),x=cv.getContext('2d'),old=$('vn');if(old)old.remove();
    const dpr=Math.min(1.5,window.GFX_LOW?1:devicePixelRatio||1);cv.width=VN_W*dpr;cv.height=VN_H*dpr;
    const hh=el('span.h'),ss=el('span.s'),bar=el('i'),tm=el('div.tm',bar),card=el('div.cd'),box=el('div',{id:'vn',role:'dialog','aria-label':D.n},el('div.fr',el('div.hd',el('b',D.n),el('span.t',VN_T[t]),el('span.vsp'),hh,ss),tm,el('div',{style:'position:relative'},cv,card),el('div.kb',[...D.keys,['Esc','leave']].map(([k,w])=>el('span',[].concat(k).map(q=>el('kbd',q)),w)))));
    document.body.append(box);keys.clear();hold=null;P.path=[];$('hud').hidden=true;mode='talk';stHint('');
    let st='intro',lt=performance.now(),dead=0,end=null,raf=0;const pops=[],held=new Set();let sh=0,mg=null,cnt=0;
    const A={t,r,down:held,W:VN_W,H:VN_H,win(s){if(st==='play'){end={won:1,score:Math.max(0,Math.round(s??g.score??0))};st='end';cnt=1.1;snd('win2')}},lose(why){if(st==='play'){end={won:0,score:Math.max(0,Math.round(g.score||0)),why};st='end';cnt=1.1;snd('lose')}},msg(s,c='#fff'){mg={s,c,t:1.5}},pop(a,b,s,c='#fff',z=26){pops.push({a,b,s,c,z,t:.9});if(pops.length>24)pops.shift()},shake(n=8){if(!isStill.matches)sh=Math.max(sh,n)}};
    let g=D.make(t,r,A);
    const btn=(n,c,f)=>el('button'+c,{onclick:e=>{e.stopPropagation();f()}},n);
    const close=o=>{if(dead)return;dead=1;cancelAnimationFrame(raf);removeEventListener('keydown',dn,true);removeEventListener('keyup',up,true);removeEventListener('blur',bl);box.remove();if(g.stop)g.stop();vnG=null;$('hud').hidden=false;keys.clear();res(o)};
    const begin=()=>{card.hidden=true;st='count';cnt=.9;snd('up')},finish=()=>close({...end,quit:0});
    const show=()=>{card.replaceChildren(el('div',el('h2',D.n),D.rules.map(l=>el('p',l)),el('p.goal',D.goal(t)),el('div.row',btn('Begin (Space)','.big.sun',begin),btn('Leave','',()=>close({won:0,score:0,quit:1})))));card.hidden=false};
    const pause=on=>{if(on&&st==='play'){st='pause';held.clear();card.replaceChildren(el('div',el('h2','Paused'),el('p.c','Press Space to carry on, or Esc to leave.')));card.hidden=false}else if(!on&&st==='pause'){card.hidden=true;st='play'}};
    const dn=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=VN_KEY[e.key]??VN_KEY[e.key.toLowerCase()]??(/^[0-9]$/.test(e.key)?e.key:null);if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(st==='end')return finish();return close({won:0,score:0,quit:1})}
      if(e.key==='p'||e.key==='P'){e.stopImmediatePropagation();return pause(st==='play')}if(!k){if(e.key!=='Tab')e.stopImmediatePropagation();return}e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
      if(st==='intro'){if(k==='act')begin();return}if(st==='pause'){if(k==='act')pause(0);return}held.add(k);if(st==='play'&&g.key)g.key(k,1)};
    const up=e=>{const k=VN_KEY[e.key]??VN_KEY[e.key.toLowerCase()]??e.key;held.delete(k);if(st==='play'&&g.key)g.key(k,0)},bl=()=>pause(1);
    addEventListener('keydown',dn,true);addEventListener('keyup',up,true);addEventListener('blur',bl);
    const step=dt=>{
      if(st==='count'){cnt-=dt;if(cnt<=0)st='play'}else if(st==='play'){if(g.time!=null){g.time-=dt;if(g.time<=0){g.time=0;if(g.timeUp)g.timeUp();else A.lose('Time is up.')}}if(st==='play')g.tick(dt)}else if(st==='end'){cnt-=dt;if(cnt<=0)finish()}
      if(mg&&(mg.t-=dt)<=0)mg=null;for(const p of pops)p.t-=dt;while(pops.length&&pops[0].t<=0)pops.shift();sh*=Math.pow(.02,dt)};
    const paint=()=>{x.setTransform(dpr,0,0,dpr,0,0);x.globalAlpha=1;x.save();if(sh>.4)x.translate(Math.sin(performance.now()*.09)*sh,Math.cos(performance.now()*.07)*sh*.6);g.draw(x);x.restore();x.globalAlpha=1;
      for(const p of pops){x.globalAlpha=Math.min(1,p.t*2.4);vnTx(x,p.s,p.a,p.b-(0.9-p.t)*46,p.z,p.c)}x.globalAlpha=1;if(mg){x.globalAlpha=Math.min(1,mg.t*3);vnTx(x,mg.s,VN_W/2,g.msgY||66,30,mg.c);x.globalAlpha=1}
      if(st==='count')vnTx(x,cnt>.35?'Ready':'Go!',VN_W/2,VN_H/2,84,'#ffcb47');if(st==='end'&&end){x.fillStyle='rgba(14,6,24,.5)';x.fillRect(0,0,VN_W,VN_H);vnTx(x,end.won?'Well done!':'Not this time',VN_W/2,VN_H/2,72,end.won?'#ffcb47':'#ff8a9a')}
      hh.textContent=g.lives!=null?'♥'.repeat(Math.max(0,g.lives))+'♡'.repeat(Math.max(0,(g.maxl||3)-g.lives)):'';ss.textContent=g.label?g.label():String(Math.round(g.score||0));tm.hidden=g.time==null;if(g.time!=null){bar.style.width=g.time/(g.max||60)*100+'%';tm.classList.toggle('low',g.time<8)}};
    const fr=()=>{if(dead)return;const n=performance.now(),dt=Math.min(.05,(n-lt)/1000);lt=n;if(!window.VN_MAN)step(dt);if(!dead){paint();raf=requestAnimationFrame(fr)}};
    vnG={id,t,A,get g(){return g},get st(){return st},step,paint,begin,close};show();paint();raf=requestAnimationFrame(fr);
  });
}
/* what you get. The first time counts; after that, one small payment a day for each place */
function vnPay(V,t,score){
  const v=vnV(V.id),first=v.t<=t,day=mtDay(),rec=score>v.b[t];if(rec)v.b[t]=score;let line='';
  if(first){v.t=t+1;const c=[120,260,520][t],it=[{tonic:2},{gring:1,ring:3},{catalyst:1,mutagen:1}][t];S.coins+=c;for(const i in it)S.bag[i]=(S.bag[i]||0)+it[i];line=`${c} coins, ${Object.entries(it).map(([i,n])=>`${n} × ${ITEMS[i].n}`).join(', ')}.`;v.d=day}
  else if(v.d!==day){v.d=day;const c=30+t*25;S.coins+=c;line=`${c} coins. The house pays once a day.`}else line='You have been paid today. This one was for love.';
  return{first,rec,line};
}
/* play, and play again, for as long as you like */
async function vnPlay(id,t){
  const V=VENUES.find(v=>v.id===id);t=clamp(t??vnV(id).t,0,2);const was=vnV(id).t;
  if(V.song)music(V.song);
  for(;;){
    const o=await vnGo(id,t);mode='talk';if(o.quit){break}const p=o.won?vnPay(V,t,o.score):null;if(o.won){hud();save(true)}const v=vnV(id),up=o.won&&t<2;
    const L=o.won?[`${o.score} points.${p.rec?' A new best.':` Your best is ${v.b[t]}.`} ${p.line}`,...(p.first&&t===2?[`You take home a keepsake: ${V.keep[0]}. ${sgTx(V.keep[1])[0]}`]:p.first&&t===0?['There is something else in this building that would like to meet you now.']:[])]:[`${o.why||'So close.'} ${V.lose||'Nobody was watching. Well, everybody was.'}`];
    const k=await say(V.who,L,LOOKS['vn_'+id],[...(up?[`Try ${VN_T[t+1]}`]:[]),'Again','That will do']),pick=up?k:k+1;if(pick===0)t++;else if(pick!==1)break}
  mode='world';music('auto');hud();save(true);if(vnV(id).t>was||vnDue(id))await vnNext(id);
}
