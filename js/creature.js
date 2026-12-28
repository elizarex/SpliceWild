/* Genetics. A gene is a pair of alleles: the first one shows and the other hides.
   "none" gives way to any real part, and mutations give way to everything, so a mutation needs two copies to show. */
const PARTS={
  torso:['anthro','quad','biped','snake','worm','blob','bird','bug','floater','brute','queen'],
  head:['round','canine','feline','dragon','avian','deer','frog','insect','robot','maw','rodent'],
  arms:['paws','claws','fists','wings','pincers','tendrils','fins','none'],
  legs:['paws','hooves','talons','stumps','insect','tendrils','treads','none','gown'],
  ear:['cat','round','fin','leaf','horns','bunny','antenna','crest','ram','unihorn','antler','none','crown','tiara'],
  tail:['fox','whip','leaf','fin','stub','club','flame','bolt','curl','dragon','puff','none','comet'],
  back:['none','spikes','shell','feather','bat','sail','mushroom','crystal','jets','quills','halo','moth'],
  fluff:['none','chest','mane','hair'],
  wear:['none','scarf','belt','vest','shorts','pauldron'],
  eye:['round','sleepy','fierce','dot','cyclops','tri','star','lash'],
  mouth:['smile','fang','cat','open','grin'],
  pat:['belly','plain','spots','stripes','mask','patch','socks','galaxy'],
  tone:['vivid','deep','earth','pale','steel','neon']
};
/* parts that came with the queens. The first fifty species never roll them, so islands made before stay as they were */
const LATE=new Set(['gown','tiara','moth','lash','queen']);
const BORN=k=>PARTS[k].filter(x=>x!==MUTANT[k]&&!LATE.has(x));
const MUTANT={ear:'crown',tail:'comet',back:'halo',eye:'star',pat:'galaxy',tone:'neon'};
const PART_LABEL={torso:'Torso',head:'Head',arms:'Arms',legs:'Legs',ear:'Crest',tail:'Tail',back:'Back',fluff:'Fur',wear:'Outfit',eye:'Eyes',pat:'Coat',tone:'Color',mouth:'Mouth'};
const PART_NAME={anthro:'upright furry',biped:'little biped',quad:'four-legged',snake:'coiled snake',worm:'legless worm',bird:'bird',bug:'segmented bug',brute:'hulking brute',queen:'regal hourglass',gown:'petal gown',tiara:'tiara',moth:'moth wings',lash:'long lashes',canine:'wolf',feline:'big cat',avian:'beaked',maw:'ring of teeth',rodent:'buck-toothed',insect:'insect',robot:'machine',cat:'cat ears',bunny:'bunny ears',fin:'fins',leaf:'leaves',unihorn:'single horn',horns:'horns',bat:'bat wings',feather:'feather wings',tri:'three eyes',dot:'beady',patch:'chimera patch',mushroom:'mushrooms',crystal:'crystals',crown:'crown',comet:'comet',halo:'halo',star:'starry',galaxy:'galaxy',neon:'neon',steel:'steel',hair:'big hair',chest:'chest fluff',jets:'jet engines',puff:'pom-pom',dragon:'dragon'};
const STATS=['hp','atk','def','spd'];
const STAT_NAME={hp:'Health',atk:'Attack',def:'Defense',spd:'Speed'};
const rank=(k,v)=>v===MUTANT[k]?2:v==='none'?1:0;
const show=(k,g)=>rank(k,g[0])<=rank(k,g[1])?g[0]:g[1];
const hidden=(k,g)=>show(k,g)===g[0]?g[1]:g[0];
function pheno(c){
  const o={};for(const k in PARTS)o[k]=show(k,c.g[k]);
  o.hue=c.g.hue[0];o.hue2=c.g.hue2[0];o.bw=(c.g.bw[0]+c.g.bw[1])/2;o.bh=(c.g.bh[0]+c.g.bh[1])/2;o.met=c.g.type.includes('Metal')||c.g.type.includes('Cyber');
  const t=[...c.tr].map(k=>TRAITS[k]).filter(t=>t.r>0).sort((a,b)=>b.r-a.r)[0];o.aura=t?t.c:null;o.ghost=c.tr.includes('phase')||c.tr.includes('reaper');if(c.g.sz)o.sz=Math.max(...c.g.sz);
  return o;
}
const typesOf=c=>c.g.type[0]===c.g.type[1]?[c.g.type[0]]:[c.g.type[0],c.g.type[1]];
const nameOf=c=>c.nick||c.nm.join('');
const isMutant=c=>Object.keys(MUTANT).some(k=>show(k,c.g[k])===MUTANT[k]);
const carries=c=>Object.keys(MUTANT).filter(k=>c.g[k].includes(MUTANT[k])&&show(k,c.g[k])!==MUTANT[k]);
function stat(c,k){
  const L=c.lv,b=2*c.b[k]+2*c.iv[k];let v=k==='hp'?Math.floor(b*L/100)+L+12:Math.floor(b*L/100)+5;
  if(c.tr.includes('overlord'))v=Math.round(v*1.12);
  if(k==='spd'&&c.tr.includes('swift'))v=Math.round(v*1.2);
  const w=c.w&&SWORDS[c.w];if(w&&w.st[k])v=Math.max(1,Math.round(v*(1+w.st[k])+(w.st[k]>0?1:0)));
  if(c.love>=100)v=Math.round(v*(1+Math.min(5,Math.floor(c.love/100))*.02));if(c.scars)v=Math.max(1,Math.round(v*(1-c.scars*.03)));if(c.pal&&typeof palHere==='function'&&palHere(c))v=Math.round(v*1.04);
  return v;
}
const maxHp=c=>stat(c,'hp');
const xpNeed=L=>22+15*L;

