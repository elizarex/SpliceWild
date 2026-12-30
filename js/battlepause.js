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
function bpBar(c,enemy=false){
  const hp=Math.max(0,c.hp),max=maxHp(c);
  return el('div.bp-hp.sk-well',{role:'meter','aria-label':nameOf(c)+' health','aria-valuemin':0,'aria-valuemax':max,'aria-valuenow':hp,title:hp+' / '+max},
    el('i.sk-raise'+(enemy?'.enemy':hp<=max/2?'.low':''),{style:'width:'+Math.min(100,hp/max*100)+'%'}));
}
function bpStatus(){
  const b=B.b,me=b.a(0).c,foe=b.a(1).c,team=b.s[0],left=b.alive(1).length;
  const step=b.over?'Fight over':b.needSwap?'Choose a replacement':B.wait?'your move':!b.turn?'Opening':
    defAsk||B.bpSide===1&&!press&&!dbAsk?nameOf(foe)+' moves':'your move';
  const turn=b.turn+(B.wait&&!b.needSwap?1:0);
  const weapon=SWORDS[foe.w]?.n;
  const cards=team.team.map(({c},i)=>{
    const active=i===team.i,low=c.hp<=maxHp(c)/2;
    return el('div.bp-card'+(active?'.active':'')+(low?'.low':''),
      pic(c,128),el('b',nameOf(c)),el('span','Level '+c.lv+', '+(!c.hp?'out':active?'fighting now':low?'bruised':'fine')),bpBar(c));
  });
  return el('section.bp-info',
    el('div.bp-versus',el('strong',nameOf(me)+' against '+nameOf(foe)),el('span',turn?'Turn '+turn+', '+step:step)),
    el('div.bp-foe.sk-well',el('div.sk-raise',el('strong',B.opt.foeName||(B.opt.trainer?'Trainer':'Wild encounter')),left===1?'Last monster':left+' left'),
      el('div.bp-detail',el('b',nameOf(foe)+', level '+foe.lv),el('span',typesOf(foe).join(' / ')+(weapon?', carries '+weapon:''))),bpBar(foe,true)),
    el('div.bp-team',cards));
}
function bpSelect(i){
  const h=bpHold;
  h.index=i;
  h.buttons.forEach((b,k)=>{b.classList.toggle('chosen',i===k);b.tabIndex=i===k?0:-1});
  h.buttons[i].focus({preventScroll:true});
}
function bpMenu(page='main',index=0){
  const h=bpHold,b=B.b;
  h.page=page;
  const back=()=>bpMenu('main',page==='options'?2:1);
  const lock=B.opt.trainer||B.opt.story||B.opt.stadium?'Not from a trainer':
    B.opt.spectate?'Watching only':b.over?'Fight over':b.needSwap?'Choose a replacement':
    !B.wait||defAsk||press||ST.on?'Wait for your turn':'';
  const choices=[
    ['Carry on',bpResume,'Esc'],
    ['How to fight',()=>bpMenu('help')],
    ['Options',()=>bpMenu('options')],
    ['Run for it',()=>{bpResume();go({a:'run'})},lock,!!lock]];
  let title='Pause',right=h.status;
  if(page==='options'){
    title='Options';
    const cycle=(label,key,values,labels,defaultValue)=>{
      const i=Math.max(0,values.indexOf(S[key]??defaultValue));
      return [label,()=>{S[key]=values[(i+1)%values.length];bpMenu(page,h.index)},labels[i]];
    };
    choices.splice(0,4,cycle('Sound','mute',[false,true],['On','Off'],false),
      cycle('Music','music',['normal','low','off'],['Normal','Low','Off'],'normal'),
      cycle('Battle speed','fast',[false,true],['Normal','Fast'],false),
      cycle('Combo timing','timing',['normal','relaxed','auto'],['Normal','Relaxed','Automatic'],'normal'),
      ['Back',back,'Esc']);
  }else if(page==='help'){
    title='How to fight';
    choices.splice(0,4,['Back',back,'Esc']);
    right=el('section.bp-help.sk-well',el('strong',isDeath()?'Deathblow':'Classic'),
      el('p',isDeath()?'Use Z, X and C for light, medium and heavy hits. Follow a sequence before your AP runs out. Enter ends the chain.':
        'Choose a move. Press Space when the squares meet. Press C for a red counter. Guard restores energy.'),
      el('strong','Defend'),el('p','Watch the wind-up. Press Z to jump, X to dodge or C to counter on the flash.'),
      el('strong','Capture'),el('p','In a wild fight, weaken your target and throw a ring. Tap Space in bursts. Let the red bar cool.'));
  }
  h.buttons=choices.map(([label,act,hint,disabled],i)=>el('button.'+(disabled?'sk-well':'sk-raise'),
    {disabled:!!disabled,onpointermove:()=>{if(!disabled&&h.index!==i)bpSelect(i)},onclick:act},label,hint?el(disabled?'small':'kbd',hint):null));
  const rail=el('section.bp-rail',el('h2.sk-title',{id:'bp-title'},title),h.buttons);
  h.box.replaceChildren(el('div.bp-band',el('div.bp-grid',rail,right)),
    el('footer',el('kbd','W  S'),'Choose',el('kbd','Enter'),'Do it',el('kbd','Esc'),page==='main'?'Back to the fight':'Back'));
  bpSelect(index);
}
function bpPause(){
  const box=el('dialog.bp-pause',{'aria-labelledby':'bp-title'});
  box.oncancel=e=>{e.preventDefault();bpResume()};
  box.onclose=()=>{if(bpHold?.box===box)bpResume()};
  document.body.append(box);
  const animations=document.getAnimations().filter(a=>a.playState==='running');
  const audio=AC?.state==='running'?AC:null;
  bpHold={at:performance.now(),owner:B,box,animations,audio,frames:[]};
  for(const j of bpJobs)clearTimeout(j.id);
  if(audio)audio.suspend().catch(()=>{});
  try{
    for(const a of animations)a.pause();
    bpHold.status=bpStatus();
    bpMenu();
    box.showModal();
    bpSelect(0);
  }catch(e){bpResume();throw e}
}
/* Capture before combat shortcuts. Releases still clear held inputs. */
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(),h=bpHold;
  if(!h&&(!['escape','p'].includes(k)||!bpTurn()||!arena.on||e.ctrlKey||e.altKey||e.metaKey))return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(e.repeat)return;
  if(!h){
    /* one step back first, when a list inside the fight menu is open */
    const back=k==='escape'&&B.wait&&[...$('acts').querySelectorAll('button')].find(b=>b.textContent.trim()==='Back');
    if(back)return back.click();
    return bpPause();
  }
  if(k==='escape')return h.page==='main'?bpResume():bpMenu('main',h.page==='options'?2:1);
  if(k==='enter')return h.buttons[h.index].click();
  const d=['arrowup','arrowleft','w'].includes(k)?-1:['arrowdown','arrowright','s','tab'].includes(k)?1:0;
  if(d){
    let i=h.index;
    do{i=(i+d+h.buttons.length)%h.buttons.length}while(h.buttons[i].disabled);
    bpSelect(i);
  }
},true);
for(const type of ['pointerdown','click','touchstart','touchend','wheel']){
  addEventListener(type,e=>{
    if(!bpHold)return;
    if(type==='click'&&bpHold.box.contains(e.target))return;
    e.stopImmediatePropagation();
    if(!bpHold.box.contains(e.target))e.preventDefault();
  },{capture:true,passive:false});
}
