/* World generation and drawing. The same seed always gives the same land.
   Order of work: towns and biomes, coast, rivers and lakes, settlements, landmarks, roads, height, scenery, distances, people, things.
   Every list is made once from the seed; nearBy() hands the frame loop only what is close to the player. */
const WW=640,WH=480,CS=16,WGEN=2;   /* CS: tiles along one side of a scenery chunk. Raise WGEN when a change moves the coastline, so saves are put down somewhere dry */
const G={WATER:0,SAND:1,MEADOW:2,MARSH:3,BAD:4,STORM:5,GLOOM:6,FROST:7,PAVE:8,PATH:9,BRIDGE:10,AMBER:11,REEF:12,CANOPY:13,GLASS:14,BONE:15,EMBER:16};
const isPaved=g=>g>=8&&g<=10,isWild=g=>g>=2&&g<=7||g>=11;
/* amp: how high the hills go. ter: how much they break into cliffs. mu: whose field song plays */
const BIOMES={
  meadow:{g:2,n:'meadow',col:'#93d463',tuft:'#6fb944',tall:['#5cab38','#3f8a2b'],tree:.16,sky:['#8fd8f5','#dff5e4'],hill:['#a9dc8a','#7cc55c'],floor:'#8fd05f',map:'#4f9c34',amp:2.6,ter:.35},
  marsh:{g:3,n:'marsh',col:'#6fc3a0',tuft:'#4da283',tall:['#2f8f7b','#1f6d63'],tree:.13,sky:['#79cbd8','#d3f0e2'],hill:['#7cc6b4','#4fa48f'],floor:'#6bbd9b',map:'#2f7f6c',amp:.7,ter:0},
  badlands:{g:4,n:'badlands',col:'#eda968',tuft:'#cf8447',tall:['#d9632f','#a8431f'],tree:.13,sky:['#ffbe76','#ffe9b8'],hill:['#e8935a','#c96c3d'],floor:'#e8a261',map:'#b4582f',amp:5,ter:1},
  storm:{g:5,n:'stormcrag',col:'#a3a9cc',tuft:'#7d83ad',tall:['#e0b820','#a8830f'],tree:.13,sky:['#6d78b0','#d9d3ea'],hill:['#8a90bb','#666c9c'],floor:'#9ba1c5',map:'#6a70a0',amp:7,ter:1},
  gloom:{g:6,n:'gloomwood',col:'#7f69ab',tuft:'#634d90',tall:['#4d3580','#36225f'],tree:.24,sky:['#3f2d6b','#b48bc9'],hill:['#5b4590','#46326f'],floor:'#7560a3',map:'#43306c',amp:3,ter:.6},
  frost:{g:7,n:'frostfield',col:'#e6f3fa',tuft:'#bcd8e8',tall:['#8cc6df','#5a9fc0'],tree:.16,sky:['#a9d9f2','#f4fbff'],hill:['#cfe8f4','#a7cde2'],floor:'#e2f1f8',map:'#78b0c0',amp:6,ter:.9},
  amber:{g:11,n:'amberwood',col:'#dfb052',tuft:'#c08a34',tall:['#d9822b','#a8541c'],tree:.24,sky:['#f2c98a','#fff0cf'],hill:['#dd8f3f','#b8602a'],floor:'#d8a94e',map:'#b5531f',amp:3.6,ter:.6,mu:'meadow'},
  reef:{g:12,n:'coral coast',col:'#f3dfae',tuft:'#dcbf86',tall:['#35b8a4','#1f8f88'],tree:.1,sky:['#62d0ee','#e4fbf4'],hill:['#8fe0cf','#4fc0b6'],floor:'#f0dba6',map:'#2fa392',amp:1.4,ter:.2,mu:'marsh'},
  canopy:{g:13,n:'hanging forest',col:'#5da34a',tuft:'#3f8038',tall:['#2c8a45','#1a5f33'],tree:.3,sky:['#6fc6a4','#d8f2c4'],hill:['#3f9154','#276b40'],floor:'#579c46',map:'#1f6a35',amp:3.4,ter:.8,mu:'marsh'},
  glass:{g:14,n:'glass desert',col:'#efd9dc',tuft:'#d8b7c4',tall:['#5fc9cf','#8a86d8'],tree:.1,sky:['#c9c4f2','#fdeef0'],hill:['#f0cdd4','#d5a9c0'],floor:'#ecd4d8',map:'#8fb8d8',amp:3,ter:.5,mu:'badlands'},
  bone:{g:15,n:'bonewaste',col:'#d9cdb0',tuft:'#b8a988',tall:['#a89a5e','#7c7040'],tree:.09,sky:['#cfc3a4','#f3ecd8'],hill:['#c9b892','#a5936c'],floor:'#d4c8aa',map:'#efe6cc',amp:3.4,ter:.9,mu:'badlands'},
  ember:{g:16,n:'cinderlands',col:'#6b5a5c',tuft:'#4c3f44',tall:['#e0572a','#96301a'],tree:.12,sky:['#5a2430','#e88a4a'],hill:['#5c4148','#3b2a33'],floor:'#66555a',map:'#30242c',amp:6,ter:1,mu:'badlands'}
};
const BIO_KEYS=Object.keys(BIOMES);
/* which strangers wander over from next door */
const BIO_NEAR={meadow:['marsh','amber'],marsh:['meadow','badlands'],badlands:['marsh','storm'],storm:['badlands','frost'],gloom:['bone','ember'],frost:['storm','glass'],amber:['meadow','canopy'],reef:['marsh','canopy'],canopy:['amber','reef'],glass:['badlands','bone'],bone:['glass','gloom'],ember:['bone','frost']};
const GCOL={1:'#f7e2a6',8:'#dcd3c4',9:'#f0d49a',10:'#c08a52'};BIO_KEYS.forEach(k=>GCOL[BIOMES[k].g]=BIOMES[k].col);

function makeNoise(seed){
  const r=makeRng(seed),t=new Float32Array(4096);for(let i=0;i<4096;i++)t[i]=r();
  const n=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,u=f*f*(3-2*f),v=g*g*(3-2*g),a=xi&63,b=xi+1&63,c=(yi&63)<<6,d=(yi+1&63)<<6;return(t[a+c]*(1-u)+t[b+c]*u)*(1-v)+(t[a+d]*(1-u)+t[b+d]*u)*v};
  const f=(x,y)=>(n(x,y)*.6+n(x*2.1+9,y*2.1+4)*.28+n(x*4.3+3,y*4.3+7)*.12);f.soft=(x,y)=>n(x,y)*.72+n(x*2.1+9,y*2.1+4)*.28;return f;
}
const smooth01=v=>v<=0?0:v>=1?1:v*v*(3-2*v);

const BUILD={rest:{n:'Rest House',w:4,h:3},shop:{n:'Shop',w:4,h:3},ranch:{n:'Breeding Ranch',w:4,h:3},fusion:{n:'Fusion Lab',w:4,h:3},factory:{n:'Move Factory',w:5,h:3},smith:{n:'Blacksmith',w:4,h:3},arcade:{n:'Game Corner',w:5,h:3},stadium:{n:'Stadium',w:8,h:5},house:{n:'House',w:3,h:3},league:{n:'The Spliceleague',w:23,h:15}};

/* ---------- the lay of the land, before the seed turns it over, bends it and frays its edges ---------- */
const LAND={
  at:{a:[88,385],b:[192,322],c:[296,388],d:[348,312],e:[452,392],f:[196,166],g:[468,246],h:[338,120],i:[558,182],j:[468,66],k:[66,178],l:[176,64],m:[474,158],n:[538,350],o:[554,122]},
  /* biome, x, y, and how far it pushes its neighbours back */
  sites:[['meadow',88,385,14],['meadow',50,440],['meadow',140,425],['meadow',296,388,10],['meadow',240,430],['meadow',42,345],['marsh',192,322,6],['marsh',120,320],['marsh',245,300],['marsh',165,275],
    ['badlands',185,232],['badlands',110,222],['badlands',55,240],['badlands',250,222],['storm',196,166,10],['storm',245,105],['storm',150,100],['storm',250,165],['frost',85,90,8],['frost',55,150],['frost',160,45],
    ['amber',348,312,10],['amber',300,250],['amber',318,290],['amber',405,300],['reef',452,392,12],['reef',385,435],['reef',520,425,10],['reef',590,400,10],['reef',585,335],['canopy',468,246,8],['canopy',420,215],['canopy',500,310],['canopy',530,255],['canopy',455,320],
    ['glass',338,120,10],['glass',300,175],['glass',290,85],['glass',365,180],['bone',430,140,6],['bone',480,165],['bone',405,95],['gloom',558,182,10],['gloom',530,140],['gloom',610,215],['gloom',600,270],['frost',468,66,8],['frost',400,38],['frost',330,40],['ember',580,60,14],['ember',610,115],['ember',535,40],['badlands',66,178,8],['storm',176,64,8],['bone',474,158,8],['reef',538,350,10],['ember',554,122,8]],
  /* water cut in from the edge, and land put back */
  bays:[[372,476,34],[0,300,24],[150,480,26],[262,0,26],[640,330,26],[590,470,78],[452,440,25],[640,150,16],[20,20,26],[262,262,15],[500,0,14]],
  isles:[[585,432,17],[532,452,12],[618,390,12],[606,466,9]],
  rivers:[{p:[[404,72],[388,150],[398,215],[392,300],[366,372],[372,470]],w:2.4},{p:[[512,104],[508,170],[528,240],[560,300],[600,330],[640,335]],w:2.2},{p:[[250,262],[232,300],[238,370],[196,420],[150,470]],w:1.9}],
  canyon:{p:[[0,252],[60,240],[130,256],[196,240],[262,250]],w:2.2},
  roads:[['a','b'],['b','c'],['b','f'],['c','d'],['c','e'],['d','g'],['e','g'],['d','h'],['f','h'],['g','i'],['h','j'],['i','j'],['f','d'],['f','k'],['l','f'],['l','h'],['m','g'],['m','i'],['n','e'],['n','g'],['o','i'],['o','j']]
};
/* landmarks: where, how much ground the thing itself takes, what it is called. The player stands just below it */
const MARKS=[
  {id:'stones',x:138,y:366,w:7,h:5,k:'meadow',n:['The Listening Stones','The Nine Aunts','The Patient Stones']},
  {id:'deadtree',x:160,y:286,w:5,h:4,k:'marsh',n:['Old Nobody','The Hollow King','Grandmother Snag']},
  {id:'canyon',x:192,y:246,w:0,h:0,k:'badlands',n:['The Long Drop','Whistling Canyon','The Big Oops']},
  {id:'crater',x:88,y:96,w:0,h:0,k:'frost',n:['Thimble Lake','The Sky\'s Teacup','Lake Aloft']},
  {id:'mine',x:246,y:112,w:6,h:3,k:'storm',n:['Deepknock Mine','The Clatter Mine','Shaft Eleven']},
  {id:'wreck',x:398,y:446,w:8,h:4,k:'reef',n:['The Second Wind','The Unsinkable Doris','The Good Intention']},
  {id:'lighthouse',x:585,y:430,w:4,h:4,k:'reef',n:['Last Lamp','The Squinting Light','Gannet Light']},
  {id:'ruins',x:414,y:336,w:11,h:7,k:'amber',n:['The Old Capital','Half a City','The Unfinished Palace']},
  {id:'hanging',x:498,y:290,w:6,h:5,k:'canopy',n:['The Mother of Vines','The Upstairs Tree','Tallest Auntie']},
  {id:'cathedral',x:292,y:96,w:8,h:6,k:'glass',n:['The Glass Choir','The Singing Hall','The Cathedral of Splinters']},
  {id:'bones',x:432,y:138,w:12,h:5,k:'bone',n:['The Long Sleeper','Mister Ribs','The Last Big One']},
  {id:'observatory',x:606,y:210,w:5,h:5,k:'gloom',n:['The Night Office','Moonwatch Tower','The Brass Eye']},
  {id:'cave',x:404,y:44,w:6,h:3,k:'frost',n:['Echo Cave','The Yawn','The Cold Pantry']},
  {id:'volcano',x:580,y:62,w:0,h:0,k:'ember',n:['Mount Grumble','Old Kettle','Mount Hiccup']},
  {id:'door',x:606,y:104,w:7,h:3,k:'ember',n:['The Door Nobody Made','The Shut Door','The Seventh Door']},
  {id:'league',x:320,y:240,w:0,h:0,k:'amber',n:['The Spliceleague Dome']}
];
const TOWN_NAMES={d:[['Cider','Maple','Russet','Barley','Pumpkin','Acornby'],['field',' Orchard','wick',' Barrow']],e:[['Barnacle','Driftwood','Gullwing','Whelk','Limpet'],[' Quay',' Harbour',' Landing']],f:[['Pickaxe','Granite','Ironhat','Thunder','Lodestone'],[' Ledge',' Notch',' Hollow']],
  g:[['Vine','Fern','Moss','Creeper','Swing'],['loft','bough','rope','canopy']],h:[['Prism','Shard','Glimmer','Mirror','Tumbler'],[' Wells',' Sands','dune']],i:[['Evernight','Vesper City','Nocturne','Lanternmoor','Umbra Heights'],['']],k:[['Redrock','Dustbowl','Coyote','Sunbake','Tumble'],[' Mesa',' Springs',' Junction']],l:[['Kite','Gale','Updraft','Weathervane','Skylark'],[' Heights',' Perch','mast']],m:[['Rib','Marrow','Knuckle','Fossil','Jawbone'],[' Row',' Rest','bury']],n:[['Candyfloss','Carousel','Popcorn','Tilt-a-Whirl','Bumper'],[' Pier',' Park',' Bay']],o:[['Cinder','Kettle','Brimstone','Smolder','Ash'],[' Forge','ford',' Hearth']],j:[['Mitten','Icicle','Chilblain','Hearth','Snowboot'],[' End',' Rest','hold']]};