/* ---------- the fifty species of an island ---------- */
const AFF={
  Fire:{head:['dragon','canine','feline'],ear:['horns','cat','crest'],tail:['flame','flame','dragon'],back:['none','spikes','bat'],pat:['belly','stripes','socks'],tone:['vivid','vivid','deep'],fluff:['hair','mane','none']},
  Water:{head:['frog','round','dragon'],ear:['fin','fin','none'],tail:['fin','fin','curl'],back:['none','shell','sail'],pat:['belly','spots','stripes'],tone:['vivid','deep','pale'],fluff:['none']},
  Grass:{head:['deer','round','rodent'],ear:['leaf','leaf','antler'],tail:['leaf','stub','puff'],back:['none','mushroom','none'],pat:['belly','spots','plain'],tone:['vivid','earth','pale'],fluff:['chest','hair','none']},
  Earth:{head:['round','rodent','maw'],ear:['ram','round','none'],tail:['club','stub','club'],back:['shell','crystal','spikes'],pat:['spots','plain','belly'],tone:['earth','earth','deep'],fluff:['none']},
  Wind:{head:['avian','avian','deer'],ear:['crest','round','bunny'],tail:['fox','whip','puff'],back:['feather','feather','none'],pat:['mask','belly','plain'],tone:['pale','vivid','pale'],fluff:['chest','mane','hair']},
  Metal:{head:['robot','insect','dragon'],ear:['horns','antenna','none'],tail:['club','dragon','stub'],back:['spikes','jets','shell'],pat:['plain','socks','stripes'],tone:['steel','steel','deep'],fluff:['none']},
  Melee:{head:['canine','feline','rodent'],ear:['cat','round','horns'],tail:['fox','stub','whip'],back:['none','none','quills'],pat:['belly','socks','mask'],tone:['vivid','deep','earth'],fluff:['chest','hair','mane']},
  Mental:{head:['round','deer','feline'],ear:['antenna','bunny','unihorn'],tail:['curl','whip','puff'],back:['none','crystal','none'],pat:['spots','mask','plain'],tone:['pale','vivid','pale'],fluff:['hair','none','mane']},
  Cyber:{head:['robot','robot','insect'],ear:['antenna','bunny','fin'],tail:['bolt','bolt','whip'],back:['jets','none','spikes'],pat:['stripes','socks','mask'],tone:['deep','vivid','steel'],fluff:['none']},
  Magic:{head:['feline','deer','avian'],ear:['unihorn','antler','horns'],tail:['curl','fox','puff'],back:['crystal','none','feather'],pat:['spots','mask','belly'],tone:['vivid','deep','pale'],fluff:['mane','hair','chest']},
  Dark:{head:['maw','canine','dragon'],ear:['ram','horns','cat','none'],tail:['whip','dragon','curl'],back:['bat','none','quills'],pat:['stripes','mask','spots'],tone:['deep','deep','vivid'],fluff:['mane','none','hair']},
  Normie:{head:['rodent','canine','round','feline'],ear:['round','cat','bunny'],tail:['stub','puff','curl'],back:['none','none','none'],pat:['belly','plain','mask'],tone:['pale','earth','pale'],fluff:['none','hair','chest']}
};
/* which limbs each torso is usually born with */
const LIMBS={
  anthro:{arms:['paws','paws','claws','fists','wings'],legs:['paws','paws','paws','hooves','talons']},biped:{arms:['paws','fins','claws'],legs:['stumps','paws','talons']},quad:{arms:['none'],legs:['paws','paws','hooves','talons']},
  snake:{arms:['none','none','none','claws'],legs:['none']},worm:{arms:['none'],legs:['none']},blob:{arms:['none','tendrils','fins'],legs:['none','stumps']},bird:{arms:['wings'],legs:['talons']},bug:{arms:['none','pincers'],legs:['insect']},
  floater:{arms:['none','tendrils','fins'],legs:['none','tendrils']},brute:{arms:['fists','fists','claws','pincers'],legs:['stumps','hooves','treads']},
  queen:{arms:['paws','paws','claws','wings'],legs:['gown','paws','hooves','talons','tendrils','insect','none']}
};
const ARCH={anthro:[55,68,50,62],biped:[58,62,52,56],quad:[52,62,48,68],snake:[50,70,52,58],worm:[70,56,62,32],blob:[80,50,58,34],bird:[48,60,42,78],bug:[50,58,70,52],floater:[62,60,58,50],brute:[74,68,72,24],queen:[78,66,62,79]};
const HOME={Fire:'badlands',Water:'marsh',Grass:'meadow',Earth:'badlands',Wind:'frost',Metal:'storm',Melee:'badlands',Mental:'marsh',Cyber:'storm',Magic:'gloom',Dark:'gloom',Normie:'meadow'};
const SECOND={Fire:'storm',Water:'frost',Grass:'marsh',Earth:'meadow',Wind:'meadow',Metal:'badlands',Melee:'meadow',Mental:'frost',Cyber:'gloom',Magic:'frost',Dark:'marsh',Normie:'gloom'};
function makeSpecies(seed){
  const r=makeRng(seed+'|dex3'),list=[],slots=[];
  for(const t of TYPE_NAMES)slots.push([t,0],[t,0],[t,1]);              /* 36 */
  const tt=r.shuffle(TYPE_NAMES);for(let i=0;i<14;i++)slots.push([tt[i%12],i<2?1:i<11?2:3]);   /* 2 uncommon, 9 rare, 3 apex */
  const mix=[];for(const[k,n]of Object.entries({anthro:12,quad:8,biped:6,snake:4,worm:4,blob:4,bird:4,bug:3,floater:3,brute:2}))for(let i=0;i<n;i++)mix.push(k);const plans=r.shuffle(mix);
  const used=new Set(),looks=new Set(),seenT={};
  slots.forEach(([t,rar],i)=>{
    const A=AFF[t],nth=seenT[t]=(seenT[t]||0)+1;let torso=plans[i];
    const t2=rar>=2?r.pick(TYPE_NAMES.filter(x=>x!==t)):rar===1&&r.chance(.45)?r.pick(TYPE_NAMES.filter(x=>x!==t)):t;
    let ph,tries=0;
    do{
      const any=k=>r.pick(BORN(k)),aff=(k,p=.84)=>A[k]&&r.chance(p)?r.pick(A[k]):any(k);
      ph={torso,head:torso==='worm'?r.pick(['maw','round','frog']):torso==='bird'?'avian':torso==='bug'?r.pick(['insect','insect','round']):torso==='anthro'?r.pick([...A.head,'canine','feline'].filter(h=>h!=='maw'&&h!=='round')):aff('head',.8),
        arms:r.pick(LIMBS[torso].arms),legs:r.pick(LIMBS[torso].legs),ear:aff('ear'),tail:aff('tail'),back:aff('back'),pat:aff('pat'),tone:aff('tone'),fluff:A.fluff&&r.chance(.85)?r.pick(A.fluff):any('fluff'),
        wear:torso==='anthro'?r.weighted({scarf:3,belt:2.5,vest:3,shorts:3.5,pauldron:t==='Metal'||t==='Melee'?5:1,none:.8}):r.chance(.16)?'scarf':'none',
        eye:r.weighted({round:5,sleepy:2,fierce:['Dark','Fire','Melee'].includes(t)||rar>=2?4:1.6,dot:t==='Normie'?3:1.4,cyclops:t==='Cyber'||t==='Mental'?1.6:.4,tri:t==='Mental'||rar>=2?1.6:.3}),mouth:r.weighted({smile:4,fang:3,cat:2.5,open:2,grin:1})};
      if(torso==='quad'&&(t==='Metal'||t==='Cyber'))ph.legs=r.pick(['hooves','stumps','paws']);if(torso==='brute'&&(t==='Metal'||t==='Cyber'))ph.legs='treads';
      if(ph.arms==='wings'&&(ph.back==='feather'||ph.back==='bat'))ph.back='none';if(torso==='worm'){ph.back=r.pick(['none','spikes','crystal','mushroom','quills']);ph.fluff=ph.fluff==='chest'?'none':ph.fluff}
      if(rar===3){ph.back=r.pick(['feather','bat','crystal','quills']);if(ph.tail==='none')ph.tail='dragon';if(ph.ear==='none')ph.ear='horns';ph.eye=r.pick(['fierce','tri','round'])}
      if(torso==='anthro'&&ph.ear==='none')ph.ear='cat';
    }while(looks.has(ph.torso+ph.head+ph.ear)&&tries++<40);
    looks.add(ph.torso+ph.head+ph.ear);
    let nm,q=0;do{nm=[r.pick(PRE[t]),r.pick(SUF[torso])]}while((used.has(nm.join(''))||[...used].some(u=>u.startsWith(nm[0])))&&q++<60&&(q<50||used.has(nm.join(''))));used.add(nm.join(''));
    const hueOf=t=>r.range(...TYPES[t].hue),total=[208,234,260,296][rar],w=ARCH[torso].map(v=>v*r.range(.82,1.2)),sum=w.reduce((a,b)=>a+b),b={};STATS.forEach((k,j)=>b[k]=Math.round(w[j]/sum*total));
    const off=t2!==t?t2:r.pick(TYPE_NAMES.filter(x=>x!==t)),n=(t,l)=>r.pick(movesOf(t,l)).n;
    const learn=[[1,movesOf(t,1)[nth%movesOf(t,1).length].n],[rar?1:4,n(r.chance(.6)?t:off,0)],[7,n(t,2)],[10,n(off,r.pick([1,2]))],[14,n(t,3)],[19,n(off,3)]].filter((l,i,a)=>a.findIndex(x=>x[1]===l[1])===i);
    const home=rar===0?(nth===1?HOME[t]:SECOND[t]):r.chance(.7)?HOME[t]:SECOND[t];
    const rec={};for(const k of['head','arms','legs','ear','tail','back','eye','pat','tone','fluff','wear'])rec[k]=r.pick(BORN(k).filter(x=>rank(k,x)>=rank(k,ph[k])));
    list.push({id:i,nm,types:t===t2?[t]:[t,t2],rar,ph,rec,b,learn,home,hue:(hueOf(t)+(nth-1)*r.range(-9,9)+360)%360,hue2:t2!==t?hueOf(t2):(hueOf(t)+r.pick([150,180,210,40,-40,60])+360)%360,bw:r.range(.88,1.14),bh:r.range(.9,1.12),traits:r.shuffle(COMMON_TRAITS).slice(0,2)});
  });
  const order=['meadow','marsh','badlands','storm','gloom','frost'];
  list.sort((a,b)=>(a.rar===3)-(b.rar===3)||order.indexOf(a.home)-order.indexOf(b.home)||a.rar-b.rar);list.forEach((s,i)=>s.id=i);return list.concat(makeQueens(seed,list),typeof makeNewcomers==='function'?makeNewcomers(seed):[]);
}
/* ---------- the three queens of an island: ids 50, 51 and 52, rolled on their own stream so nothing before them moves ---------- */
const COURT=[
  {t:['Fire','Melee','Magic'],   ph:{head:'canine',arms:'paws',legs:'paws',ear:'cat',tail:'fox',back:'none',fluff:'hair',wear:'belt',eye:'lash',mouth:'fang',pat:'socks',tone:'vivid'}},      /* vixen monarch */
  {t:['Grass','Mental','Normie'],ph:{head:'round',arms:'paws',legs:'gown',ear:'antenna',tail:'none',back:'moth',fluff:'mane',wear:'none',eye:'lash',mouth:'smile',pat:'belly',tone:'pale'}},  /* moth empress */
  {t:['Water','Cyber','Mental'], ph:{head:'round',arms:'tendrils',legs:'tendrils',ear:'fin',tail:'none',back:'none',fluff:'hair',wear:'none',eye:'lash',mouth:'cat',pat:'belly',tone:'vivid'}},/* tide matriarch */
  {t:['Metal','Dark','Earth'],   ph:{head:'insect',arms:'claws',legs:'insect',ear:'tiara',tail:'none',back:'none',fluff:'none',wear:'pauldron',eye:'lash',mouth:'fang',pat:'stripes',tone:'deep'}},/* hive sovereign */
  {t:['Dark','Earth','Water'],   ph:{head:'dragon',arms:'claws',legs:'none',ear:'tiara',tail:'none',back:'sail',fluff:'none',wear:'none',eye:'lash',mouth:'fang',pat:'belly',tone:'deep'}},  /* coiled regent */
  {t:['Magic','Grass','Normie'], ph:{head:'deer',arms:'paws',legs:'hooves',ear:'antler',tail:'puff',back:'none',fluff:'hair',wear:'vest',eye:'lash',mouth:'smile',pat:'spots',tone:'earth'}},   /* woodland monarch */
  {t:['Wind','Magic'],           ph:{head:'avian',arms:'wings',legs:'talons',ear:'crest',tail:'leaf',back:'none',fluff:'chest',wear:'none',eye:'lash',mouth:'smile',pat:'mask',tone:'vivid'}}   /* storm duchess */
];
function makeQueens(seed,list){
  const r=makeRng(seed+'|court'),used=new Set(list.map(s=>s.nm.join(''))),taken=new Set(),homes=new Set(),out=[];
  for(const q of r.shuffle(COURT)){
    const ts=q.t.filter(t=>!taken.has(t));if(!ts.length||out.length>2)continue;const t=r.pick(ts);taken.add(t);
    const home=[HOME[t],SECOND[t],...r.shuffle(['meadow','marsh','badlands','storm','gloom','frost'])].find(b=>!homes.has(b));homes.add(home);
    const t2=r.pick(TYPE_NAMES.filter(x=>x!==t&&!taken.has(x))),ph={torso:'queen',...q.ph};
    let nm,n=0;do nm=[r.pick(PRE[t]),r.pick(SUF.queen)];while((used.has(nm.join(''))||out.some(o=>o.nm[1]===nm[1]))&&n++<60);used.add(nm.join(''));
    const w=ARCH.queen.map(v=>v*r.range(.9,1.1)),sum=w.reduce((a,b)=>a+b),b={};STATS.forEach((k,j)=>b[k]=Math.round(w[j]/sum*285));
    const mv=(t,l)=>r.pick(movesOf(t,l)).n,learn=[[1,mv(t,1)],[1,mv(t2,0)],[7,mv(t,2)],[10,mv(t2,2)],[14,mv(t,3)],[19,mv(t2,3)]].filter((l,i,a)=>a.findIndex(x=>x[1]===l[1])===i);
    const rec={};for(const k of['head','arms','legs','ear','tail','back','eye','pat','tone','fluff','wear'])rec[k]=r.pick(PARTS[k].filter(x=>x!==MUTANT[k]&&!(typeof IS_NEW!=='undefined'&&IS_NEW.has(k+x))&&rank(k,x)>=rank(k,ph[k])));
    const hue=r.range(...TYPES[t].hue);
    out.push({id:list.length+out.length,nm,types:[t,t2],rar:2,queen:true,ph,rec,b,learn,home,hue:(hue+360)%360,hue2:(hue+r.pick([150,180,210,-55,60])+360)%360,bw:r.range(.95,1.08),bh:r.range(.97,1.08),traits:r.shuffle(COMMON_TRAITS).slice(0,2)});
  }
  return out;
}
const baseMove=n=>cloneMove(BASE_MOVES.find(m=>m.n===n)||SIG_MOVES.find(m=>m.n===n)||BASE_MOVES[0]);
function spawn(sp,lv,rng=live,opt={}){
  const g={};for(const k in PARTS){const v=sp.ph[k];g[k]=[v,sp.rec[k]&&rng.chance(.4)?sp.rec[k]:v]}
  g.type=sp.types.length>1?sp.types.slice():[sp.types[0],sp.types[0]];
  const hj=()=>(sp.hue+rng.range(-9,9)+360)%360;g.hue=[hj(),hj()];g.hue2=[sp.hue2,(sp.hue2+rng.range(-12,12)+360)%360];
  g.bw=[sp.bw*rng.range(.95,1.05),sp.bw];g.bh=[sp.bh*rng.range(.95,1.05),sp.bh];
  if(sp.sz)g.sz=[sp.sz,sp.sz];
  const iv={};STATS.forEach(k=>iv[k]=rng.int(0,10)+(opt.special?4:0));
  const rare=opt.special||rng.chance(.06);
  if(rng.chance(opt.special?.5:.05)){const k=rng.pick(Object.keys(MUTANT));g[k]=[g[k][0],MUTANT[k]]}
  if(rng.chance(opt.special?.35:.015)){const k=rng.pick(['pat','tone','eye']);g[k]=[MUTANT[k],MUTANT[k]]}
  const tr=[rng.pick(sp.traits)];if(rare)tr[opt.special?1:0]=rng.pick(RARE_TRAITS);
  const known=sp.learn.filter(l=>l[0]<=lv).slice(-4).map(l=>baseMove(l[1]));
  const c={id:uid(),sp:sp.id,nm:sp.nm.slice(),lv,xp:0,g,b:{...sp.b},iv,tr,mv:known,learn:sp.learn.filter(l=>l[0]>lv),gen:0,made:null};
  c.hp=maxHp(c);return c;
}

