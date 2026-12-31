/* the supplied sounds, laid over snd(). Each event has a few takes, never the same one twice running, a little pitch and a short wait between. */
const SF2={buf:null,busy:0,at:{},pick:{},log:null,next:'',nextT:0,sup:-99,coins:null,save:null,
  load(){if(SF2.buf||SF2.busy||!AC)return;SF2.busy=1;try{const q=atob(CLIPS2_MP3),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);const p=AC.decodeAudioData(u.buffer,b=>{SF2.buf=b},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){}}};
/* cue: [takes, volume, cooldown seconds]. The takes carry the names that the Boss gave them */
const SF2_CUE={move:[['cursor'],.4,.055],ok:[['confirm'],.42,.09],back:[['shrinking'],.42,.1],err:[['locked'],.55,.2],open:[['ui_window_pop_down'],.4,.15],close:[['shrinking'],.38,.15],
  tab:[['battle_ui_common'],.42,.08],pickfight:[['battle_ui_common'],.42,.08],tagopt:[['tag_option'],.6,.1],strikeopt:[['striker_option'],.6,.1],splice:[['battle_splice_select'],.55,.2],
  learned:[['move_learned'],.5,.25],save:[['move_learned'],.35,.5],wipe:[['screen_transition'],.4,.3],intobattle:[['transition_into_battle'],.55,1.5],
  light:[['hit_light_1','hit_light_2'],.6,.05],mid:[['hit_mid_1','hit_mid_2','hit_mid_3'],.62,.05],heavy:[['hit_heavy_1','hit_heavy_2'],.68,.07],deep:[['deep_blow_slomo'],.6,1],
  guard:[['hit_on_guard'],.55,.07],hardguard:[['hard_block'],.6,.1],superguard:[['super_guard'],.6,.15],counter:[['counter_detected'],.6,.4],warn:[['dodge_warning'],.5,.3],dizzy:[['dizzy'],.55,.8],
  broken:[['flow_broken'],.55,.4],fail:[['miss_fail'],.4,.4],tech:[['tech_1','tech_2'],.6,.15],grab:[['battle_grab'],.62,.15],biggrab:[['heavy_grab'],.7,.15],tight:[['grab_tighten'],.62,.25],
  swish:[['swish','small_woosh'],.38,.06],swing:[['mid_swoosh','mid_swoosh_2'],.42,.08],bigswing:[['heavy_swoosh','heavy_swoosh_2'],.5,.08],sweep:[['sweep_woosh'],.5,.1],echo:[['echo_woosh','echo_woosh_2'],.42,.1],slow:[['slo_mo_swoosh'],.5,1],
  jump:[['jump_off_ground','jump_ooof_ground_2'],.42,.12],hop:[['hop_2'],.45,.12],otg:[['otg_hop'],.5,.15],land:[['landing_on_feet','small_landing'],.42,.1],skid:[['ground_skid'],.5,.2],thud:[['thud'],.5,.12],bigthud:[['heavy_thud'],.58,.14],
  step:[['footstep','footstep2'],.16,.12],splash:[['splash'],.5,.2],drip:[['small_splash'],.42,.15],
  pierce:[['stab_pierce'],.6,.1],deeppierce:[['sword_deep_pierce'],.62,.15],poke:[['sword_poke'],.55,.07],
  zap:[['elec_zap'],.5,.1],fire:[['fire_blow'],.55,.1],breath:[['fire_breath'],.5,.25],poison:[['poison_and_forcefield'],.5,.25],wing:[['flap'],.5,.15],beam:[['laser_shot'],.5,.12],focus:[['energy_focus'],.45,.4],
  boom:[['boom_1'],.6,.15],super:[['super_activating','super_activating_2'],.62,.8],full:[['super_meter_full'],.55,1],charge:[['charge'],.42,.8],power:[['power_charge'],.45,1],ko:[['ko_sfx'],.72,.8],counterko:[['counter_ko_sfx'],.7,.8],kobreak:[['ko_screen_graphic_break'],.62,.8],
  bone:[['bone1','bone2','bone3'],.45,.12],crack:[['crack1','crack2'],.5,.3],fdirt:[['fdirt1','fdirt2','fdirt3'],.6,.14],fleaf:[['fleaf1','fleaf2'],.6,.14],fwood:[['fwood1','fwood2'],.6,.14],fmetal:[['fmetal1'],.55,.14],fwall:[['fwall1'],.6,.2],bass:[['bass1'],.7,.6],sub:[['sub1'],.6,1.2]};