const TOWN_THEME={a:'meadow',b:'mill',c:'city',d:'harvest',e:'harbour',f:'mining',g:'treetop',h:'glassworks',i:'nightcity',j:'winter',k:'mesa',l:'kites',m:'fossil',n:'carnival',o:'forge'};
/* [kind, left, top] from the middle of town. Doors face the camera and a path is found from each to the street */
const TOWN_PLAN={
  a:{hw:15,hh:11,b:[['rest',-14,-9],['house',-9,-9],['shop',-5,-9],['house',3,-9],['ranch',8,-9],['house',-14,6],['house',-9,6],['house',5,6],['house',10,6],['stadium',-4,6]],sq:[-5,-4,11,9],d:[['fountain',-1,-3,3,2],['bench',-5,-3,2,1],['bench',4,-3,2,1],['stall',-5,3,2,1],['stall',4,3,2,1],['table',-3,3,1,1]]},
  b:{hw:16,hh:11,b:[['rest',-15,-9],['smith',-10,-9],['fusion',-5,-9],['factory',1,-9],['shop',8,-9],['house',-15,6],['house',-10,6],['arcade',4,6],['house',11,6],['stadium',-5,6]],sq:[-6,-4,12,9],d:[['statue',-1,-3,2,2],['bench',-6,-3,2,1],['bench',4,-3,2,1],['stall',-6,3,2,1],['table',3,3,1,1],['stall',5,3,2,1]]},
  c:{hw:21,hh:16,city:1,b:[['stadium',-4,-15],['rest',-20,-14],['shop',-14,-14],['arcade',7,-14],['smith',15,-14],['ranch',-20,-6],['house',-14,-6],['house',11,-6],['fusion',16,-6],['factory',-20,3],['house',-13,3],['house',11,3],['house',16,3],['house',-19,10],['house',-13,10],['house',-7,10],['house',4,10],['house',10,10],['house',16,10]],
    d:[['bigfountain',-2,-4,4,3],['statue',-6,4,2,2],['statue',4,4,2,2],['bench',-6,-3,2,1],['bench',4,-3,2,1],['bench',-6,0,2,1],['bench',4,0,2,1],['stall',-9,-9,2,1],['stall',-6,-9,2,1],['stall',4,-9,2,1],['table',-9,5,1,1],['table',-9,1,1,1],['table',8,5,1,1],['table',8,1,1,1]]},
  /* harvest: everything stands round one enormous old maple */
  d:{hw:19,hh:14,b:[['rest',-17,-12],['house',-11,-12],['ranch',-6,-12],['house',2,-12],['shop',7,-12],['house',13,-12],['house',-17,-4],['house',13,-4],['fusion',-17,4],['house',13,4],['house',-10,9],['stadium',-5,9],['house',4,9],['smith',9,9]],sq:[-7,-5,15,11],d:[['maple',-2,-3,4,3],['haystack',-6,-5,2,1],['haystack',5,-5,2,1],['pumpkins',-6,4,2,1],['pumpkins',5,4,2,1],['stall',-6,1,2,1],['stall',5,1,2,1],['table',-3,4,1,1],['table',2,4,1,1]]},
  /* harbour: a long quay with the houses in a row behind it */
  e:{hw:21,hh:11,b:[['house',-19,-9],['rest',-15,-9],['shop',-10,-9],['stadium',-5,-9],['factory',5,-9],['house',12,-9],['house',17,-9],['house',-19,-2],['arcade',12,-2],['house',-13,-2]],sq:[-8,-3,17,6],quay:1,d:[['anchor',-1,-2,2,2],['stall',-7,-3,2,1],['stall',-4,-3,2,1],['stall',3,-3,2,1],['stall',6,-3,2,1],['crates',-18,6,2,1],['crates',-8,6,2,1],['boat',9,5,4,2],['boat',-15,5,4,2],['bench',3,5,2,1],['crates',15,6,2,1]]},
  /* mining: cramped, on two shelves, with carts everywhere */
  f:{hw:17,hh:13,b:[['smith',-16,-11],['house',-11,-11],['house',-7,-11],['stadium',-4,-11],['rest',4,-11],['house',9,-11],['house',13,-11],['shop',-16,-4],['house',13,-4],['factory',-16,3],['house',12,3],['house',-9,8],['house',-3,8],['house',3,8]],sq:[-8,-5,15,9],d:[['minecart',-6,-4,2,1],['minecart',4,-4,2,1],['pithead',-2,-4,3,3],['crates',-7,2,2,1],['bench',4,2,2,1],['campfire',0,2,1,1],['stall',-4,2,2,1]]},
  /* treetop: huts among trunks as wide as houses */
  g:{hw:18,hh:14,b:[['house',-17,-12],['rest',-9,-12],['stadium',-5,-12],['shop',4,-12],['house',12,-12],['house',-17,-4],['fusion',13,-4],['house',-17,4],['ranch',13,4],['house',-9,9],['house',-3,9],['house',6,9]],sq:[-8,-5,17,11],d:[['trunk',-13,-12,3,3],['trunk',8,-12,3,3],['trunk',-12,5,3,3],['trunk',-1,-4,3,3],['totem',-6,-4,1,1],['totem',6,-4,1,1],['campfire',0,3,1,1],['bench',-4,3,2,1],['bench',3,3,2,1],['trunk',10,9,3,3],['stall',-7,0,2,1],['stall',6,0,2,1]]},
  /* glassworks: furnaces and coloured panes */
  h:{hw:18,hh:12,b:[['rest',-17,-10],['factory',-12,-10],['stadium',-5,-10],['smith',7,-10],['shop',13,-10],['house',-17,-3],['house',14,-3],['house',-17,7],['arcade',-12,7],['house',-5,7],['house',5,7],['house',11,7]],sq:[-7,-5,15,10],d:[['prism',-1,-3,3,3],['kiln',-6,-4,2,2],['kiln',5,-4,2,2],['panes',-6,1,2,1],['panes',5,1,2,1],['bench',-3,3,2,1],['bench',2,3,2,1]]},
  /* the second city: always evening, lit by lanterns, with a clock tower that is wrong on purpose */
  i:{hw:25,hh:18,city:1,b:[['rest',-24,-16],['house',-18,-16],['fusion',-14,-16],['arcade',-8,-16],['smith',5,-16],['shop',11,-16],['house',17,-16],['house',21,-16],['house',-24,-8],['ranch',-19,-8],['house',-13,-8],['house',11,-8],['factory',15,-8],['house',21,-8],['house',-24,2],['shop',-19,2],['house',-13,2],['house',11,2],['house',16,2],['house',21,2],['house',-24,11],['house',-18,11],['arcade',-13,11],['stadium',-4,11],['rest',9,11],['house',15,11],['house',21,11]],
    d:[['clocktower',-1,-9,3,3],['bigfountain',-2,-2,4,3],['lanterns',-8,-4,2,1],['lanterns',7,-4,2,1],['lanterns',-8,6,2,1],['lanterns',7,6,2,1],['statue',-7,-10,2,2],['statue',6,-10,2,2],['stall',-9,0,2,1],['stall',-9,3,2,1],['stall',8,0,2,1],['stall',8,3,2,1],['bench',-5,-3,2,1],['bench',4,-3,2,1],['bench',-5,3,2,1],['bench',4,3,2,1],['table',-6,8,1,1],['table',6,8,1,1]]},
  /* mesa: a red desert stop built round a windmill that pumps mostly air */
  k:{hw:18,hh:14,b:[['rest',-17,-12],['shop',-11,-12],['stadium',-5,-12],['smith',4,-12],['house',9,-12],['house',13,-12],['ranch',-17,-4],['house',14,-4],['factory',-17,4],['house',14,4],['house',-10,9],['house',-4,9],['house',4,9]],sq:[-7,-5,15,11],d:[['windmill',-1,-4,3,3],['totem',-6,-4,1,1],['totem',6,-4,1,1],['campfire',0,3,1,1],['stall',-6,1,2,1],['stall',5,1,2,1],['bench',-4,3,2,1],['bench',3,3,2,1]]},
  /* kites: everything not nailed down is already flying */
  l:{hw:18,hh:14,b:[['house',-17,-12],['rest',-12,-12],['stadium',-5,-12],['shop',4,-12],['house',9,-12],['fusion',13,-12],['house',-17,-4],['arcade',12,-4],['house',-17,4],['smith',13,4],['house',-9,9],['house',-3,9],['house',6,9]],sq:[-7,-5,15,11],d:[['kitemast',-1,-4,3,3],['crates',-6,1,2,1],['stall',5,1,2,1],['stall',-6,-4,2,1],['bench',5,-4,2,1],['bench',-3,4,2,1],['bench',2,4,2,1]]},
  /* fossil: a town living politely inside somebody much bigger */
  m:{hw:18,hh:14,b:[['rest',-17,-12],['house',-12,-12],['stadium',-5,-12],['house',4,-12],['shop',8,-12],['house',13,-12],['fusion',-17,-4],['house',14,-4],['house',-17,4],['ranch',13,4],['house',-8,9],['house',-2,9],['house',5,9]],sq:[-7,-5,15,11],d:[['skull',-2,-4,4,3],['crates',-6,-4,2,1],['stall',5,-4,2,1],['campfire',0,3,1,1],['stall',-6,2,2,1],['bench',5,2,2,1]]},
  /* carnival: a pier town where the wheel never stops because the brake is also a ride */
  n:{hw:20,hh:14,b:[['rest',-19,-12],['arcade',-13,-12],['stadium',-5,-12],['shop',4,-12],['factory',9,-12],['house',16,-12],['house',-19,-4],['house',16,-4],['house',-19,4],['ranch',15,4],['house',-11,9],['house',-5,9],['house',5,9],['house',11,9]],sq:[-8,-5,17,11],d:[['ferris',-2,-4,4,3],['stall',-7,-4,2,1],['stall',5,-4,2,1],['stall',-7,-1,2,1],['stall',5,-1,2,1],['lanterns',-7,3,2,1],['lanterns',5,3,2,1],['bench',-3,4,2,1],['bench',1,4,2,1]]},
  /* forge: warm feet, all year */
  o:{hw:17,hh:14,b:[['smith',-16,-12],['rest',-11,-12],['stadium',-5,-12],['house',4,-12],['factory',8,-12],['house',14,-12],['house',-16,-4],['house',13,-4],['shop',-16,4],['house',13,4],['house',-9,9],['house',-3,9],['house',5,9]],sq:[-7,-5,15,11],d:[['lavafont',-1,-4,3,3],['kiln',-6,-4,2,2],['kiln',5,-4,2,2],['crates',-6,3,2,1],['bench',-2,3,2,1],['stall',5,3,2,1]]},
  /* winter: small, close together, one very large fire */
  j:{hw:16,hh:12,b:[['rest',-15,-10],['house',-10,-10],['shop',-6,-10],['house',3,-10],['smith',7,-10],['house',12,-10],['house',-15,-3],['ranch',11,-3],['house',-14,7],['house',-9,7],['stadium',-5,7],['fusion',4,7],['house',10,7]],sq:[-6,-5,13,10],d:[['bonfire',-1,-2,3,3],['snowman',-5,-4,1,1],['snowman',5,3,1,1],['bench',-4,-2,2,1],['bench',3,-2,2,1],['crates',-5,3,2,1],['stall',3,-4,2,1]]}
};

