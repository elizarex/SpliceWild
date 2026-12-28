/* Splicewild: rules and content tables. Everything random goes through a seeded generator. */
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function makeRng(seed){
  let a=(typeof seed==='string'?hashStr(seed):seed)>>>0;
  const r=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  r.int=(lo,hi)=>lo+Math.floor(r()*(hi-lo+1));
  r.pick=l=>l[Math.floor(r()*l.length)];
  r.chance=p=>r()<p;
  r.range=(lo,hi)=>lo+r()*(hi-lo);
  r.shuffle=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
  r.weighted=o=>{const e=Object.entries(o);let t=e.reduce((s,x)=>s+x[1],0)*r();for(const[k,w]of e){t-=w;if(t<=0)return k}return e[0][0]};
  return r;
}
const live=makeRng((Date.now()^(Math.random()*1e9))>>>0);
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
let uidN=0;const uid=()=>Date.now().toString(36)+(uidN++).toString(36)+Math.floor(live()*1296).toString(36);

/* ---------- types ---------- */
const TYPES={
  Fire:  {c:'#f2542d',hue:[8,24],beats:['Grass','Metal','Dark']},
  Water: {c:'#2f8fe0',hue:[204,220],beats:['Fire','Earth','Cyber']},
  Grass: {c:'#55b13c',hue:[92,138],beats:['Water','Earth','Mental']},
  Earth: {c:'#b07a48',hue:[22,36],beats:['Fire','Wind','Cyber']},
  Wind:  {c:'#7fd0b4',hue:[152,172],beats:['Water','Grass','Melee']},
  Metal: {c:'#9fb0c4',hue:[206,226],beats:['Water','Grass','Magic']},
  Melee: {c:'#c23a4e',hue:[344,358],beats:['Earth','Metal','Normie']},
  Mental:{c:'#ff7fbe',hue:[312,332],beats:['Wind','Melee','Normie']},
  Cyber: {c:'#1fd6d0',hue:[174,188],beats:['Wind','Metal','Mental']},
  Magic: {c:'#a45cf0',hue:[266,288],beats:['Fire','Melee','Cyber']},
  Dark:  {c:'#54428c',hue:[238,260],beats:['Mental','Magic','Dark']},
  Normie:{c:'#d8c096',hue:[32,46],beats:['Magic','Dark']}
};
for(const k in TYPES)TYPES[k].d={Fire:'#8f2010',Water:'#123f7a',Grass:'#1f5a1d',Earth:'#573a22',Wind:'#22604e',Metal:'#3c4a5e',Melee:'#6e1426',Mental:'#8a2a62',Cyber:'#0a5a66',Magic:'#4a1f86',Dark:'#241a4a',Normie:'#6a5636'}[k];
const TYPE_NAMES=Object.keys(TYPES);
/* the first version of the game had eight elements; saves from then are translated */
const OLD_TYPE={Ember:'Fire',Tide:'Water',Bloom:'Grass',Volt:'Cyber',Stone:'Earth',Frost:'Magic',Gale:'Wind',Gloom:'Dark'};
/* One rule to remember: you hit hard what you beat, and what you beat hits you softly. */
function matchup(att,def){
  if(TYPES[att].beats.includes(def))return 1.6;
  if(TYPES[def].beats.includes(att)||att===def)return .62;
  return 1;
}
function effectiveness(attTypes,defTypes){return Math.max(...attTypes.map(a=>defTypes.reduce((m,d)=>m*matchup(a,d),1)))}

