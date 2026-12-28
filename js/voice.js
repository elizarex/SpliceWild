/* Monster cries. No recordings: every cry is synthesized from the monster's genes, so children and fusions
   sound like the parts they are made of.
     torso and size  how deep the voice is           head and body   which animals it takes after
     hue, ears, tail its own pitch and phrasing      type            the texture: crackle, bubbles, wind, bells, static */
const VT={
  /*        ratio  index noise  bend  vibrato      hold bits  extra */
  Fire:  {r:1.41, i:4.6, z:.34, b:-.28, v:[0,0],     h:2, q:5, growl:38},
  Water: {r:2,    i:1.7, z:.03, b:.34,  v:[11,.13],  h:1, q:6, bubble:1},
  Grass: {r:3,    i:1.3, z:.1,  b:.22,  v:[7,.03],   h:2, q:6},
  Earth: {r:.5,   i:5.4, z:.26, b:-.2,  v:[0,0],     h:3, q:4, sub:.5, low:.72},
  Wind:  {r:1,    i:.9,  z:.55, b:.3,   v:[5,.05],   h:1, q:6, airy:1},
  Metal: {r:3.53, i:3.4, z:.04, b:-.06, v:[0,0],     h:2, q:5, ringy:1},
  Melee: {r:1,    i:6.2, z:.16, b:-.16, v:[0,0],     h:2, q:4, growl:55, sub:.25},
  Mental:{r:2.76, i:2.2, z:.02, b:.16,  v:[6.5,.09], h:1, q:7, glide:1},
  Cyber: {r:4,    i:5,   z:.08, b:0,    v:[0,0],     h:5, q:3, step:1},
  Magic: {r:5.07, i:1.7, z:.02, b:.4,   v:[8,.03],   h:1, q:7, ringy:1, high:1.18},
  Dark:  {r:.707, i:6.6, z:.2,  b:-.42, v:[3,.05],   h:4, q:4, sub:.6, low:.7, growl:24},
  Normie:{r:2,    i:2,   z:.05, b:.06,  v:[5,.02],   h:2, q:5}
};
const V_SIZE={anthro:1.05,biped:1.2,quad:1,snake:.92,worm:.8,blob:.86,bird:.5,bug:.46,floater:.68,brute:1.75,queen:1.32};
const V_MOOD={
  call: {p:1,   t:1},
  hurt: {p:1.42,t:.75,one:1,bend:-.45,z:.16,i:1.25},
  faint:{p:1,   t:1.7,fall:.62,i:1.1,h:2},
  angry:{p:.84, t:1.12,z:.14,i:1.45,growl:1,h:1},
  love: {p:1.22,t:1.05,bend:.32,z:-.3,i:.45,soft:1,v:.05,max:2},
  ask:  {p:1.12,t:.8,bend:.4,i:.8,max:2},
  baby: {p:1.75,t:.62,i:.6,max:3},
  sleep:{p:.6,  t:2.1,one:1,i:.25,z:.1,soft:1}
};
function voiceOf(c){
  const k=n=>show(n,c.g[n]),types=typesOf(c),torso=k('torso'),head=k('head'),mouth=k('mouth'),body=Math.pow((c.g.bw[0]||1)*(c.g.bh[0]||1),.6);
  return{torso,head,mouth,types,body,seed:hashStr([torso,head,mouth,types.join(),Math.round(c.g.hue[0]/12),k('ear'),k('tail')].join('|'))};
}
/* ---------- animal voices ----------
   Built the way throats work: a buzzing or whistling source, roughness, breath, and mouth resonances that move.
   Times in seconds, pitches in Hz for a medium-sized animal. Each entry returns syllables:
   s source (v voice, t whistle, n breath, c clicks, b bell)   f pitch points   F mouth resonances, each a list of points
   n breath mixed in   ro [rate, depth] roughness   vi [rate, depth] vibrato   a attack   e fade shape   g loudness */
/* the recorded animals: decoded once, in the background. Until they are ready a cry is all synthesis */
const THR={pcm:null,sr:22050,busy:false,load(){if(THR.pcm||THR.busy||!AC||typeof THROAT_MP3==='undefined')return;THR.busy=true;try{const get=t=>{const q=atob(t),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return new Promise((ok,no)=>{const p=AC.decodeAudioData(u.buffer,ok,no);if(p&&p.catch)p.catch(no)})};
  /* two strips of tape, spliced: the second set's times move along by the length of the first */
  Promise.all([get(THROAT_MP3),typeof THROAT2_MP3==='undefined'?null:get(THROAT2_MP3).catch(()=>null)]).then(([a,b])=>{const A=a.getChannelData(0);if(b&&b.sampleRate===a.sampleRate){const B=b.getChannelData(0),P=new Float32Array(A.length+B.length);P.set(A);P.set(B,A.length);const d=A.length/a.sampleRate;for(const k in THROATS2)THROATS[k]=THROATS2[k].map(([s,l])=>[s+d,l]);THR.pcm=P}else THR.pcm=A;THR.sr=a.sampleRate;cryCache.clear()}).catch(()=>{})}catch(e){}}};