const SF2_SAME=new Set(['charge','power','super','ko','counterko','kobreak','intobattle','ok','move','open','full','learned','save','sub']);
const sf2Play=(c,vol=1,rate=1)=>{
  if(!SF2.buf||!AC||(S&&S.mute))return false;const[takes,v,cool]=SF2_CUE[c],now=AC.currentTime;if(now-(SF2.at[c]??-99)<cool)return true;SF2.at[c]=now;
  let i=Math.floor(Math.random()*takes.length);if(takes.length>1&&i===SF2.pick[c])i=(i+1)%takes.length;SF2.pick[c]=i;
  const[at,len]=CLIPS2_AT[takes[i]],s=AC.createBufferSource(),g=AC.createGain();s.buffer=SF2.buf;s.playbackRate.value=rate*(SF2_SAME.has(c)?1:.96+Math.random()*.08);g.gain.value=v*vol;s.connect(g).connect(aOut());s.start(now,at,len+.02);if(SF2.log)SF2.log.push(takes[i]);return true};
const sf2Ago=c=>AC?AC.currentTime-(SF2.at[c]??-99):99;
/* what is underfoot: boards indoors, leaves among trees, otherwise earth */
const sf2Ground=()=>{try{if(typeof room!=='undefined'&&room)return'wood';const b=String(W.biome(S.x,S.y));return/wood|forest|jungle|grove|marsh|swamp/.test(b)?'leaf':'dirt'}catch(e){return'dirt'}};
const sf2Fight=()=>typeof B!=='undefined'&&!!B,sf2Brawl=()=>typeof BW!=='undefined'&&!!BW;
/* somebody is speaking: letters, next line and answers make no noise at all */
const sf2Talk=()=>{const t=$('talk');return!!(t&&!t.hidden)||typeof RS!=='undefined'&&!!RS&&!!RS.words};
const SF2_HUSH=new Set(['blip','tap','uiback','uitab','uisave','uiopen','uiclose','uierr']);
/* the element that lands, under the blow */
const SF2_EL={Fire:'fire',Water:'splash',Grass:'poison',Wind:'wing',Cyber:'zap',Metal:'poke',Magic:'focus',Mental:'focus',Dark:'poison'};
const sf2El=t=>{const c=SF2_EL[t];if(c)sf2Play(c,.7)};
const sf2Super=()=>{sf2Play('super');sf2Play('sub');SF2.sup=AC?AC.currentTime:-99;return true};
const sf2Bass=()=>{if(AC.currentTime-SF2.sup<9){SF2.sup=-99;sf2Play('bass')}};
/* name: what to play. true means the built sound is not wanted as well */
const SF2_ON={
  blip:()=>sf2Play('move'),
  tap:()=>{const k=performance.now()-SF2.nextT<60?SF2.next:'';SF2.next='';
    /* a button that already made its own noise does not click as well */
    if(!k&&AC&&['back','tab','save','learned','splice'].some(c=>sf2Ago(c)<.12))return true;return sf2Play(k||(sf2Fight()?'pickfight':'ok'))},
  uiback:()=>sf2Play('back'),uitab:()=>sf2Play('tab'),uisave:()=>sf2Play('save'),uiopen:()=>sf2Play('open'),uiclose:()=>sf2Play('close'),uierr:()=>sf2Play('err'),
  up:()=>sf2Play('learned'),
  miss:()=>sf2Fight()?(sf2Ago('fail')<.1||sf2Play('swish')):sf2Play('err'),
  step:()=>sf2Brawl()?sf2Play('land'):sf2Play('step'),jump:()=>sf2Play('hop'),leap:()=>sf2Play('jump'),
  dash:()=>sf2Play('swing'),whirl:()=>sf2Play(Math.random()<.25?'sweep':'bigswing'),zip:()=>sf2Play('echo'),warp:()=>sf2Play('echo',1,.8),launch:()=>sf2Play('bigswing',1.1,.9),skid:()=>sf2Play('skid'),
  block:()=>{if(sf2Ago('superguard')<.12)return true;return sf2Play('guard')},
  hit:()=>sf2Play('light'),hit2:()=>sf2Play('mid'),punch:()=>sf2Play('mid'),
  big:()=>{const r=sf2Play('heavy');sf2Play('bone');return r},
  smash:()=>{const r=sf2Play('heavy',1.1,.94);sf2Play('crack');sf2Bass();return r},
  ko:()=>{const r=sf2Play(sf2Ago('counter')<2.5?'counterko':'ko');sf2Play('bass');return r},
  kobreak:()=>sf2Play('kobreak'),
  boom:()=>{const r=sf2Play('boom');sf2Bass();return r},
  stab:()=>sf2Play('pierce'),cast:()=>sf2Play('focus'),cast2:()=>sf2Play('focus',.7,1.2),gain:()=>sf2Play('focus'),laser:()=>sf2Play('beam'),pew:()=>sf2Play('beam',.6,1.35),
  bone:()=>sf2Play('bone'),
  fallbody:()=>{sf2Play('bigthud',.6);return sf2Play('f'+sf2Ground())},
  fall:()=>{sf2Play('bigthud',.6);return sf2Play('f'+sf2Ground())},
  thud:()=>{if(sf2Fight())sf2Play('f'+sf2Ground(),.6);return sf2Play('thud')},
  /* in Brawl this name means a hand has closed on somebody, unless a counter has just rung */
  lock:()=>sf2Brawl()?sf2Ago('counter')<.12||sf2Play('grab'):false,
  alert:()=>sf2Brawl()?sf2Play('warn'):false,
  bassdrop:()=>sf2Play('bass'),buildup:()=>SF2.buf?sf2Super():false,power:()=>sf2Play('power'),
  charge:x=>!x?sf2Play('charge'):false};
{const o=snd;snd=function(k,x=0){
  if(SF2_HUSH.has(k)&&sf2Talk())return;if(S&&S.mute)return o(k,x);
  try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();SF2.load();
    const f=Object.prototype.hasOwnProperty.call(SF2_ON,k)&&SF2_ON[k];if(f&&f(x)){musicCue(k,x);return}}catch(e){}
  return o(k,x)}}
{const f=()=>{if(S&&S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();SF2.load()}catch(e){}};for(const e of['pointerdown','keydown'])addEventListener(e,f,{once:true,capture:true})}
/* which kind of button was that: the click comes here before the game's own 'tap' */
addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('button');if(!b)return;const t=(b.textContent||'').trim();
  if(b.closest('.cb-sw')){SF2.next=/^S/.test(t)?'strikeopt':'tagopt';SF2.nextT=performance.now();return}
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
/* the words over the fighters say what has just happened, so they ring too */
const SF2_SAY=[[/^(COUNTER|REVERSAL|READ|TURNED BACK|ANSWERED|REFLECT)/,'counter'],[/^(PERFECT)/,'superguard'],[/^(DODGED|SO CLOSE|PHASED)/,'echo'],[/^(MISS|TOO LATE|WRONG|EARLY|LATE$)/,'fail'],[/^(RECOVER|LET GO|BREAK)/,'tech'],
  [/^(WIDE OPEN|LIGHTS OUT)/,'dizzy'],[/^(BROKEN|FOOLED|BAITED)/,'broken'],[/^LOOK (OUT|UP)/,'warn'],[/^(HOLDING|HELD|HUG)/,'tight'],[/^GROUND BOUNCE/,'otg'],[/^SPLICE/,'splice'],[/^CRITICAL/,'deep']];
