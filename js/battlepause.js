/* Turn battles share one timeline. The offset belongs to this fight only.
   Music outlives a fight, so keep its accumulated offset separately. */
let bpHold=null,bpMusicLost=0;
const bpJobs=new Set();
const bpTurn=()=>!!B&&B.mode!=='brawl'&&!BW;
const bpPaused=()=>!!bpHold;
const bpOffset=()=>B?.pausedMs||0;
const bpNow=()=>(bpHold?.at??performance.now())-bpOffset();
const bpMusicTime=()=>(bpHold?.at??performance.now())-bpMusicLost;
const bpStamp=t=>t&&Math.abs(t-performance.now())<200?t-bpOffset():bpNow();

function bpFrame(fn){
  requestAnimationFrame(t=>{
    if(bpHold)bpHold.frames.push(fn);
    else fn(t-bpOffset());
  });
}
function bpArm(j){
  j.id=setTimeout(()=>{
    bpJobs.delete(j);
    j.fn();
  },Math.max(0,j.due-bpNow()));
}
function bpTimer(fn,ms){
  if(!bpTurn())return setTimeout(fn,ms);
  const j={due:bpNow()+ms,fn};
  bpJobs.add(j);
  if(!bpHold)bpArm(j);
  return j;
}
function bpClear(j){
  if(bpJobs.delete(j))clearTimeout(j.id);
  else if(typeof j==='number')clearTimeout(j);
}

function bpResume(){
  const h=bpHold;
  if(!h)return;
  const elapsed=performance.now()-h.at;
  h.owner.pausedMs=(h.owner.pausedMs||0)+elapsed;
  bpMusicLost+=elapsed;
  bpHold=null;
  h.box.close();
  h.box.remove();
  for(const j of bpJobs)bpArm(j);
  for(const fn of h.frames)bpFrame(fn);
  for(const a of h.animations)if(a.playState==='paused')a.play();
  if(h.audio)h.audio.resume().catch(()=>{});
}
function bpPause(){
  const box=document.createElement('dialog'),button=document.createElement('button');
  box.setAttribute('aria-label','Battle paused');
  box.style.cssText='margin:auto;padding:26px 42px;border:2px solid #ffc853;border-radius:18px;background:#182139;color:white;text-align:center;font:bold 24px system-ui';
  button.textContent='Resume  ·  Esc';
  button.style.cssText='display:block;margin:18px auto 0;padding:10px 22px;border-radius:12px;background:#ffc853;color:#182139;font:bold 16px system-ui;cursor:pointer';
  button.onclick=bpResume;
  box.oncancel=e=>{e.preventDefault();bpResume()};
  box.onclose=()=>{if(bpHold?.box===box)bpResume()};
  box.append('Battle paused',button);
  document.body.append(box);
  const animations=document.getAnimations().filter(a=>a.playState==='running');
  const audio=AC?.state==='running'?AC:null;
  bpHold={at:performance.now(),owner:B,box,animations,audio,frames:[]};
  for(const j of bpJobs)clearTimeout(j.id);
  if(audio)audio.suspend().catch(()=>{});
  for(const a of animations)a.pause();
  try{box.showModal()}catch(e){bpResume()}
}
/* Register before combat shortcuts. Key/pointer releases still clear held inputs. */
addEventListener('keydown',e=>{
  if(!bpHold&&(e.key!=='Escape'||!bpTurn()||!arena.on||e.ctrlKey||e.altKey||e.metaKey))return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(e.repeat)return;
  if(!bpHold)bpPause();
  else if(e.key==='Escape'||e.key==='Enter')bpResume();
},true);
for(const type of ['pointerdown','click','touchstart','touchend','wheel']){
  addEventListener(type,e=>{
    if(!bpHold)return;
    e.stopImmediatePropagation();
    if(type==='click'&&e.target===bpHold.box.querySelector('button'))bpResume();
    else if(!bpHold.box.contains(e.target))e.preventDefault();
  },{capture:true,passive:false});
}
