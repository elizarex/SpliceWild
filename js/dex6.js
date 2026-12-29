/* The Firsts: sixteen things that somebody was afraid of, before anybody dreamed kindly. They live under the island and nowhere else.
   Names are what a frightened child would call them. They are rolled apart from everything older, on a stream of their own. Marisol, with Dez. */
BIOMES.under={...BIOMES.ember,n:'the Underneath',sky:['#1a0a10','#6a2418'],hill:['#2a1418','#160a0e']};
const DEX6=`
Coat,onthedoor|Dark Normie|1|stilt round sleeves boots tophat none cape none tie blank seam plain ink|78 82 70 78|phase calm|Awkward Silence,Shade Nip,Silk Tie|In the day it is a coat. It has never once been day down here.|hue:228 hue2:20 sz:1.3
Creak,stair|Earth Dark|1|totem round none stumps none none none none none sleepy seam bones earth|84 74 104 30|sturdy hide|Arse Over Boulder,Under the Bed,Stone Deaf|The third one from the top. You know the one.|hue:26 hue2:14 sz:1.25
Mine,mine|Normie Dark|0|loaf round paws stumps round stub none none scarf shiny open patch pastel|60 58 62 66|lucky forager|Loose Change,Pickpocket,Potluck|It looks after things until somebody comes for them. Nobody comes for them.|hue:40 hue2:280 sz:.85
Under,bed|Dark Mutant|2|gullet maw claws none none none none none none many abyss plain void|104 90 78 72|vampire reaper|Under the Bed,Dread Maw,Do Not Look At It|Mostly hands. The rest of it is waiting.|hue:270 hue2:350 sz:1.45
Lull,abye|Mental Magic|1|ghost moon sleeves gown moonhorn ribbon none none none shut_ smile fade ash|72 96 70 80|calm warp|Earworm,Borrowed Time,Loud Yawn|Sings you to sleep, and then goes on singing.|hue:246 hue2:44 sz:1.15
Night,nurse|Ice Dark|2|bombshell round paws boots none none cape bouffant sash blank seam plain ash|88 98 88 70|prism regrow|Wrap Up Warm,Cold Feet,Lights Out|She only wants you to lie still. She is very good at it.|hue:200 hue2:0 sz:1.4
Long,arm|Melee Dark|1|stilt round fists needle none none none none none dot stitch veins pale|96 78 66 84|double temper|Hundred Palms,Receipt,Elbow Rain|It can reach. From wherever it is, it can reach.|hue:18 hue2:356 sz:1.5
Hungry,hook|Metal Dark|2|hand hollow scythes tendrils none none none none belt slit fang bones steel|110 70 84 68|volatile temper|Cutlery Drawer,Buzzsaw Halo,Midnight Snack|Hung up its coat one night, and then hung up the rest.|hue:354 hue2:210 sz:1.4
Salt,lick|Earth Ice|0|lizard shark fins webbed none fin crystal none none dot tongue scales snow|70 64 82 60|hide thorns|Shell Game,Cold Snap,Pebble Shot|Whatever it licks, keeps.|hue:190 hue2:30 sz:.95
Copy,cat|Normie Mental|1|quad feline paws paws cat whip none none none mirror_ cat chalk_ pale|78 84 72 90|adapt chrono|Mirror Dance,Deja Vu,Switcheroo|Does what you do, one second after. Then one second before.|hue:44 hue2:150 sz:1.1
Chalk,hand|Melee Mental|2|hand round fists stumps none none none none none cyclops grin chalk_ snow|106 80 88 60|double overlord|Knockout Hook,Final Exam,One-Two|It learned that by watching. It learned all of it by watching.|hue:36 hue2:120 sz:1.35
Dead,clock|Metal Magic|2|clock helm cannon stumps none none none none none spiral zig circuit steel|94 104 98 34|chrono sturdy|Borrowed Time,Glacial Pace,Anvil Drop|It is always ten past four. It was ten past four when it happened.|hue:34 hue2:196 sz:1.5
Candle,out|Fire Dark|1|wraith round tendrils none candle flame none none none lash open flames blood|66 106 60 92|phoenix volatile|Lights Out,Arson; Lightly,Shade Nip|It is only warm for as long as you are looking at it.|hue:16 hue2:48 sz:1.1
Drip,indark|Water Dark|1|slug round none none none curl none none none many seam veins deep|90 82 84 36|regrow plague|Undertow,Bodily Fluid,Numbing Mist|You could get up and turn the tap off. You could.|hue:208 hue2:260 sz:1.2
Seven,knocks|Dark Melee|2|cage skull fists hooves none none none none scarf shut_ stitch bones void|112 84 80 88|phase reaper|Door Slam,Bastard Moon,Last Round|It knocks because nobody ever told it that it may come in.|hue:0 hue2:40 sz:1.7
Old,nobody|Magic Dark|2|monolith round tendrils gown none none halo none none blank seam runes void|108 104 100 48|overlord prism|Existential Dread,Equal Misery,Falling Star|The first one that ever stood up. It has forgotten what it was afraid of.|hue:264 hue2:46 sz:1.9 tn:2
`.trim().split('\n').map(l=>{const[nm,t,rar,ph,b,tr,mv,d,x]=l.split('|'),g=ph.split(' '),o={};if(g.length!==13)throw Error(nm+' '+g.length);for(const q of(x||'').split(' ')){const[k,v]=q.split(':');if(k)o[k]=+v}
  const G={};['torso','head','arms','legs','ear','tail','back','fluff','wear','eye','mouth','pat','tone'].forEach((k,i)=>{const v={shut_:'sleepy',mirror_:'visor',chalk_:'runes'}[g[i]]||g[i];if(!PARTS[k].includes(v))throw Error(nm+' '+k+' '+v);G[k]=v});
  const M=mv.replace('Arson; Lightly','Arson, Lightly').split(/,(?! )/).map(q=>q);for(const m of M)if(!BASE_MOVES.some(q=>q.n===m))throw Error(nm+' move '+m);
  return{nm:nm.split(','),types:t.split(' '),rar:+rar,home:'under',ph:G,b:b.split(' ').map(Number),traits:tr.split(' ').map(k=>{if(!TRAITS[k])throw Error(nm+' '+k);return k}),mv:M,d,five:1,...o}});