/* ---------- breeding: one allele from each parent, exactly like a Punnett square ---------- */
const nextMoves=(all,lv,known)=>all.filter((l,i,a)=>l[0]>lv&&a.findIndex(x=>x[1]===l[1])===i&&!known.some(m=>m.n===l[1])).sort((a,b)=>a[0]-b[0]);
function mutate(g,tr,rng,p){
  if(rng.chance(p)){const k=rng.pick(Object.keys(MUTANT));g[k]=[MUTANT[k],MUTANT[k]];return`a mutant ${PART_LABEL[k].toLowerCase()}: ${PART_NAME[MUTANT[k]]}`}
  const t=rng.pick(RARE_TRAITS.filter(t=>!tr.includes(t)));if(t){tr.unshift(t);return`a rare trait: ${TRAITS[t].n}`}return null;
}
function breed(A,B,rng,mutChance){
  const g={},notes=[];
  for(const k of[...Object.keys(PARTS),'hue','hue2','bw','bh','type']){g[k]=[rng.pick(A.g[k]),rng.pick(B.g[k])];if(k!=='hue2'&&rng.chance(.5))g[k].reverse()}
  if(g.hue[0]===B.g.hue[0]||g.hue[0]===B.g.hue[1])g.hue2.reverse();
  if(A.g.sz||B.g.sz){const q=((A.g.sz||[1])[0]+(B.g.sz||[1])[0])/2;g.sz=[q,q]}
  const b={},iv={};
  STATS.forEach(k=>{const hi=Math.max(A.b[k],B.b[k]),lo=Math.min(A.b[k],B.b[k]);b[k]=Math.min(140,Math.round(rng.chance(.6)?hi:(hi+lo)/2)+rng.int(0,3));iv[k]=Math.min(20,Math.max(rng.pick([A.iv[k],B.iv[k]]),rng.int(0,8))+rng.int(0,1))});
  let tr=[...new Set([...A.tr,...B.tr])].filter(()=>rng.chance(.55));if(!tr.length)tr=[rng.pick([...A.tr,...B.tr])];
  if(rng.chance(mutChance)){const m=mutate(g,tr,rng,.55);if(m)notes.push(m);const k=rng.pick(STATS);b[k]=Math.min(150,b[k]+8)}
  const made=combineTraits(tr,rng.chance(.5));tr=made.tr.slice(0,2);
  const pool=[...new Map([...A.mv,...B.mv].map(m=>[m.n,m])).values()],pow=rng.shuffle(pool.filter(m=>m.p>0));
  const mv=[pow[0],...rng.shuffle(pool.filter(m=>m!==pow[0]))].filter(Boolean).slice(0,4).map(cloneMove);
  const pure=A.sp===B.sp&&A.sp>=0,nm=pure?A.nm.slice():rng.chance(.5)?[A.nm[0],B.nm[1]]:[B.nm[0],A.nm[1]],lv=Math.max(2,Math.floor((A.lv+B.lv)/2*.75));
  const c={id:uid(),sp:pure?A.sp:-1,nm,lv,xp:0,g,b,iv,tr,mv,learn:nextMoves([...A.learn,...B.learn],lv,mv),gen:Math.max(A.gen,B.gen)+1,made:['bred',nameOf(A),nameOf(B)]};
  c.hp=maxHp(c);if(made.myth)notes.push(`a mythic trait: ${TRAITS[made.myth].n}`);
  return{c,notes,myth:made.myth};
}
function combineTraits(tr,ok){
  if(ok)for(const m of MYTHIC_TRAITS){const[a,b]=TRAITS[m].from;if(tr.includes(a)&&tr.includes(b))return{tr:[m,...tr.filter(t=>t!==a&&t!==b&&t!==m)],myth:m}}
  return{tr,myth:null};
}
/* ---------- fusion: two to five monsters become one. Five body parts, each from whichever donor you choose ---------- */
const SLOTS={
  head:{n:'Head',genes:['head','ear','eye','mouth'],t:'Face, first type and trait priority'},
  torso:{n:'Torso',genes:['torso','pat','tone','fluff','wear'],t:'Shape, coat, health and defense'},
  arms:{n:'Arms',genes:['arms'],t:'Attack, and what holds a sword'},
  legs:{n:'Legs',genes:['legs'],t:'Speed'},
  tail:{n:'Tail and back',genes:['tail','back'],t:'Second type and trim color'}
};
const SLOT_KEYS=Object.keys(SLOTS);
function fuse(D,pick,rng,mutChance,mr=rng){
  const from=k=>D[pick[k]],g={},notes=[],keep=(k,v)=>[v,v];
  for(const s of SLOT_KEYS)for(const k of SLOTS[s].genes){const v=show(k,from(s).g[k]),o=rng.pick(D);const h=rng.pick(o.g[k]);g[k]=rank(k,v)<=rank(k,h)?[v,h]:[v,v]}
  const T=from('torso'),H=from('head'),X=from('tail');
  for(const m of['pat','tone'])if(D.some(d=>show(m,d.g[m])===MUTANT[m]))g[m]=keep(m,MUTANT[m]);
  if(H!==T&&g.pat[0]!=='galaxy'&&rng.chance(.35))g.pat=keep('pat','patch');
  g.hue=[T.g.hue[0],H.g.hue[0]];g.hue2=[X===T?H===T?T.g.hue2[0]:H.g.hue[0]:X.g.hue[0],T.g.hue2[0]];g.bw=[T.g.bw[0]*1.03,T.g.bw[1]*1.03];g.bh=[T.g.bh[0]*1.03,T.g.bh[1]*1.03];
  const ta=H.g.type[0],tb=[...X.g.type,...T.g.type,...H.g.type].find(t=>t!==ta)||ta;g.type=[ta,tb];
  if(T.g.sz)g.sz=T.g.sz.map(q=>1+(q-1)*.8);
  const src={hp:T,def:T,atk:from('arms'),spd:from('legs')},b={},iv={};
  STATS.forEach(k=>{const avg=D.reduce((s,d)=>s+d.b[k],0)/D.length;let v=src[k].b[k]*.94+avg*.19+(D.length-2)*2;if(v>110)v=110+(v-110)*.4;b[k]=Math.round(Math.min(155,v));iv[k]=Math.max(...D.map(d=>d.iv[k]))});
  let tr=[...new Set([...H.tr,...D.flatMap(d=>d.tr)])],myths=[],m;while((m=combineTraits(tr,true)).myth){tr=m.tr;myths.push(m.myth)}
  if(mutChance&&mr.chance(mutChance)){const q=mutate(g,tr,mr,.5);if(q)notes.push(q)}
  tr=tr.map((t,i)=>[t,i]).sort((x,y)=>TRAITS[y[0]].r-TRAITS[x[0]].r||x[1]-y[1]).map(x=>x[0]).slice(0,3);
  const pool=[...new Map(D.flatMap(d=>d.mv).map(m=>[m.n,m])).values()].sort((x,y)=>(y.tier*40+y.p)-(x.tier*40+x.p)),mv=pool.slice(0,4).map(cloneMove),rest=pool.slice(4).map(cloneMove);
  const lvs=D.map(d=>d.lv),lv=Math.ceil((Math.max(...lvs)+lvs.reduce((a,b)=>a+b)/lvs.length)/2);
  const nm=H.nm.join('')===T.nm.join('')?['Dire',H.nm.join('').toLowerCase().replace(/^dire/,'')]:[H.nm[0],T.nm[1]];
  const c={id:uid(),sp:-1,nm,lv,xp:0,g,b,iv,tr,mv,learn:nextMoves(D.flatMap(d=>d.learn),lv,pool),gen:Math.max(...D.map(d=>d.gen))+1,made:['fused',...new Set(D.map(nameOf))]};
  c.hp=maxHp(c);for(const t of myths)notes.push(`a mythic trait: ${TRAITS[t].n}`);
  return{c,notes,rest,myth:myths[0]||null,myths};
}
const autoPick=D=>{const p={};SLOT_KEYS.forEach((k,i)=>p[k]=D.length===2?[1,0,0,0,1][i]:i%D.length);return p};