function makeWorld(seed){
  /* r is the first island's own stream: it still names the first three towns, so an old save keeps its island name. q does everything new */
  const r=makeRng(seed+'|map'),q=makeRng(seed+'|atlas'),N=WW*WH,I=(x,y)=>y*WW+x,inb=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH;
  const ground=new Uint8Array(N),bio=new Uint8Array(N),obj=new Uint8Array(N),tall=new Uint8Array(N),solid=new Uint8Array(N),lock=new Uint8Array(N),lava=new Uint8Array(N);
  const nA=makeNoise(seed+'a'),nB=makeNoise(seed+'b'),nC=makeNoise(seed+'c'),nD=makeNoise(seed+'d'),nE=makeNoise(seed+'e');
  const flip=r.chance(.5),tA=r.pick(TOWN_A)+r.pick(TOWN_S),tB=r.pick(TOWN_B)+r.pick(TOWN_S.filter(s=>!tA.endsWith(s)));for(let i=0;i<4;i++)r();const tC=r.pick(CITY);
  const flipX=q.chance(.5),mx=x=>flipX?WW-1-x:x,my=y=>flip?WH-1-y:y,down=flip?-1:1;
  /* ---------- towns ---------- */
  const usedN=new Set([tA,tB,tC]),nameOf_=id=>{const[a,b]=TOWN_NAMES[id];let n;do n=q.pick(a)+q.pick(b);while(usedN.has(n));usedN.add(n);return n};
  const towns=Object.keys(LAND.at).map(id=>{const p=TOWN_PLAN[id],[x,y]=LAND.at[id];return{id,n:id==='a'?tA:id==='b'?tB:id==='c'?tC:nameOf_(id),x:mx(x+q.int(-9,9)),y:my(y+q.int(-7,7)),theme:TOWN_THEME[id],...p}});
  const T=Object.fromEntries(towns.map(t=>[t.id,t])),shift=(x,y,j)=>[mx(x+q.int(-j,j)),my(y+q.int(-j,j))];
  const sites=LAND.sites.map(([k,x,y,s])=>{const t=towns.find(t=>LAND.at[t.id][0]===x&&LAND.at[t.id][1]===y),p=t?[t.x,t.y]:shift(x,y,s?8:14);if(t)t.biome=k;return{x:p[0],y:p[1],k:BIO_KEYS.indexOf(k),s:s||0}});
  const sx=Float32Array.from(sites,s=>s.x),sy=Float32Array.from(sites,s=>s.y),ss=Float32Array.from(sites,s=>s.s),sk=Uint8Array.from(sites,s=>s.k);
  const bays=LAND.bays.map(([x,y,s])=>[...(x===452?[T.e.x,T.e.y+down*50]:shift(x,y,6)),s+q.int(-3,3)]),isles=LAND.isles.map(([x,y,s],i)=>[...shift(x,y,i?5:3),s]);
  /* landmarks know their place before anything is dug */
  const marks=MARKS.map(m=>{const[x,y]=shift(m.x,m.y,m.id==='canyon'?0:6);return{id:m.id,k:m.id,n:q.pick(m.n),cx:x,cy:y,w:m.w,h:m.h,biome:m.k,x,y}}),M=Object.fromEntries(marks.map(m=>[m.id,m]));
  M.lighthouse.cx=isles[0][0];M.lighthouse.cy=isles[0][1];
  /* ---------- biomes, coast and lakes ---------- */
  for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
    const i=I(x,y),wx=x+(nA(x*.035,y*.035)-.5)*62+(nD(x*.13,y*.13)-.5)*12,wy=y+(nB(x*.035,y*.035)-.5)*62+(nE(x*.13,y*.13)-.5)*12;
    let b=0,bd=1e9;for(let s=0;s<sx.length;s++){const a=sx[s]-wx,c=sy[s]-wy,d=Math.sqrt(a*a+c*c)-ss[s];if(d<bd){bd=d;b=sk[s]}}
    bio[i]=b;const K=BIO_KEYS[b];
    const ex=Math.min(x,WW-1-x),ey=Math.min(y,WH-1-y),edge=Math.min(ex,ey,(ex+ey)*.5-6),ragged=nC(x*.045,y*.045);let coast=edge-22*ragged-Math.max(0,nE(x*.014+5,y*.014)-.42)*95+7;
    for(const[a,c,s]of bays){const X=x-a,Y=y-c;if(X*X+Y*Y<(s+16)*(s+16))coast=Math.min(coast,Math.sqrt(X*X+Y*Y)-s+(ragged-.5)*26)}
    for(const[a,c,s]of isles){const X=x-a,Y=y-c;if(X*X+Y*Y<s*s*1.6)coast=Math.max(coast,s-Math.sqrt(X*X+Y*Y)+(ragged-.5)*8)}
    if(edge<2.5)coast=-1;
    const lake=nD(x*.047,y*.047)+(K==='marsh'?.09:K==='glass'||K==='bone'?-.12:K==='ember'?.03:0);
    ground[i]=coast<0?G.WATER:coast<(K==='reef'?3.4:1.6)?G.SAND:lake>.725?G.WATER:lake>.71&&K!=='ember'?G.SAND:BIOMES[K].g;
    if(lake>.725&&coast>=0&&K==='ember')lava[i]=1;
  }
  /* rivers wander along their lines; the canyon river has walls */
  const cut=(l,fn)=>{const p=l.p.map(([x,y])=>[mx(x),my(y)]);for(let i=0;i+1<p.length;i++){const[a,c]=p[i],[e,f]=p[i+1],u=e-a,v=f-c,uv=u*u+v*v,x0=Math.max(0,Math.min(a,e)-44)|0,x1=Math.min(WW-1,Math.max(a,e)+44),y0=Math.max(0,Math.min(c,f)-44)|0,y1=Math.min(WH-1,Math.max(c,f)+44);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+(nA(x*.05+7,y*.05)-.5)*30-a,Y=y+(nB(x*.05+7,y*.05)-.5)*30-c,t=clamp((X*u+Y*v)/uv,0,1);fn(I(x,y),Math.hypot(X-u*t,Y-v*t))}}};
  for(const l of LAND.rivers)cut(l,(i,d)=>{if(d<l.w){ground[i]=G.WATER;lava[i]=0}else if(d<l.w+1.1&&ground[i]!==G.WATER&&BIO_KEYS[bio[i]]!=='frost')ground[i]=G.SAND});
  const cany=new Float32Array(N).fill(99);cut(LAND.canyon,(i,d)=>{if(d<cany[i])cany[i]=d});for(let i=0;i<N;i++)if(cany[i]<LAND.canyon.w){ground[i]=G.WATER;lava[i]=0}else if(cany[i]<20&&ground[i]<2)ground[i]=BIOMES[BIO_KEYS[bio[i]]].g;
  /* two mountains with a bowl on top: one holds a lake, the other does not hold its temper */
  const cones=[{m:M.crater,r:34,lake:8,lv:5.2},{m:M.volcano,r:38,lake:7,lv:7.6}],high=new Float32Array(N);
  for(const c of cones){const{cx,cy}=c.m;for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++)lock[I(cx+x,cy+c.lake+3+y)]=1;const R=c.r+4;for(let y=Math.max(1,cy-R);y<Math.min(WH-1,cy+R);y++)for(let x=Math.max(1,cx-R);x<Math.min(WW-1,cx+R);x++){const i=I(x,y),d=Math.hypot(x-cx,y-cy)+(nC(x*.12,y*.12)-.5)*3;
    if(d<c.r*.72&&ground[i]<2)ground[i]=BIOMES[c.m.biome].g;if(d<c.r*.8){bio[i]=BIO_KEYS.indexOf(c.m.biome);if(isWild(ground[i]))ground[i]=BIOMES[c.m.biome].g}if(d<c.lake){ground[i]=G.WATER;high[i]=c.lv;lava[i]=c.m.id==='volcano'?1:0}}c.m.fx=cx;c.m.fy=cy+c.lake+3}
  /* ---------- the league mountain: one long flight of stairs in the middle of everything ---------- */
  const LG=makeLeague(mx(320),flip?262:240),peak=new Uint8Array(N);M.league.fx=LG.x;M.league.fy=LG.yB+6;M.league.cx=LG.x;M.league.cy=LG.yT-8;
  for(let y=LG.yN-36;y<LG.yB+14;y++)for(let x=LG.x-34;x<=LG.x+34;x++){const i=I(x,y),h=LG.h(x+.5,y+.5),court=Math.abs(x-LG.x)<14&&y>=LG.yB;if(h<=LG.base+.3&&!court)continue;if(ground[i]<2)ground[i]=BIOMES[BIO_KEYS[bio[i]]].g;lava[i]=0;peak[i]=court?0:1}
  for(let y=LG.yN;y<LG.yB+5;y++)for(let x=LG.x-15;x<=LG.x+15;x++){const i=I(x,y),d=Math.abs(x-LG.x),up=y<LG.yT;if(d>(up?15:y<LG.yB?7:8))continue;ground[i]=G.PAVE;lock[i]=2;if(up?d===15||y===LG.yN||y===LG.yT-1&&d>6:y<LG.yB&&d===7)solid[i]=1}
  /* ---------- settlements: each keeps its own plan ---------- */
  const buildings=[],decor=[],signs=[];
  for(const t of towns){
    const tb=BIO_KEYS.indexOf(t.biome),tg=BIOMES[t.biome].g;
    for(let y=t.y-t.hh-2;y<=t.y+t.hh+2;y++)for(let x=t.x-t.hw-2;x<=t.x+t.hw+2;x++){if(!inb(x,y))continue;const i=I(x,y);
      const rim=x<t.x-t.hw||x>t.x+t.hw||y<t.y-t.hh||y>t.y+t.hh;bio[i]=tb;lava[i]=0;if(rim){if(ground[i]===G.WATER)ground[i]=t.quay?G.SAND:tg;else if(isWild(ground[i]))ground[i]=tg;lock[i]=1;continue}
      ground[i]=tg;lock[i]=2;if(t.city&&Math.abs(x-t.x)<t.hw&&Math.abs(y-t.y)<t.hh&&!((Math.abs(x-t.x)>14&&(y===t.y-1||y===t.y+8))))ground[i]=G.PAVE}
    const lay=(x,y,g=G.PATH)=>{if(inb(x,y)&&!solid[I(x,y)]&&ground[I(x,y)]!==G.PAVE)ground[I(x,y)]=g};
    for(const[k,dx,dy]of t.b){const d=BUILD[k],b={k,town:t.id,x:t.x+dx,y:t.y+dy,w:d.w,h:d.h,id:t.id+k+dx+'_'+dy,theme:t.theme};b.dx=b.x+Math.floor((d.w-1)/2);b.dy=b.y+d.h-1;buildings.push(b);for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)solid[I(x,y)]=1}
    if(t.sq){const[a,b,c,d]=t.sq;for(let y=0;y<d;y++)for(let x=0;x<c;x++)lay(t.x+a+x,t.y+b+y,G.PAVE)}
    for(const[k,a,b,c,d]of t.d){decor.push({k,x:t.x+a,y:t.y+b,w:c,h:d});for(let y=0;y<d;y++)for(let x=0;x<c;x++)solid[I(t.x+a+x,t.y+b+y)]=1}
    if(!t.city){for(let x=t.x-t.hw+1;x<t.x+t.hw;x++)for(const y of[t.y,t.y+1])lay(x,y);
      const mine=buildings.filter(b=>b.town===t.id);
      if(t.id==='a')for(const b of mine){const up=b.y<t.y;if(up)for(let y=b.dy+1;y<=t.y;y++)lay(b.dx,y);else{const e=t.x+(b.x<t.x?-5:t.id==='a'?4:2);for(let x=Math.min(b.dx,e);x<=Math.max(b.dx,e);x++)lay(x,b.dy+1);for(let y=t.y+1;y<=b.dy+1;y++)lay(e,y)}}
      else for(const b of mine){/* shortest way from the door to anything paved */
        const s=I(b.dx,b.dy+1),from=new Map([[s,-1]]),Q=[s];let end=-1;for(let h=0;h<Q.length;h++){const i=Q[h];if(isPaved(ground[i])){end=i;break}for(const o of[-WW,1,-1,WW]){const j=i+o,x=j%WW,y=(j/WW)|0;if(solid[j]||from.has(j)||Math.abs(x-t.x)>t.hw||Math.abs(y-t.y)>t.hh)continue;from.set(j,i);Q.push(j)}}
        for(let i=end;i>=0;i=from.get(i))if(!isPaved(ground[i]))ground[i]=G.PATH}}
  }
  {const d=BUILD.league,b={k:'league',town:'league',x:LG.x-11,y:LG.yT-20,w:d.w,h:d.h,id:'league',theme:'league',dx:LG.x,dy:LG.yT-6};buildings.push(b);for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)solid[I(x,y)]=1}
  /* landmarks take their ground and leave a clearing in front */
  for(const m of marks){if(!m.w){m.x=m.fx??m.cx;m.y=m.fy??m.cy;continue}
    const x0=m.cx-(m.w>>1),y0=m.cy-(m.h>>1),b=BIO_KEYS.indexOf(m.biome),g=BIOMES[m.biome].g;
    for(let y=y0-3;y<y0+m.h+5;y++)for(let x=x0-4;x<x0+m.w+4;x++){if(!inb(x,y))continue;const i=I(x,y),d=Math.max(x0-x,x-x0-m.w+1,y0-y,y-y0-m.h-1);if(d>2&&h2w(x,y)<.5||lock[i])continue;ground[i]=m.id==='wreck'||m.id==='lighthouse'?G.SAND:g;bio[i]=b;lava[i]=0;lock[i]=1}
    for(let y=y0;y<y0+m.h;y++)for(let x=x0;x<x0+m.w;x++)solid[I(x,y)]=1;
    if(m.id==='ruins')for(let y=y0;y<y0+m.h;y++)for(let x=x0;x<x0+m.w;x++){const X=x-x0,Y=y-y0,w=(X===0||X===m.w-1||Y===0||Y===m.h-1)&&X!==5&&Y!==3||X===3&&Y<3||X===7&&Y>3;solid[I(x,y)]=w?1:0;ground[I(x,y)]=G.PAVE}
    if(m.id==='stones')for(let y=y0;y<y0+m.h;y++)for(let x=x0;x<x0+m.w;x++)solid[I(x,y)]=STONES.some(([a,b])=>a===x-x0&&b===y-y0)?1:0;
    decor.push({k:'m_'+m.id,x:x0,y:y0,w:m.w,h:m.h,mark:m.id});m.x=x0+(m.w>>1);m.y=y0+m.h+1}
  /* ---------- roads: the cheapest way over the land, found with buckets instead of a heap ---------- */
  const rough=new Uint8Array(N),D=new Int32Array(N),from=new Int32Array(N),BK=Array.from({length:128},()=>[]);
  const cost=j=>{const g=ground[j];let c=rough[j];if(!c){const x=j%WW,y=(j/WW)|0,v=nC(x*.09+20,y*.09);c=rough[j]=1+Math.round(v*v*52)}if(peak[j])return 120;return g===G.PATH||g===G.BRIDGE?1+(c>>3):g===G.WATER?c+(high[j]||lava[j]?90:cany[j]<9?46:30):c+4};
  function route(a,b,wide,pad=60){
    const x0=Math.max(3,Math.min(a.x,b.x)-pad),x1=Math.min(WW-4,Math.max(a.x,b.x)+pad),y0=Math.max(3,Math.min(a.y,b.y)-pad),y1=Math.min(WH-4,Math.max(a.y,b.y)+pad);
    for(let y=y0;y<=y1;y++)D.fill(1e9,I(x0,y),I(x1,y)+1);const s=I(a.x,a.y),goal=I(b.x,b.y);D[s]=0;from[s]=-1;for(const k of BK)k.length=0;BK[0].push(s);let left=1;
    for(let c=0;left>0;c++){const k=BK[c&127];while(k.length){const i=k.pop();left--;if(D[i]!==c)continue;if(i===goal){left=0;break}const x=i%WW,y=(i/WW)|0;
      for(let o=0;o<4;o++){const nx=x+(o===0?1:o===1?-1:0),ny=y+(o===2?1:o===3?-1:0);if(nx<x0||nx>x1||ny<y0||ny>y1)continue;const j=I(nx,ny);if(solid[j])continue;const d=c+Math.min(127,cost(j));if(d<D[j]){D[j]=d;from[j]=i;BK[d&127].push(j);left++}}}}
    const path=[];if(D[goal]>=1e9)return path;let i=goal;while(i>=0){path.push(i);i=from[i]}path.reverse();
    const pave=i=>{if(solid[i]||ground[i]===G.PAVE)return;ground[i]=ground[i]===G.WATER||ground[i]===G.BRIDGE?G.BRIDGE:G.PATH;lock[i]=Math.max(lock[i],1)};
    for(const i of path){pave(i);if(wide){pave(i+1);pave(i+WW);pave(i+WW+1)}}
    return path;
  }
  const gate=(t,o)=>{const s=Math.sign(o.x-t.x)||1;return{x:t.x+s*t.hw,y:t.y+(t.city?1:0)}};
  /* one straight bridge over the canyon, at the narrowest place near the middle of the line */
  let ford=null;{let bs=1e9;const c0=mx(192);for(let x=c0-34;x<=c0+34;x++){let y=my(245),n=0;while(n<44&&cany[I(x,clamp(y+n,1,WH-2))]>=LAND.canyon.w&&cany[I(x,clamp(y-n,1,WH-2))]>=LAND.canyon.w)n++;if(n>=44)continue;if(cany[I(x,y+n)]<LAND.canyon.w)y+=n;else y-=n;let a=y,b=y;while(b<y+40&&(cany[I(x,b)]<21||cany[I(x+1,b)]<21))b++;while(a>y-40&&(cany[I(x,a)]<21||cany[I(x+1,a)]<21))a--;if(b>=y+40||a<=y-40)continue;const s=b-a+Math.abs(x-c0)*.25;if(s<bs){bs=s;ford={x,y,a,b}}}}
  const roads=[];for(const[a,b]of LAND.roads){const A=T[a],B=T[b];let p;
    if(a==='b'&&b==='f'&&ford){const{x}=ford,l=[],s=down>0?{x,y:ford.b}:{x,y:ford.a},n=down>0?{x,y:ford.a}:{x,y:ford.b},p1=route(gate(A,s),s,true);for(let y=s.y;y!==n.y;y+=Math.sign(n.y-s.y)){for(const q of[I(x,y),I(x+1,y)]){ground[q]=ground[q]===G.WATER?G.BRIDGE:G.PATH;lock[q]=1}l.push(I(x,y))}p=[...p1,...l,...route(n,gate(B,n),true)]}
    else p=route(gate(A,B),gate(B,A),true);roads.push({a,b,p})}
  /* a pier on the sea side of the harbour */
  {const t=T.e;for(let s=1;s<=15;s++){const y=t.y+down*(t.hh+s);for(const x of[t.x,t.x+1])if(inb(x,y)){const i=I(x,y);if(ground[i]===G.WATER)ground[i]=G.BRIDGE;else if(!solid[i]&&ground[i]!==G.BRIDGE)ground[i]=G.PATH;lock[i]=1}}for(let y=1;y<=t.hh;y++)for(const x of[t.x,t.x+1]){const i=I(x,t.y+down*y);if(!solid[i]&&!isPaved(ground[i]))ground[i]=G.PATH}}
  /* where the road crosses the canyon */
  {let best=null,p=null;for(const R of roads)for(const i of R.p)if(cany[i]<6&&(best===null||cany[i]<cany[best])){best=i;p=R.p}const m=M.canyon;if(best!==null){let k=p.indexOf(best);while(k>0&&cany[p[k]]<13)k--;m.cx=best%WW;m.cy=(best/WW)|0;m.x=p[k]%WW;m.y=(p[k]/WW)|0}}
  const main=new Set();for(const R of roads)for(const i of R.p)main.add(i);
  /* steps to the nearest source tile, ignoring what is in the way */
  const Q=new Int32Array(N),spread=(d,cap,seeds)=>{let t=0;d.fill(cap);for(const i of seeds){d[i]=0;Q[t++]=i}for(let h=0;h<t;h++){const i=Q[h],n=d[i]+1;if(n>=cap)continue;const x=i%WW;if(x>0&&d[i-1]>n){d[i-1]=n;Q[t++]=i-1}if(x<WW-1&&d[i+1]>n){d[i+1]=n;Q[t++]=i+1}if(i>=WW&&d[i-WW]>n){d[i-WW]=n;Q[t++]=i-WW}if(i<N-WW&&d[i+WW]>n){d[i+WW]=n;Q[t++]=i+WW}}return d};
  const toMain=spread(new Uint16Array(N),400,main),nearestRoad=(x,y)=>{let i=I(x,y);for(let n=toMain[i];n>0;n--){const X=i%WW;let b=i;for(const j of[X>0?i-1:i,X<WW-1?i+1:i,i-WW,i+WW])if(j>=0&&j<N&&toMain[j]<toMain[b])b=j;i=b}return i};
  const inTown=(x,y,p=2)=>towns.some(t=>Math.abs(x-t.x)<=t.hw+p&&Math.abs(y-t.y)<=t.hh+p);
  /* trails to the landmarks */
  for(const m of marks){if(m.id==='canyon')continue;const n=nearestRoad(m.x,m.y);m.trail=route({x:n%WW,y:(n/WW)|0},{x:m.x,y:m.y},m.id==='volcano'||m.id==='league',70)}
  /* glades of tall grass in every biome, joined to the road by a trail */
  const nests=[],glades=[];
  const nearMark=(x,y,p)=>marks.some(m=>Math.abs(m.cx-x)<p+m.w/2&&Math.abs(m.cy-y)<p+m.h/2);
  for(const k of BIO_KEYS)for(let c=0;c<(k==='meadow'?4:3);c++){
    const ki=BIO_KEYS.indexOf(k),mine=sites.filter(s=>s.k===ki);let best=null,bs=-1e9;
    for(let t=0;t<170;t++){const s0=k==='meadow'&&!c?T.a:q.pick(mine),x=clamp(s0.x+q.int(-45,45),9,WW-10),y=clamp(s0.y+q.int(-45,45),9,WH-10);if(bio[I(x,y)]!==ki||inTown(x,y,6)||!isWild(ground[I(x,y)])||cany[I(x,y)]<24||peak[I(x,y)]||nearMark(x,y,9))continue;
      let s=0;for(let oy=-4;oy<=4;oy+=2)for(let ox=-4;ox<=4;ox+=2){const j=I(x+ox,y+oy);if(bio[j]===ki&&ground[j]!==G.WATER&&!lock[j])s++}
      s-=Math.abs(toMain[I(x,y)]-(c?16:8))*.7;if(k==='meadow'&&!c){const Z=Math.hypot(x-T.a.x,y-T.a.y);s-=Z*.6+(Z>30?60:0)}
      if(glades.some(g=>Math.hypot(g.x-x,g.y-y)<26))s-=30;if(s>bs){bs=s;best={x,y,k}}}
    if(best){glades.push(best);for(let oy=-5;oy<=5;oy++)for(let ox=-6;ox<=6;ox++){const x=best.x+ox,y=best.y+oy,d=Math.hypot(ox/6,oy/5);if(!inb(x,y)||d>1||lock[I(x,y)])continue;const i=I(x,y);ground[i]=BIOMES[k].g;bio[i]=ki;lava[i]=0;lock[i]=1;if(d<.95&&d>.26&&nB(x*.3,y*.3)>.36)tall[i]=1}
      const n=nearestRoad(best.x,best.y);best.trail=route({x:n%WW,y:(n/WW)|0},best,false,50)}
  }
  /* ---------- height: hills from slow noise, broken into shelves away from roads, flat in town, level at the water ---------- */
  const C8=8,gw=Math.ceil(WW/C8)+2,gh=Math.ceil(WH/C8)+2,amp=new Float32Array(gw*gh),ter=new Float32Array(gw*gh);
  {const A=new Float32Array(gw*gh),B=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const b=BIOMES[BIO_KEYS[bio[I(Math.min(WW-1,x*C8),Math.min(WH-1,y*C8))]]];A[y*gw+x]=b.amp;B[y*gw+x]=b.ter}
    for(const[s,d]of[[A,amp],[B,ter]])for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let v=0,n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=gw||Y>=gh)continue;v+=s[Y*gw+X];n++}d[y*gw+x]=v/n}}
  const coarse=(f,x,y)=>{const X=x/C8,Y=y/C8,a=X|0,b=Y|0,u=X-a,v=Y-b,i=b*gw+a;return(f[i]*(1-u)+f[i+1]*u)*(1-v)+(f[i+gw]*(1-u)+f[i+gw+1]*u)*v};
  const seaW=[],pathT=[];for(let i=0;i<N;i++){if(ground[i]===G.WATER&&!high[i]&&cany[i]>=LAND.canyon.w)seaW.push(i);if(ground[i]===G.PATH||ground[i]===G.BRIDGE)pathT.push(i)}
  const toWater=spread(new Uint8Array(N),16,seaW),toPath=spread(new Uint8Array(N),8,pathT);
  const HW=WW+1,hgt=new Float32Array(HW*(WH+1)),TOP=4.6;
  const hill=(x,y)=>{const i=I(Math.min(WW-1,x),Math.min(WH-1,y));let e=coarse(amp,x,y)*smooth01((nE.soft(x*.026,y*.026)-.3)*2.1)*smooth01((toWater[i]-1.5)/12);
    for(const c of cones){const d=Math.hypot(x-c.m.cx,y-c.m.cy);if(d<c.r){const v=d<c.lake+3?c.lv+.35:(c.lv+.35)*(1-smooth01((d-c.lake-3)/(c.r-c.lake-3)));e=d<c.lake+4?v:Math.max(e,v)}}
    const k=cany[i];if(k<34)e+=(TOP-e)*smooth01((34-k)/12);return e};
  for(const t of towns)t.h=Math.round(Math.min(hill(t.x,t.y),t.quay?.4:t.id==='a'?.6:2.6)*10)/10;
  for(let y=0;y<=WH;y++)for(let x=0;x<=WW;x++){
    const c=y*HW+x,i=I(Math.min(WW-1,x),Math.min(WH-1,y)),e=hill(x,y);let h=e;const near=smooth01((toPath[i]-1)/4.5),T_=coarse(ter,x,y)*near;
    if(T_>.01){const u=e/1.7,f=u-Math.floor(u);h+=((Math.floor(u)+smooth01((f-.42)/.16))*1.7-e)*T_}
    if(cany[i]>30)h+=(nA(x*.23+3,y*.23)-.36)*1.1*near;hgt[c]=Math.max(-.05,h)}
  /* land rising toward the camera would hide the player, so slopes facing away stay gentle */
  const wet=(a,b)=>inb(a,b)&&ground[I(a,b)]===G.WATER?1+high[I(a,b)]:0;
  for(let y=0;y<=WH;y++)for(let x=0;x<=WW;x++){const c=y*HW+x,w=Math.max(wet(x-1,y-1),wet(x,y-1),wet(x-1,y),wet(x,y));if(w)hgt[c]=w-1-.36;else if(!inb(x-1,y-1)||!inb(x,y))hgt[c]=-.36;else if(hgt[c]>hgt[c-HW]+.5)hgt[c]=hgt[c-HW]+.5}
  for(const t of towns)for(let y=Math.max(0,t.y-t.hh-12);y<=Math.min(WH,t.y+t.hh+13);y++)for(let x=Math.max(0,t.x-t.hw-12);x<=Math.min(WW,t.x+t.hw+13);x++){const d=Math.max(t.x-t.hw-1-x,x-t.x-t.hw-2,t.y-t.hh-1-y,y-t.y-t.hh-2,0);if(d>=11)continue;const c=y*HW+x;if(d>0&&hgt[c]<-.2)continue;hgt[c]+=(t.h-hgt[c])*(1-smooth01(d/11))}
  for(const m of marks)if(m.w){const x0=m.cx-(m.w>>1),y0=m.cy-(m.h>>1),lv=m.id==='wreck'||m.id==='lighthouse'?.35:hill(m.cx,y0+m.h+1);for(let y=Math.max(1,y0-10);y<=Math.min(WH-1,y0+m.h+12);y++)for(let x=Math.max(1,x0-10);x<=Math.min(WW-1,x0+m.w+10);x++){const d=Math.max(x0-1-x,x-x0-m.w-1,y0-1-y,y-y0-m.h-3,0),c=y*HW+x;if(d>=8||hgt[c]<-.2)continue;hgt[c]+=(lv-hgt[c])*(1-smooth01(d/8))}}
  for(let y=LG.yN-36;y<=LG.yB+16;y++)for(let x=LG.x-36;x<=LG.x+37;x++){const c=y*HW+x,d=Math.abs(x-LG.x-.5),p=LG.h(x,y);if(d<=LG.hw(y)&&y>=LG.yN&&y<=LG.yB+5)hgt[c]=p;else{const o=Math.max(d-9,LG.yB-y,y-LG.yB-6,0);if(o<10&&hgt[c]>-.2)hgt[c]+=(LG.base-hgt[c])*(1-smooth01(o/10));if(p>hgt[c]&&p>LG.base)hgt[c]=p+(nA(x*.31+3,y*.31)-.5)*1.5*smooth01((d-LG.hw(y))/4)}}
  /* bridges: level with their ends, and high above the canyon */
  const deck=new Float32Array(N).fill(.06);
  for(let i=0;i<N;i++)if((ground[i]===G.PATH||ground[i]===G.BRIDGE)&&cany[i]<20){const x=i%WW,y=(i/WW)|0,c=y*HW+x;if(Math.min(hgt[c],hgt[c+1],hgt[c+HW],hgt[c+HW+1])<TOP-.25){ground[i]=G.BRIDGE;deck[i]=TOP+.03}}
  const slope=i=>{const c=((i/WW)|0)*HW+i%WW,a=hgt[c],b=hgt[c+1],d=hgt[c+HW],e=hgt[c+HW+1];return Math.max(a,b,d,e)-Math.min(a,b,d,e)};
  /* rock faces stop you */
  for(let i=0;i<N;i++)if(!isPaved(ground[i])&&ground[i]!==G.WATER&&lock[i]<2){const s=slope(i);if(s>.8&&(!lock[i]||s>1.4)||cany[i]<16&&hgt[((i/WW)|0)*HW+i%WW]<TOP-.4){obj[i]=9;tall[i]=0}}
  /* ---------- scenery ---------- */
  for(let y=1;y<WH-1;y++)for(let x=1;x<WW-1;x++){const i=I(x,y),g=ground[i];if(lock[i]||obj[i]||g===G.WATER||isPaved(g))continue;
    const b=BIOMES[BIO_KEYS[bio[i]]],d=nB(x*.17+5,y*.17+8),w=nD(x*.045+11,y*.045+3);
    if(g===G.SAND){const p=q();if(p<.05)obj[i]=6;else if(p<.085&&b===BIOMES.reef)obj[i]=1+q.int(0,2);continue}
    /* w: some stretches are thick woods, some open country */
    if(d>.62-w*.16&&q.chance(.72)||q.chance(b.tree*.35))obj[i]=1+q.int(0,2);
    else if(q.chance(.025))obj[i]=4;
    else if(nA(x*.22+30,y*.22+11)>.55)tall[i]=1;
    else if(q.chance(.05))obj[i]=5}
  /* town greenery, city lamps and planters */
  for(const t of towns){const doors=buildings.filter(b=>b.town===t.id),near=(x,y)=>doors.some(b=>y>b.dy&&y<=b.dy+2&&x>=b.dx-1&&x<=b.dx+2),gateRow=(x,y)=>Math.abs(y-t.y-.5)<2.6&&Math.abs(x-t.x)>t.hw-3;
    for(let y=t.y-t.hh;y<=t.y+t.hh;y++)for(let x=t.x-t.hw;x<=t.x+t.hw;x++){const i=I(x,y),X=x-t.x,Y=y-t.y;if(solid[i]||near(x,y)||ground[i]===G.PATH||ground[i]===G.BRIDGE||gateRow(x,y))continue;
      if(t.city){if(ground[i]!==G.PAVE){if(q.chance(.28))obj[i]=1+q.int(0,1);else if(q.chance(.5))obj[i]=5}else if(Math.abs(X)===8&&(Y+16)%5===1)obj[i]=7;else if((X===-15||X===15)&&(Y+16)%6===2)obj[i]=7;else if((X+30)%6===3&&(Y+20)%7===5&&q.chance(.75))obj[i]=8}
      else if(ground[i]===G.PAVE){const[a,b,c,d]=t.sq;if((X===a||X===a+c-1)&&(Y===b||Y===b+d-1))obj[i]=7}
      else if((Math.abs(X)===t.hw||Math.abs(Y)===t.hh)&&q.chance(.42))obj[i]=1+q.int(0,1);else if(q.chance(.13))obj[i]=5}}
  /* lamps along the big roads, so a night walk has something to walk towards */
  for(const R of roads)for(let k=14;k<R.p.length-10;k+=19){const i=R.p[k],x=i%WW,y=(i/WW)|0;for(const[ox,oy]of[[0,-1],[-1,0],[2,0],[0,2]]){const j=I(x+ox,y+oy);if(solid[j]||obj[j]===9||ground[j]===G.WATER||isPaved(ground[j])||inTown(x+ox,y+oy,1))continue;obj[j]=7;break}}
  for(let i=0;i<N;i++){const o=obj[i];if(o>0&&o<5||o>6)solid[i]=1;if(ground[i]===G.WATER)solid[i]=1;if(o||isPaved(ground[i]))tall[i]=0}
  /* ---------- walking distance from the first town sets how strong wild monsters are ---------- */
  const start={x:T.a.x,y:T.a.y},dist=new Int32Array(N).fill(-1);
  const flood=(s0,d0)=>{let t=0;if(s0===undefined){dist.fill(-1);s0=I(start.x,start.y);d0=0}dist[s0]=d0;Q[t++]=s0;for(let h=0;h<t;h++){const i=Q[h],n=dist[i]+1;for(let o=0;o<4;o++){const j=i+(o===0?1:o===1?-1:o===2?WW:-WW);if(j<0||j>=N||solid[j]||dist[j]>=0)continue;dist[j]=n;Q[t++]=j}}return t};
  flood();
  /* shelves nobody can reach get a scramble path cut into the lowest edge */
  {const soft=j=>obj[j]===9&&cany[j]>18||obj[j]>0&&obj[j]<5&&lock[j]<2,seen=new Uint8Array(N);for(let pass=0,cuts=1;pass<4&&cuts;pass++){cuts=0;seen.fill(0);for(let s=0;s<N;s++){if(solid[s]||dist[s]>=0||seen[s])continue;let es=1e9,exit=null;const P=[s];seen[s]=1;for(let h=0;h<P.length;h++){const i=P[h];for(const o of[1,-1,WW,-WW]){const j=i+o;if(j<0||j>=N)continue;if(!solid[j]){if(dist[j]<0&&!seen[j]){seen[j]=1;P.push(j)}continue}
        if(!soft(j))continue;let k=j,n=0;while(n<6&&k>WW&&k<N-WW&&solid[k]&&soft(k)){k+=o;n++}if(!solid[k]&&dist[k]>=0){const v=n*3+slope(j)+h2w(j%WW,(j/WW)|0)*2;if(v<es){es=v;exit=[j,o,n,k]}}}}
      if(P.length>=24&&exit){let[j,o,n,k]=exit;for(let c=0;c<n;c++,j+=o){solid[j]=0;obj[j]=0;lock[j]=1}flood(k,dist[k]);cuts++}}}
    /* cuts can shorten the way round */
    flood()}
  const goalD=Math.max(...marks.map(m=>dist[I(m.x,m.y)]),1),far=dist[I(gate(T.c,T.b).x,gate(T.c,T.b).y)]||240;
  const lvAt=(x,y)=>{const d=dist[I(clamp(Math.round(x),0,WW-1),clamp(Math.round(y),0,WH-1))],u=clamp((d-14)/(goalD-14),0,1);return clamp(Math.round(2.6+47.6*Math.pow(u,1.17)),3,50)};
  const free=(x,y)=>inb(x,y)&&!solid[I(x,y)]&&dist[I(x,y)]>=0;
  for(const t of towns)t.lv=Math.max(...roads.filter(R=>R.b===t.id||R.a===t.id).slice(0,1).map(()=>lvAt(gate(t,T.a).x,gate(t,T.a).y)));for(const m of marks)m.lv=lvAt(m.x,m.y);
  const bioLv={};for(let i=0;i<N;i+=7)if(tall[i]&&dist[i]>=0){const k=BIO_KEYS[bio[i]],v=lvAt(i%WW,(i/WW)|0);if(!(bioLv[k]<=v))bioLv[k]=v}
  /* nests: old ones guarding rare genes, most of them a long walk from home */
  for(const k of BIO_KEYS)if(k!=='meadow')for(const g of glades.filter(g=>g.k===k).slice(0,2)){const i=I(g.x,g.y);if(solid[i]||dist[i]<0)continue;tall[i]=0;solid[i]=1;nests.push({id:'N'+nests.length,x:g.x,y:g.y,k:g.k})}
  /* ---------- people ---------- */
  const npcs=[],spot=new Set(),posts=[];
  const addN=o=>{const i=I(o.x,o.y);if(!free(o.x,o.y)||spot.has(i))return false;spot.add(i);npcs.push(o);solid[i]=1;return true};
  /* standing here must not plug a gap */
  const roomy=(x,y)=>{const ring=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]].map(([a,b])=>free(x+a,y+b));let n=0;for(let k=0;k<8;k++)if(!ring[k]&&ring[(k+1)%8])n++;return n<=1&&ring[0]+ring[2]+ring[4]+ring[6]>1};
  const names=q.shuffle(TRAINER_FIRST);let nn=0;
  const placeTrainers=(path,gap,tag)=>{const count=Math.floor(path.length/gap);for(let c=0;c<count;c++){const f=(c+.65)/(count+.3);let ok=false;
    for(let t=0;t<26&&!ok;t++){const i=path[clamp(Math.floor(f*path.length)+(t>>1)*(t&1?1:-1),0,path.length-1)],x=i%WW,y=(i/WW)|0;
      for(const[ox,oy,dir]of q.shuffle([[-1,0,2],[2,0,1],[0,-1,0],[0,2,3]])){const X=x+ox,Y=y+oy;if(inTown(X,Y,2)||!free(X,Y)||isPaved(ground[I(X,Y)])||posts.some(n=>Math.abs(n.x-X)+Math.abs(n.y-Y)<9)||!roomy(X,Y))continue;
        const lv=Math.max(4,lvAt(X,Y)+q.int(-1,1));ok=addN({id:tag+c,x:X,y:Y,dir,trainer:1,n:q.pick(TRAINER_JOB)+' '+names[nn++%names.length],lv,size:lv<8?1:lv<15?2:3,hyb:lv>=13,sw:lv>=11,look:q.int(0,LOOKS.length-1)});if(ok){posts.push({x:X,y:Y});break}}}}};
  for(const R of roads)placeTrainers(R.p,25,'R'+R.a+R.b);for(const m of marks)if(m.trail&&m.trail.length>24)placeTrainers(m.trail,30,'M'+m.id);
  /* the stairs filled up years ago. Pairs battle on every landing, and somebody bored stands on every flight */
  const spars=[],Lb=clamp(lvAt(M.league.x,M.league.y),14,36),onStair=(id,dx,y,dir,lv,o={})=>{addN({id,x:LG.x+dx,y,dir,trainer:1,step:1,n:q.pick(TRAINER_JOB)+' '+names[nn++%names.length],lv,size:3,hyb:1,sw:1,look:q.int(0,LOOKS.length-1),...o});return npcs[npcs.length-1]};
  [LG.yB+2,...[0,1,2].map(k=>LG.yB-13-11*k),LG.yT-3].forEach((y,k)=>{const s=k%2?1:-1,A=onStair('LGa'+k,s*6,y,s>0?1:2,Lb+k),B=onStair('LGb'+k,s,y,s>0?2:1,Lb+k);for(let d=2;d<6;d++)solid[I(LG.x+s*d,y)]=1;spars.push({id:'sp'+k,a:A,b:B,x:LG.x+s*4.5+.5,z:LG.x+s*2.6+.5,y:y+.55,s})});
  for(let k=0;k<4;k++)onStair('LGc'+k,k%2?6:-6,LG.yB-8-11*k,k%2?1:2,Lb+k+1);
  for(const t of towns)(TALK[t.id]||[]).forEach((lines,i)=>{for(let k=0;k<90;k++){const x=t.x+q.int(-t.hw+3,t.hw-3),y=t.y+q.int(-4,4);if(buildings.some(b=>Math.abs(b.dx-x)<=1&&y===b.dy+1)||x===start.x&&y===start.y||obj[I(x,y)]||!roomy(x,y))continue;
    if(addN({id:'t'+t.id+i,x,y,dir:0,n:names[nn%names.length],lines:lines.map(l=>l.replace('{b}',tB)),more:((TALK_MORE[t.id]||[])[i]||[]).map(s=>s.map(l=>l.replace('{b}',tB))),wander:1,town:t.id,hx:x,hy:y,look:q.int(0,LOOKS.length-1)})){nn++;break}}});
  /* signposts: outside each town gate and where a landmark's trail leaves the road */
  const compass=(x,y,X,Y)=>['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(Math.atan2(Y-y,X-x)*4/Math.PI)+8)%8];
  const post=(i,lines)=>{const x=i%WW,y=(i/WW)|0;for(const[ox,oy]of[[0,-1],[-1,0],[2,0],[0,2],[1,-1],[-1,1],[1,2],[2,1],[-1,-1],[2,2]]){const X=x+ox,Y=y+oy,j=I(X,Y);if(!free(X,Y)||isPaved(ground[j])||signs.some(s=>Math.hypot(s.x-X,s.y-Y)<3)||!roomy(X,Y))continue;
    solid[j]=1;obj[j]=0;tall[j]=0;spot.add(j);signs.push({x:X,y:Y,lines});decor.push({k:'sign',x:X,y:Y,w:1,h:1});return}};
  for(const t of towns)for(const s of[-1,1]){const out=roads.filter(R=>R.a===t.id||R.b===t.id).map(R=>({o:T[R.a===t.id?R.b:R.a],R})).filter(({o})=>(Math.sign(o.x-t.x)||1)===s);if(!out.length)continue;const p=out[0].R,i=p.p[p.a===t.id?Math.min(6,p.p.length-1):Math.max(0,p.p.length-7)];if(i!==undefined)post(i,out.map(({o,R})=>`${o.n}: ${compass(t.x,t.y,o.x,o.y)}, about ${Math.round(R.p.length/10)*10} steps.`))}
  for(const m of marks)if(m.trail&&m.trail.length>6){const i=m.trail[0];post(i,[`${m.n}: ${compass(i%WW,(i/WW)|0,m.x,m.y)}, about ${Math.max(10,Math.round(m.trail.length/10)*10)} steps.`])}
  /* things lying around: better the further out you go */
  const items=[],pools=[['ring','ring','tonic','tonic','coins','chip','ring','coins','gring'],['ring','gring','tonic','mutagen','catalyst','revive','coins','chip','chip'],['gring','gring','mutagen','catalyst','revive','revive','coins','chip','tonic']],seen=new Uint8Array(N>>6);
  const drop=(x,y,it,n)=>{items.push({id:'I'+items.length,x,y,it,n,mv:it==='chip'?q.pick(BASE_MOVES).n:null})};
  for(let k=0,left=230;k<9000&&left;k++){const x=q.int(6,WW-7),y=q.int(6,WH-7),i=I(x,y),c=(y>>3)*(WW>>3)+(x>>3);if(!free(x,y)||seen[c]||inTown(x,y,1)||obj[i]||isPaved(ground[i]))continue;seen[c]=1;left--;
    const lv=lvAt(x,y),it=q.pick(pools[lv<14?0:lv<30?1:2]);drop(x,y,it,it==='ring'?(lv<20?2:4):it==='coins'?q.int(4,9)*(lv<14?10:lv<30?20:40):it==='gring'&&lv>30?2:1)}
  /* every landmark has something worth the walk */
  for(const m of marks)for(let k=0,c=0;k<60&&c<2;k++){const x=m.x+q.int(-5,5),y=m.y+q.int(-2,4);if(!free(x,y)||obj[I(x,y)]||isPaved(ground[I(x,y)])||items.some(o=>o.x===x&&o.y===y))continue;c++;drop(x,y,q.pick(['gring','mutagen','catalyst','revive']),2)}
  /* lists by map square, for building the scene */
  const grid=new Map(),into=(k,o)=>{const c=Math.floor(o.y/CS)*1000+Math.floor(o.x/CS);let g=grid.get(c);if(!g)grid.set(c,g={decor:[],buildings:[],nests:[]});g[k].push(o)};
  decor.forEach((d,i)=>{d.i=i;into('decor',d)});for(const b of buildings)into('buildings',b);for(const n of nests)into('nests',n);const none={decor:[],buildings:[],nests:[]};
  return{seed,name:tA,gen:WGEN,league:LG,spars,ground,bio,obj,tall,solid,lava,high,hgt,deck,towns,buildings,decor,signs,npcs,items,nests,glades,marks,mark:id=>M[id]||null,start,dist,far,goalD,bioLv,I,inb,lvAt,flip,flipX,
    roads:[...main],routes:roads,cell:(cx,cy)=>grid.get(cy*1000+cx)||none,baseY:t=>t.h,
    biome:(x,y)=>BIO_KEYS[bio[I(clamp(x,0,WW-1),clamp(y,0,WH-1))]],
    townAt:(x,y)=>{for(const t of towns)if(Math.abs(x-t.x)<=t.hw&&Math.abs(y-t.y)<=t.hh)return t;return null}};
}
/* Island routes start as two tiles of dirt. Grow one lane on each side, then
   a stone footway. Finish each ring first so junctions share the same kerb.
   Run after the town stamps, before bootWorld validates a saved position. */