const T_HEAD={round:['cat','dog','frog','cub'],canine:['dog','wolf','growl','hell'],feline:['cat','lion','yowl','cougar','cougar2','puma'],dragon:['dragon','lion','beast','elephant','puma'],avian:['hawk','chicken','upset','hawk'],deer:['goat','horse','donkey'],frog:['frog'],insect:['bee','fly','rattle','bugle'],robot:['rattle','beast','bee'],maw:['beast','bear','hell','lion'],rodent:['mouse','sniff','mouse'],shark:['beast','croc','bear'],trunk:['elephant'],owl:['owl','owl','hawk'],skull:['hell','rattle','beast'],croc:['croc','bear','puma','rattle'],boar:['pig','pig','growl','sniff'],squid:['frog','rattle','dragon'],pumpkin:['bugle','upset','wolf'],hammer:['cow','donkey','horse'],duck:['duck','duck','upset'],moon:['owl','wolf','yowl'],helm:['elephant','horse','beast'],
    wedge:['rattle','croc','growl'],mandible:['bee','rattle','fly'],hollow:['yowl','owl','hell'],vulpine:['yowl','cougar2','dog'],bear:['bear','cub','bear'],hippo:['pig','cow','bear'],tyrant:['bear','puma','elephant','beast'],tricera:['cow','bear','elephant'],pterohead:['hawk','upset','elephant']},
  T_BODY={quad:['horse','dog','goat','cow'],bug:['fly','bee'],beetle:['bee','rattle'],mantis:['rattle','fly'],crab:['rattle','croc'],snake:['rattle','growl'],wyrm:['beast','dragon'],worm:['mouse','frog','dragon'],bird:['chicken','hawk','duck'],raptor:['hawk','lion','upset'],stilt:['donkey','goat'],brute:['bear','lion','cow'],sauro:['cow','elephant','horse'],titan:['beast','bear'],centaur:['horse'],turtle:['frog','cow'],queen:['cat','yowl'],ghost:['wolf','owl'],hand:['growl'],jar:['sniff','dragon'],shroom:['frog','pig'],anthro:['growl','dog','cat','cub'],biped:['growl','frog','cub'],
    floater:['owl','bugle'],swarm:['bee','fly'],stalker:['cougar','hell'],vixen:['yowl','cougar2','cat'],loaf:['cat','cub','pig'],kaiju:['beast','puma','bear'],rex:['puma','bear','beast'],trike:['cow','elephant'],ptero:['hawk','upset'],lizard:['croc','rattle','dragon'],toad:['frog','frog'],slug:['frog','sniff'],larva:['fly','mouse'],spider:['rattle','bee'],hulk:['bear','beast'],badonk:['dragon','pig','yowl']};
