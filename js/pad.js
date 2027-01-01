/* Keys and controllers, second half: Xbox, PlayStation, Switch and anything else that the browser can see, by wire or Bluetooth.
   A button becomes the key that the game listens to, so every fight, ride and small game works without knowing about it. */
const PZ={id:'',fam:'xbox',ax:[0,0,0,0],was:[],now:[],keys:{},ctx:'',rep:0,repD:'',last:0,shake:0,scan:0,dir:'',spc:0};
const PZ_NAME={xbox:GP_B,ps:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','Up','Down','Left','Right'],ns:['B','A','Y','X','L','R','ZL','ZR','−','+','LS','RS','Up','Down','Left','Right'],any:['1','2','3','4','L1','R1','L2','R2','Select','Start','L3','R3','Up','Down','Left','Right']};
const pzFam=id=>/054c|dualshock|dualsense|playstation|^wireless controller/i.test(id)?'ps':/057e|nintendo|switch|joy-?con|pro controller/i.test(id)?'ns':/045e|xbox|xinput|microsoft/i.test(id)?'xbox':'any';
const pzTitle={xbox:'Xbox controller',ps:'PlayStation controller',ns:'Switch controller',any:'Controller'};
/* on a Switch the right-hand button says yes. You can turn that round on any of them */
const pzFlip=()=>GP.flip<0?PZ.fam==='ns':!!GP.flip,pzYes=()=>pzFlip()?1:0,pzNo=()=>pzFlip()?0:1;
const pzBtn=(g,id)=>{const v=GP.pad[g]&&GP.pad[g][id];if(v!==undefined)return v;const a=GP_ACTS[g].find(q=>q[0]===id),b=a&&a[3];return b===undefined?-1:pzFlip()&&(b===0||b===1)?1-b:b};
const pzLabel=b=>b<0?'':PZ_NAME[PZ.fam][b];
/* ---------- reading it ---------- */
/* a controller that the browser does not know is taught once, button by button: each entry [0,button] or [1,axis,value] */
/* an Xbox controller by Bluetooth or in Firefox can arrive unsorted. Two orders are common; the number of axes says which */
function pzKnown(p){if(p.mapping==='standard'||GP.raw[p.id]||pzFam(p.id)!=='xbox')return null;const n=p.axes.length,B=i=>[0,i],f=[B(0),B(1),B(2),B(3),B(4),B(5)];
  if(n===8)return[...f,[2,2],[2,5],B(6),B(7),B(9),B(10),[1,7,-1],[1,7,1],[1,6,-1],[1,6,1],[1,0,1],[1,1,1],[1,3,1],[1,4,1]];
  if(n>=5)return[...f,[3,2,1],[3,2,-1],B(6),B(7),B(8),B(9),...[0,1,2,3].map(i=>n>5?[4,n-1,i]:null),[1,0,1],[1,1,1],[1,3,1],[1,4,1]];return null}
/* the cross as one axis: eight steps round a clock, resting outside it */
const pzHat=(v,i)=>{if(!(v>=-1.01&&v<=1.01))return 0;const k=Math.round((v+1)*3.5);return[[7,0,1],[3,4,5],[5,6,7],[1,2,3]][i].includes(k)?1:0};
function pzRead(p){
  const raw=p.mapping==='standard'?null:GP.raw[p.id]||pzKnown(p),b=[];let ax;
  if(raw){for(let i=0;i<16;i++){const q=raw[i];b[i]=!q?0:q[0]===2?((p.axes[q[1]]??-1)+1)/2*(p.axes[q[1]]?1:0):q[0]===3?Math.max(0,(p.axes[q[1]]||0)*q[2]):q[0]===4?pzHat(p.axes[q[1]]??9,q[2]):q[0]===0?(p.buttons[q[1]]&&!pzDud(p,q[1],performance.now())?p.buttons[q[1]].value||+p.buttons[q[1]].pressed:0):Math.abs((p.axes[q[1]]??0)-q[2])<(q[3]?.12:.5)?1:0}ax=[16,17,18,19].map(i=>{const q=raw[i];return q?clamp((p.axes[q[1]]||0)*Math.sign(q[2]||1),-1,1):0})}
  else{for(let i=0;i<16;i++)b[i]=p.buttons[i]&&!pzDud(p,i,performance.now())?p.buttons[i].value||+p.buttons[i].pressed:0;ax=[0,1,2,3].map(i=>p.axes[i]||0)}
  const z=(x,y)=>{const l=Math.hypot(x,y);if(l<GP.dead)return[0,0];const k=Math.min(1,(l-GP.dead)/(1-GP.dead))/l;return[x*k,y*k]};return{b,ax:[...z(ax[0],ax[1]),...z(ax[2],ax[3])]}}
/* ---------- what are you doing? ---------- */
const pzTop=()=>[...document.querySelectorAll('dialog[open]')].pop()||document.getElementById('cp-room')||document.getElementById('cb-modes')||document.getElementById('wpause')||document.getElementById('skpause')||document.querySelector('.cpm')||null;
function pzCtx(){
  if(window.gpGun)return'gun';const d=pzTop();if(d)return d.matches('.ix-arcade')?'games':'menu';
  if(mode==='title')return $('title').hidden?'film':'menu';if(typeof snapM!=='undefined'&&snapM)return'snap';if(!$('sheet').hidden)return'menu';
  if(typeof film!=='undefined'&&film)return'film';if(!$('talk').hidden)return $('choices').children.length?'menu':'film';/* a scene waits behind its own fight: then the fight has the buttons */if(typeof RS!=='undefined'&&RS&&!RS.paused)return'film';
  if($('vn'))return'games';if(mode==='battle')return typeof BW!=='undefined'&&BW?(BW.pause?'menu':'fight'):B&&B.wait?'cmd':'fight';
  if(mode==='world')return typeof WV!=='undefined'&&WV.on&&!room?'drive':'walk';return'games'}
/* ---------- holding keys down for it ---------- */
const pzDown=(k,to)=>{if(PZ.keys[k])return;PZ.keys[k]=to||document.body;gpSend('keydown',k,PZ.keys[k])},pzUp=k=>{const t=PZ.keys[k];if(!t)return;delete PZ.keys[k];gpSend('keyup',k,t)},pzAllUp=()=>{for(const k of Object.keys(PZ.keys))pzUp(k)};
/* the browser closes a window for a real Esc only. For ours, nobody would ever hear of it, and you would sit in there for good: so it is told */
const pzHit=(k,to)=>{const d=k==='Escape'?pzTop():null,e=gpSend('keydown',k,to);gpSend('keyup',k,to);
  if(d&&d.tagName==='DIALOG'&&d.open&&d.isConnected&&pzTop()===d&&!e.defaultPrevented&&d.dispatchEvent(new Event('cancel',{cancelable:true}))&&d.open)d.close();return e};
/* ---------- menus: the nearest thing in that direction ---------- */
const pzBox=()=>pzTop()||(!$('sheet').hidden?$('panel'):!$('talk').hidden?$('talk'):mode==='title'?$('title'):mode==='battle'?$('battle'):document.body);
const pzThings=box=>[...box.querySelectorAll('button:not(:disabled),input:not(:disabled),select,textarea,a[href],[tabindex="0"]')].filter(e=>e.getClientRects().length&&e.id!=='seed'&&!e.closest('[inert],.cb-ghost')&&(e.tabIndex>=0||e.matches('.cc-chip,.cc-cut,.wr-item,.cc-tab')));
function pzMove(d){
  const box=pzBox(),L=pzThings(box);if(!L.length)return;let a=document.activeElement;if(!L.includes(a))a=null;
  if(a&&a.matches('input[type=range]')&&(d==='l'||d==='r')){d==='l'?a.stepDown():a.stepUp();a.dispatchEvent(new Event('input',{bubbles:true}));a.dispatchEvent(new Event('change',{bubbles:true}));return}
  let best=null;if(!a)best=L.find(e=>e.matches('.on,.sun,.coral,.chosen,.at,[aria-pressed=true]'))||L[0];
  else{const r=a.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;let bs=1e9;for(const e of L){if(e===a)continue;const q=e.getBoundingClientRect(),x=(q.left+q.right)/2,y=(q.top+q.bottom)/2,v=d==='l'?r.left-q.right:d==='r'?q.left-r.right:d==='u'?r.top-q.bottom:q.top-r.bottom,m=d==='l'?cx-x:d==='r'?x-cx:d==='u'?cy-y:y-cy;if(m<4||v<-Math.min(d==='l'||d==='r'?Math.min(r.width,q.width):Math.min(r.height,q.height),99)*.6)continue;
      const side=d==='l'||d==='r'?Math.max(0,Math.max(q.top-r.bottom,r.top-q.bottom))*3+Math.abs(cy-y)*.3:Math.max(0,Math.max(q.left-r.right,r.left-q.right))*2.4+Math.abs(cx-x)*.3,s=Math.max(0,v)+side;if(s<bs){bs=s;best=e}}}
  if(!best){const p=a&&a.closest('#pbody,.cc-page,.wr-grid');if(p)p.scrollBy({top:d==='u'?-120:d==='d'?120:0});return}
  best.focus({focusVisible:true,preventScroll:true});best.scrollIntoView({block:'nearest',inline:'nearest'});if(typeof snd==='function'&&AC)snd('blip')}
/* which way the stick leans. It has to come most of the way back before it counts as let go, a slanted push keeps the way it had,
   and a stick that was already pushed when a menu opened, or that woke the controller, does nothing until it has been let go */
function pzLean(x,y){const X=Math.abs(x),Y=Math.abs(y),m=Math.max(X,Y),was=PZ.repD;if(PZ.still){if(m>=.5)return'';PZ.still=0}
  if(was){const side=was==='l'||was==='r',on=was==='l'?-x:was==='r'?x:was==='u'?-y:y;if(on>.3&&(side?Y:X)<on*1.6)return was}
  return m<.5?'':X>Y?(x<0?'l':'r'):y<0?'u':'d'}
const PZ_AR={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'};
function pzStep(d){const box=pzBox(),a=document.activeElement,to=a&&box.contains(a)&&!gpTyping(a)?a:null,was=document.activeElement,e=pzHit(PZ_AR[d],to);if(!e.defaultPrevented&&document.activeElement===was)pzMove(d)}
function pzOk(){
  const box=pzBox(),a=document.activeElement;if(mode==='battle'&&B&&B.wait&&!pzTop()){const c=$('acts').querySelector('button.cur:not(:disabled)');if(c)return c.click()}if(a&&box.contains(a)&&a!==box&&a.matches('button,a,[role=option],[role=tab],input[type=checkbox],input[type=radio]')){a.click();return}
  if(mode==='battle'&&B&&B.wait&&!pzTop()){const c=$('acts').querySelector('button.cur:not(:disabled)')||$('acts').querySelector('button:not(:disabled)');if(c)c.click();return}
  if(a&&gpTyping(a)){a.blur();return pzMove('d')}const e=pzHit('Enter');if(!e.defaultPrevented&&!pzHit(' ').defaultPrevented)pzMove('d')}
const PZ_NAMES=['Marnie','Wilf','Odette','Bram','Juno','Tully','Ines','Rook','Fern','Casper','Nadia','Otis','Pip','Selma','Hugo','Wren'];
/* ---------- the controller's own cursor ----------
   The browser only draws its focus ring while the game has the focus, and not at all when a page opens with nothing chosen.
   So this one is ours: it sits on whatever A will press, over every window, and picks a first thing by itself. */
let pzCur=null,pzCurT=0,pzCurTop=null;
function pzMark(menu,ctx,now){
  const hide=()=>{if(pzCur&&!pzCur.hidden){pzCur.hidden=true;try{pzCur.hidePopover()}catch(e){}pzCurTop=null}};
  if(!menu||!gpPadOn)return hide();
  let e=null;const top=pzTop(),box=pzBox();
  if(ctx==='cmd'){e=$('acts').querySelector('button.cur');if(!e||e.querySelector('.hkpt'))return hide()}
  else{
    const a=document.activeElement;if(a&&a!==box&&a!==document.body&&box.contains(a)&&a.getClientRects().length&&!a.matches('dialog,[tabindex="-1"]:not(button)'))e=a;
    else{e=[...box.querySelectorAll('.cur')].find(q=>q.getClientRects().length)||null;
      if(!e&&now>pzCurT){pzCurT=now+150;const L=pzThings(box);e=L.find(q=>q.matches('.on,.sun,.coral,.chosen,.at,[aria-pressed=true]'))||L[0]||null;if(e&&!gpTyping(e))e.focus({focusVisible:true,preventScroll:true})}}
  }
  if(!e){if(!pzCur||pzCur.hidden||now>pzCurT-1)hide();return}
  if(!pzCur){pzCur=el('div',{id:'pzcur'},el('i'));pzCur.setAttribute('popover','manual');pzCur.setAttribute('aria-hidden','true');pzCur.hidden=true;document.body.append(pzCur)}
  if(pzCur.hidden||pzCurTop!==(top||document.body)){pzCurTop=top||document.body;try{pzCur.hidePopover()}catch(q){}pzCur.hidden=false;try{pzCur.showPopover()}catch(q){}}
  const r=e.getBoundingClientRect(),s=`translate(${Math.round(r.left)}px,${Math.round(r.top)}px)`;
  if(pzCur.at!==s+r.width+r.height){pzCur.at=s+r.width+r.height;pzCur.style.transform=s;pzCur.style.width=Math.round(r.width)+'px';pzCur.style.height=Math.round(r.height)+'px'}
}
document.head.append(el('style',`#pzcur{all:unset;position:fixed;left:0;top:0;margin:0;z-index:2147483000;pointer-events:none;box-sizing:border-box;border-radius:8px;box-shadow:0 0 0 3px #ffc23c,0 0 0 6px #0c0a10,0 0 18px 6px rgba(255,194,60,.45);transition:transform .09s ease-out,width .09s,height .09s}#pzcur[hidden]{display:none}
#pzcur i{position:absolute;left:-19px;top:50%;width:30px;height:26px;margin-top:-13px;background:linear-gradient(180deg,#fff,#ffd35a 45%,#c2540a 55%,#6a1c02);clip-path:polygon(0 50%,22% 40%,30% 0,46% 34%,100% 50%,46% 66%,30% 100%,22% 60%);animation:pzcur .7s ease-in-out infinite}@keyframes pzcur{50%{transform:translateX(-5px)}}@media (prefers-reduced-motion:reduce){#pzcur{transition:none}#pzcur i{animation:none}}`));
/* ---------- which one? ----------
   Windows often shows a controller twice, and wheels, pedals and leftovers of other programs count as controllers too. Some of
   those hold a button down for ever. So only a press that we saw happen makes one the controller in use, and a button that is
   down when we first see it, and stays down, is not pressed by anybody until it has come up once. */
const pzSeen={};
function pzWatch(q,now){
  const k=q.index+q.id,s=pzSeen[k]||(pzSeen[k]={t0:now,b:[],dud:[],act:-1e9,push:0}),n=Math.min(q.buttons.length,20);
  for(let i=0;i<n;i++){const v=q.buttons[i].pressed||q.buttons[i].value>.5;if(s.b[i]===undefined){s.b[i]=v;s.dud[i]=v?1:0;continue}if(v!==s.b[i]){s.b[i]=v;s.act=now;if(v)s.new=now;if(!v)s.dud[i]=0}}
  const l=Math.max(Math.abs(q.axes[0]||0),Math.abs(q.axes[1]||0)),far=l>.6&&l<=1.001;if(s.far===undefined)s.far=far;else if(far!==s.far&&(far||l<.4)){s.far=far;s.act=now;if(far)s.new=now}return s}
const pzDud=(q,i,now)=>{const s=pzSeen[q.index+q.id];return!!s&&!!s.dud[i]&&now-s.t0>1200};
function pzChoose(pads,now){
  for(const q of pads)pzWatch(q,now);for(const k in pzSeen)if(!pads.some(q=>q.index+q.id===k))delete pzSeen[k];const at=q=>pzSeen[q.index+q.id];
  let p=pads.find(q=>q.index===PZ.ix&&q.id===PZ.id);if(p&&now-at(p).act<60)PZ.act=now;
  if(!p)p=pads.find(q=>q.mapping==='standard')||pads[0]||null;
  else{/* another one was pressed, and this one did not move with it: then they are two, and that one is in your hands.
       When both move together it is one controller shown twice, and the copy that the browser has sorted is the better one */
    const o=pads.find(q=>q!==p&&at(q).new&&now-at(q).new>90&&now-at(q).new<400&&(q.mapping==='standard'&&p.mapping!=='standard'&&!GP.raw[p.id]||Math.abs(at(p).act-at(q).new)>140&&at(p).act<at(q).new));if(o){pzAllUp();p=o;PZ.act=now;PZ.was=[]}}
  if(p)PZ.ix=p.index;return p}
/* ---------- every frame ---------- */
function pzTick(now){
  requestAnimationFrame(pzTick);let L;try{L=navigator.getGamepads?navigator.getGamepads():[]}catch(e){PZ.barred=1;return}const pads=[...L].filter(q=>q&&q.connected),p=pzChoose(pads,now);
  if(!p){pzMark();if(PZ.id){PZ.id='';pzAllUp();gpPadOff();if(typeof toast==='function')toast('The controller has gone. The keyboard still works.')}return}
  if(PZ.id!==p.id){PZ.id=p.id;PZ.fam=pzFam(p.id);PZ.was=[];const known=p.mapping==='standard'||GP.raw[p.id]||pzKnown(p);if(typeof toast==='function')toast(known?`${pzTitle[PZ.fam]} connected. The buttons are in Options, Controls.`:'This controller is new here. Teach it in Options, Controls.')}
  if(document.hidden||!document.hasFocus()&&window.top===window&&!window.GP_TEST){if(Object.keys(PZ.keys).length)pzAllUp();return}
  if(!document.hasFocus()&&!window.GP_TEST&&now>(PZ.fc||0)&&p.buttons.some(b=>b.pressed)){PZ.fc=now+1500;try{window.focus()}catch(e){}}
  PZ.pad=p;if(PZ.teach)return pzTeach(p);
  const r=pzRead(p),b=PZ.now=r.b.map(v=>v>.4),was=PZ.was,dt=Math.min(.05,(now-PZ.last)/1000||.016);PZ.last=now;PZ.ax=r.ax;const hit=i=>i>=0&&b[i]&&!was[i];PZ.was=b;
  {const n=$('cp-live');if(n&&now>(PZ.lv||0)){PZ.lv=now+60;const w=b.map((v,i)=>v?pzLabel(i):'').filter(Boolean),s=v=>(v<0?'-':'+')+Math.abs(v).toFixed(1);n.textContent=`${w.join(' ')||'Press anything'}   Sticks ${r.ax.map(s).join(' ')}`}}
  if(PZ.ear){for(let i=0;i<16;i++)if(hit(i)){const f=PZ.ear;PZ.ear=null;f(i);break}return}
  if(document.getElementById('axStudio'))return pzMark();/* the studio reads PZ.now itself */
  const woke=!gpPadOn;if(b.some((v,i)=>v&&!was[i])||Math.hypot(r.ax[0],r.ax[1])>.5)gpPadUse();if(!gpPadOn)return;
  /* a press on the cross that wakes it counts, a leaning stick does not */const cross=woke&&(b[12]||b[13]||b[14]||b[15])?0:1;if(woke)PZ.still=cross;const ctx=pzCtx();if(ctx!==PZ.ctx){pzAllUp();PZ.ctx=ctx;PZ.dir='';PZ.still=cross;PZ.lock=woke?null:b.slice()}/* the press that wakes the controller counts */
  /* a button that opened something does not also press the thing it opened */
  if(PZ.lock)for(let i=0;i<16;i++)if(!b[i])PZ.lock[i]=false;const on=i=>i>=0&&b[i]&&!(PZ.lock&&PZ.lock[i]);
  const reading=ctx==='fight'&&window.rrPadChoice?.(hit);
  let[x,y]=r.ax;const dp=reading?[0,0]:[(b[15]?1:0)-(b[14]?1:0),(b[13]?1:0)-(b[12]?1:0)],menu=ctx==='menu'||ctx==='cmd';if(menu||ctx==='games'||GP.dpad)if(dp[0]||dp[1]){x=dp[0];y=dp[1]}
  const D=GP.inv?-1:1;
  pzMark(menu,ctx,now);
  if(menu){
    const d=pzLean(x,y);if(d!==PZ.repD){PZ.repD=d;PZ.rep=now+340;if(d)pzStep(d)}else if(d&&now>PZ.rep&&mode!=='title'){PZ.rep=now+95;pzStep(d)}
    const box=pzBox(),sc=[...box.querySelectorAll('#pbody,.cc-page:not([hidden]),.wr-grid,#pbody>.cols>div')].find(e=>e.scrollHeight>e.clientHeight+4);if(sc&&Math.abs(r.ax[3])>.1)sc.scrollTop+=r.ax[3]*900*dt;
    if(ctx==='cmd'){/* the orders in a turn: the hitting buttons work at once */const death=typeof isDeath==='function'&&isDeath();if(hit(pzYes()))return pzOk();for(const id of['light','heavy','special','partner','swap','guard'])if(pzBtn('fight',id)<12&&hit(pzBtn('fight',id))&&(id==='guard'?death&&dbAsk:death||id==='partner'||id==='swap'))return void pzHit(GP_ACTS.fight.find(a=>a[0]===id)[2]);if(hit(pzNo())||hit(9))pzHit('Escape');return}
    if(hit(pzYes()))return pzOk();if(hit(pzNo())||hit(9)&&mode!=='title')return void pzHit('Escape',document.activeElement);if(hit(4))pzHit('q');if(hit(5))pzHit('e');if(hit(6))pzHit('-');if(hit(7))pzHit('+');
    if(hit(3)&&$('cc-name')){const n=$('cc-name');n.value=r1(PZ_NAMES);n.dispatchEvent(new Event('input',{bubbles:true}))}return}
  if(ctx==='film'){if(hit(pzYes())){pzHit(' ');PZ.spc=now+420}else if(on(pzYes())&&now>PZ.spc){PZ.spc=now+120;gpSend('keydown',' ',null,true)}if(was[pzYes()]&&!b[pzYes()])gpSend('keyup',' ');if(hit(9))pzHit('Escape');return}
  if(ctx==='snap'){if(hit(pzYes()))pzHit(' ');if(hit(pzNo())||hit(9))return void pzHit('Escape');snapM.yaw-=r.ax[2]*dt*1.6;snapM.pitch=clamp(snapM.pitch+r.ax[3]*D*dt*1.2,-.5,1.35);const z=(b[7]?1:0)-(b[6]?1:0);if(z)snapM.fov=clamp(snapM.fov*(1-z*dt),12,75);pzStick('wasd',x,y,1);pzKey('q',on(4));pzKey('e',on(5));return}
  /* sticks */
  if(ctx==='walk'){if(lookFree()&&(r.ax[2]||r.ax[3])){VW.still=0;VW.to-=r.ax[2]*dt*2.7;VW.pitch=clamp(VW.pitch+r.ax[3]*D*dt*1.5,.06,1.1)}pzStick('wasd',x,y,0)}
  else if(ctx==='drive'){pzKey('a',x<-.35);pzKey('d',x>.35);if(r.ax[2]){VW.still=0;VW.to-=r.ax[2]*dt*2.7}}
  else if(ctx==='gun'){pzStick('wasd',x,y,1);const k=innerHeight*1.15*dt;if(r.ax[2]||r.ax[3])window.gpGun(r.ax[2]*Math.abs(r.ax[2])**.4*k,r.ax[3]*D*Math.abs(r.ax[3])**.4*k)}
  else if(ctx==='fight')pzStick('wasd',x,y,1);else pzStick('arrows',x,y,1);
  /* buttons */
  const g=ctx,dw=GP.dpad&&g!=='games';for(const[id,,k]of GP_ACTS[g]){if('wasd'.includes(k)&&g==='walk')continue;const i=pzBtn(g,id);if(i<0||dw&&i>11)continue;
    if(g==='gun'&&id==='fire'){const v=on(i);if(v!==PZ.fire){PZ.fire=v;window.gpGun.fire(v)}continue}
    if(g==='games'){if(id==='act'||id==='one'||id==='two'||id==='three'){pzKey(k,on(i));continue}if(hit(i)&&on(i)){pzHit(k);continue}continue}
    if(id==='pause'||g==='walk'&&!['run'].includes(id)&&k!==' '){if(hit(i)&&on(i))pzHit(k)}else pzKey(k,on(i))}
  /* a race and the small games go with the triggers too, and have more keys than buttons */
  if(g==='games'){const race=typeof rl!=='undefined'&&rl;if(race){if(b[7]&&!b[pzYes()])pzKey('w',1);else pzKey('w',0);pzKey('s',b[6])}else{if(hit(4))pzHit('q');if(hit(7))pzHit('e')}}
  /* a blow you can feel */
  if(GP.rumble&&typeof arena!=='undefined'&&mode==='battle'){const s=arena.shake||0;if(s>PZ.shake+.05&&p.vibrationActuator)try{p.vibrationActuator.playEffect('dual-rumble',{duration:90+Math.min(160,s*500),strongMagnitude:Math.min(1,s*2.2),weakMagnitude:Math.min(1,s*1.5)}).catch(()=>{})}catch(e){}PZ.shake=s}
}
const pzKey=(k,v)=>v?pzDown(k):pzUp(k);
/* a stick as four keys. Walking takes one direction at a time, and keeps it a little, so that it does not flutter */
function pzStick(kind,x,y,both){const K=kind==='wasd'?['a','d','w','s']:['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'],l=Math.hypot(x,y);let w=['','',''];
  if(l<.3)w=[0,0,0,0];else if(both)w=[x<-.38,x>.38,y<-.38,y>.38];else{const X=Math.abs(x)*(PZ.dir==='x'?1.25:1),Y=Math.abs(y)*(PZ.dir==='y'?1.25:1);PZ.dir=X>Y?'x':'y';w=X>Y?[x<0,x>0,0,0]:[0,0,y<0,y>0]}
  K.forEach((k,i)=>{if(!w[i])pzUp(k)});K.forEach((k,i)=>{if(w[i])pzDown(k)})}
/* ---------- the words on the screen follow what is in your hands ---------- */
function gpPadUse(){if(gpPadOn)return;gpPadOn=true;document.body.classList.add('pad')}
function gpPadOff(){if(!gpPadOn)return;gpPadOn=false;document.body.classList.remove('pad');pzAllUp();for(const k of document.querySelectorAll('[data-cp]')){k.textContent=k.dataset.cp;delete k.dataset.cp}}
/* the name of a key right now: gpT('Z') is Z, or the button that does the same */
const PZ_W={Space:' ',Enter:' ',Esc:'Escape',Tab:'Tab',Shift:'Shift'};
function gpT(k,g){const key=PZ_W[k]||gpNorm(k);g=g||(typeof mode!=='undefined'&&mode==='battle'?'fight':'walk');
  if(gpPadOn){const a=GP_ACTS[g].find(q=>q[2]===key);if(a){const n=pzLabel(pzBtn(g,a[0]));if(n)return n}return k}
  const T=GP.key[g]||{};for(const q in T)if(T[q]===key)return q===' '?'Space':q.length===1?q.toUpperCase():q;return k}
setInterval(()=>{if(!gpPadOn||typeof $!=='function')return;for(const b of document.querySelectorAll('#menu [data-key]')){const a=GP_ACTS.walk.find(q=>q[2]===b.dataset.key.toLowerCase()),n=a?pzLabel(pzBtn('walk',a[0])):'';b.dataset.gp={Up:'▲',Down:'▼',Left:'◀',Right:'▶'}[n]||n}
  for(const k of document.querySelectorAll('#acts .kk:not([data-cp]),#acts .cmds span:not([data-cp],.chain-price),#acts .keys:not([data-cp])')){if(k.children.length)continue;const v=k.textContent.replace(/\b(Space|Shift|Tab|[ZXCVQF])\b/g,(m,q)=>gpT(q,'fight'));if(v!==k.textContent){k.dataset.cp=k.textContent;k.textContent=v}}
  for(const k of document.querySelectorAll('kbd:not([data-cp]),.kc:not([data-cp]),.dseq i:not([data-cp])')){if(!k.getClientRects().length)continue;const t=k.textContent.trim(),ui=k.closest('.cb,#wr-room,#sheet,.bp-pause,#cp-room'),f={Arrows:'Stick','W  S':'Stick',Enter:pzLabel(pzYes()),Space:pzLabel(pzYes()),Esc:pzLabel(ui?pzNo():9),'Q  E':pzLabel(4)+'  '+pzLabel(5),Q:pzLabel(4),E:pzLabel(5)}[t];
  let v=ui?f:undefined;if(v===undefined&&/^([A-Z]|Space|Tab|Shift|Esc)$/.test(t)&&!k.closest('button')){v=gpT(t);if(v===t)v=undefined}if(v===undefined&&ui&&k.closest('button')&&/^[A-Z]$/.test(t))v='';if(v!==undefined){k.dataset.cp=k.textContent;k.textContent=v}}},260);
/* the short lines in a fight name keys as well */
{const n=$('line'),o=new MutationObserver(()=>{if(!gpPadOn&&!Object.keys(GP.key.fight).length)return;o.disconnect();const W=document.createTreeWalker(n,4);for(let q;q=W.nextNode();){const v=q.data.replace(/\b(Space|[ZXCVQF])\b(?!')/g,(m,k)=>gpT(k,'fight'));if(v!==q.data)q.data=v}o.takeRecords();o.observe(n,{childList:true,characterData:true,subtree:true})});o.observe(n,{childList:true,characterData:true,subtree:true})}
/* arrow keys walk through every panel, for the keyboard as well */
addEventListener('keydown',e=>{if(e.defaultPrevented||e.cp||$('sheet').hidden||pzTop()||gpTyping(e.target)||e.ctrlKey||e.metaKey||e.altKey)return;const d={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];if(d){e.preventDefault();pzMove(d)}});
/* A controller needs no focus. When the chat beside the game takes it, nothing is let go and no fight or minigame stops:
   Brawl, the counter and walking ask here first; what opens later is stopped below. Leaving the tab still pauses. */
function pzKeeps(){return !document.hidden&&(gpPadOn||PZ.act>0&&performance.now()-PZ.act<15000)}
addEventListener('blur',e=>{if(pzKeeps())e.stopImmediatePropagation()},true);
addEventListener('blur',()=>{if(!gpPadOn)pzAllUp()});requestAnimationFrame(pzTick);

/* ================= the Controls screen ================= */
const GP_PAGES=[['walk','Walking','Out and about. Click a key or a button, then press the new one.'],['fight','Fighting','Every system uses these. Jump, dodge and counter share the hitting keys.'],['drive','Wheels','Steer with the left stick.'],['games','Small games','Races, minigames, dates and the band. The stick is the arrow keys.'],['gun','Gunfight','Left stick walks, right stick aims.'],['pad','Controller','']];
const gpShow=k=>k===' '?'Space':k==='Escape'?'Esc':k.length===1?k.toUpperCase():k.replace('Arrow','');
const gpKeyOf=(g,k)=>{const T=GP.key[g==='fight'?'fight':'walk'];for(const q in T)if(T[q]===k)return q;return k};
/* put a on the place of b: whatever was there changes places with it */
function gpSwapKey(g,canon,to){const T=GP.key[g],from=gpKeyOf(g,canon),there=T[to]||to;if(from===to)return;T[to]=canon;T[from]=there;for(const k in T)if(T[k]===k)delete T[k];gpSave()}
function gpSwapBtn(g,id,b){const old=pzBtn(g,id),o=GP_ACTS[g].find(a=>a[0]!==id&&pzBtn(g,a[0])===b),P=GP.pad[g]=GP.pad[g]||{};P[id]=b;if(o)P[o[0]]=old;gpSave()}
function gpRoom(done){
  if($('cp-room'))return;const was=mode,box=el('div',{id:'cp-room',role:'dialog','aria-modal':'true','aria-label':'Controls'});if(mode==='world')mode='pause';document.body.append(box);let page='walk',msg='';
  const leave=()=>{gpEar=null;PZ.ear=null;PZ.teach=null;removeEventListener('keydown',key,true);cbWipe(box);box.remove();mode=was;if(done)done()};
  const wait=(cell,what,f)=>{gpEar=PZ.ear=null;for(const c of box.querySelectorAll('.wait'))c.classList.remove('wait');cell.classList.add('wait');cell.textContent=what;return f};
  const askKey=(g,a,cell)=>{wait(cell,'Press a key');gpEar=k=>{gpEar=null;k=gpNorm(k);if(k!=='Escape'){if(k==='Enter'||/^(Arrow|F\d|Meta|Alt|Control|CapsLock)/.test(k)||k.length>1&&!['Shift','Tab','Backspace'].includes(k)){msg='That key has a job already. Try another.';snd('miss')}else{gpSwapKey(g,a[2],k);msg='';snd('up')}}draw(a[0],0)}};
  const askBtn=(g,a,cell)=>{if(!PZ.id){msg='Switch a controller on and press any button on it.';return draw(a[0],1)}wait(cell,'Press it');PZ.ear=i=>{gpSwapBtn(g,a[0],i);snd('up');msg='';draw(a[0],1)};gpEar=k=>{gpEar=PZ.ear=null;draw(a[0],1)}};
  const rows=()=>{const g=page;if(g==='pad')return padRows();return GP_ACTS[g].map(a=>{const[id,n,k]=a,own=g==='walk'||g==='fight',fixed=id==='pause'||!own,b=pzBtn(g,id),w='wasd'.includes(k)&&g==='walk';return el('div.cp-r',{'data-id':id},el('span',n),el('button.cp-k',{type:'button',disabled:fixed,'aria-label':n+', key',onclick:e=>askKey(g,a,e.currentTarget)},gpShow(own?gpKeyOf(g,k):gpKeyOf('walk',k)==='x'&&0?k:k)),
      w?el('button.cp-b',{type:'button',disabled:true},'Stick'):el('button.cp-b',{type:'button','aria-label':n+', button',onclick:e=>askBtn(g,a,e.currentTarget)},pzLabel(b)||'None'))})};
  const flip=(n,t,v,f)=>el('div.cp-r.wide',{'data-id':n},el('span',el('b',n),el('small',t)),el('button.cp-k',{type:'button','aria-pressed':String(!!v),onclick:()=>{f();gpSave();draw(n,0)}},v?'On':'Off'));
  const padRows=()=>[flip('Confirm on the right','The Switch way round. It follows your controller until you change it.',pzFlip(),()=>{GP.flip=pzFlip()?0:1}),flip('Walk with the cross','The cross walks instead of opening Team, Bag, Guide and Camp.',GP.dpad,()=>{GP.dpad=GP.dpad?0:1}),flip('Look the other way up','Push up, look down.',GP.inv,()=>{GP.inv=GP.inv?0:1}),flip('Rumble','Blows you can feel.',GP.rumble,()=>{GP.rumble=GP.rumble?0:1;if(GP.rumble&&PZ.pad&&PZ.pad.vibrationActuator)PZ.pad.vibrationActuator.playEffect('dual-rumble',{duration:160,strongMagnitude:.7,weakMagnitude:.5}).catch(()=>{})}),
    el('div.cp-r.wide',{'data-id':'live'},el('span',el('b','What it sends'),el('small',{id:'cp-live'},PZ.barred?'This browser does not let the page see controllers. Chrome or Edge will.':'Press any button on it.')),el('span')),
    el('div.cp-r.wide',{'data-id':'teach'},el('span',el('b','Teach it'),el('small','For a controller whose buttons come out wrong. Takes half a minute.')),el('button.cp-k',{type:'button',disabled:!PZ.id,onclick:()=>pzLearn(box,()=>draw('teach',0))},'Start'))];
  const L=el('div.cb-ladder',GP_PAGES.map(([k,n],i)=>el('button',{type:'button','data-k':k,style:'--i:'+i,onclick:()=>{const f=box.querySelector('.cp-list button:not(:disabled)');if(f)f.focus()},onfocus:()=>{if(page!==k){page=k;msg='';draw()}},onpointerenter:e=>{if(!gpEar&&!PZ.ear&&document.activeElement!==e.currentTarget)e.currentTarget.focus({preventScroll:true})}},el('b',n)))),cd=el('div.cb-card');
  function draw(id,col){const q=GP_PAGES.find(p=>p[0]===page),fam=PZ.id?`${pzTitle[PZ.fam]} connected.`:'No controller yet. Pair it with Windows, then press any button on it.';for(const b of L.children)b.classList.toggle('chosen',b.dataset.k===page);
    cd.replaceChildren(el('div.cb-in',el('div.cb-paper',el('h3',q[1]),el('p',msg||(page==='pad'?fam:q[2]))),el('div.cb-pic',el('div.cp-list'+(page==='pad'?'.one':''),rows()),el('div.cp-end',page==='pad'?el('span'):el('small',fam),el('button.cp-k',{type:'button',onclick:()=>{const g=page==='pad'?null:page;if(g){if(GP.key[g])GP.key[g]={};delete GP.pad[g];if(g!=='fight'&&g!=='walk')0}else{const f=gpFresh();for(const k of['dpad','rumble','flip','inv','dead'])GP[k]=f[k]}gpSave();msg='Back to how it was.';draw()}},'Put it back')))));
    if(id){const r=[...cd.querySelectorAll('.cp-r')].find(e=>e.dataset.id===id),b=r&&r.querySelectorAll('button')[col||0];if(b)b.focus({preventScroll:true})}}
  box.classList.add('cb');box.append(el('div.cb-head',cbRings(),el('h2','Controls')),el('div.cb-line',el('p','Two hands, ten thumbs. Set it how you like it.')),L,cd,el('footer',[['Arrows','Choose'],['Enter','Change'],['Esc','Back']].flatMap(([k,t])=>[el('kbd',k),el('span',t)])));
  const key=e=>{const k=e.key;e.stopImmediatePropagation();if(k==='Escape'){e.preventDefault();if(PZ.teach){PZ.teach=null;return draw('teach',0)}if(!e.repeat)leave();return}const d={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[k];if(d){e.preventDefault();const a=document.activeElement;if(L.contains(a)&&(d==='u'||d==='d')){const Q=[...L.children],i=Q.indexOf(a);Q[(i+(d==='u'?-1:1)+Q.length)%Q.length].focus();return}if(cd.contains(a)&&d==='l'){const r=a.getBoundingClientRect(),more=[...cd.querySelectorAll('button:not(:disabled)')].some(b=>b.getBoundingClientRect().right<=r.left+2&&Math.abs(b.getBoundingClientRect().top-r.top)<8);if(!more)return L.querySelector('.chosen').focus()}pzMove(d)}else if(k!=='Enter'&&k!==' '&&k!=='Tab')e.preventDefault()};
  addEventListener('keydown',key,true);draw();L.firstChild.focus({preventScroll:true});const w=innerWidth;box.animate([{opacity:0},{opacity:1}],{duration:110});cbSlide(box.querySelector('.cb-head'),-w*.4,0);cbSlide(box.querySelector('.cb-line'),-w*.4,0,50);[...L.children].forEach((b,i)=>cbSlide(b,-w*.3,0,60+i*40));cbSlide(cd,w*.3,0,90)}
/* ---------- teaching ---------- */
const PZ_ASK=[...PZ_NAME.any.slice(0,12).map((n,i)=>['the bottom face button','the right face button','the left face button','the top face button','the left shoulder button','the right shoulder button','the left trigger','the right trigger','the small left button (Select, Share, −)','the small right button (Start, Options, +)','the left stick, pressed in','the right stick, pressed in'][i]),'up on the cross','down on the cross','left on the cross','right on the cross','the left stick, pushed right','the left stick, pushed down','the right stick, pushed right','the right stick, pushed down'];
function pzLearn(box,done){const card=box.querySelector('.cb-pic');PZ.teach={i:0,out:[],rest:null,wait:1,done,say(){card.replaceChildren(el('div.cb-ink',{style:'left:3em;right:3em;top:4em;padding:2em'},el('small',`${this.i+1} of ${PZ_ASK.length}`),el('b',{style:'margin:.5em 0'},'Press '+PZ_ASK[this.i]+'.'),el('p','No such button? Press Space. Esc stops.')))}};gpEar=k=>{const T=PZ.teach;if(!T)return gpEar=null;if(k==='Escape'){PZ.teach=null;gpEar=null;return done()}if(k===' '){T.out[T.i]=null;pzNext(T)}};PZ.teach.say()}
function pzNext(T){T.wait=1;if(++T.i>=PZ_ASK.length){GP.raw[PZ.id]=T.out;gpSave();PZ.teach=null;gpEar=null;snd('up');T.done()}else T.say()}
function pzTeach(p){const T=PZ.teach;if(!T.rest)T.rest=[...p.axes];const btn=p.buttons.findIndex(b=>b.pressed||b.value>.6),ax=p.axes.findIndex((v,i)=>Math.abs(v-T.rest[i])>.55);if(T.wait){if(btn<0&&ax<0)T.wait=0;return}
  if(T.i<16&&btn>=0)T.out[T.i]=[0,btn];else if(ax>=0){const v=p.axes[ax];/* a cross on one axis says a different number for each side */T.out[T.i]=[1,ax,Math.round(v*100)/100,T.i<16&&Math.abs(T.rest[ax])>1?1:0]}else return;snd('tap');pzNext(T)}
/* ---------- the way in: Options and both pauses ---------- */
{const o=settingsPanel;settingsPanel=function(...a){const r=o.apply(this,a),b=$('pbody').firstElementChild;if(b)b.prepend(el('button.coral',{onclick:()=>gpRoom()},'Controls and controllers'));const h=[...$('pbody').querySelectorAll('h3')].find(q=>q.textContent==='Controls');if(h&&h.nextElementSibling)h.nextElementSibling.after(el('button',{style:'margin-top:10px',onclick:()=>gpRoom()},'Change the keys and buttons'));return r}}
document.head.append(el('style',`
#cp-room{z-index:70!important;--sc:#7a4cf0;--si:#fff;--st:#c1a8ff}#cp-room .cb-ladder{width:23em}#cp-room .cb-ladder button{width:18.4em}#cp-room .cb-ladder button b{font-size:1.25em}#cp-room .cb-ladder button.chosen{width:20em}
#cp-room .cb-card{width:62em}#cp-room .cb-pic{display:flex;flex-direction:column;padding:.8em 1.4em .8em}#cp-room .cb-paper{padding-block:1em .8em}
.cp-list{position:relative;flex:1;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:min-content;gap:.32em 1.1em;align-content:start}.cp-list.one{grid-template-columns:1fr;gap:.7em}
.cp-r{display:grid;grid-template-columns:1fr 6.2em 6.2em;align-items:center;gap:.4em;background:#0c0a10;color:#fbf7ec;padding:.2em .3em .2em 1em;clip-path:polygon(0 0,calc(100% - .7em) 0,100% .7em,100% 100%,0 100%)}.cp-r>span{font:600 1.05em/1.15 var(--body)}
.cp-r.wide{grid-template-columns:1fr 9em;padding:.6em .8em .6em 1.4em}.cp-r.wide b{display:block;font:900 1.2em/1.1 var(--slant)}.cp-r.wide small{font:600 1em/1.3 var(--body)!important;letter-spacing:0!important;text-transform:none!important;color:#b9bcc6}
#cp-room :is(.cp-k,.cp-b){border:0;border-radius:0;min-height:0;height:2.15em;padding:0 .4em;font:900 .92em/1 var(--slant);background:#fbf7ec;color:#0c0a10;box-shadow:none;text-shadow:none;cursor:var(--cur);white-space:nowrap;overflow:hidden}#cp-room .cp-b{background:#b9bcc6}
#cp-room :is(.cp-k,.cp-b):disabled{background:#3b3a46;color:#b9bcc6;cursor:default}#cp-room :is(.cp-k,.cp-b):is(:hover,:focus-visible):not(:disabled){background:#ffc23c;outline:0}#cp-room .wait{background:#a8e02a!important;font-size:.8em!important}
body.pad #battle #acts [data-key]::after{display:none}body.pad #menu [data-gp]::after{content:attr(data-gp)!important}body.pad #menu [data-gp=""]::after{display:none}
.cp-end{position:relative;display:flex;align-items:center;justify-content:space-between;margin-top:.6em}.cp-end small{background:#0c0a10;color:#fbf7ec;padding:.5em 1em}#cp-room .cp-end .cp-k{padding:0 1.6em}`));