if(typeof addEventListener==='function')addEventListener('DOMContentLoaded',()=>{
  if(typeof pdStamp!=='function')return;
  const stamp=pdStamp;
  pdStamp=function(w){const result=stamp(w);woExpandRoutes(w);return result};
});
function woExpandRoutes(w){
  if(!w.routes||w.sidewalk)return;
  const {I,ground,obj,tall,solid,dist,hgt}=w,keep=new Set(),road=new Set();
  const reserve=(x,y,width,height)=>{
    for(let b=y;b<y+height;b++)for(let a=x;a<x+width;a++)keep.add(I(a,b));
  };
  for(const t of w.towns){
    reserve(t.x-t.hw-2,t.y-t.hh-2,2*t.hw+5,2*t.hh+5);
    // Leave both toll forecourts and the entire fence to the gate.
    if(t.id==='d')reserve(t.x-t.hw-16,t.y-8,2*t.hw+33,18);
  }
  for(const b of w.buildings){
    reserve(b.x,b.y,b.w,b.h);
    reserve(b.dx-1,b.dy,4,3);
  }
  for(const d of w.decor)reserve(d.x,d.y,d.w,d.h);
  for(const o of [...w.npcs,...w.signs,...w.nests,...w.items])keep.add(I(o.x,o.y));
  const steps=[-1,1,-WW,WW],walk=w.sidewalk=new Uint8Array(ground.length);
  for(const r of w.routes)for(const i of r.p)for(const j of [i,i+1,i+WW,i+WW+1])
    if(ground[j]===G.PATH&&!solid[j]&&dist[j]>=0)road.add(j);
  function grow(surface){
    const next=new Set();
    for(const i of road)for(const step of steps){
      const j=i+step,x=j%WW,y=Math.floor(j/WW),o=obj[j];
      if(x<1||x>=WW-1||y<1||y>=WH-1||keep.has(j)||!ground[j]||isPaved(ground[j])||
         w.lava[j]||w.high[j]||o>6||solid[j]&&!(o>=1&&o<=4))continue;
      // Match the generator's cliff limit. Never grade hills or extend a deck.
      const k=y*(WW+1)+x,a=hgt[k],b=hgt[k+1],c=hgt[k+WW+1],d=hgt[k+WW+2];
      if(Math.max(a,b,c,d)-Math.min(a,b,c,d)>.8)continue;
      ground[j]=surface;
      solid[j]=obj[j]=tall[j]=0;
      if(dist[j]<0)dist[j]=dist[i]+1;
      if(surface===G.PAVE)walk[j]=1;
      else next.add(j);
    }
    for(const i of next)road.add(i);
  }
  grow(G.PATH);
  grow(G.PAVE);
}