/* ---------- move effects ---------- */
/* v means: a chance in % for foe effects, a strength for the rest */
const sure=(v,a,b)=>v>=100?a:`${v}% ${b}`;
const FX={
  burn:{w:.035,t:v=>sure(v,'burns the foe','to burn')},venom:{w:.035,t:v=>sure(v,'poisons the foe','to poison')},
  chill:{w:.035,t:v=>sure(v,'chills the foe','to chill')},shock:{w:.035,t:v=>sure(v,'shocks the foe','to shock')},
  atkDn:{w:.022,t:v=>sure(v,'lowers attack','to lower attack')},defDn:{w:.024,t:v=>sure(v,'lowers defense','to lower defense')},spdDn:{w:.018,t:v=>sure(v,'slows the foe','to slow')},
  atkUp:{w:1.5,t:v=>`raises your attack${v>1?' a lot':''}`},defUp:{w:1.3,t:v=>`raises your defense${v>1?' a lot':''}`},spdUp:{w:1.1,t:v=>`raises your speed${v>1?' a lot':''}`},
  drain:{w:.035,t:v=>`heals you for ${v}% of the damage`},heal:{w:.075,t:v=>`restores ${v}% health`},shield:{w:.07,t:v=>`shield worth ${v}% health`},
  energize:{w:.55,t:v=>`gives back ${v} energy`},first:{w:.8,t:()=>'strikes first'},crit:{w:.7,t:()=>'often lands critical hits'},
  /* ---- round two: things that need a memory. battle.js keeps the promises made here ---- */
  multi:{w:.22,t:v=>`splits into ${v} quick hits`},build:{w:.9,t:()=>'hits three times, each harder than the last'},
  bomb:{w:-1.25,t:v=>`lands ${v} turns later, and guarding does not help`},grudge:{w:.017,t:v=>`up to ${v}% stronger the more hurt you are`},
  hunt:{w:.017,t:v=>`${v}% stronger once the foe is below half health`},avenge:{w:.014,t:v=>`${v}% stronger if you were hit this turn`},rush:{w:.017,t:v=>`up to ${v}% stronger the faster you are than the foe`},
  bulk:{w:.4,t:()=>'hits with defense instead of attack'},shatter:{w:.6,t:()=>'smashes shields before it lands'},recoil:{w:-.045,t:v=>`you take ${v}% of the damage back`},
  counter:{w:.036,t:v=>`until you act again, sends back ${v}% of any hit`},seed:{w:.24,t:v=>`saps ${v}% health a turn for 3 turns and feeds it to you`},tire:{w:.5,t:v=>`drains ${v} energy from the foe`},
  focus:{w:.024,t:v=>`your next attack is ${v}% stronger`},cleanse:{w:1.2,t:()=>'clears your ailments and lowered stats'},swapSt:{w:1.2,t:()=>'swaps raised and lowered stats with the foe'},copySt:{w:1.2,t:()=>'copies every raised stat the foe has'},
  heat:{w:1.1,t:()=>'brings a heat wave for 5 turns'},rain:{w:1.1,t:()=>'brings rain for 5 turns'},gale:{w:1.1,t:()=>'brings a gale for 5 turns'},dusk:{w:1.1,t:()=>'brings an early dusk for 5 turns'},aurora:{w:1.1,t:()=>'brings an aurora for 5 turns'},
  /* quirks: only the Move Factory makes these */
  twin:{w:.9,q:'Twin',t:()=>'hits twice at 60% power'},pierce:{w:.7,q:'Piercing',t:()=>'ignores resistance, shields and guard'},
  echo:{w:.7,q:'Echoing',t:()=>'repeats at half power next turn'},chaos:{w:0,q:'Chaotic',t:()=>'power swings from half to double'},
  reckless:{w:-.4,q:'Reckless',t:()=>'+40% power, but you take recoil'},leech:{w:.8,q:'Hungry',t:()=>'steals 2 energy'}
};
const QUIRKS=Object.keys(FX).filter(k=>FX[k].q);
/* weather leans on two types and lifts two others, for both sides alike */
const WEATHER={heat:{n:'Heat wave',up:['Fire','Earth'],dn:['Water','Magic'],c:[1,.62,.25]},rain:{n:'Rain',up:['Water','Cyber'],dn:['Fire','Earth'],c:[.45,.68,1]},gale:{n:'Gale',up:['Wind','Grass'],dn:['Metal','Melee'],c:[.7,1,.86]},dusk:{n:'Early dusk',up:['Dark','Mental'],dn:['Normie','Wind'],c:[.62,.4,.9]},aurora:{n:'Aurora',up:['Magic','Metal'],dn:['Dark','Grass'],c:[.6,1,.9]}};
/* effects whose number is a switch or a count, so fusing keeps the bigger one instead of adding them up */
const FLAG_FX=new Set(['first','crit','twin','pierce','echo','chaos','reckless','leech','build','bulk','shatter','cleanse','swapSt','copySt',...Object.keys(WEATHER)]),COUNT_FX=new Set(['multi','bomb','tire','seed']);
const FOE_FX=['burn','venom','chill','shock','atkDn','defDn','spdDn'];
const SHAPES={bolt:['Lance','Dart','Shot'],wave:['Surge','Wave','Rush'],slam:['Crash','Hammer','Quake'],beam:['Ray','Beam','Laser'],swarm:['Swarm','Barrage','Flurry'],burst:['Nova','Burst','Blast'],aura:['Rite','Aura','Charm']};

