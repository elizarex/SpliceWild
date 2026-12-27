/* Round two of the bestiary: species 53 to 121. Every one is designed by hand. The seed only touches tint, girth and what
   they carry unseen, and it does that on a stream of its own, so the first fifty-three stay exactly as they were. */
const NEW_GENES={
  torso:['seahorse','centaur','jelly','turtle','wyrm','mantis','hand','totem','beetle','ray','shroom','clock','snail','crab','sauro','starfish','jar','ghost','raptor','cloud','tree','urchin','stilt'],
  head:['shark','trunk','owl','skull','croc','boar','squid','pumpkin','hammer','duck','moon','helm'],
  arms:['scythes','cannon','drills','mitts','branches','flippers','sleeves'],
  legs:['wheel','spring','webbed','roots','boots'],
  ear:['flower','candle','lure','propeller','moonhorn','plume','tophat','dish','coral','leafcrown','ossicone'],
  tail:['scorpion','peacock','anchor','plug','broom','ribbon','drill','lantern'],
  back:['dragonfly','cape','garden','cottage','volcano','banner','coral','sundisc'],
  fluff:['beard','frill','moss'],
  wear:['tie','bowtie','sash'],
  eye:['slit','button','spiral','visor'],
  mouth:['tache','tongue','stitch','zig'],
  pat:['scales','chevron','swirl','circuit','bones','checker','fade','runes','flames'],
  tone:['ink','pastel','ash','snow','candy']
};
const IS_NEW=new Set();
for(const k in NEW_GENES)for(const v of NEW_GENES[k]){if(!PARTS[k].includes(v))PARTS[k].push(v);LATE.add(v);IS_NEW.add(k+v)}
Object.assign(PART_NAME,{seahorse:'seahorse',centaur:'centaur',jelly:'jellyfish bell',turtle:'domed tortoise',wyrm:'sky serpent',mantis:'mantis',hand:'giant glove',totem:'stacked totem',beetle:'armored beetle',ray:'manta ray',shroom:'mushroom giant',clock:'clockwork drum',snail:'snail',crab:'broad crab',sauro:'long-necked giant',starfish:'starfish',jar:'pot dweller',ghost:'draped sheet',raptor:'two-legged saurian',cloud:'cloud',tree:'walking tree',urchin:'spiny ball',stilt:'long-legged wader',
  shark:'shark',trunk:'trunked',owl:'owl',skull:'skull',croc:'long-jawed',boar:'tusked',squid:'squid',pumpkin:'pumpkin',hammer:'hammerhead',duck:'duck-billed',moon:'crescent moon',helm:'open helmet',scythes:'scythes',cannon:'cannons',drills:'drills',mitts:'boxing mitts',branches:'branches',flippers:'long flippers',sleeves:'wide sleeves',wheel:'wheels',spring:'springs',webbed:'webbed feet',roots:'roots',boots:'big boots',
  flower:'flower',candle:'candles',lure:'glowing lure',propeller:'propeller',moonhorn:'moon horns',plume:'feather feelers',tophat:'top hat',dish:'radio dish',coral:'coral',leafcrown:'leaf crown',ossicone:'knobbed horns',scorpion:'stinger',peacock:'peacock fan',anchor:'anchor',plug:'power plug',broom:'broom',ribbon:'ribbons',drill:'drill',lantern:'lantern',dragonfly:'dragonfly wings',cape:'cape',garden:'garden',cottage:'cottage',volcano:'volcano',banner:'war banners',sundisc:'sun disc',
  beard:'beard',frill:'neck frill',moss:'moss',tie:'necktie',bowtie:'bow tie',sash:'sash',slit:'slit',button:'sewn buttons',spiral:'hypnotic',visor:'visor',tache:'mustache',tongue:'tongue out',stitch:'stitched',zig:'jagged',scales:'scales',chevron:'chevrons',swirl:'swirls',circuit:'circuits',bones:'bones',checker:'checkers',fade:'sunset fade',runes:'runes',flames:'flames',ink:'ink',pastel:'pastel',ash:'ash',snow:'snow',candy:'candy'});