/* the shape of the league mountain. Stairs climb north from yB to yT: four flights of seven tiles with landings between; the plateau runs on to yN */
function makeLeague(x,cy){
  const yT=cy-14,yB=cy+30,yN=yT-23,base=2,rise=3.9,top=base+rise*4;
  const step=y=>{const u=yB-y;let k=0;for(let i=0;i<4;i++)k+=clamp((u-4-i*11)/7,0,1);return base+rise*k};
  const hw=y=>y<=yT?15.5:8+7.5*Math.pow(clamp(1-(y-yT)/(yB-yT),0,1),1.6);
  const h=(a,y)=>{const e=y<yN?top-.5*(yN-y):y<=yT?top:step(y),d=Math.abs(a-x-.5)-hw(y);return d<=0?e:e-d*1.15};
  return{x,yT,yB,yN,base,top,step,hw,h};
}
/* where the nine stones stand inside their ring, in tiles */
const STONES=[[3,0],[5,0],[6,2],[5,4],[3,4],[1,4],[0,2],[1,0],[3,2]];
const h2w=(a,b)=>((Math.imul(a*73856093^b*19349663,2654435761)>>>0)%1000)/1000;
/* what is close to the player. Refreshed when you move a few tiles, when a list grows or shrinks, or twice a second */
function nearBy(){
  const n=W.nb,now=typeof performance!=='undefined'?performance.now():0,sum=W.npcs.length*1e6+W.items.length*1e3+W.nests.length;
  if(n&&n.sum===sum&&now-n.t<500&&Math.abs(n.x-S.x)+Math.abs(n.y-S.y)<5)return n;
  const R=34,f=l=>l.filter(o=>Math.abs(o.x-S.x)<R&&Math.abs(o.y-S.y)<R);
  return W.nb={x:S.x,y:S.y,t:now,sum,npcs:f(W.npcs),items:f(W.items),nests:f(W.nests),decor:f(W.decor),buildings:f(W.buildings),signs:f(W.signs),marks:f(W.marks)};
}