const ANIMAL={
  /* these follow how real animals move their voices: pitch and mouth shapes were measured, then written down as a few points */
  hen:r=>[{at:0,d:.17,f:[666,615,592,640,615],F:[[1342,1251,1242],[2340,2540,2985],[3395,3740]],n:.1,ro:[24,.3],a:.02,e:.7},{at:r.range(.2,.27),d:.36,f:[842,941,888,900,1142],F:[[1633,1768,1771],[2500,2683],[3370,3715]],n:.08,ro:[19,.25],a:.03,e:.5}],
  drake:r=>Array.from({length:r.int(1,3)},(_,i)=>({at:i*.31,d:.28-i*.03,f:[571,615,600,438],F:[[1021,1224,1282],[2433,2186,2082],[3603,3028]],n:.43,ro:[r.range(60,80),.55],a:.012,e:.7,g:1-i*.16})),
  oink:r=>[{at:0,d:.24,f:[355,410,480,410,380],F:[[994,1151,1147],[2523,2259,2326],[3400,3023]],n:.54,ro:[36,.6],a:.03,e:.6},{at:.29,d:.2,f:[592,640,615],F:[[634,672,842],[2277,2376,3132]],n:.45,ro:[58,.45],a:.03,e:.7,g:.8}],
  kid:r=>[{at:0,d:r.range(.52,.8),f:[258,285,330,310,296],F:[[1452,1166,1087],[1692,2646,2596],[3025,3832]],n:.3,ro:[r.range(28,34)/3,.6],vi:[r.range(8,10),.05],a:.05,e:.6}],
  moo:r=>[{at:0,d:1.5,f:[95,115,130,121,92],F:[[797,642,636],[2103,1522,1645],[3508,2658]],n:.14,sub:.3,a:.22,e:.5}],
  whinny:r=>[{at:0,d:1.1,f:[941,1000,860,695,516],F:[[1372,1505,1499],[2503,2601,2539],[3773,3804]],n:.12,ro:[18,.3],vi:[r.range(10,13),.07],a:.03,e:.8},{at:1.16,d:.22,f:[240,190],F:[[874,700],[1773]],n:.7,ro:[40,.5],a:.01,e:1,g:.5}],
  bray:r=>[{at:0,d:.34,f:[727,1060,1142,1030],F:[[2214,1120,709],[2846,2515,2703],[3741]],n:.5,a:.08,e:.5,g:.7},{at:.38,d:.5,f:[231,225,205,222,207],F:[[941,921,792],[2387,2422,1494],[3710,2670]],n:.24,ro:[20,.5],sub:.4,a:.02,e:.6}],
  wolf:r=>[{at:0,d:r.range(1.3,1.6),f:[484,600,640,640,551],F:[[630,639,621],[1100,1015,989],[2274,2108]],n:.05,vi:[5,.01],a:.16,e:.45}],
  yowl:r=>[{at:0,d:1.2,f:[560,1000,727,571,444],F:[[1316,1217,1131],[2407,1965,1689],[3298,2835]],n:.3,ro:[30,.2],vi:[7,.025],a:.1,e:.5}],
  tusker:r=>[{at:0,d:1.05,f:[457,571,615,592,430],F:[[1122,1150,1171],[2211,1989,2007],[2928,2995]],n:.26,ro:[r.range(64,90),.4],a:.03,e:.5}],
  bullfrog:r=>Array.from({length:r.int(2,3)},(_,i)=>({at:i*.36,d:.27,f:[285,307,307],F:[[540,579,583],[1080,1160],[2367,2425]],n:.1,ro:[66,.85],a:.02,e:.5})),
  cougar:r=>[{at:0,d:.8,f:[290,232,290,330,200],F:[[1357,490,433],[2069,1284,1313],[3127,2849]],n:.46,ro:[64,.5],sub:.5,a:.16,e:.6},{at:.86,d:.36,f:[330,290,210],F:[[1156,590,489],[1587,1353,1327]],n:.5,ro:[52,.6],sub:.4,a:.02,e:.9,g:.75}],
  puma:r=>[{at:0,d:.67,f:[440,347,385,336,210],F:[[1276,846,465],[2033,1429,1304],[3113,2664]],n:.44,ro:[38,.55],sub:.3,a:.05,e:.7}],
  brute:r=>[{at:0,d:1.03,f:[151,186,222,186,140],F:[[641,730,848],[1597,1756,1734],[2603]],n:.53,ro:[26,.6],sub:.6,a:.08,e:.5}],
  bark:r=>Array.from({length:r.int(1,3)},(_,i)=>({at:i*r.range(.2,.27),d:r.range(.11,.16),f:[330,560,250],F:[[450,950,480],[1050,1750,1100],[2500]],n:.28,ro:[74,.35],a:.004,e:.8})),
  howl:r=>[{at:0,d:r.range(1,1.5),f:[260,540,r.range(520,600),520,330],F:[[380,620,520],[850,1050,800]],vi:[5.2,.018],n:.05,a:.12,e:.5}],
  yip:r=>Array.from({length:r.int(3,5)},(_,i)=>({at:i*.115,d:.07,f:[700,1150,820],F:[[800,1300],[2100,2700]],n:.1,a:.004,e:.7})),
  meow:r=>[{at:0,d:r.range(.45,.75),f:[470,760,r.range(600,700),400],F:[[320,980,430],[2400,1500,850],[3300]],vi:[6,.012],n:.05,a:.05,e:.6}],
  purr:r=>[{at:0,d:1,f:[92,105,88],F:[[300,360],[900]],ro:[25,.9],n:.25,a:.1,e:.4,g:.8},{at:.95,d:.2,f:[480,820],F:[[600,900],[1900]],a:.02,e:.7,g:.6}],
  roar:r=>[{at:0,d:r.range(.85,1.25),f:[105,r.range(170,210),150,82],F:[[420,820,380],[950,1350,780],[2400]],n:.5,ro:[r.range(24,34),.6],sub:.6,a:.06,e:.6}],
  snarl:r=>[{at:0,d:.5,f:[95,120],F:[[380,520],[1250]],n:.35,ro:[27,.85],a:.05,e:.3},{at:.5,d:.24,f:[210,340,170],F:[[600,1050,500],[1600]],n:.45,ro:[60,.5],a:.004,e:.8}],
  chirp:r=>{const up=r.chance(.5),b=r.range(2100,3000);return Array.from({length:r.int(3,7)},(_,i)=>({at:i*r.range(.09,.13),d:r.range(.045,.085),s:'t',f:up?[b,b*1.55,b*1.3]:[b*1.6,b*.95,b*1.15],a:.006,e:.7,g:i%2?.7:1}))},
  warble:r=>[{at:0,d:.34,s:'t',f:[1700,2300,1900],vi:[r.range(24,34),.13],a:.02,e:.4},{at:.4,d:.16,s:'t',f:[2700,1500],a:.01,e:.6},{at:.6,d:.3,s:'t',f:[1500,2600,2900],vi:[17,.06],a:.02,e:.5}],
  screech:r=>[{at:0,d:r.range(.5,.8),f:[1150,1950,1700,1050],F:[[1700,2500,1600],[3300,3900,3000]],n:.4,ro:[118,.45],a:.012,e:.7}],
  hoot:r=>[[0,.13],[.2,.1],[.36,.42]].slice(r.int(0,1)).map(([at,d],i,l)=>({at:at-l[0][0],d,s:'t',f:[330,375,340],h:.22,n:.1,vi:[6,.01],a:.03,e:.4,g:d>.2?1:.7})),
  ribbit:r=>Array.from({length:r.int(1,2)},(_,i)=>[{at:i*.42,d:.13,f:[190,230],F:[[520,700],[1300]],ro:[52,.85],a:.006,e:.3},{at:i*.42+.15,d:.14,f:[300,470],F:[[700,1250],[1700,2300]],ro:[60,.7],a:.006,e:.6}]).flat(),
  squeak:r=>Array.from({length:r.int(2,5)},(_,i)=>({at:i*r.range(.1,.15),d:.07,f:[1250,r.range(1900,2300),1600],F:[[1800,2400],[3600]],n:.05,a:.006,e:.7})),
  cricket:r=>{const b=r.range(3300,4600),k=r.int(2,4);return Array.from({length:k},(_,i)=>({at:i*.24,d:.17,s:'t',f:[b,b*1.02],ro:[r.range(42,75),.95],a:.02,e:.3}))},
  clicks:r=>[{at:0,d:.6,s:'c',cr:[14,60],f:[1500,2300],a:.003,e:.4},{at:.55,d:.34,s:'t',f:[1700,3300,2200],a:.02,e:.6,g:.7}],
  whale:r=>[{at:0,d:r.range(.8,1.1),s:'t',f:[210,430,300],h:.45,vi:[4,.02],a:.14,e:.3},{at:.85,d:r.range(.6,.9),s:'t',f:[520,260,380,190],h:.35,vi:[6,.03],a:.1,e:.5,g:.85}],
  trumpet:r=>[{at:0,d:r.range(.6,.95),f:[360,650,r.range(680,760),620,430],F:[[850,1150],[1900,2300],[3100]],n:.18,ro:[96,.35],vi:[9,.02],a:.02,e:.5}],
  neigh:r=>[{at:0,d:r.range(.8,1.1),f:[620,1180,980,640,360],F:[[900,1300,700],[2100,1700]],vi:[r.range(9,12),.11],n:.16,a:.02,e:.5},{at:1,d:.18,s:'n',f:[1],F:[[500],[1300]],ro:[26,.8],a:.02,e:.6,g:.5}],
  bleat:r=>[{at:0,d:r.range(.45,.75),f:[330,410,360],F:[[720,820],[1550,1400],[2600]],vi:[8,.055],ro:[8.5,.45],n:.06,a:.02,e:.4}],
  low:r=>[{at:0,d:r.range(.9,1.3),f:[118,172,160,112],F:[[290,560,360],[760,980,700]],n:.06,sub:.25,vi:[4,.01],a:.12,e:.4}],
  snort:r=>[...Array.from({length:r.int(1,3)},(_,i)=>({at:i*.19,d:.12,f:[150,110],F:[[420],[1500]],n:.65,ro:[39,.8],a:.005,e:.5})),{at:.6,d:.26,f:[640,1250,900],F:[[1000,1500],[2600]],n:.15,ro:[80,.3],a:.01,e:.6}],
  quack:r=>Array.from({length:r.int(2,4)},(_,i)=>({at:i*.17,d:.115,f:[295*(1-i*.05),230],F:[[980,1150],[2050]],n:.12,ro:[62,.25],a:.005,e:.7,g:1-i*.14})),
  rattle:r=>[{at:0,d:.8,s:'c',cr:r.chance(.5)?[9,30]:[26,8],f:[900,1500],a:.002,e:.2},{at:.72,d:.3,s:'n',f:[1],F:[[3800],[5600]],a:.04,e:.5,g:.5}],
  hiss:r=>[{at:0,d:r.range(.5,.8),s:'n',f:[1],F:[[3600,5200],[6400]],ro:[r.range(28,50),.35],a:.05,e:.5,g:.8},{at:.1,d:.4,f:[130,160,110],F:[[500],[1400]],ro:[33,.8],n:.3,a:.1,e:.4,g:.5}],
  moan:r=>[{at:0,d:r.range(.9,1.4),s:'t',f:[290,430,350,240],h:.3,n:.3,vi:[4.6,.045],a:.2,e:.3}],
  chime:r=>[0,.13,.3].map((at,i)=>({at,d:.55,s:'b',f:[r.pick([620,740,930])*[1,1.26,1.5][i]],a:.002,e:1.6,g:1-i*.15})),
  robot:r=>Array.from({length:r.int(3,6)},(_,i)=>({at:i*.1,d:.085,s:'q',f:[r.pick([220,330,440,660,880])],F:[[900],[2100]],a:.003,e:.1}))
};
/* who sounds like what: from the head first, sometimes from the body */
const V_KIND={round:['kid','drake','warble','bleat','hoot','quack','yip'],canine:['wolf','bark','howl','snarl','yip'],feline:['yowl','cougar','meow','purr','snarl'],dragon:['puma','brute','roar','screech'],avian:['hen','chirp','warble','screech'],deer:['kid','whinny','bleat','trumpet','low'],frog:['bullfrog','ribbit'],insect:['cricket','clicks'],robot:['robot'],maw:['brute','cougar','roar','snarl'],rodent:['squeak','chirp'],shark:['whale','snarl'],trunk:['tusker','trumpet'],owl:['hoot','screech'],skull:['rattle','moan'],croc:['puma','snarl','roar','hiss'],boar:['oink','snort'],squid:['clicks','whale'],pumpkin:['brute','moan','roar'],hammer:['moo','low','quack'],duck:['drake','quack'],moon:['moan','chime'],helm:['robot','trumpet']},
  V_BODY={quad:['whinny','bray','neigh','bark','low'],bug:['cricket','clicks'],snake:['hiss'],wyrm:['hiss','whale'],worm:['squeak','ribbit'],bird:['hen','chirp'],floater:['warble','chime'],brute:['brute','moo','roar','low'],queen:['yowl','meow','warble'],seahorse:['whale','warble'],centaur:['whinny','neigh'],jelly:['whale','chime'],turtle:['bullfrog','low','ribbit'],mantis:['cricket'],hand:['moan'],totem:['rattle','hoot'],beetle:['clicks'],ray:['whale'],shroom:['ribbit','low'],clock:['chime'],snail:['squeak'],crab:['clicks','rattle'],sauro:['moo','low','trumpet'],starfish:['chime'],jar:['moan'],ghost:['moan'],raptor:['puma','screech','roar'],cloud:['warble'],tree:['low','rattle'],urchin:['squeak'],stilt:['screech','quack']};