window.sf2Word=t=>{const q=SF2_SAY.find(q=>q[0].test(t));if(q)sf2Play(q[1])};
{const o=bwThrow;bwThrow=function(s,v){const r=o(s,v);if(topOf(1-s)>1.9)sf2Play('biggrab');return r}}
{const o=bwBoom;bwBoom=function(s,a,at,type,heavy,...r){if(heavy)sf2El(type);return o(s,a,at,type,heavy,...r)}}
{const o=assault;assault=async function(s,m,...a){const r=await o(s,m,...a);if(m&&m.t)sf2El(m.t[0]);return r}}
{const o=bwTag;bwTag=function(i){const w=B.b.s[0].i,r=o(i);if(B&&B.b.s[0].i!==w||BW&&BW.cine)sf2Play('splice');return r}}
{const o=wipe;wipe=function(f){if(!isStill.matches&&!sf2Fight())sf2Play('wipe');return o(f)}}
{const o=startBattle;startBattle=function(...a){if(!(a[2]&&a[2].quiet))sf2Play('intobattle');return o(...a)}}
/* the bar is full: once, when it gets there */
{const o=bwHud;let was=0;bwHud=function(...a){const r=o(...a);try{const n=B.b.a(0).sp;if(n>=100&&was<100)sf2Play('full');was=n}catch(e){}return r}}