function moveCost(m){
  let c=m.p/21+m.fx.reduce((s,[k,v])=>s+FX[k].w*(FLAG_FX.has(k)?1:v),0);
  c-=(100-m.acc)/22; if(m.t.length>1)c+=.4; c-=(m.tier-1)*.7;
  return clamp(Math.round(c),1,9);
}
function mk(n,t,p,acc,d,fx=[],lv=1){const m={n,t:[t],p,acc,d,fx,tier:1};m.c=moveCost(m);m.lv=lv;return m}
const BASE_MOVES=[
  /* Fire */
  mk('Cinder Flick','Fire',40,100,'bolt'),mk('Flame Lick','Fire',62,100,'wave',[['burn',25]],2),mk('Furnace Slam','Fire',98,85,'slam',[['burn',10]],3),mk('Stoke','Fire',0,100,'aura',[['atkUp',2]]),
  mk('Matchstick Jab','Fire',44,100,'slam',[['burn',12]]),mk('Bonfire Waltz','Fire',74,95,'swarm',[['burn',18]],2),mk('Dragon Sneeze','Fire',112,75,'beam',[['burn',20]],3),
  /* Water */
  mk('Drip Dart','Water',40,100,'bolt'),mk('Undertow','Water',62,100,'wave',[['spdDn',40]],2),mk('Breaker','Water',98,85,'wave',[],3),mk('Mending Tide','Water',0,100,'aura',[['heal',40]]),
  mk('Bubble Barrage','Water',46,100,'swarm',[['spdDn',15]]),mk('Pressure Hose','Water',76,95,'beam',[['defDn',20]],2),mk('Whale Drop','Water',116,75,'slam',[],3),
  /* Grass */
  mk('Thorn Toss','Grass',40,100,'swarm'),mk('Sap Siphon','Grass',55,100,'beam',[['drain',50]],2),mk('Root Rampage','Grass',98,85,'slam',[],3),mk('Pollen Haze','Grass',0,95,'aura',[['venom',100]]),
  mk('Vine Lash','Grass',46,100,'wave',[['spdDn',15]]),mk('Mushroom Pop','Grass',66,100,'burst',[['venom',30]],2),mk('Orchard Collapse','Grass',110,80,'slam',[['drain',15]],3),
  /* Earth */
  mk('Pebble Shot','Earth',42,100,'bolt'),mk('Rubble Roll','Earth',62,95,'slam',[['defDn',35]],2),mk('Landslide','Earth',100,85,'slam',[],3),mk('Bulwark','Earth',0,100,'aura',[['shield',35]]),
  mk('Mud Pie','Earth',44,100,'bolt',[['spdDn',25]]),mk('Dust Devil','Earth',64,100,'swarm',[['atkDn',25]],2),mk('Faultline','Earth',114,75,'wave',[['defDn',20]],3),
  /* Wind */
  mk('Gust Jab','Wind',36,100,'wave',[['first',1]]),mk('Feather Storm','Wind',60,100,'swarm',[['crit',1]],2),mk('Cyclone','Wind',98,85,'burst',[],3),mk('Tailwind','Wind',0,100,'aura',[['spdUp',1],['atkUp',1]]),
  mk('Kite Cutter','Wind',46,100,'slam'),mk('Whistling Dive','Wind',72,95,'slam',[['first',1]],2),mk('Jetstream','Wind',108,80,'beam',[['spdDn',30]],3),
  /* Metal */
  mk('Nail Spit','Metal',40,100,'swarm'),mk('Tin Bite','Metal',46,100,'slam',[['defDn',15]]),mk('Girder Swing','Metal',68,100,'slam',[['defDn',25]],2),mk('Buzzsaw Halo','Metal',76,95,'burst',[['crit',1]],2),
  mk('Anvil Drop','Metal',104,85,'slam',[],3),mk('Railgun','Metal',118,75,'beam',[],3),mk('Polish','Metal',0,100,'aura',[['defUp',2]]),
  /* Melee */
  mk('One-Two','Melee',44,100,'slam'),mk('Low Sweep','Melee',42,100,'wave',[['spdDn',30]]),mk('Elbow Rain','Melee',66,100,'swarm',[['crit',1]],2),mk('Suplex','Melee',78,95,'slam',[['defDn',20]],2),
  mk('Knockout Hook','Melee',102,85,'slam',[['shock',10]],3),mk('Hundred Palms','Melee',116,75,'swarm',[],3),mk('Warm Up','Melee',0,100,'aura',[['atkUp',1],['defUp',1]]),
  /* Mental */
  mk('Side Eye','Mental',40,100,'beam',[['atkDn',20]]),mk('Brain Freeze','Mental',60,100,'burst',[['chill',28]],2),mk('Deja Vu','Mental',72,95,'wave',[['first',1]],2),mk('Migraine','Mental',100,85,'burst',[['shock',15]],3),
  mk('Existential Dread','Mental',112,75,'beam',[['atkDn',35]],3),mk('Daydream','Mental',0,100,'aura',[['heal',25],['energize',2]]),
  /* Cyber */
  mk('Static Snap','Cyber',38,100,'bolt',[['crit',1]]),mk('Arc Lash','Cyber',62,100,'beam',[['shock',22]],2),mk('Skyfall Bolt','Cyber',108,75,'beam',[['shock',15]],3),mk('Overclock','Cyber',0,100,'aura',[['spdUp',2],['energize',1]]),
  mk('Ping','Cyber',36,100,'bolt',[['first',1]]),mk('Pop-Up Storm','Cyber',68,100,'swarm',[['spdDn',30]],2),mk('Blue Screen','Cyber',102,85,'burst',[['shock',25]],3),
  /* Magic */
  mk('Ice Needle','Magic',34,100,'bolt',[['first',1]]),mk('Cold Snap','Magic',60,100,'burst',[['chill',28]],2),mk('Glacier Crush','Magic',98,85,'slam',[['chill',10]],3),mk('Numbing Mist','Magic',0,100,'aura',[['atkDn',100],['spdDn',100]]),
  mk('Hat Trick','Magic',46,100,'swarm'),mk('Moonbeam','Magic',74,95,'beam',[['defDn',20]],2),mk('Falling Star','Magic',114,75,'burst',[['burn',15]],3),
  /* Dark */
  mk('Shade Nip','Dark',40,100,'burst'),mk('Night Drain','Dark',55,100,'beam',[['drain',45]],2),mk('Dread Maw','Dark',96,85,'burst',[['atkDn',30]],3),mk('Hex','Dark',0,100,'aura',[['defDn',100],['atkDn',100]]),
  mk('Sucker Shadow','Dark',42,100,'slam',[['first',1]]),mk('Grave Whisper','Dark',70,100,'wave',[['venom',25]],2),mk('Lights Out','Dark',114,75,'burst',[['chill',15]],3),
  /* Normie */
  mk('Awkward Bump','Normie',44,100,'slam'),mk('Loud Yawn','Normie',50,100,'wave',[['spdDn',35]]),mk('Belly Flop','Normie',78,95,'slam',[],2),mk('Group Chat','Normie',66,100,'swarm',[['atkDn',25]],2),
  mk('Monday Morning','Normie',108,80,'burst',[['spdDn',40]],3),mk('Snack Break','Normie',0,100,'aura',[['heal',30],['defUp',1]])
];
/* fifty more. They sit after the old ones and carry nu:1, so the first fifty-three species never learn them by accident */
const NEW_MOVES=[
  mk('Kettle Whistle','Fire',42,100,'wave',[['avenge',50]]),mk('Slow Fuse','Fire',116,100,'burst',[['bomb',2],['burn',20]],2),mk('Scorched Pride','Fire',86,90,'slam',[['grudge',70]],3),mk('Heat Wave','Fire',0,100,'aura',[['heat',1],['atkUp',1]]),
  mk('Skipping Stone','Water',46,100,'bolt',[['multi',3]]),mk('Barnacle Grip','Water',52,100,'slam',[['seed',5]],2),mk('High Tide','Water',94,90,'wave',[['rush',40]],3),mk('Rain Check','Water',0,100,'aura',[['rain',1],['heal',20]]),
  mk('Nettle Hug','Grass',42,100,'slam',[['counter',45]]),mk('Compost Heap','Grass',68,100,'burst',[['cleanse',1]],2),mk('Old Growth','Grass',98,85,'slam',[['bulk',1]],3),mk('Seed Bank','Grass',0,100,'aura',[['seed',8],['shield',15]]),
  mk('Shell Game','Earth',44,100,'slam',[['bulk',1]]),mk('Stalactite','Earth',68,95,'bolt',[['shatter',1]],2),mk('Aftershock','Earth',92,85,'wave',[['build',1]],3),mk('Boulder Nap','Earth',0,100,'aura',[['heal',30],['defUp',1]]),
  mk('Paper Cuts','Wind',46,100,'swarm',[['multi',4]]),mk('Slipstream','Wind',68,100,'beam',[['rush',60]],2),mk('Weathervane','Wind',0,100,'aura',[['gale',1],['spdUp',1]]),mk('Second Wind','Wind',0,100,'aura',[['heal',25],['cleanse',1],['energize',1]]),
  mk('Can Opener','Metal',47,100,'slam',[['shatter',1]]),mk('Clock Out','Metal',122,100,'slam',[['bomb',2]],2),mk('Scrap Avalanche','Metal',94,85,'swarm',[['multi',4]],3),mk('Spring Trap','Metal',0,100,'aura',[['counter',60],['defUp',1]]),
  mk('Receipt','Melee',40,100,'slam',[['avenge',60]]),mk('Drum Solo','Melee',62,95,'swarm',[['build',1]],2),mk('Last Round','Melee',86,90,'slam',[['grudge',80]],3),mk('Rope-a-Dope','Melee',0,100,'aura',[['shield',20],['focus',50]]),
  mk('Earworm','Mental',36,100,'wave',[['seed',4]]),mk('Intrusive Thought','Mental',116,100,'beam',[['bomb',2],['atkDn',25]],2),mk('Final Exam','Mental',90,90,'burst',[['hunt',50]],3),mk('Overthink','Mental',0,100,'aura',[['focus',100]]),mk('Switcheroo','Mental',0,100,'aura',[['swapSt',1],['energize',2]]),
  mk('Low Battery','Cyber',58,100,'beam',[['tire',2]],2),mk('Loading Bar','Cyber',92,85,'beam',[['build',1]],3),mk('Undo','Cyber',0,100,'aura',[['cleanse',1],['shield',25]]),mk('Copy Paste','Cyber',0,100,'aura',[['copySt',1],['atkUp',1]]),
  mk('Card Shuffle','Magic',38,100,'bolt',[['multi',2],['crit',1]]),mk('Borrowed Time','Magic',176,100,'burst',[['bomb',3]],3),mk('Northern Lights','Magic',0,100,'aura',[['aurora',1],['shield',15]]),mk('Mirror Dance','Magic',0,100,'aura',[['counter',50],['spdUp',1]]),
  mk('Pickpocket','Dark',40,100,'bolt',[['tire',2]]),mk('Vulture Circle','Dark',62,100,'swarm',[['hunt',60]],2),mk('Midnight Debt','Dark',122,90,'beam',[['recoil',28]],3),mk('Dusk Bell','Dark',0,100,'aura',[['dusk',1],['spdDn',100]]),
  mk('Elbow Nudge','Normie',42,100,'slam',[['hunt',40]]),mk('Awkward Silence','Normie',58,100,'wave',[['tire',2]],2),mk('Family Reunion','Normie',96,85,'swarm',[['multi',5]],3),mk('Potluck','Normie',0,100,'aura',[['heal',25],['energize',3]]),mk('Casual Friday','Normie',0,100,'aura',[['cleanse',1],['defUp',1],['spdUp',1]])
];
for(const m of NEW_MOVES){m.nu=1;BASE_MOVES.push(m)}
/* one great move for every type, learned at level 22. Kept apart from the others, so that no old island changes.
   look: what it does to the sky (see spark.js) */