/* the raw samples, between -1 and 1 */
/* how far the voice has gone: 0 an animal, 1 an animal that is slightly out, 2 two of them in one throat, 3 with somebody in there */
function cryForm(){let f=0;try{f=typeof monForm==='function'?monForm():S&&S.end!=='hold'?S.made&&S.made.brutal?3:Math.ceil((typeof dread==='function'?dread():0)/2):0}catch(e){}return clamp(f|0,0,3)}
function cryData(c,mood='call',sr=22050,take=0,form=cryForm()){
  const v=voiceOf(c),r=makeRng('beast'+v.seed),M=V_MOOD[mood]||V_MOOD.call,A=VT[v.types[0]]||VT.Normie,B=VT[v.types[1]]||A,big=(V_SIZE[v.torso]||V_SIZE_NEW[v.torso]||1)*v.body*((c.g.sz||[1])[0]);
  const K1=V_KIND[v.head]||V_KIND.round,K2=V_BODY[v.torso]||K1,main=v.torso==='ray'?'whale':r.pick(r.chance(.62)?K1:K2),second=r.pick(K2.concat(K1).filter(k=>k!==main).concat(main)),pitch=Math.pow(1/big,.62)*(A.high||1)*Math.pow(A.low||1,.6)*Math.pow(2,r.range(-4.5,4.5)/12)*M.p*[1,1,.76,.6][form],mouth=Math.pow(1/big,.34)*r.range(.88,1.14);
  let L=ANIMAL[main](r).map(q=>({...q,g:q.g??1}));const end=Math.max(...L.map(q=>q.at+q.d)),add=r.chance(.5)&&second!==main;
  /* spliced: one animal's tune sung with another one's mouth */
  if(second!==main&&(v.seed>>>3)%5<2){const Z=ANIMAL[second](makeRng('mouth'+v.seed)).filter(q=>q.F);if(Z.length)L=L.map((q,i)=>q.F&&q.s!=='n'?{...q,F:Z[i%Z.length].F,ro:q.ro||Z[i%Z.length].ro}:q)}
  if(add&&!M.one){const X=ANIMAL[second](r).slice(0,3),before=r.chance(.3),x1=Math.max(...X.map(q=>q.at+q.d));if(before){L.forEach(q=>q.at+=x1*.8);L=X.map(q=>({...q,g:(q.g??1)*.55})).concat(L)}else L=L.concat(X.map(q=>({...q,at:q.at+end*.92,g:(q.g??1)*.55})))}
  /* no two calls are quite the same */
  const j=makeRng('take'+v.seed+mood+take);if(M.one)L=[L.reduce((a,b)=>b.d*b.g>a.d*a.g?b:a)].map(q=>({...q,at:0,d:Math.min(q.d,.55)}));if(M.max&&L.length>M.max)L=L.slice(0,M.max);const t0=Math.min(...L.map(q=>q.at));
  L=L.map(q=>({...q,at:(q.at-t0)*M.t*j.range(.92,1.1),d:q.d*M.t*j.range(.88,1.16),pj:j.range(.94,1.07)}));
  const types=new Set(v.types),room=big>1.5||types.has('Dark')||types.has('Magic')?.5:.12,len=Math.min((c.g.sz||[1])[0]>1.35||M.fall||mood==='sleep'?2.8:1.9,Math.max(...L.map(q=>q.at+q.d))),N=Math.ceil((len*[1,1,1.12,1.35][form]+room+(form>1?.12:0))*sr),out=new Float32Array(N),TAU=6.283185,nz=makeRng('air'+v.seed+take);
  const at=(P,u)=>{if(P.length===1)return P[0];const x=clamp(u,0,1)*(P.length-1),i=Math.min(P.length-2,Math.floor(x)),w=x-i,e=w*w*(3-2*w);return P[i]+(P[i+1]-P[i])*e};
  for(const q of L){
    const i0=Math.floor(q.at*sr),n=Math.floor(q.d*sr);if(n<8)continue;const F=q.F||null,st=F?F.map(()=>[0,0]):0,ro=q.ro||(M.growl?[44,.4]:null),rd=ro?clamp(ro[1]+(M.growl?.18:0),0,.95):0,br=clamp((q.n||0)+(M.z||0)*(q.s==='t'?.4:1),0,.85),vi=q.vi||[5.5,.006];
    let ph=0,p2=0,p3=0,jit=0,lp=0,cl=0,ck=0;const bell=[1,2.76,5.4,8.93],bp=[0,0,0,0];
    for(let i=0;i<n&&i0+i<N;i++){
      const u=i/n,t=i/sr;if((i&63)===0)jit+=(nz()-.5)*.02-jit*.12;
      let f=at(q.f,u)*pitch*q.pj*(1+vi[1]*Math.sin(TAU*vi[0]*t)*(M.v?1.5:1)+jit)*Math.pow(2,(M.bend||0)*(u-.3))*(M.fall?Math.pow(1-M.fall*.75,u):1);if(form)f*=Math.pow(2,(form===1?-.26*u*u+.022*Math.sin(t*51)*u:-.12*u+.05*Math.sin(t*(29+form*7)+Math.sin(t*13)*2))*(M.soft?.6:1));f=clamp(f,38,7800);
      if(types.has('Cyber')&&q.s!=='n')f*=Math.pow(2,Math.round((Math.sin(u*9)*.12)*8)/8);
      ph+=f/sr;if(ph>=1)ph-=1;const w=nz()*2-1,dt=f/sr;let x;
      if(q.s==='t'){x=Math.sin(TAU*ph)+(q.h||.08)*Math.sin(TAU*ph*2)+(q.h||0)*.5*Math.sin(TAU*ph*3)}
      else if(q.s==='n')x=w*1.2;
      else if(q.s==='c'){const rate=at(q.cr,u)*Math.pow(1/big,.2);ck+=rate/sr;if(ck>=1){ck-=1;cl=1}cl*=.986;p2+=f/sr;x=cl*(Math.sin(TAU*p2)*1.5+w*.5)}
      else if(q.s==='b'){x=0;for(let k=0;k<4;k++){bp[k]+=Math.min(f*bell[k],sr*.45)/sr;x+=Math.sin(TAU*bp[k])*Math.exp(-t*(3+k*4))/(k+1)}}
      else if(q.s==='q')x=(ph<.5?1:-1)*.8;
      else{/* a throat: a sawtooth with its corner rounded off, softened */x=2*ph-1;if(ph<dt){const a=ph/dt;x-=a+a-a*a-1}else if(ph>1-dt){const a=(ph-1)/dt;x-=a*a+a+a+1}lp+=(x-lp)*clamp(.18+f*2.6/sr*6,.1,.9);x=lp*1.5;if(q.sub){p3+=f*.5/sr;x+=q.sub*(p3%1<.5?.7:-.7)}}
      if(br)x=x*(1-br*.7)+w*br*(.5+.5*Math.abs(Math.sin(Math.PI*ph)));
      if(ro){const a=(t*ro[0]*Math.pow(1/big,.25)*(1+jit*3))%1;x*=1-rd*(a<.5?a*2:2-a*2)}
      if(F){let y=x*.16;for(let k=0;k<F.length;k++){const fc=clamp(at(F[k],u)*mouth,90,sr*.21),W=2*Math.sin(Math.PI*fc/sr),Q=.16+k*.05,z=st[k];z[0]+=W*z[1];const hi=x-z[0]-Q*z[1];z[1]+=W*hi;y+=z[1]*[.55,.42,.24][k]}x=y}
      const at_=q.a*(M.soft?1.8:1),env=Math.min(1,t/at_)*Math.min(1,(n-i)/(sr*.018))*Math.pow(1-u*.92,q.e*(M.soft?.7:1))*(q.d>.3?.72+.28*Math.sin(Math.PI*Math.min(1,u*1.15)):1);
      out[i0+i]+=x*env*q.g*(q.s==='t'?.62:q.s==='c'?1.1:1);
    }
  }
  /* three animals in one throat: one leads, one runs underneath and lower, one answers at the end. The synthesised voice sings along quietly */
  if(THR.pcm){
    const real=l=>{const r=l.filter(k=>THROATS[k]);return r.length?r:['growl','beast']},h=real(T_HEAD[v.head]||T_HEAD.round),b=real(T_BODY[v.torso]||['growl','sniff','beast']),q=makeRng('throat'+v.seed),all=Object.keys(THROATS),A1=q.pick(q.chance(.7)?h:b),A2=q.pick(b.concat(h).filter(k=>k!==A1).concat(all.filter(k=>k!==A1).slice(0,2))),A3=q.pick(all.filter(k=>k!==A1&&k!==A2)),P=THR.pcm,sR=THR.sr,cl=k=>THROATS[k][Math.floor(q()*THROATS[k].length)],c1=cl(A1),c2=cl(A2),c3=cl(A3),
      rate=clamp(Math.pow(1/big,.55)*Math.pow(2,q.range(-3.5,3.5)/12)*Math.pow(M.p||1,.8)*[1,.94,.74,.58][form]*j.range(.95,1.06),.38,2.3),body=Math.min(N/sr,len*[1,1,1.12,1.35][form]);
    for(let i=0;i<N;i++)out[i]*=.34;
    const lay=(c,at0,dur,rt,g,lp,ring)=>{const s0=c[0]*sR,sN=c[1]*sR,i0=Math.floor(at0*sr),n=Math.min(N-i0,Math.floor(Math.min(dur,c[1]/rt)*sr));let x=0,z=0;const a=lp?1-Math.exp(-6.283*lp/sr):1,sag=M.fall?.55:0;for(let i=0;i<n;i++){const u=i/n,w=form?1+.05*form*Math.sin(i/sr*(9+form*8)+Math.sin(i/sr*3)*2)*u:1;x+=rt*w*(1-sag*u)*sR/sr;if(x>=sN-2)break;const e=s0+x,k=Math.floor(e),f=e-k,y=(P[k]||0)*(1-f)+(P[k+1]||0)*f;z+=(y-z)*a;out[i0+i]+=z*g*(ring?.45+.55*Math.sin(6.283*ring*i/sr):1)*Math.min(1,i/110)*Math.min(1,(n-i)/700)}return Math.max(0,n)/sr};
    const d1=lay(c1,0,M.one?.55:body,rate,.95,0,0);if(!M.one)lay(c2,.01,Math.max(.3,d1),rate*(big>1?.62:.8),M.soft?.22:.42,big>1?1500:3200,0);
    if(!M.one&&!M.soft&&d1<body-.18)lay(c3,d1*.86,body-d1*.86,rate*q.range(.85,1.25),.4,0,types.has('Cyber')||types.has('Metal')?q.range(40,90):0);
    if(form>1)lay(c1,.05,body,rate*.5,.55,900,form>2?31:0);
  }
  /* what it is made of leaves a texture on the voice */
  const T=len*sr|0,tex=(k,amt)=>{
    if(k==='Fire'){let e=0;for(let i=0;i<T;i++){if(nz()<.0016)e=nz();e*=.985;out[i]+=(nz()*2-1)*e*.5*amt}}
    if(k==='Water')for(let b=0;b<5;b++){const s=Math.floor(nz()*T*.9),f=420+nz()*700;let p=0;for(let i=0;i<sr*.06&&s+i<N;i++){const u=i/(sr*.06);p+=f*(1+u*1.4)/sr;out[s+i]+=Math.sin(TAU*p)*Math.sin(Math.PI*u)*.3*amt}}
    if(k==='Wind'){let l=0;for(let i=0;i<N;i++){l+=((nz()*2-1)-l)*(.1+.08*Math.sin(i/sr*7));out[i]+=l*.7*amt*Math.sin(Math.PI*i/N)}}
    if(k==='Grass'){let e=0,l=0;for(let i=0;i<T;i++){if(nz()<.0007)e=.8;e*=.997;const w=nz()*2-1;l+=(w-l)*.5;out[i]+=(w-l)*e*.4*amt}}
    if(k==='Earth')for(const s of[0,.32]){let p=0;for(let i=0;i<sr*.24&&(s*sr|0)+i<N;i++){const u=i/(sr*.24);p+=(74-34*u)/sr;out[(s*sr|0)+i]+=Math.sin(TAU*p)*(1-u)*(1-u)*.5*amt}}
    if(k==='Metal'||k==='Magic'){const base=(k==='Metal'?510:1240)*Math.pow(2,Math.floor(nz()*7)/12),R=k==='Metal'?[1,2.76,5.4]:[1,1.5,2,3];for(let q=0;q<R.length;q++){const s=k==='Magic'?q*.07*sr|0:0;let p=0;for(let i=0;s+i<N;i++){p+=base*R[q]/sr;out[s+i]+=Math.sin(TAU*p)*Math.exp(-i/sr*(k==='Metal'?6+q*4:5))*.22*amt/(1+q*.4)}}}
    if(k==='Dark'){let p=0;for(let i=0;i<N;i++){p+=(52+9*Math.sin(i/sr*3))/sr;out[i]+=Math.sin(TAU*p)*.17*amt*Math.sin(Math.PI*i/N)}}
    if(k==='Mental'){const D=.011*sr|0,src=out.slice();for(let i=D*2;i<N;i++)out[i]+=src[i-(D+Math.sin(i/sr*8)*D*.7|0)]*.65*amt}
    if(k==='Melee')for(let i=0;i<sr*.05&&i<N;i++)out[i]+=(nz()*2-1)*(1-i/(sr*.05))*.7*amt};
  tex(v.types[0],M.soft?.4:form?.75:.6);if(v.types[1])tex(v.types[1],M.soft?.25:form?.45:.36);
  if(form>1)cryWarp(out,sr,form,M.soft?.5:1,len,big,makeRng('warp'+v.seed+take));
  /* big ones and strange ones ring in the open air */
  if(room>.2)for(const[d,g]of[[.061,.3],[.097,.24],[.143,.18]]){const D=d*sr|0;for(let i=D;i<N;i++)out[i]+=out[i-D]*g*.75}
  /* warm late-90s chip sound: gentle top end, eight-bit steps, a little more crunch for machines */
  let dc=0,l=0,mx=0;const top=form?.78:.6;/* a friendly voice keeps its chest and loses its edge */if(!form){let w=0;for(let i=0;i<N;i++){w+=(out[i]-w)*.09;out[i]+=w*.55}}const lv=types.has('Cyber')?14:96,hold=types.has('Cyber')?2:1;let held=0,e2=0;for(let i=0;i<N;i++){dc+=(out[i]-dc)*.004;l+=(out[i]-dc-l)*top;out[i]=l;e2+=l*l;mx=Math.max(mx,Math.abs(l))}
  const g=Math.min(1.9/(mx||1),.26/(Math.sqrt(e2/N)||1));for(let i=0;i<N;i++){if(i%hold===0)held=Math.round(Math.tanh(out[i]*g)*lv)/lv;out[i]=held*.9*Math.min(1,(N-i)/(sr*.09))}
  return out;
}
/* the same call, taken apart: a second throat behind it, tears in it, and at the end a person's vowel holding it up from inside */
function cryWarp(out,sr,form,amt,len,big,r){
  const N=out.length,src=out.slice(),lay=(rate,at,g)=>{const s=at*sr|0;for(let i=s;i<N;i++){const q=(i-s)*rate,k=q|0;if(k+1>=N)break;out[i]+=(src[k]+(src[k+1]-src[k])*(q-k))*g}};
  let e=0;for(const x of src)e+=x*x;const lvl=Math.sqrt(e/Math.max(1,len*sr))||.1;
  lay(.94,.028,.75*amt);if(form>2){lay(.74,.05,.7*amt);lay(1.52,.09,.22*amt)}
  let a=0,g=1,gt=1,sg=0;for(let i=0;i<N;i++){if(i%Math.floor(sr*.017)===0){gt=r()<.16*amt?.12:.7+r()*.5;sg=r()*2-1}g+=(gt-g)*.02;a+=((r()*2-1)-a)*.3;const y=out[i]/lvl;out[i]=lvl*(Math.tanh(y*(form>2?1.1:.8))*g*1.1+a*Math.min(1,Math.abs(y))*.5*amt)}
  if(form>2){
    /* ah, closing to oh, on a falling pitch, just under the animal */
    const F=[[760,430],[1180,780],[2650,2350]],st=F.map(()=>[0,0]),d=Math.min(len*1.2,1.7),n=d*sr|0,s=.08*sr|0,f0=clamp(178*Math.pow(1/big,.3),105,235);let p=0,j=0;
    for(let i=0;i<n&&s+i<N;i++){const u=i/n,t=i/sr;if(i%120===0)j=(r()-.5)*.035;p+=f0*(1.12-.42*u)*(1+.02*Math.sin(t*34)+j)/sr;if(p>=1)p-=1;const x=(p<.42?Math.sin(p/.42*3.1416):-.32*(1-p))+(r()-.5)*.22;let y=0;
      for(let k=0;k<3;k++){const f=F[k][0]+(F[k][1]-F[k][0])*u*u,m=Math.exp(-3.1416*(80+k*45)/sr),q=2*m*Math.cos(6.2832*f/sr)*st[k][0]-m*m*st[k][1]+x*(1-m);st[k][1]=st[k][0];st[k][0]=q;y+=q*[1,.8,.4][k]}
      out[s+i]+=y*lvl*4.2*amt*Math.min(1,t*7)*Math.pow(1-u,.6)}
  }
}
/* ---------- playing them ---------- */
const cryCache=new Map();let cryLast=0;
function cry(c,mood='call',o={}){
  if(!c||S&&S.mute)return;const now=performance.now();if(o.far&&now-cryLast<260)return;cryLast=now;
  try{
    AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
    const take=Math.floor(Math.random()*3),form=cryForm(),key=(THR.pcm?'r':'s')+form+'|'+voiceOf(c).seed+mood+take+((c.g.sz||[1])[0]);let b=cryCache.get(key);
    if(!b){const d=(THR.load(),cryData(c,mood,22050,take,form));b=AC.createBuffer(1,d.length,22050);b.getChannelData(0).set(d);cryCache.set(key,b);if(cryCache.size>110)cryCache.delete(cryCache.keys().next().value)}
    const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=.97+Math.random()*.06;g.gain.value=.2*(o.vol??1);s.connect(g);
    if(o.pan&&AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(o.pan,-.8,.8);g.connect(p).connect(AC.destination)}else g.connect(AC.destination);s.start();
  }catch(e){}
}
/* quieter and to one side when it comes from across the field */
function cryAt(c,mood,x,y){const dx=x-P.fx,d=Math.hypot(dx,y-P.fy);if(d<13)cry(c,mood,{far:1,vol:clamp(1.05-d/13,.12,.9)*.8,pan:dx/9})}