/* people who live in each town: one list per person. TALK decides how many there are. {b} is the second town's name */
const TALK={a:[['Wear a wild monster down before you throw a ring. A tired soul pushes back less.','Breeding keeps both parents. Fusing does not, so say goodbye properly.'],
      ['Every move has its own beat. Watch the big square close and hit it when it meets the small one.','Finish the whole combo and the last hit lands much harder.'],
      ['The door is open at my place. Come in, wipe your feet.','Two wild ones were dancing in the grass. Give it a minute and there is an egg. Give it a sneak and it could be yours.'],
      ['Take the road to {b}. They have a Fusion Lab, a Move Factory and a blacksmith.']],
    b:[['Five parts, five donors. Head for the face, torso for hide, arms for punch, legs for speed, tail for the second type.','Fusing Temper with Regrowth gives something that refuses to stay down.'],
      ['At the Move Factory I pressed a Fire chip into a Water chip and got steam out of it.','A move you use often gets better. Mastery, they call it.'],
      ['Give your monster a sword. Any monster. The worm next door holds a katana with its mind.','No arms? It will manage. They always manage.'],
      ['The Game Corner takes real coins and gives back stories. Mostly stories.']],
    c:[['The Splice Cup is three rounds in the Stadium. Bring three monsters, healthy ones.','Last year\'s champion had a monster with moves nobody had names for.'],
      ['Thick Hide and Adaptive in one fusion. That is all I will say.','Every city breeder keeps a halo or a comet tail hidden in the family.'],
      ['When the square turns red, do not hit. Counter.','Miss a counter and you will feel it.'],
      ['Meet me by the fountain, I said. It is a big fountain.'],['I come to the plaza for the pigeons. They come for me.'],['Somebody walked out of the shop with a Gilded Ring last week. Sneaked right behind the counter. Bold.']]};