const SIG_MOVES=[
  ['Mushroom Weather','Fire',122,80,'burst',[['burn',35]],'cloud'],['Crown of the Lake','Water',118,85,'wave',[['spdDn',30]],'crown'],['Overgrowth Cannon','Grass',116,85,'beam',[['drain',35]],'beam'],['Yesterday\'s Mountain','Earth',126,75,'burst',[['defDn',30]],'cloud'],
  ['Weather With Teeth','Wind',114,90,'swarm',[['multi',4]],'tornado'],['Round-Headed Rail','Metal',126,78,'beam',[['defDn',25]],'beam'],['Comet, Personally','Melee',124,82,'slam',[['crit',1]],'comet'],['Everybody\'s Eyes','Mental',116,85,'burst',[['atkDn',35]],'pillar'],
  ['Unscheduled Lightning','Cyber',118,82,'bolt',[['shock',35]],'bolt'],['The Moon Leans In','Magic',120,82,'burst',[['chill',30]],'orb'],['What The Dark Keeps','Dark',118,82,'beam',[['drain',40]],'pillar'],['Final Tuesday','Normie',122,85,'beam',[],'beam'],
  /* hers and nobody else's: see backdraft in act.js */
  ['Backdraft','Grass',112,92,'beam',[['venom',50],['atkDn',35]],'beam']
].map(q=>{const m=mk(q[0],q[1],q[2],q[3],q[4],q[5],3);m.look=q[6];return m}),SIG_LOOK=Object.fromEntries(SIG_MOVES.map(m=>[m.n,m.look])),sigOf=t=>SIG_MOVES.find(m=>m.t[0]===t);
const cloneMove=m=>({n:m.n,t:m.t.slice(),p:m.p,acc:m.acc,d:m.d,fx:m.fx.map(f=>f.slice()),tier:m.tier,c:m.c,x:m.x||0});
const movesOf=(t,lv)=>BASE_MOVES.filter(m=>!m.nu&&m.t[0]===t&&(lv===undefined||(lv===0?m.p===0:m.lv===lv&&m.p>0)));