/* ---------- saves from the first two versions: translate types and body plans, keep everything else ---------- */
function upgradeCreature(c){
  if(!c.g.plan&&c.g.torso)return c;const g=c.g,map=(k,f)=>g[k].map(f),T=t=>OLD_TYPE[t]||t;
  const tor={quad:'quad',blob:'blob',bird:'bird',biped:'anthro',serpent:'snake',bug:'bug',floater:'floater',golem:'brute'},hd={cat:'feline',horns:'dragon',antler:'deer',bunny:'rodent',fin:'frog',antenna:'insect',ram:'round',crest:'avian'};
  g.torso=map('plan',p=>tor[p]||'biped');const h=e=>g.torso[0]==='bird'||g.mouth.includes('beak')?'avian':g.torso[0]==='anthro'?(hd[e]||'canine'):hd[e]||'round';g.head=map('ear',h);
  g.arms=g.torso.map(t=>LIMBS[t].arms[0]);g.legs=g.torso.map(t=>LIMBS[t].legs[0]);g.fluff=['none',g.torso[0]==='anthro'?'chest':'none'];g.wear=[g.torso[0]==='anthro'?'scarf':'none','none'];g.mouth=map('mouth',m=>m==='beak'?'smile':m);
  delete g.plan;g.type=g.type.map(T);c.sp=-1;for(const m of c.mv)upgradeMove(m);return c;
}
const upgradeMove=m=>{m.t=m.t.map(t=>OLD_TYPE[t]||t);m.x=m.x||0;return m};