Object.assign(TALK,{
  k:[['The windmill pumps air. We had plenty of air. It was a very persuasive salesman.'],
    ['Twelve paces, turn, and hug. That is how we settle things here.'],
    ['It rained once. We have a plaque.'],
    ['Follow the canyon east and south. If you hear whistling, that is the canyon. If it knows the words, run.']],
  l:[['Hold on to your hat. That is not a saying. That is the only law we have.'],
    ['My brother went up with the big kite in spring. He writes. The letters land in the next town.'],
    ['We hang the washing out and collect it two valleys over.'],
    ['On a clear day you can see the league dome from the mast. On a windy day you can visit.']],
  m:[['You are standing in the ribcage. Nice, isn\'t it? Good airflow.'],
    ['We do not know what it was. We know it had excellent teeth.'],
    ['Every spring we dig up another toe. We have eleven. We were hoping for ten.'],
    ['The skull hums before rain. It is always the same tune. It is always a little flat.']],
  n:[['The wheel has not stopped since opening day. The first customers seem happy up there.'],
    ['Everybody wins a prize! Terms apply. The terms are that you do not win a prize.'],
    ['I guess weights. I guessed a trainer\'s monster last week. It is still angry.'],
    ['Our leader picks a new team every single day. Not a strategy. Just cannot decide.']],
  o:[['The street is warm because of the pipes. We do not have pipes.'],
    ['I cook everything on the front step. Not on a stove on the front step. On the step.'],
    ['The mountain coughs, we say bless you. You would be amazed how well that works.'],
    ['Nobody here owns a coat. We keep one in a museum.']],
  d:[['We rake the leaves on Monday. The tree drops them on Tuesday. We respect each other.','The Harvest is every week here. We could not agree on one.'],
    ['That maple was here before the town. The town was its idea.'],
    ['East and south is the coast. North is the glass. I have been to the end of my field.'],
    ['Pumpkins do not chase you. That is why I farm pumpkins.']],
  e:[['The tide went out in spring and has not said when it is back.','That is a joke. The tide is right there. Please laugh.'],
    ['Walk the planks east and you come to the light. It has not guided anybody anywhere, but it means well.'],
    ['I sell fish. I also sell the story of how I caught the fish. The story is extra.'],
    ['Out on the sand there is half a ship. Nobody has asked where the other half went.']],
  f:[['We dig all day and fill it in at night. It keeps the hill honest.'],
    ['Lightning strikes the pithead twice a week. We dry the washing with it.'],
    ['Mind the carts. They do not have brakes. They have opinions.'],
    ['Something down the mine knocks back. We knock politely now.']],
  g:[['We used to live up in the branches. Then somebody dropped a spoon and it took a day to fetch.'],
    ['Do not pull the vines. One of them is a bell. One of them is not a vine.'],
    ['It always rains after it has stopped raining. That is just the leaves catching up.'],
    ['There is a tree out east so tall that its top has different weather.']],
  h:[['Everything here is glass except the stones. We hid the stones.'],
    ['You will hear singing to the north when the wind is up. It is a building. It is not very good yet.'],
    ['I made a window once with nothing in it. Best window I ever made. You cannot see it.'],
    ['Walk softly in the desert at noon. It is not a danger, the glass is just asleep.']],
  i:[['Good evening. It is always good evening. We stopped saying the other ones.'],
    ['The clock has been ten minutes from midnight for nine years. The party is still on.'],
    ['The Night Office watches the moon so the rest of us can get some sleep.'],
    ['I rent out shadows to people from sunny towns. Business is slow. They keep forgetting them.'],
    ['Four hundred lanterns. My job is to light them. My brother\'s job is worse.']],
  j:[['Last bed before the mountain. First soup after it.'],
    ['The fire has not gone out since the town was built. Nobody will say whose turn it is to sleep.'],
    ['Follow the road until the snow turns grey. Then the snow is not snow. Then come back.'],
    ['The snowman moved again. We have agreed not to talk about it in front of him.']]
});
/* second helpings: further sets of lines for the people in TALK, same towns, same order. talkTo goes round them, one set per chat.
   Safe to add to; TALK itself decides how many people there are and must keep its length. {b} is the second town's name. */
