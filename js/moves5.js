/* Priya and Marisol, night shift: forty-four moves with worse manners, and four small new effects.
   They sit at the end of BASE_MOVES with nu:2, after types5.js. bzOld() hides them while anything seeded is being rolled, so no island and no old species notices. */
Object.assign(FX,{
  bet:{w:1.2,t:()=>'a coin toss: a much stronger attack, or a slap for 12% of your health'},
  share:{w:.035,t:v=>`if you are the worse off, ${v}% of the gap in health is split between you`},
  repo:{w:1.3,t:()=>'takes the foe\'s raised stats and its shield for yourself'},
  wipe:{w:.9,t:()=>'everybody back to normal: no stat changes, no weather'}
});
for(const k of['bet','repo','wipe'])FLAG_FX.add(k);
const BZ_MOVES=[
  mk('Hot Flush','Fire',44,100,'wave',[['atkDn',20]]),mk('Arson, Lightly','Fire',70,100,'bolt',[['burn',20]],2),mk('Fire Exit','Fire',94,90,'burst',[['hunt',40]],3),
  mk('Wet Slap','Water',44,100,'slam',[['spdDn',20]]),mk('Bidet of Judgement','Water',72,95,'beam',[['atkDn',25]],2),mk('Toilet Break','Water',0,100,'aura',[['heal',30],['cleanse',1]]),
  mk('Pick Your Own','Grass',44,100,'bolt',[['multi',2]]),mk('Worse Than My Bite','Grass',66,100,'wave',[['shatter',1]],2),mk('Stinking Rose','Grass',104,84,'burst',[['venom',35]],3),
  mk('Dirty Weekend','Earth',64,100,'wave',[['defDn',20],['spdDn',20]],2),mk('Arse Over Boulder','Earth',114,80,'slam',[['recoil',15]],3),mk('Stone Deaf','Earth',0,100,'aura',[['wipe',1],['defUp',2]]),
  mk('Blow-Dry','Wind',44,100,'beam',[['spdDn',15]]),mk('Broken Wind','Wind',64,100,'burst',[['venom',22]],2),mk('Door Slam','Wind',98,85,'slam',[['first',1]],3),
  mk('Loose Screws','Metal',44,100,'bolt',[['defDn',20]]),mk('Cutlery Drawer','Metal',72,95,'swarm',[['multi',5]],2),mk('Iron Hug','Metal',100,86,'slam',[['bulk',1]],3),
  mk('Kick in the Assets','Melee',68,100,'slam',[['tire',1]],2),mk('Bar Stool Ballet','Melee',98,86,'burst',[['build',1]],3),mk('Hold My Drink','Melee',0,100,'aura',[['bet',1],['focus',40]]),
  mk('We Need To Talk','Mental',70,95,'beam',[['tire',2]],2),mk('Midlife Crisis','Mental',102,84,'wave',[['grudge',40]],3),mk('Passive Aggression','Mental',0,100,'aura',[['counter',55],['atkDn',100]]),
  mk('Reply All','Cyber',62,100,'swarm',[['atkDn',22]],2),mk('Terms and Conditions','Cyber',106,80,'burst',[['tire',2]],3),mk('Repossession','Cyber',0,100,'aura',[['repo',1],['energize',2]]),
  mk('Abraca-Slap','Magic',46,100,'slam',[['crit',1]]),mk('Sawn In Half','Magic',74,95,'beam',[['defDn',25]],2),mk('Equal Misery','Magic',0,100,'aura',[['share',80],['shield',10]]),
  mk('Under the Bed','Dark',42,100,'wave',[['chill',20]]),mk('Midnight Snack','Dark',70,95,'burst',[['drain',35]],2),mk('Bastard Moon','Dark',116,76,'beam',[['atkDn',20]],3),
  mk('Loose Change','Normie',44,100,'swarm',[['multi',3]]),mk('Bollocking','Normie',64,100,'wave',[['defDn',25]],2),mk('Sofa, Thrown','Normie',102,85,'bolt',[],3),
  mk('Plug and Pray','Electric',72,95,'slam',[['shock',22]],2),mk('Dodgy Wiring','Electric',98,85,'bolt',[['multi',3]],3),mk('Nit Comb','Bug',44,100,'swarm',[['multi',2]]),mk('Queen and Country','Bug',100,85,'swarm',[['drain',20]],3),
  mk('Second Opinion','Mutant',62,100,'bolt',[['echo',1]],2),mk('Do Not Look At It','Mutant',104,82,'burst',[['atkDn',30]],3),mk('Frozen Assets','Ice',66,100,'slam',[['tire',1]],2),mk('Cold Feet','Ice',0,100,'aura',[['spdDn',100],['shield',15]])
];
for(const m of BZ_MOVES){if(BASE_MOVES.some(q=>q.n===m.n))throw Error('move '+m.n);m.nu=2;BASE_MOVES.push(m)}
/* what the sky does about it. The bz_ ones are drawn in kata5.js */
Object.assign(SIG_LOOK,{'Fire Exit':'pillar','Stinking Rose':'bz_stink','Broken Wind':'bz_stink','Arse Over Boulder':'crown','Door Slam':'tornado','Iron Hug':'pillar','Bar Stool Ballet':'bz_stool','Midlife Crisis':'pillar','Terms and Conditions':'bz_paper','Bastard Moon':'orb','Sofa, Thrown':'bz_sofa','Sawn In Half':'beam','Dodgy Wiring':'bolt','Do Not Look At It':'pillar','Queen and Country':'tornado'});
/* run something as if tonight had never happened */
const BZ_PARTS={torso:['boxaroo','angler','stagbones','bagpipe','accordion','tripod','bombshell','empress','amazon'],legs:['bounders','bonelegs','trilegs'],tail:['prop']};
function bzOld(f){
  const mv=BASE_MOVES.splice(0),pk={};BASE_MOVES.push(...mv.filter(m=>m.nu!==2&&!TYPE_NEW.includes(m.t[0])));for(const k in BZ_PARTS){pk[k]=PARTS[k].splice(0);PARTS[k].push(...pk[k].filter(v=>!BZ_PARTS[k].includes(v)))}
  try{return f()}finally{BASE_MOVES.splice(0);BASE_MOVES.push(...mv);for(const k in pk){PARTS[k].splice(0);PARTS[k].push(...pk[k])}}
}
/* old friends learn new tricks too: two of them, by type, on the way up. Kept on the monster itself, so the species lists stay what they were */
const BZ_LEARN=[17,29];
function bzTeach(c){
  if(c.bzl||!c.learn||!c.g||!c.g.type)return;c.bzl=1;const T=typesOf(c),h=hashStr(String(c.id));
  BZ_LEARN.forEach((L,i)=>{if(c.lv>=L)return;const t=T[i%T.length],P=BZ_MOVES.filter(m=>m.t[0]===t&&(i?m.lv===3||m.p===0:m.p>0&&m.lv<3)),m=P[(h>>>i)%P.length];if(m&&!c.learn.some(l=>l[1]===m.n)&&!c.mv.some(k=>k.n===m.n))c.learn.push([L,m.n])});c.learn.sort((a,b)=>a[0]-b[0]);
}