/* ---------- type reactions: what two moves make when they meet ---------- */
const REACT={
  'Fire+Water':['Steam','atkDn',25],'Fire+Grass':['Wildfire','burn',30],'Earth+Fire':['Magma','defDn',30],'Fire+Wind':['Firestorm','burn',25],'Fire+Metal':['Smelter','defDn',35],
  'Fire+Melee':['Brawlfire','crit',1],'Fire+Mental':['Fever','atkDn',30],'Cyber+Fire':['Plasma','crit',1],'Fire+Magic':['Frostfire','burn',20],'Dark+Fire':['Witchfire','atkDn',30],
  'Fire+Normie':['Barbecue','heal',12],'Grass+Water':['Bog','spdDn',45],'Earth+Water':['Mudslide','spdDn',40],'Water+Wind':['Squall','spdUp',1],'Metal+Water':['Rust','defDn',40],
  'Melee+Water':['Riptide','spdDn',35],'Mental+Water':['Undertone','chill',22],'Cyber+Water':['Storm','shock',25],'Magic+Water':['Iceberg','chill',28],'Dark+Water':['Abyss','drain',30],
  'Normie+Water':['Bathtub','heal',14],'Earth+Grass':['Amber','shield',15],'Grass+Wind':['Spore','venom',35],'Grass+Metal':['Chainsaw','crit',1],'Grass+Melee':['Lumberjack','atkUp',1],
  'Grass+Mental':['Daze','shock',22],'Cyber+Grass':['Livewire','shock',22],'Grass+Magic':['Hoarfrost','chill',25],'Dark+Grass':['Blight','venom',40],'Grass+Normie':['Salad','heal',14],
  'Earth+Wind':['Sandstorm','defDn',30],'Earth+Metal':['Ore','shield',18],'Earth+Melee':['Quarry','defDn',35],'Earth+Mental':['Gravity','spdDn',45],'Cyber+Earth':['Magnet','defDn',35],
  'Earth+Magic':['Permafrost','defUp',1],'Dark+Earth':['Obsidian','crit',1],'Earth+Normie':['Pothole','spdDn',40],'Metal+Wind':['Turbine','spdUp',1],'Melee+Wind':['Whirlwind','first',1],
  'Mental+Wind':['Whisper','atkDn',32],'Cyber+Wind':['Tempest','first',1],'Magic+Wind':['Whiteout','chill',32],'Dark+Wind':['Eclipse','drain',28],'Normie+Wind':['Draft','spdDn',35],
  'Melee+Metal':['Gauntlet','defUp',1],'Mental+Metal':['Tuning Fork','shock',20],'Cyber+Metal':['Mecha','shield',18],'Magic+Metal':['Runeblade','crit',1],'Dark+Metal':['Guillotine','crit',1],
  'Metal+Normie':['Kitchen Drawer','defDn',30],'Melee+Mental':['Mind Game','atkDn',35],'Cyber+Melee':['Glitch Fist','shock',24],'Magic+Melee':['Spellfist','energize',2],'Dark+Melee':['Backstab','first',1],
  'Melee+Normie':['Bar Fight','atkUp',1],'Cyber+Mental':['Brainwave','energize',2],'Magic+Mental':['Mirage','atkDn',30],'Dark+Mental':['Nightmare','drain',26],'Mental+Normie':['Small Talk','spdDn',45],
  'Cyber+Magic':['Aurora','energize',2],'Cyber+Dark':['Banshee','atkDn',35],'Cyber+Normie':['Spam','spdDn',40],'Dark+Magic':['Gravechill','chill',24],'Magic+Normie':['Party Trick','energize',2],
  'Dark+Normie':['Monday','atkDn',40]
};
const SAME={Fire:'Inferno',Water:'Deluge',Grass:'Overgrowth',Earth:'Tectonic',Wind:'Hurricane',Metal:'Ironclad',Melee:'Haymaker',Mental:'Psychic',Cyber:'Gigavolt',Magic:'Arcane',Dark:'Void',Normie:'Ordinary'};
const pairKey=(a,b)=>[a,b].sort().join('+');