const TALK_MORE={
  a:[
    [['Resist the urge to name them all Biscuit. I have four Biscuits. Mealtimes are chaos.'],['A Gilded Ring holds better than a plain one. It also makes the monster feel expensive.','Ours has been unbearable since.'],['My grandmother tamed her first with a sandwich and patience.','Mostly the sandwich.']],
    [['I practise my timing on the kettle. I hit it the moment it whistles.','We are on our third kettle.'],['You are tapping your foot. Good. So is your monster. Neither of you is on the beat.'],['I once finished a perfect combo with nobody watching.','I have told everyone. Nobody believes the last hit.']],
    [['You wiped your feet last time. We talked about it all evening.'],['An egg wants seventy steps. My neighbour did all seventy around her own table.','Healthy chick. Terrible sense of direction.'],['If a nesting pair turns to look at you, stand still and think about being a shrub.','I have been a shrub twice. One bird moved in.']],
    [['The road is that way. It is also the only road, so you will do fine.'],['I set out for {b} once. I got as far as that tree. Very good tree.'],['Trainers on the road will stop you if they see you coming. I walk past backwards.','It does not work, but they do ask about it.']]],
  b:[
    [['I fused for the perfect tail. Now I have the perfect tail, and the rest of it is mostly apology.'],['People ask if fusing hurts. The monsters say no. The paperwork is agony.'],['Pick your donors with care. I once put the brave one\'s arms on the shy one.','It covers its face very bravely now.']],
    [['I named a move after my sister. It is loud and it hits twice.','She was touched. Also twice.'],['You can type any name you like on a new move. Mine is called Tuesday.','Nobody has ever been ready for Tuesday.'],['The press takes two chips and gives you one. My mother says that is just shopping.']],
    [['The worm next door has been promoted. It guards the house now.','The dog reports to it.'],['The smith gives newcomers their first sword free. He says it saves time.'],['I asked the smith for something small and tasteful. He sold me a claymore.','It is in the garden. The garden is behind it.']],
    [['I won forty coins once. I can tell you the date, the weather and what I was wearing.'],['The odds are printed on every machine. I have read them. They read me right back.'],['I only watch the derby now. I shout advice.','The runners have asked me to stop.']]],
  c:[
    [['The Cup is won at the ranch, not in the stadium. That is what I tell people who sell me hay.'],['Healers patch your team up before every round. They will not do your nerves. I asked.'],['I lost in the quarterfinal eleven years ago. I think about it only when I am awake.']],
    [['Traits skip a generation. My wings skipped straight past me and landed on my cousin.'],['Two rare traits can react when you fuse them. I will not say which.','I will raise my eyebrows if you guess right.'],['A judge once asked how I breed such calm monsters. I said I leave the room.']],
    [['Red square, counter. Red square, counter. I say it in my sleep.','My wife sleeps in the kitchen.'],['I countered a wave at the beach once. We both walked away with respect.'],['Your monster watches your hands, you know. Stop fidgeting. Now it is fidgeting.']],
    [['Still waiting. I have now met everyone in the city except the one I came to meet.'],['It turns out they were on the other side. They left a note. The note got wet.'],['We met. It was nice. Now I just like the fountain.']],
    [['That one is Gerald. That one is also Gerald. The big one is the Duchess.'],['I ran out of bread, so I explained why. They held a vote.'],['A wild monster landed among the pigeons last week. They made it wait its turn.']],
    [['I would never steal. I would simply stand near something until it felt like mine.'],['The shopkeeper does look up from that magazine. Not often. But with great feeling.'],['They got caught in the end. The shopkeeper has two monsters and one of them has a sword.','They had only wanted a tonic.']]]};
Object.assign(TALK_MORE,{
  k:[[['The salesman came back. We bought a second one. It is in the shed. It pumps more shed.']],[['I lost a hug last week. He was very strong.']],[['The plaque got wet, so now we have a plaque about that.']],[['It learned the chorus.']]],
  l:[[['That was your hat? I am so sorry. It looked free.']],[['He says the food is good and the landing is overdue.']],[['I got back somebody else\'s trousers. They are better trousers.']],[['My neighbour visited. He won two rounds before he came down.']]],
  m:[[['Please do not tickle the third rib. We felt something once.']],[['The dentist lives in the jaw. He says it is a calling.']],[['Twelve now. We are trying to stay calm.']],[['We taught it a second verse. It rained for a week.']]],
  n:[[['They wave every eleven minutes. We send up sandwiches.']],[['Fine. Here is your prize: I like your shoes.']],[['I guessed again. It bit me with great accuracy.']],[['Yesterday it was four worms. It was the best show of the season.']]],
  o:[[['Do not dig. That is the whole safety course.']],[['Two eggs, north side of the step, one minute.']],[['It said thank you once. We have not slept well since.']],[['Visitors ask what it is for. We tell them it is a very sad blanket.']]],
  d:[[['I counted the leaves once. I got to nine and somebody opened a door.']],[['If you hug it, it creaks. If you do not, it also creaks, but sadder.']],[['My field ends at the fence. After that it is all rumor.']],[['One of them did roll at me once. Downhill. I choose to forgive it.']]],
  e:[[['Low tide. High tide. I am more of a middle tide person.']],[['The keeper left a note: "Back soon." The note has been repainted twice.']],[['Today\'s special is yesterday\'s catch with a new ending.']],[['My uncle says he was on it. My uncle says that about most things.']]],
  f:[[['I found a rock yesterday. Everyone was very kind about it.']],[['You get used to the thunder. Your hat never does.']],[['Cart nine went over the ridge in spring. It sends a postcard now and then.']],[['We asked it to stop knocking at night. It moved to the ceiling.']]],
  g:[[['The spoon is on the wall of the Rest House. We are over it. Mostly.']],[['Told you. That was the bell.']],[['I own four umbrellas and one dry sock.']],[['People have climbed it. They come down a season later and ask who won.']]],
  h:[[['Please do not hum. The south wall joins in.']],[['It learned a second note last winter. We were so proud.']],[['Somebody walked through it. Excellent review.']],[['I swept the desert once. It looked at me like I was in its house.']]],
  i:[[['Did you sleep well? Trick question. Nobody knows.']],[['I asked who wound it. Everyone pointed at someone different.']],[['They wrote down "moon: still there" for the four thousandth time. Reliable people.']],[['Yours is a nice one. Good edges. Hold on to it.']],[['He counts them.']]],
  j:[[['The soup has been on since the fire has. We add to it. We do not subtract.']],[['It is Dagny. It is always Dagny.']],[['You went, then. Or you did not. Either way you look cold.']],[['He has a new scarf. None of us knitted it.']]]
});
function wildPool(species,biome){
  const o={},near=BIO_NEAR[biome]||[];for(const s of species){if(s.rar===3||s.queen||s.titan)continue;const w=[10,4.5,1.6][s.rar];if(s.home===biome)o[s.id]=w;else if(s.rar===0&&near.includes(s.home))o[s.id]=.9}
  if(!Object.keys(o).some(i=>species[i].home===biome))for(const s of species)if(s.rar<2&&!s.queen)o[s.id]=(o[s.id]||0)+(near.includes(s.home)?6:1);
  return o;
}