Object.assign(LIMBS,{seahorse:{arms:['fins'],legs:['none']},centaur:{arms:['paws'],legs:['hooves']},jelly:{arms:['none'],legs:['none']},turtle:{arms:['none'],legs:['stumps']},wyrm:{arms:['claws'],legs:['none']},mantis:{arms:['scythes'],legs:['insect']},hand:{arms:['none'],legs:['none']},totem:{arms:['none'],legs:['stumps']},beetle:{arms:['paws'],legs:['paws']},ray:{arms:['none'],legs:['none']},shroom:{arms:['paws'],legs:['stumps']},clock:{arms:['paws'],legs:['boots']},snail:{arms:['none'],legs:['none']},crab:{arms:['pincers'],legs:['insect']},sauro:{arms:['none'],legs:['stumps']},starfish:{arms:['none'],legs:['none']},jar:{arms:['tendrils'],legs:['none']},ghost:{arms:['none'],legs:['none']},raptor:{arms:['claws'],legs:['talons']},cloud:{arms:['none'],legs:['none']},tree:{arms:['branches'],legs:['roots']},urchin:{arms:['none'],legs:['none']},stilt:{arms:['wings'],legs:['talons']}});
Object.assign(SUF,{seahorse:['canter','trot'],centaur:['taur'],jelly:['jelly'],turtle:['toise'],wyrm:['wyrm'],mantis:['mantis'],hand:['palm'],totem:['stack'],beetle:['guard'],ray:['ray'],shroom:['cap'],clock:['tock'],snail:['lug'],crab:['pinch'],sauro:['neck'],starfish:['star'],jar:['pot'],ghost:['sheet'],raptor:['raptor'],cloud:['puff'],tree:['trunk'],urchin:['spine'],stilt:['stilt']});

/* name halves | types | rarity | home | torso head arms legs ear tail back fluff wear eye mouth pat tone | hp atk def spd | traits | moves it is known for | note for the guide | extras
   extras: to (what it grows into) and at (when), hue, hue2, bw, bh, sz (whole-body size) */