function fuseMoves(A,B,rng,quirkChance,qr=rng){
  const side=rng.chance(.5),noun=rng();
  let t1=A.t[0],t2=B.t.find(t=>t!==t1)||A.t.find(t=>t!==t1)||t1;
  const same=t1===t2,re=same?null:REACT[pairKey(t1,t2)],word=same?SAME[t1]:re[0];
  const tier=Math.min(5,Math.max(A.tier,B.tier)+1);
  const hi=Math.max(A.p,B.p),lo=Math.min(A.p,B.p);
  let p=lo===0?hi*.92:hi*.8+lo*.42; p=Math.min(Math.round(p/2)*2,150);
  const map=new Map();
  for(const[k,v]of[...A.fx,...B.fx,...(re?[[re[1],re[2]]]:[])]){
    const flag=v===1&&!['atkUp','defUp','spdUp','energize'].includes(k);
    map.set(k,map.has(k)?(COUNT_FX.has(k)?Math.max(map.get(k),v):flag?1:['atkUp','defUp','spdUp','energize'].includes(k)?Math.min(3,map.get(k)+v):Math.min(100,Math.round(map.get(k)+v*.6))):v);
  }
  /* a hit that also carries a full-strength support effect gets a softened version of it */
  if(p>0)for(const[k,v]of map){if(FOE_FX.includes(k)&&v>60)map.set(k,60);if((k==='heal'||k==='shield')&&v>25)map.set(k,25)}
  let fx=[...map];
  const rank=([k,v])=>(FX[k].q?5:0)+Math.abs(FX[k].w)*(v>5?v:v*1.2);
  fx.sort((a,b)=>rank(b)-rank(a));fx=fx.slice(0,tier>=4?4:3);
  let quirk=null;
  if(qr.chance(quirkChance)){
    const opts=QUIRKS.filter(q=>!map.has(q)&&(p>0));
    if(opts.length){quirk=qr.pick(opts);if(fx.length>=4)fx.pop();fx.unshift([quirk,1]);}
  }
  const d=p===0?'aura':(A.p>0&&(B.p===0||side)?A.d:B.d);
  const m={n:'',t:same?[t1]:[t1,t2],p,x:0,acc:clamp(Math.round((A.acc+B.acc)/2)+3,70,100),d,fx,tier};
  const q=fx.find(([k])=>FX[k].q);
  m.n=(q?FX[q[0]].q+' ':'')+word+' '+SHAPES[d][Math.floor(noun*3)];
  m.c=moveCost(m);m.re=same?null:pairKey(t1,t2);
  return{move:m,quirk};
}
/* every move has its own rhythm: the gap in milliseconds before each hit of its combo */
function beatsOf(m){
  const r=makeRng('beat'+m.t.join('')+m.d+m.p+m.fx.map(f=>f[0]).join('')),n=m.p===0?2:clamp(2+(m.p>=50)+(m.p>=76)+(m.p>=100)+Math.floor(m.tier/2),2,7),base={slam:820,wave:740,beam:780,bolt:660,swarm:520,burst:720,aura:700}[m.d];
  return Array.from({length:n},(_,i)=>Math.round((i?base*(1-.05*Math.min(i,5)):Math.max(base,760))*r.range(.78,1.16)));
}
const mastery=m=>Math.min(5,1+Math.floor((m.x||0)/5));
const fxText=m=>m.fx.map(([k,v])=>FX[k].t(v));