const DEX6_AT=DEX5_AT+DEX5.length,UN_ID={};DEX6.forEach((s,i)=>UN_ID[s.nm.join('')]=DEX6_AT+i);
function unFirsts(seed){
  const r=makeRng(seed+'|dex6'),pool=(t,lv)=>BASE_MOVES.filter(m=>m.t[0]===t&&(lv===0?m.p===0:m.lv===lv&&m.p>0)).map(m=>m.n);
  return DEX6.map((s,i)=>{const total=s.tn?340:[262,292,318][s.rar],sum=s.b.reduce((a,b)=>a+b),b={};STATS.forEach((k,j)=>b[k]=Math.round(s.b[j]/sum*total));
    const[t,t2=t]=s.types,M=n=>BASE_MOVES.find(m=>m.n===n),kn=s.mv.map(M),pick=(T,l)=>kn.find(m=>m.t[0]===T&&(l===0?m.p===0:m.p>0&&m.lv===l)),n=(T,l)=>{const k=pick(T,l);return k?k.n:r.pick(pool(T,l))};
    const learn=[[1,n(t,1)],[4,n(t2,0)],[7,n(t,2)],[11,n(t2,t2===t?1:2)],[15,n(t,3)],[21,n(t2,3)]];s.mv.forEach((m,j)=>{if(!learn.some(l=>l[1]===m))learn.push([[26,32,38][j],m])});learn.sort((a,b)=>a[0]-b[0]);
    const rec={};for(const k of['head','arms','legs','ear','tail','back','eye','pat','tone','fluff','wear'])rec[k]=r.pick(PARTS[k].filter(x=>x!==MUTANT[k]&&!VOID_NEW.has(k+x)&&rank(k,x)>=rank(k,s.ph[k])&&x!=='lash'));
    const o={id:DEX6_AT+i,nm:s.nm.slice(),types:s.types.slice(),rar:s.rar,ph:{...s.ph},rec,b,learn:learn.filter((l,i,a)=>a.findIndex(x=>x[1]===l[1])===i),home:'under',hue:s.hue,hue2:s.hue2,bw:1,bh:1,traits:s.traits.slice(),d:s.d,five:1,first:1};
    if(s.tn)o.titan=s.tn;if(s.sz)o.sz=s.sz;return o})}
{const o=makeSpecies;makeSpecies=seed=>o(seed).concat(unFirsts(seed))}