const DEX2=`
Squash,ling|Grass|0|amber|biped pumpkin paws stumps leaf stub none none none round grin chevron vivid|58 60 60 50|sturdy forager|Nettle Hug,Compost Heap,Orchard Collapse|Rolls downhill for fun. Rolls uphill out of spite.|to:Gourdlord at:20 hue:26 hue2:118
Gourd,lord|Grass Dark|1|amber|anthro pumpkin branches boots leafcrown broom cape none sash fierce grin chevron deep|66 78 64 58|temper sturdy|Vulture Circle,Old Growth,Dusk Bell|Rules one field. Taxes the crows. The crows have never paid.|hue:22 hue2:112
Conker,ton|Melee|0|amber|beetle helm mitts paws none none none none none round smile plain earth|58 74 72 44|hide temper|Receipt,Drum Solo,Rope-a-Dope|Undefeated until somebody brings string.|hue:16 hue2:40
Loaf,cap|Normie|0|amber|shroom round paws boots none none none beard none sleepy smile spots pale|82 48 58 36|regrow sturdy|Potluck,Awkward Silence,Snack Break|Smells of fresh bread. Is not bread. Has been buttered twice.|hue:30 hue2:8
Dust,ruffle|Normie Wind|1|amber|quad canine none paws cat broom none hair bowtie dot tongue patch earth|58 58 50 84|swift forager|Elbow Nudge,Paper Cuts,Family Reunion|Sweeps constantly. It is never any cleaner. Do not tell it.|hue:34 hue2:18 bw:.9 bh:.9 sz:.8
Owl,arm|Mental Metal|2|amber|clock owl wings boots none none none none none round smile runes steel|62 66 74 60|calm lucky|Intrusive Thought,Clock Out,Final Exam|Knows exactly what time it is and thinks you should too.|hue:318 hue2:44
Hay,wire|Cyber|0|amber|totem robot branches stumps dish plug none hair none visor zig checker earth|66 58 62 38|sturdy thorns|Low Battery,Undo,Pop-Up Storm|A scarecrow with excellent reception. Crows come to it for the weather.|hue:44 hue2:182
Stum,pet|Earth|0|amber|tree trunk none roots leaf none none moss none round smile plain earth|74 52 66 26|regrow hide|Shell Game,Boulder Nap,Rubble Roll|Plays one note. It is a good note.|to:Oakestra at:22 hue:26 hue2:92
Oak,estra|Earth Magic|1|amber|tree trunk branches roots leafcrown none garden moss bowtie sleepy open runes earth|90 70 74 30|regrow sturdy|Aftershock,Northern Lights,Boulder Nap|Three hundred years old and still tuning up.|hue:24 hue2:48 sz:1.15
Pony,tide|Water|0|reef|seahorse deer fins none coral none none mane none round smile belly pastel|52 60 48 68|swift lucky|Skipping Stone,High Tide,Bubble Barrage|Gallops upright. Sees no reason why anyone would do it the other way.|to:Cavalreef at:24 hue:196 hue2:340
Caval,reef|Water Melee|2|reef|centaur deer fists webbed coral fin coral mane sash fierce smile scales vivid|68 84 62 72|swift temper|High Tide,Last Round,Rain Check|Charges on the first wave of the day. Is home by lunch.|hue:206 hue2:350
Pinch,penny|Metal|0|reef|crab round pincers insect none none none none none dot zig circuit steel|52 62 80 42|forager hide|Can Opener,Clock Out,Tin Bite|Saves every coin it finds. Has no pockets. It is all under the shell.|hue:46 hue2:12
Duvet,ray|Mental|0|reef|ray round none none none ribbon none none none sleepy smile fade pastel|78 48 54 50|regrow calm|Earworm,Daydream,Intrusive Thought|Warm, soft, and slightly over the edge of the bed.|hue:322 hue2:200 bw:1.1
Chande,jelly|Cyber Water|1|reef|jelly round tendrils none candle none none none none star smile circuit neon|66 68 58 60|calm thorns|Low Battery,Arc Lash,Loading Bar|Lights up the whole sea bed. Hates being called decorative.|hue:186 hue2:300
Twinkle,toe|Magic|0|reef|starfish round none none none none none none none round open spots candy|58 58 60 62|lucky regrow|Card Shuffle,Moonbeam,Hat Trick|Grants one wish, badly.|hue:286 hue2:48
Carpen,tide|Melee Water|1|reef|anthro hammer fists webbed none fin none none belt fierce grin belly deep|66 80 66 48|sturdy temper|Receipt,Girder Swing,Drum Solo|Measures once. Hits it twice. Calls it a shelf.|hue:210 hue2:28
Slow,coast|Earth|0|reef|turtle croc none webbed none stub none none none sleepy smile scales earth|84 46 84 18|hide sturdy|Shell Game,Stalactite,Bulwark|Has been leaving the beach since spring.|hue:40 hue2:176
Pier,gull|Wind|0|reef|stilt duck wings webbed crest leaf none none scarf dot open mask pale|46 62 44 76|swift forager|Paper Cuts,Slipstream,Kite Cutter|That was your lunch.|hue:205 hue2:36
Dawd,lug|Grass|0|canopy|snail round none none ossicone none none none none sleepy smile swirl vivid|76 50 68 16|regrow hide|Compost Heap,Seed Bank,Sap Siphon|Running late. Is not worried. Brought the house.|to:Escargothic at:28 hue:84 hue2:30
Escar,gothic|Dark Grass|2|canopy|snail skull sleeves none ossicone lantern cottage none none slit fang swirl ink|88 74 84 24|hide regrow|Dusk Bell,Midnight Debt,Seed Bank|The west wing is haunted. The east wing is also it.|hue:262 hue2:96
Pray,tender|Melee|0|canopy|mantis insect scythes insect none none dragonfly none none fierce smile plain vivid|46 78 46 72|swift lucky|Low Sweep,Last Round,Elbow Rain|Bows first. That is the last polite part.|hue:112 hue2:348
Chame,lounge|Normie Mental|0|canopy|quad frog none paws crest curl none none none cyclops tongue swirl candy|62 56 56 54|calm lucky|Casual Friday,Switcheroo,Awkward Silence|Blends in with any sofa. You have probably sat on one.|hue:140 hue2:330
Tou,copter|Wind Cyber|1|canopy|bird duck wings talons propeller stub none chest none round smile mask ink|52 68 48 84|swift lucky|Weathervane,Slipstream,Jetstream|Never learned to flap. Never needed to.|hue:210 hue2:36
Jar,dinner|Grass Water|1|canopy|jar maw tendrils none flower none none none none dot smile fade vivid|78 74 66 30|thorns regrow|Barnacle Grip,Seed Bank,Orchard Collapse|Set the table. Sat in the middle of it. Waits.|hue:124 hue2:338
Socket,eer|Cyber|0|canopy|wyrm croc none none antenna plug none none none slit zig stripes deep|56 64 52 62|swift thorns|Arc Lash,Copy Paste,Low Battery|Will plug into anything. Trees. Soup. Your sleeve.|hue:178 hue2:46
Bongo,rilla|Melee Normie|2|canopy|brute boar fists stumps round none none beard sash round grin belly deep|82 88 70 40|temper hide|Drum Solo,Hundred Palms,Family Reunion|You hear the drums, then you see it, then you hear the drums again, closer.|hue:18 hue2:352
Jerbo,ing|Earth|0|glass|biped rodent paws spring bunny broom none none scarf round open belly earth|46 62 44 80|swift forager|Dust Devil,Mud Pie,Aftershock|Comes down eventually.|hue:34 hue2:194 bw:.88
Hour,ghast|Magic Earth|1|glass|jar skull sleeves none none none none none none spiral stitch fade pastel|66 72 60 54|calm lucky|Borrowed Time,Mirror Dance,Card Shuffle|Your time is up. Now it is up again. It keeps turning itself over.|hue:276 hue2:42
Cact,astrophe|Grass|0|glass|urchin round none none flower none none none none dot smile plain vivid|64 58 74 30|thorns sturdy|Nettle Hug,Thorn Toss,Old Growth|Loves hugs. That is the whole problem.|hue:128 hue2:334
Shard,ener|Metal|0|glass|totem helm none stumps none none crystal none none visor smile checker steel|60 60 82 34|hide thorns|Can Opener,Scrap Avalanche,Buzzsaw Halo|Grows a perfect garden of broken windows.|hue:214 hue2:182
Sting,along|Cyber|0|glass|bug insect pincers insect none scorpion none none none visor open circuit candy|50 70 62 58|thorns swift|Copy Paste,Loading Bar,Static Snap|Knows every chorus. Knows no verses. Stings if you stop.|hue:300 hue2:182
Wishy,washy|Magic Normie|1|glass|ghost round sleeves none unihorn none none beard sash sleepy tache swirl pastel|64 68 54 66|lucky calm|Mirror Dance,Northern Lights,Falling Star|Three wishes, but it would rather you decided.|hue:268 hue2:42
Sun,dialect|Fire Cyber|2|glass|raptor croc claws talons none whip sundisc frill none slit zig circuit vivid|60 82 58 78|temper swift|Heat Wave,Loading Bar,Dragon Sneeze|Speaks fluent afternoon. Goes quiet at dusk.|hue:20 hue2:184
Flamin,got|Metal Fire|1|glass|stilt avian wings hooves crest peacock none none none slit smile fade candy|54 72 66 70|lucky hide|Can Opener,Slow Fuse,Railgun|Solid gold and stands on one leg to prove it.|hue:44 hue2:340
Rib,tickler|Dark|0|bone|raptor skull claws talons none whip none none none round grin bones ink|52 70 48 70|lucky temper|Pickpocket,Vulture Circle,Dread Maw|Only wants to make you laugh. Has very cold hands.|hue:256 hue2:58
Fido,ssil|Earth Normie|0|bone|quad skull none paws round club spikes none scarf round tongue bones pale|64 62 66 44|sturdy hide|Shell Game,Stalactite,Landslide|Good boy. Good boy for sixty million years.|hue:36 hue2:10
Yawno,saur|Normie|0|bone|sauro round none stumps ossicone club none none none sleepy open spots pastel|94 50 60 20|regrow sturdy|Loud Yawn,Potluck,Awkward Silence|The yawn starts at the tail. Allow a few minutes.|hue:36 hue2:160
Boo,dget|Dark|0|bone|ghost round none none none none none none tie button stitch plain snow|56 60 50 62|forager calm|Pickpocket,Midnight Debt,Hex|Haunts one filing cabinet. Knows what you spent.|to:Auditomb at:30 hue:250 hue2:350
Audi,tomb|Dark Metal|2|bone|ghost skull sleeves none tophat none cape none tie fierce tache checker ink|74 80 78 54|calm thorns|Midnight Debt,Clock Out,Hex|It has found a discrepancy. The discrepancy is you.|hue:252 hue2:46 sz:1.15
Mamm,oath|Melee Earth|1|bone|brute trunk fists stumps round none none hair none fierce smile socks earth|88 78 72 26|hide temper|Last Round,Rope-a-Dope,Landslide|Made a promise in the ice age. Is still on the way to keep it.|hue:18 hue2:44
Wick,let|Fire|0|bone|biped skull paws stumps candle none none none none round smile plain snow|54 66 52 58|regrow lucky|Kettle Whistle,Scorched Pride,Bonfire Waltz|Afraid of drafts, birthdays, and anyone taking a deep breath.|to:Candelabrawl at:32 hue:16 hue2:28 bw:.9 sz:.88
Candela,brawl|Fire Melee|1|ember|anthro skull mitts boots candle flame none none belt fierce grin flames deep|66 86 60 64|temper lucky|Scorched Pride,Drum Solo,Heat Wave|Three rounds, five candles, no eyebrows.|hue:12 hue2:42
Smoulder,dash|Fire|0|ember|urchin round none none none none none none none fierce grin flames ink|50 66 52 76|swift temper|Kettle Whistle,Slow Fuse,Flame Lick|Rolls everywhere at full speed and calls it a plan.|hue:14 hue2:36
Mole,ten|Earth Fire|0|ember|biped rodent drills paws none drill none none none dot grin socks deep|62 68 64 40|hide sturdy|Rubble Roll,Aftershock,Faultline|Digs straight down. Surprised by lava every time.|hue:20 hue2:44
Fire,quacker|Fire Wind|0|ember|bird duck wings webbed crest flame none chest none round open flames vivid|48 70 46 74|swift lucky|Slow Fuse,Scorched Pride,Flame Lick|Light the tail and stand well back.|hue:8 hue2:50
Wel,done|Cyber Metal|2|ember|brute robot cannon wheel dish none jets none none visor zig plain steel|76 86 80 30|sturdy hide|Loading Bar,Railgun,Undo|Overcooks everything, including the kitchen.|hue:200 hue2:24
Asha,med|Wind Dark|0|ember|cloud round none none none none none none none sleepy stitch fade ash|60 56 54 64|calm regrow|Second Wind,Grave Whisper,Slipstream|Floated over your washing. Has not stopped apologizing.|hue:230 hue2:18
Scal,dera|Water Fire|2|ember|wyrm dragon claws none antler flame none mane none fierce fang scales vivid|72 82 64 68|temper regrow|Pressure Hose,High Tide,Heat Wave|Half river, half fire, all steam, and no sense of personal space.|hue:202 hue2:16
Hoof,aestus|Metal Melee|2|ember|centaur boar mitts hooves ram none banner beard belt fierce grin flames steel|76 84 84 36|hide temper|Scrap Avalanche,Girder Swing,Spring Trap|Shoes itself. Argues with itself about the price.|hue:214 hue2:18
Volca,know|Mental Fire|1|ember|turtle owl none stumps none none volcano none scarf round smile flames deep|76 66 74 28|calm sturdy|Overthink,Final Exam,Heat Wave|Corrects your grammar, then erupts.|hue:332 hue2:20
Kite,ten|Wind|0|meadow|ray feline none none cat ribbon none none none round cat checker vivid|46 56 44 80|swift lucky|Paper Cuts,Second Wind,Whistling Dive|Always lands on somebody else's feet.|hue:168 hue2:8 sz:.85
Crock,ery|Water Metal|1|marsh|biped shark paws stumps none stub shell none none button zig checker snow|70 70 82 28|hide sturdy|Undertow,Can Opener,Breaker|Do not put it in the oven. Do not drop it. Do not call it a dish.|hue:216 hue2:220
Boar,geois|Normie|1|badlands|anthro boar paws hooves tophat curl none none tie sleepy tache socks candy|72 66 62 46|forager lucky|Casual Friday,Family Reunion,Elbow Nudge|Summers here. Would like you to notice.|hue:344 hue2:30
Weather,vain|Wind Metal|2|storm|bird avian wings talons plume peacock none none none slit smile scales steel|58 74 66 84|swift lucky|Weathervane,Slipstream,Buzzsaw Halo|Always points at itself, whichever way the wind blows.|hue:206 hue2:160
Moon,lighter|Magic Dark|1|gloom|anthro moon sleeves boots none none cape none none sleepy smile fade ink|58 74 56 70|calm swift|Northern Lights,Borrowed Time,Card Shuffle|Two jobs. The other one is also nights.|hue:252 hue2:50
Cob,webster|Mental Dark|0|gloom|crab insect none insect plume none none none none tri stitch runes deep|52 66 60 52|thorns calm|Earworm,Overthink,Brain Freeze|Collects words in a web. The long ones keep tearing it.|hue:326 hue2:260
Drizz,elk|Water Wind|0|frost|cloud deer none none antler none none none scarf round smile plain snow|66 54 56 54|regrow calm|Rain Check,Undertow,Bubble Barrage|A small cloud that decided to be somebody.|hue:204 hue2:36
Octob,rielle|Magic Grass|2|amber|queen feline sleeves gown leafcrown broom none hair none lash smile fade vivid|78 68 62 80|lucky regrow|Falling Star,Northern Lights,Old Growth|The leaves fall when she looks at them. Out of respect.|queen hue:16 hue2:44
Nacr,essa|Water Magic|2|reef|queen round flippers none coral none coral none none lash smile scales pastel|82 62 70 72|calm regrow|Rain Check,High Tide,Mirror Dance|Wears the tide like a train and has never once tripped on it.|queen hue:190 hue2:338
Orchid,anthe|Grass Mental|2|canopy|queen deer paws roots flower none dragonfly none none lash open spots candy|78 64 60 84|regrow swift|Seed Bank,Overthink,Orchard Collapse|Blooms once a year, on a date she decides.|queen hue:318 hue2:130
Vitri,elle|Metal Magic|2|glass|queen insect claws hooves moonhorn none crystal none pauldron lash smile chevron pale|72 72 76 66|hide lucky|Scrap Avalanche,Mirror Dance,Moonbeam|You can see your future in her. She has already seen it.|queen hue:206 hue2:284
Ivor,ianthe|Dark Normie|2|bone|queen owl wings talons plume peacock cape chest none lash smile bones snow|80 68 64 74|calm lucky|Dusk Bell,Vulture Circle,Family Reunion|Keeps court among the great ribs. Everyone sits up straight.|queen hue:34 hue2:266
Equin,oxen|Magic Normie|3|amber|centaur boar branches hooves moonhorn none sundisc mane sash fierce smile runes deep|92 88 84 62|sturdy lucky|Northern Lights,Borrowed Time,Family Reunion|Stands exactly between summer and winter and will not be hurried.|hue:276 hue2:42 sz:1.18
Fatho,more|Dark Water|3|reef|wyrm squid tendrils none lure anchor none none none slit fang scales ink|94 92 78 66|calm temper|Midnight Debt,Dusk Bell,High Tide|The light down there is not a way out.|hue:236 hue2:184 sz:1.2
Kapok,alypse|Melee Grass|3|canopy|tree maw fists roots leafcrown none cottage moss none tri fang flames earth|112 96 92 24|regrow hide|Last Round,Old Growth,Hundred Palms|The forest got up. It would like a word.|hue:24 hue2:108 sz:1.28
Palm,istral|Wind Mental|3|glass|hand round none none none none sundisc none none cyclops smile runes pale|78 84 70 92|swift calm|Slipstream,Overthink,Switcheroo|Reads your palm. Then closes.|hue:170 hue2:42 sz:1.25
Bygone,saur|Metal Dark|3|bone|raptor dragon claws talons horns dragon spikes frill none fierce fang bones ash|90 98 84 58|temper sturdy|Scrap Avalanche,Vulture Circle,Clock Out|Extinct. Disagrees.|hue:222 hue2:16 sz:1.3
Crusta,clysm|Fire Metal|3|ember|crab dragon pincers insect none none volcano none none slit zig flames ink|98 94 102 34|hide temper|Slow Fuse,Heat Wave,Scrap Avalanche|A mountain that walks sideways.|hue:10 hue2:36 sz:1.35
Long,ago|Mental Earth|3|ember|sauro deer none roots antler none cottage moss none sleepy smile fade deep|130 82 98 20|regrow sturdy|Overthink,Aftershock,Final Exam|It lay down for a nap, and things began to grow on it. Then people did.|hue:142 hue2:322 sz:1.6
`.trim().split('\n').map(l=>{const[nm,t,rar,home,ph,b,tr,mv,d,x]=l.split('|'),g=ph.split(' '),o={};for(const q of(x||'').split(' ')){const[k,v]=q.split(':');if(k)o[k]=v===undefined?true:isNaN(v)?v:+v}
  const G={};['torso','head','arms','legs','ear','tail','back','fluff','wear','eye','mouth','pat','tone'].forEach((k,i)=>{if(!PARTS[k].includes(g[i]))throw Error(nm+' '+k+' '+g[i]);G[k]=g[i]});
  return{nm:nm.split(','),types:t.split(' '),rar:+rar,home,ph:G,b:b.split(' ').map(Number),traits:tr.split(' ').map(k=>TRAITS[k]?k:'lucky'),mv:mv.split(','),d,...o}});
