/* the supplied sounds, laid over snd(). Each event has a few takes, never the same one twice running, a little pitch and a short wait between. */
const SF2={buf:null,busy:0,at:{},pick:{},log:null,next:'',nextT:0,sup:-99,coins:null,save:null,
  load(){if(SF2.buf||SF2.busy||!AC)return;SF2.busy=1;try{const q=atob(CLIPS2_MP3),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);const p=AC.decodeAudioData(u.buffer,b=>{SF2.buf=b},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}};
/* cue: [takes, volume, cooldown seconds] */
const SF2_CUE={move:[['tick1','tick2','tick3'],.5,.055],ok:[['ok1','ok2','ok3'],.5,.07],back:[['back1','back2'],.55,.1],err:[['err1','err2'],.65,.25],
  open:[['open1','open2'],.5,.15],close:[['close1','close2'],.5,.15],tab:[['tab1','tab2'],.55,.08],save:[['save1'],.6,.5],coin:[['coin1','coin2'],.5,.12],
  light:[['light1','light2','light3'],.55,.05],heavy:[['heavy1','heavy2','heavy3'],.65,.07],guard:[['guard1','guard2'],.6,.08],
  bone:[['bone1','bone2','bone3'],.6,.12],crack:[['crack1','crack2'],.7,.3],
  fdirt:[['fdirt1','fdirt2','fdirt3'],.65,.14],fleaf:[['fleaf1','fleaf2'],.65,.14],fwood:[['fwood1','fwood2'],.65,.14],fmetal:[['fmetal1'],.55,.14],fwall:[['fwall1'],.65,.2],
  sdirt:[['sdirt1','sdirt2'],.2,.14],sleaf:[['sleaf1'],.22,.14],swood:[['swood1'],.2,.14],
  boom:[['boom1'],.45,.2],bass:[['bass1'],.75,.6],rise:[['rise1'],.5,1.2],sub:[['sub1'],.7,1.2]};
const sf2Play=(c,vol=1,rate=1)=>{
  if(!SF2.buf||!AC||(S&&S.mute))return false;const[takes,v,cool]=SF2_CUE[c],now=AC.currentTime;if(now-(SF2.at[c]??-99)<cool)return true;SF2.at[c]=now;
  let i=Math.floor(Math.random()*takes.length);if(takes.length>1&&i===SF2.pick[c])i=(i+1)%takes.length;SF2.pick[c]=i;
  const[at,len]=CLIPS2_AT[takes[i]],s=AC.createBufferSource(),g=AC.createGain();s.buffer=SF2.buf;s.playbackRate.value=rate*(c==='rise'||c==='sub'||c==='save'?1:.95+Math.random()*.1);g.gain.value=v*vol;s.connect(g).connect(aOut());s.start(now,at,len+.02);if(SF2.log)SF2.log.push(takes[i]);return true};
/* what is underfoot: boards indoors, leaves among trees, otherwise earth */
const sf2Ground=()=>{try{if(typeof room!=='undefined'&&room)return'wood';const b=String(W.biome(S.x,S.y));return/wood|forest|jungle|grove|marsh|swamp/.test(b)?'leaf':'dirt'}catch(e){return'dirt'}};
const sf2Fight=()=>typeof B!=='undefined'&&!!B;
/* name: what to play. true means the built sound is not wanted as well */
const SF2_ON={
  blip:()=>sf2Play('move'),
  tap:()=>{const k=performance.now()-SF2.nextT<60?SF2.next:'';SF2.next='';
    /* a button that already made its own noise does not click as well */
    if(!k&&AC&&['back','tab','save'].some(c=>AC.currentTime-(SF2.at[c]??-99)<.12))return true;return sf2Play(k||'ok')},
  uiback:()=>sf2Play('back'),uitab:()=>sf2Play('tab'),uisave:()=>sf2Play('save'),uiopen:()=>sf2Play('open'),uiclose:()=>sf2Play('close'),uierr:()=>sf2Play('err'),coin:()=>sf2Play('coin'),
  step:()=>{sf2Play('s'+sf2Ground());return false},
  block:()=>{sf2Play('guard');return false},
  hit:()=>{sf2Play('light');return false},
  punch:()=>{sf2Play('light',1.1,.86);return false},
  hit2:()=>{sf2Play('heavy',.8);return false},
  big:()=>{sf2Play('heavy');sf2Play('bone');return false},
  smash:()=>{sf2Play('heavy');sf2Play('crack');if(AC.currentTime-SF2.sup<9){SF2.sup=-99;sf2Play('bass')}return false},
  ko:()=>{sf2Play('bass');sf2Play('heavy');sf2Play('crack');return false},
  boom:()=>{sf2Play('boom');if(AC.currentTime-SF2.sup<9){SF2.sup=-99;sf2Play('bass')}return false},
  bone:()=>sf2Play('bone'),
  fallbody:()=>sf2Play('f'+sf2Ground()),
  fall:()=>sf2Play('f'+sf2Ground()),
  thud:()=>{if(sf2Fight())sf2Play('f'+sf2Ground(),.7);return false},
  bassdrop:()=>sf2Play('bass'),
  buildup:()=>{const a=sf2Play('rise'),b=sf2Play('sub');SF2.sup=AC?AC.currentTime:-99;return a&&b},
  /* the turn fight charges from nothing: that is the moment to build */
  charge:x=>{if(!x&&sf2Fight()){sf2Play('rise');sf2Play('sub');SF2.sup=AC.currentTime}return false}};
{const o=snd;snd=function(k,x=0){
  if(S&&S.mute)return o(k,x);
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();SF2.load();
    const f=Object.prototype.hasOwnProperty.call(SF2_ON,k)&&SF2_ON[k];if(f&&f(x)){musicCue(k,x);return}}catch(e){}
  return o(k,x)}}
{const f=()=>{if(S&&S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();SF2.load()}catch(e){}};for(const e of['pointerdown','keydown'])addEventListener(e,f,{once:true,capture:true})}
/* which kind of button was that: the click comes here before the game's own 'tap' */
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(!b)return;const t=(b.textContent||'').trim();
  SF2.next=b.getAttribute('role')==='tab'||b.closest('.tabs,.cc-tabs')?'tab':b.id==='pclose'||/^(back|close|cancel|leave|never ?mind|not now)\b/i.test(t)?'back':/^save\b/i.test(t)?'save':'';SF2.nextT=performance.now()},true);
{const o=openPanel;openPanel=function(...a){const was=$('sheet').hidden;o(...a);if(was&&!$('sheet').hidden)snd('uiopen')}}
{const o=closePanel;closePanel=function(){const was=!$('sheet').hidden;o();if(was&&$('sheet').hidden&&!(AC&&AC.currentTime-(SF2.at.back??-99)<.15))snd('uiclose')}}
{const o=toast;toast=function(s,ms){if(typeof s==='string'&&/^(Not enough|No room|You cannot|You can.t|You need)/.test(s))snd('uierr');return o(s,ms)}}
/* coins: the purse changed under the same save */
{const o=hud;hud=function(...a){const r=o(...a);if(S){if(SF2.save===S&&S.coins!==SF2.coins&&AC)snd('coin');SF2.save=S;SF2.coins=S.coins}return r}}
/* crates are wood, poles and lamps are metal */
{const o=bwStrikeProps;bwStrikeProps=function(f,a){const L=BW.props.filter(p=>!p.dead),was=L.map(p=>p.shake);for(const p of L)p.shake=0;o(f,a);L.forEach((p,i)=>{if(p.shake>0)sf2Play(p.k==='pole'||p.k==='lamp'?'fmetal':p.k==='rock'?'heavy':'fwood');else p.shake=was[i]})}}
{const o=bwWallHit;bwWallHit=function(f){sf2Play('fwall');return o(f)}}
{const o=bwSpecial;bwSpecial=function(...a){const r=o(...a);if(BW&&BW.cine&&BW.cine.k==='sup'&&AC&&AC.currentTime-SF2.sup>1)snd('buildup');return r}}
{const o=bwSuper;bwSuper=function(...a){SF2.sup=-99;snd('bassdrop');return o(...a)}}
