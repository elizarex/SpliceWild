/* Keys and controllers, first half. Loaded before everything else, so that a changed key is translated before anybody hears it.
   Prefix cp. The second half, js/pad.js, reads the controller and draws the Controls screen.
   A group is what you are doing: walk, fight, drive, games, gun. Every action has the key that the game listens to, and a button. */
const GP_B=['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','Up','Down','Left','Right'];
/* [id, words, key, button number] */
const GP_ACTS={
  walk:[['up','Walk away','w'],['down','Walk closer','s'],['left','Walk left','a'],['right','Walk right','d'],['run','Run, while held','Shift',7],['talk','Talk, open, pick up',' ',0],['sneak','Sneak','c',1],['hug','Hug your monster','h',2],['ride','Ride your monster','r',3],['car','Get into a vehicle','x',10],
    ['turnl','Turn the view left','q',4],['turnr','Turn the view right','e',5],['behind','View from behind','v',11],['snap','Snapshot','p',6],['map','Map','m',8],['team','Team','t',12],['bag','Bag','b',14],['guide','Field guide','g',15],['camp','Camp or picnic','k',13],['pause','Pause','Escape',9]],
  fight:[['light','Light hit. Jump over a blow','z',2],['heavy','Heavy hit. Dodge','x',3],['special','Special. Counter','c',1],['jump','Jump. Hit on the beat',' ',0],['guard','Guard, while held','v',5],['dash','Dash','Shift',7],['break','Break a combo','q',6],['partner','Call your partner','f',4],['swap','Swap fighter','Tab',15],['ring','Throw a ring','r',12],['taunt','Taunt','t',13],['pause','Pause','Escape',9]],
  drive:[['gas','Go','w',7],['stop','Brake and reverse','s',6],['hand','Handbrake',' ',0],['horn','Horn','h',2],['out','Get out','x',3],['pause','Pause','Escape',9]],
  games:[['act','The main button',' ',0],['one','First extra','z',2],['two','Second extra','x',3],['three','Third extra','c',5],['quit','Leave','Escape',1],['pause','Pause','p',9]],
  gun:[['fire','Fire',' ',7],['duck','Duck, while held','c',6],['load','Reload','r',2],['call','Call your partner','e',3],['pause','Pause','Escape',9]]};
const GP_KEY='splicewild-controls',gpFresh=()=>({key:{walk:{},fight:{}},pad:{},raw:{},dpad:0,rumble:1,flip:-1,inv:0,dead:.28});
let GP=gpFresh();
try{const d=JSON.parse(localStorage.getItem(GP_KEY)||'null');if(d&&typeof d==='object'){const f=gpFresh();for(const g of['walk','fight'])for(const k in(d.key&&d.key[g])||{}){const v=d.key[g][k];if(typeof v==='string'&&v.length<12&&k.length<12)f.key[g][k]=v}
  for(const g in GP_ACTS)for(const[id]of GP_ACTS[g]){const v=d.pad&&d.pad[g]&&d.pad[g][id];if(Number.isInteger(v)&&v>=-1&&v<16)(f.pad[g]=f.pad[g]||{})[id]=v}
  if(d.raw&&typeof d.raw==='object')for(const k of Object.keys(d.raw).slice(0,12))if(Array.isArray(d.raw[k]))f.raw[k]=d.raw[k];for(const k of['dpad','rumble','inv'])f[k]=d[k]?1:0;if([-1,0,1].includes(d.flip))f.flip=d.flip;if(d.dead>=.1&&d.dead<=.6)f.dead=d.dead;GP=f}}catch(e){}
const gpSave=()=>{try{localStorage.setItem(GP_KEY,JSON.stringify(GP))}catch(e){}};
const gpCode=k=>k===' '?'Space':k==='Shift'?'ShiftLeft':/^[a-z]$/i.test(k)?'Key'+k.toUpperCase():/^\d$/.test(k)?'Digit'+k:k;
const gpNorm=k=>k.length===1?k.toLowerCase():k;
/* a key press made by us: same path as a real one, and marked so that it is not translated twice */
function gpSend(type,key,to,rep){const e=new KeyboardEvent(type,{key,code:gpCode(key),bubbles:true,cancelable:true,repeat:!!rep,shiftKey:key==='Shift'&&type==='keydown'});e.cp=1;(to&&to.isConnected?to:document.body||window).dispatchEvent(e);return e}
let gpEar=null,gpPadOn=false;const gpHeld={};
const gpTyping=t=>!!(t&&t.matches&&t.matches('input:not([type=range],[type=checkbox],[type=radio]),textarea,select'));
/* two swapped keys never leave anything without a key: what you put on J, J puts on the old one */
for(const type of['keydown','keyup'])addEventListener(type,e=>{
  if(e.cp||!e.isTrusted&&!window.GP_TEST)return;
  if(gpEar){e.preventDefault();e.stopImmediatePropagation();if(type==='keydown'&&!e.repeat)gpEar(e.key);return}
  if(type==='keydown'&&gpPadOn&&typeof gpPadOff==='function'&&!(PZ.now&&PZ.now.some(Boolean)))gpPadOff();
  if(gpTyping(e.target)||e.ctrlKey||e.metaKey||e.altKey&&type==='keydown')return;
  const k=gpNorm(e.key);let to;if(type==='keyup'){to=gpHeld[k];delete gpHeld[k]}else{const T=GP.key[typeof mode!=='undefined'&&mode==='battle'?'fight':'walk'];to=T[k];if(to)gpHeld[k]=to}
  if(!to||to===k)return;e.stopImmediatePropagation();if(gpSend(type,to,e.target===window||e.target===document?null:e.target,e.repeat).defaultPrevented)e.preventDefault()
},true);