const DEX2_AT=53;
/* old island maps have six biomes; until the new ones exist, everyone has somewhere to live */
const HOME_WAS={amber:'meadow',reef:'marsh',canopy:'marsh',glass:'badlands',bone:'gloom',ember:'storm'};
function makeNewcomers(seed){
  const r=makeRng(seed+'|dex4'),have=typeof BIOMES==='undefined'?null:BIOMES,ids={};DEX2.forEach((s,i)=>ids[s.nm.join('')]=DEX2_AT+i);
  const pool=(t,lv)=>BASE_MOVES.filter(m=>m.t[0]===t&&(lv===0?m.p===0:m.lv===lv&&m.p>0)).map(m=>m.n);
  return DEX2.map((s,i)=>{
    const total=s.queen?285:s.sz>=1.6?340:[214,244,270,306][s.rar]-(s.to?10:0),sum=s.b.reduce((a,b)=>a+b),b={};STATS.forEach((k,j)=>b[k]=Math.round(s.b[j]/sum*total));
    const[t,t2=t]=s.types,M=n=>BASE_MOVES.find(m=>m.n===n),kn=s.mv.map(M),pick=(T,l)=>kn.find(m=>m.t[0]===T&&(l===0?m.p===0:m.p>0&&m.lv===l)),n=(T,l)=>{const k=pick(T,l);return k?k.n:r.pick(pool(T,l))};
    const learn=[[1,n(t,1)],[s.rar?1:4,n(r.chance(.6)?t:t2,0)],[7,n(t,2)],[11,n(t2,t2===t?1:2)],[15,n(t,3)],[21,n(t2,3)]];
    s.mv.forEach((m,j)=>{if(!learn.some(l=>l[1]===m))learn.push([[13,18,26][j],m])});learn.sort((a,b)=>a[0]-b[0]);
    const rec={};for(const k of['head','arms','legs','ear','tail','back','eye','pat','tone','fluff','wear'])rec[k]=r.pick(PARTS[k].filter(x=>x!==MUTANT[k]&&rank(k,x)>=rank(k,s.ph[k])&&x!=='lash'));
    const o={id:DEX2_AT+i,nm:s.nm.slice(),types:s.types.slice(),rar:s.rar,ph:{...s.ph},rec,b,learn:learn.filter((l,i,a)=>a.findIndex(x=>x[1]===l[1])===i),home:have&&!have[s.home]?HOME_WAS[s.home]:s.home,hue:(s.hue+r.range(-5,5)+360)%360,hue2:(s.hue2+r.range(-6,6)+360)%360,bw:(s.bw||1)*r.range(.97,1.03),bh:(s.bh||1)*r.range(.97,1.03),traits:s.traits.slice(),d:s.d};
    if(s.queen)o.queen=true;if(s.sz)o.sz=s.sz;if(s.to)o.grow={to:ids[s.to],lv:s.at};return o;
  });
}
/* ---------- growing up: some species become another one at a certain level ---------- */
const growsAt=(c,list)=>{const s=c&&c.sp>=0&&list&&list[c.sp],g=s&&s.grow;return g&&c.lv>=g.lv&&list[g.to]?list[g.to]:null};
/* same monster, bigger plans: it keeps its level, talent, hidden genes, moves, sword and nickname */
function growUp(c,to){
  const hp=c.hp/maxHp(c),was=c.nm.join('');for(const k in PARTS){const v=to.ph[k],h=c.g[k][1];c.g[k]=[v,rank(k,v)<=rank(k,h)&&show(k,[v,h])===v?h:v]}
  c.g.type=to.types.length>1?to.types.slice():[to.types[0],to.types[0]];c.g.hue=[to.hue,c.g.hue[1]];c.g.hue2=[to.hue2,c.g.hue2[1]];if(to.sz)c.g.sz=[to.sz,to.sz];else delete c.g.sz;
  c.b={...to.b};c.sp=to.id;c.nm=to.nm.slice();c.learn=nextMoves([...c.learn,...to.learn],Math.max(0,c.lv-6),c.mv);c.hp=Math.max(1,Math.round(maxHp(c)*hp));return was;
}