/* ---------- traits ---------- */
const TRAITS={
  sturdy:{n:'Sturdy',r:0,t:'Survives one knockout blow from full health.'},
  swift:{n:'Swift',r:0,t:'+20% speed.'},
  hide:{n:'Thick Hide',r:0,t:'Takes 12% less damage.'},
  temper:{n:'Temper',r:0,t:'+35% damage below a third of its health.'},
  thorns:{n:'Thorns',r:0,t:'Attackers take back 15% of the damage.'},
  regrow:{n:'Regrowth',r:0,t:'Heals a little every turn.'},
  lucky:{n:'Lucky',r:0,t:'Three times the critical hits.'},
  calm:{n:'Calm',r:0,t:'Cannot be burned, poisoned, chilled or shocked.'},
  forager:{n:'Forager',r:0,t:'Finds 50% more coins.'},
  vampire:{n:'Vampiric',r:1,c:'#d6254d',t:'Every hit heals it for 20% of the damage.'},
  double:{n:'Doublestrike',r:1,c:'#ff9d2e',t:'25% chance to attack twice.'},
  phase:{n:'Phasing',r:1,c:'#b9a7ff',t:'15% chance to let a hit pass straight through.'},
  adapt:{n:'Adaptive',r:1,c:'#46c98b',t:'Same-element moves hit much harder.'},
  warp:{n:'Timewarp',r:1,c:'#45b6ff',t:'30% chance to act first no matter what.'},
  alchemy:{n:'Alchemic',r:1,c:'#c4e03a',t:'Side effects land twice as often.'},
  battery:{n:'Battery',r:1,c:'#ffe14a',t:'Regains 1 extra energy every turn.'},
  volatile:{n:'Volatile',r:1,c:'#ff6a3d',t:'Explodes when it falls.'},
  phoenix:{n:'Phoenix',r:2,c:'#ff8a1f',t:'Rises again once per battle with 40% health.',from:['temper','regrow']},
  prism:{n:'Prismatic',r:2,c:'#ff7ad9',t:'Has no weaknesses at all.',from:['hide','adapt']},
  overlord:{n:'Overlord',r:2,c:'#ffd23f',t:'+12% to every stat.',from:['sturdy','lucky']},
  reaper:{n:'Reaper',r:2,c:'#a04bff',t:'Hits below a quarter health finish the foe.',from:['vampire','phase']},
  chrono:{n:'Chronolord',r:2,c:'#3de0ff',t:'Every third turn it acts twice.',from:['warp','battery']},
  plague:{n:'Plaguebearer',r:2,c:'#9ad12a',t:'Anything that hits it may catch something nasty.',from:['alchemy','thorns']}
};
const COMMON_TRAITS=Object.keys(TRAITS).filter(k=>TRAITS[k].r===0),RARE_TRAITS=Object.keys(TRAITS).filter(k=>TRAITS[k].r===1),MYTHIC_TRAITS=Object.keys(TRAITS).filter(k=>TRAITS[k].r===2);
const RARITY=['Common','Uncommon','Rare','Apex'];

/* ---------- items ---------- */
const ITEMS={
  ring:{n:'Soul Ring',p:20,t:'Throw it over a wild monster, then hammer the button to seal its soul inside.',hold:0},
  gring:{n:'Gilded Ring',p:65,t:'A stronger soul ring. The bar slips back far less.',hold:.24},
  tonic:{n:'Tonic',p:30,t:'Restores 60% of one monster\'s health.'},
  revive:{n:'Smelling Salts',p:80,t:'Wakes a fallen monster at half health.'},
  mutagen:{n:'Mutagen',p:140,t:'Use when breeding or fusing: a mutation becomes far more likely.'},
  catalyst:{n:'Catalyst',p:120,t:'Use at the Move Factory: a rare quirk becomes far more likely.'}
};

/* ---------- swords ---------- */
/* st: stat bonuses as fractions. perk: what else it does. len and w shape the model in models.js */
const SWORDS={
  gladius:{n:'Gladius',o:'Rome',p:220,st:{atk:.06,def:.06},t:'Short and forgiving. Wider timing window on every hit.',win:30},
  jian:{n:'Jian',o:'China',p:340,st:{atk:.12,spd:.14},t:'Straight, light, quick on the draw.'},
  shamshir:{n:'Shamshir',o:'Persia',p:380,st:{atk:.14,spd:.1},t:'A deep curve. Turns a good block into a slash back.',riposte:.3},
  rapier:{n:'Rapier',o:'Spain',p:420,st:{atk:.1,spd:.18},t:'All point. Perfect hits count for more.',perfect:.2},
  khopesh:{n:'Khopesh',o:'Egypt',p:440,st:{atk:.17,def:.06},t:'The hook pulls shields aside. May lower defense.',fx:['defDn',20]},
  katana:{n:'Katana',o:'Japan',p:520,st:{atk:.2,spd:.06},t:'Critical hits come far more often.',crit:.16},
  ida:{n:'Ida',o:'Yorubaland',p:680,st:{atk:.16,hp:.1},t:'A broad leaf blade. Heals a little of what it cuts.',drain:12},
  macuahuitl:{n:'Macuahuitl',o:'Aztec Empire',p:600,st:{atk:.3},t:'Oak edged with obsidian. Its cuts keep hurting.',fx:['venom',20]},
  flamberge:{n:'Flamberge',o:'Holy Roman Empire',p:760,st:{atk:.36,spd:-.05},t:'A blade like a flame, and it burns like one.',fx:['burn',22]},
  claymore:{n:'Claymore',o:'Scotland',p:900,st:{atk:.46,def:.06,spd:-.1},t:'Taller than most of its owners. Heavy, slow, final.'}
};

/* ---------- names ---------- */
const PRE={Fire:['Cind','Pyr','Scor','Emb','Blaz','Ash','Char','Kindl'],Water:['Brin','Mar','Drip','Lag','Kelp','Naut','Puddl','Rill'],Grass:['Fern','Moss','Thist','Pet','Bram','Clov','Sprig','Ivy'],Earth:['Grav','Bould','Cobb','Gran','Shal','Loam','Dun','Silt'],Wind:['Zeph','Gust','Waft','Aer','Brees','Skirl','Flurr','Whiff'],Metal:['Ferr','Rivet','Chrom','Tinn','Cog','Steel','Bolt','Zinc'],Melee:['Brawl','Knuck','Scrap','Bash','Jab','Grappl','Ruck','Thwack'],Mental:['Psy','Mus','Rever','Pond','Trance','Noggin','Lull','Mesm'],Cyber:['Zapp','Volt','Amp','Byt','Glit','Pix','Dat','Modem'],Magic:['Glac','Rune','Sig','Wand','Glimm','Charm','Arc','Myst'],Dark:['Umbr','Noct','Dusk','Murk','Wrath','Vesp','Gloam','Shad'],Normie:['Bev','Gary','Lin','Doug','Carl','Pam','Ned','Deb']};
const SUF={anthro:['ard','aroo','ox','ander','ique'],biped:['imp','ogre','obbin','anook','ip'],quad:['ynx','hound','oof','elk','opard'],blob:['ump','oodle','ubb','ollop'],snake:['iper','essie','oil','adder','asp'],worm:['orm','igg','ub','erpill'],bird:['awk','inch','eep','erel'],bug:['ittle','ant','eetle','oth'],floater:['oom','elly','isp','ift'],brute:['olem','orr','unk','ulk'],queen:['atrix','essa','oria','ielle','anthe']};
const TRAINER_FIRST=['Mabel','Otis','Priya','Juno','Felix','Inez','Rowan','Kofi','Lena','Bas','Tamsin','Hugo','Noor','Pip','Saoirse','Dev','Marlow','Yuki','Cleo','Anders','Wren','Teo','Odette','Rafa'];
const TRAINER_JOB=['Rambler','Beekeeper','Tinkerer','Forager','Mapmaker','Sailor','Gardener','Night Owl','Geologist','Courier'];
const TOWN_A=['Puddle','Fern','Clover','Thimble','Button','Willow','Acorn','Marrow'],TOWN_B=['Copper','Lantern','Anvil','Kettle','Pewter','Cinder','Gear','Tallow'],TOWN_S=['wick','ford','hollow','stead','mere','bridge','dell'];
const FOLK=['Agnes','Boris','Chidi','Dolores','Emre','Fatou','Greta','Hiro','Ines','Jakub','Keiko','Lars','Mina','Nico','Opal','Pavel','Quinn','Rosa','Sven','Tala','Uma','Viktor','Wanda','Xavi','Yara','Zeke'];
const CITY=['Grand Halcyon','Port Meridian','Saffron Reach','Highcrown','Bellwether City','Solace Bay'];
