/* World generation and drawing. The same seed always gives the same island. */
const WW=132,WH=96;
const G={WATER:0,SAND:1,MEADOW:2,MARSH:3,BAD:4,STORM:5,GLOOM:6,FROST:7,PAVE:8,PATH:9,BRIDGE:10};
const BIOMES={
  meadow:{g:2,n:'meadow',col:'#93d463',tuft:'#6fb944',tall:['#5cab38','#3f8a2b'],tree:.16,sky:['#8fd8f5','#dff5e4'],hill:['#a9dc8a','#7cc55c'],floor:'#8fd05f'},
  marsh:{g:3,n:'marsh',col:'#6fc3a0',tuft:'#4da283',tall:['#2f8f7b','#1f6d63'],tree:.13,sky:['#79cbd8','#d3f0e2'],hill:['#7cc6b4','#4fa48f'],floor:'#6bbd9b'},
  badlands:{g:4,n:'badlands',col:'#eda968',tuft:'#cf8447',tall:['#d9632f','#a8431f'],tree:.13,sky:['#ffbe76','#ffe9b8'],hill:['#e8935a','#c96c3d'],floor:'#e8a261'},
  storm:{g:5,n:'stormcrag',col:'#a3a9cc',tuft:'#7d83ad',tall:['#e0b820','#a8830f'],tree:.13,sky:['#6d78b0','#d9d3ea'],hill:['#8a90bb','#666c9c'],floor:'#9ba1c5'},
  gloom:{g:6,n:'gloomwood',col:'#7f69ab',tuft:'#634d90',tall:['#4d3580','#36225f'],tree:.24,sky:['#3f2d6b','#b48bc9'],hill:['#5b4590','#46326f'],floor:'#7560a3'},
  frost:{g:7,n:'frostfield',col:'#e6f3fa',tuft:'#bcd8e8',tall:['#8cc6df','#5a9fc0'],tree:.16,sky:['#a9d9f2','#f4fbff'],hill:['#cfe8f4','#a7cde2'],floor:'#e2f1f8'}
};
const BIO_KEYS=Object.keys(BIOMES);
const GCOL={1:'#f7e2a6',8:'#dcd3c4',9:'#f0d49a',10:'#c08a52'};BIO_KEYS.forEach(k=>GCOL[BIOMES[k].g]=BIOMES[k].col);

function makeNoise(seed){
  const r=makeRng(seed),t=new Float32Array(4096);for(let i=0;i<4096;i++)t[i]=r();
  const at=(x,y)=>t[((x&63)+(y&63)*64)];
  const n=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),f=x-xi,g=y-yi,u=f*f*(3-2*f),v=g*g*(3-2*g);return(at(xi,yi)*(1-u)+at(xi+1,yi)*u)*(1-v)+(at(xi,yi+1)*(1-u)+at(xi+1,yi+1)*u)*v};
  return(x,y)=>(n(x,y)*.6+n(x*2.1+9,y*2.1+4)*.28+n(x*4.3+3,y*4.3+7)*.12);
}

const BUILD={rest:{n:'Rest House',w:4,h:3},shop:{n:'Shop',w:4,h:3},ranch:{n:'Breeding Ranch',w:4,h:3},fusion:{n:'Fusion Lab',w:4,h:3},factory:{n:'Move Factory',w:5,h:3},smith:{n:'Blacksmith',w:4,h:3},arcade:{n:'Game Corner',w:5,h:3},stadium:{n:'Stadium',w:8,h:5},house:{n:'House',w:3,h:3}};

function makeWorld(seed){
  const r=makeRng(seed+'|map'),N=WW*WH,I=(x,y)=>y*WW+x,inb=(x,y)=>x>=0&&y>=0&&x<WW&&y<WH;
  const ground=new Uint8Array(N),bio=new Uint8Array(N),obj=new Uint8Array(N),tall=new Uint8Array(N),solid=new Uint8Array(N),lock=new Uint8Array(N);
  const nA=makeNoise(seed+'a'),nB=makeNoise(seed+'b'),nC=makeNoise(seed+'c'),nD=makeNoise(seed+'d');
  const flip=r.chance(.5);const fy=y=>flip?WH-1-y:y;
  const tA=r.pick(TOWN_A)+r.pick(TOWN_S),tB=r.pick(TOWN_B)+r.pick(TOWN_S.filter(s=>!tA.endsWith(s)));
  const towns=[
    {id:'a',n:tA,x:21+r.int(0,3),y:fy(70+r.int(-3,3)),hw:15,hh:11,b:[['rest',-14,-9],['house',-9,-9],['shop',-5,-9],['house',3,-9],['ranch',8,-9],['house',-14,6],['house',-9,6],['house',5,6],['house',10,6]],
      sq:[-5,-4,11,9],d:[['fountain',-1,-3,3,2],['bench',-5,-3,2,1],['bench',4,-3,2,1],['stall',-5,3,2,1],['stall',4,3,2,1],['table',-3,3,1,1]]},
    {id:'b',n:tB,x:63+r.int(-3,3),y:fy(23+r.int(-3,3)),hw:16,hh:11,b:[['rest',-15,-9],['smith',-10,-9],['fusion',-5,-9],['factory',1,-9],['shop',8,-9],['house',-15,6],['house',-10,6],['arcade',4,6],['house',11,6]],
      sq:[-6,-4,12,9],d:[['statue',-1,-3,2,2],['bench',-6,-3,2,1],['bench',4,-3,2,1],['stall',-6,3,2,1],['table',3,3,1,1],['stall',5,3,2,1]]},
    {id:'c',n:r.pick(CITY),x:105+r.int(-1,1),y:fy(62+r.int(-3,3)),hw:21,hh:16,city:1,b:[['stadium',-4,-15],['rest',-20,-14],['shop',-14,-14],['arcade',7,-14],['smith',15,-14],['ranch',-20,-6],['house',-14,-6],['house',11,-6],['fusion',16,-6],['factory',-20,3],['house',-13,3],['house',11,3],['house',16,3],['house',-19,10],['house',-13,10],['house',-7,10],['house',4,10],['house',10,10],['house',16,10]],
      d:[['bigfountain',-2,-4,4,3],['statue',-6,4,2,2],['statue',4,4,2,2],['bench',-6,-3,2,1],['bench',4,-3,2,1],['bench',-6,0,2,1],['bench',4,0,2,1],['stall',-9,-9,2,1],['stall',-6,-9,2,1],['stall',4,-9,2,1],['table',-9,5,1,1],['table',-9,1,1,1],['table',8,5,1,1],['table',8,1,1,1]]}
  ];
  /* biome regions: one site each, spread apart, plus a few repeats */
  const sites=[{x:towns[0].x,y:towns[0].y,k:'meadow'},{x:towns[2].x,y:towns[2].y,k:'meadow',s:-3}];
  const kinds=['marsh',...r.shuffle(['badlands','gloom','frost','storm']),...r.shuffle(['badlands','gloom','frost','storm','marsh']).slice(0,3)];
  kinds.forEach((k,i)=>{let best=null,bs=-1;for(let t=0;t<40;t++){const c={x:r.int(14,WW-15),y:r.int(12,WH-13)};if(i===0&&Math.hypot(c.x-towns[0].x,c.y-towns[0].y)>32)continue;const d=Math.min(...sites.map(s=>Math.hypot(s.x-c.x,s.y-c.y)));if(d>bs){bs=d;best=c}}best=best||{x:42,y:fy(66)};sites.push({...best,k})});
  for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){
    const i=I(x,y),wx=x+(nA(x*.09,y*.09)-.5)*20,wy=y+(nB(x*.09,y*.09)-.5)*20;
    let b=null,bd=1e9;for(const s of sites){const d=Math.hypot(s.x-wx,s.y-wy)+(s.s||0)*-1;if(d<bd){bd=d;b=s.k}}
    bio[i]=BIO_KEYS.indexOf(b);
    const ex=Math.min(x,WW-1-x),ey=Math.min(y,WH-1-y),edge=Math.min(ex,ey,(ex+ey)*.5-3),coast=edge-13*nC(x*.075,y*.075)+2.2;
    const lake=nD(x*.085,y*.085)+(b==='marsh'?.07:0);
    ground[i]=coast<0?G.WATER:coast<1.3?G.SAND:lake>.665?G.WATER:lake>.642?G.SAND:BIOMES[b].g;
  }
  /* settlements: a main street, a paved square, two rows of doors that all reach the street */
  const buildings=[],decor=[];
  for(const t of towns){
    for(let y=t.y-t.hh-1;y<=t.y+t.hh+1;y++)for(let x=t.x-t.hw-1;x<=t.x+t.hw+1;x++){if(!inb(x,y))continue;const i=I(x,y);
      const rim=x<t.x-t.hw||x>t.x+t.hw||y<t.y-t.hh||y>t.y+t.hh;if(rim){if(ground[i]===G.WATER)ground[i]=G.SAND;lock[i]=1;continue}
      ground[i]=BIOMES[BIO_KEYS[bio[i]]].g;lock[i]=2;if(t.city&&Math.abs(x-t.x)<t.hw&&Math.abs(y-t.y)<t.hh&&!((Math.abs(x-t.x)>14&&(y===t.y-1||y===t.y+8))))ground[i]=G.PAVE}
    const lay=(x,y,g=G.PATH)=>{if(inb(x,y)&&!solid[I(x,y)]&&ground[I(x,y)]!==G.PAVE)ground[I(x,y)]=g};
    for(const[k,dx,dy]of t.b){const d=BUILD[k],b={k,town:t.id,x:t.x+dx,y:t.y+dy,w:d.w,h:d.h,id:t.id+k+dx+'_'+dy};b.dx=b.x+Math.floor((d.w-1)/2);b.dy=b.y+d.h-1;buildings.push(b);for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)solid[I(x,y)]=1}
    if(t.sq){const[a,b,c,d]=t.sq;for(let y=0;y<d;y++)for(let x=0;x<c;x++)lay(t.x+a+x,t.y+b+y,G.PAVE)}
    for(const[k,a,b,c,d]of t.d){decor.push({k,x:t.x+a,y:t.y+b,w:c,h:d});for(let y=0;y<d;y++)for(let x=0;x<c;x++)solid[I(t.x+a+x,t.y+b+y)]=1}
    if(!t.city){for(let x=t.x-t.hw+1;x<t.x+t.hw;x++)for(const y of[t.y,t.y+1])lay(x,y);
      for(const b of buildings.filter(b=>b.town===t.id)){const up=b.y<t.y;if(up)for(let y=b.dy+1;y<=t.y;y++)lay(b.dx,y);else{const e=t.x+(b.x<t.x?-5:t.id==='a'?4:2);for(let x=Math.min(b.dx,e);x<=Math.max(b.dx,e);x++)lay(x,b.dy+1);for(let y=t.y+1;y<=b.dy+1;y++)lay(e,y)}}}
  }
  /* roads by cheapest path through the terrain */
  function route(a,b,wide){
    const D=new Float64Array(N).fill(1e9),from=new Int32Array(N).fill(-1),heap=[[0,I(a.x,a.y)]];D[I(a.x,a.y)]=0;const goal=I(b.x,b.y);
    const push=e=>{heap.push(e);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
    const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return t};
    while(heap.length){const[d,i]=pop();if(i===goal)break;if(d>D[i])continue;const x=i%WW,y=(i/WW)|0;
      for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+ox,ny=y+oy;if(nx<2||ny<2||nx>WW-3||ny>WH-3)continue;const j=I(nx,ny);if(solid[j])continue;
        const c=(ground[j]===G.WATER?7:ground[j]===G.PATH||ground[j]===G.BRIDGE?.35:1)+Math.pow(nC(nx*.16+20,ny*.16),2)*9;if(d+c<D[j]){D[j]=d+c;from[j]=i;push([d+c,j])}}}
    const path=[];let i=goal;while(i>=0){path.push(i);i=from[i]}path.reverse();
    const pave=i=>{if(solid[i]||ground[i]===G.PAVE)return;ground[i]=ground[i]===G.WATER||ground[i]===G.BRIDGE?G.BRIDGE:G.PATH;lock[i]=Math.max(lock[i],1)};
    for(const i of path){pave(i);if(wide){const x=i%WW;if(x+1<WW-2)pave(i+1);pave(i+WW)}}
    return path;
  }
  const gate=(t,s)=>({x:t.x+s*(t.hw),y:t.y+(t.city?1:0)});
  const r1=route(gate(towns[0],1),gate(towns[1],-1),true),r2=route(gate(towns[1],1),gate(towns[2],-1),true);
  /* a glade of tall grass in every biome, joined to the road by a trail */
  const main=[...r1,...r2],nests=[],glades=[];
  const nearest=(x,y)=>main.reduce((b,i)=>{const d=Math.hypot(i%WW-x,((i/WW)|0)-y);return d<b[0]?[d,i]:b},[1e9,0])[1];
  const inTown=(x,y,p=2)=>towns.some(t=>Math.abs(x-t.x)<=t.hw+p&&Math.abs(y-t.y)<=t.hh+p);
  for(const k of BIO_KEYS){
    const ki=BIO_KEYS.indexOf(k);let best=null,bs=-1e9;
    for(let t=0;t<900;t++){const x=r.int(7,WW-8),y=r.int(7,WH-8);if(bio[I(x,y)]!==ki||inTown(x,y,4)||ground[I(x,y)]===G.WATER)continue;
      let s=0;for(let oy=-4;oy<=4;oy+=2)for(let ox=-4;ox<=4;ox+=2){const j=I(x+ox,y+oy);if(bio[j]===ki&&ground[j]!==G.WATER&&!lock[j])s++}
      const n=nearest(x,y),dr=Math.hypot(n%WW-x,((n/WW)|0)-y);s-=Math.abs(dr-8)*.7;if(k==='meadow'){const q=Math.hypot(x-towns[0].x,y-towns[0].y);s-=q*.6+(q>24?60:0)}
      if(glades.some(g=>Math.hypot(g.x-x,g.y-y)<9))s-=30;if(s>bs){bs=s;best={x,y,k}}}
    if(!best){/* this biome got squeezed out: plant a small one somewhere quiet */
      for(let t=0;t<900;t++){const x=r.int(8,WW-9),y=r.int(8,WH-9);if(inTown(x,y,6)||ground[I(x,y)]===G.WATER||glades.some(g=>Math.hypot(g.x-x,g.y-y)<11))continue;const n=nearest(x,y),s=-Math.abs(Math.hypot(n%WW-x,((n/WW)|0)-y)-9);if(s>bs){bs=s;best={x,y,k}}}
      if(best)for(let oy=-6;oy<=6;oy++)for(let ox=-7;ox<=7;ox++){const x=best.x+ox,y=best.y+oy;if(!inb(x,y)||Math.hypot(ox/7,oy/6)>1||inTown(x,y,1))continue;const i=I(x,y);bio[i]=ki;if(ground[i]>=2&&ground[i]<=7)ground[i]=BIOMES[k].g}}
    if(best){glades.push(best);for(let oy=-4;oy<=4;oy++)for(let ox=-5;ox<=5;ox++){const x=best.x+ox,y=best.y+oy,d=Math.hypot(ox/5,oy/4);if(!inb(x,y)||d>1||lock[I(x,y)])continue;const i=I(x,y);ground[i]=BIOMES[k].g;bio[i]=ki;lock[i]=1;if(d<.95&&d>.3&&nB(x*.3,y*.3)>.36)tall[i]=1}
      const n=nearest(best.x,best.y);route({x:n%WW,y:(n/WW)|0},best,false)}
  }
  /* scenery */
  for(let y=1;y<WH-1;y++)for(let x=1;x<WW-1;x++){const i=I(x,y),g=ground[i];if(lock[i]||g===G.WATER||g===G.PATH||g===G.BRIDGE||g===G.PAVE)continue;
    const b=BIOMES[BIO_KEYS[bio[i]]],d=nB(x*.17+5,y*.17+8);
    if(g===G.SAND){if(r.chance(.05))obj[i]=6;continue}
    if(d>.54&&r.chance(.72)||r.chance(b.tree*.35))obj[i]=1+r.int(0,2);
    else if(r.chance(.025))obj[i]=4;
    else if(nA(x*.22+30,y*.22+11)>.55)tall[i]=1;
    else if(r.chance(.05))obj[i]=5}
  /* town greenery, city lamps and planters */
  for(const t of towns){const doors=buildings.filter(b=>b.town===t.id),near=(x,y)=>doors.some(b=>y>b.dy&&y<=b.dy+2&&x>=b.dx-1&&x<=b.dx+2),gateRow=(x,y)=>Math.abs(y-t.y-.5)<2.6&&Math.abs(x-t.x)>t.hw-3;
    for(let y=t.y-t.hh;y<=t.y+t.hh;y++)for(let x=t.x-t.hw;x<=t.x+t.hw;x++){const i=I(x,y),X=x-t.x,Y=y-t.y;if(solid[i]||near(x,y)||ground[i]===G.PATH||gateRow(x,y))continue;
      if(t.city){if(ground[i]!==G.PAVE){if(r.chance(.28))obj[i]=1+r.int(0,1);else if(r.chance(.5))obj[i]=5}else if(Math.abs(X)===8&&(Y+16)%5===1)obj[i]=7;else if((X===-15||X===15)&&(Y+16)%6===2)obj[i]=7;else if((X+30)%6===3&&(Y+20)%7===5&&r.chance(.75))obj[i]=8}
      else if(ground[i]===G.PAVE){const[a,b,c,d]=t.sq;if((X===a||X===a+c-1)&&(Y===b||Y===b+d-1))obj[i]=7}
      else if((Math.abs(X)===t.hw||Math.abs(Y)===t.hh)&&r.chance(.42))obj[i]=1+r.int(0,1);else if(r.chance(.13))obj[i]=5}}
  for(let i=0;i<N;i++){if(obj[i]>0&&obj[i]<5||obj[i]>6)solid[i]=1;if(ground[i]===G.WATER)solid[i]=1;if(obj[i])tall[i]=0;if(ground[i]===G.PATH||ground[i]===G.BRIDGE)tall[i]=0}
  /* walking distance from the first town sets how strong wild monsters are */
  const start={x:towns[0].x,y:towns[0].y},dist=new Int32Array(N).fill(-1);
  const flood=()=>{dist.fill(-1);const q=[I(start.x,start.y)];dist[q[0]]=0;for(let h=0;h<q.length;h++){const i=q[h];for(const o of[1,-1,WW,-WW]){const j=i+o;if(j<0||j>=N||solid[j]||dist[j]>=0)continue;dist[j]=dist[i]+1;q.push(j)}}};
  flood();
  const far=dist[I(gate(towns[2],-1).x,gate(towns[2],-1).y)]||120;
  const free=(x,y)=>inb(x,y)&&!solid[I(x,y)]&&dist[I(x,y)]>=0;
  /* nests: five old ones guarding rare genes */
  for(const g of r.shuffle(glades.filter(g=>g.k!=='meadow')).slice(0,5)){const i=I(g.x,g.y);tall[i]=0;solid[i]=1;nests.push({x:g.x,y:g.y,k:g.k})}
  /* people */
  const npcs=[];
  const addN=(o)=>{if(!free(o.x,o.y)||npcs.some(n=>n.x===o.x&&n.y===o.y))return false;npcs.push(o);solid[I(o.x,o.y)]=1;return true};
  const names=r.shuffle(TRAINER_FIRST);let nn=0;
  const placeTrainers=(path,count,l0,l1,tag)=>{for(let c=0;c<count;c++){const f=(c+.65)/(count+.3);let ok=false;
    for(let t=0;t<26&&!ok;t++){const i=path[clamp(Math.floor(f*path.length)+(t>>1)*(t&1?1:-1),0,path.length-1)],x=i%WW,y=(i/WW)|0;
      for(const[ox,oy,dir]of r.shuffle([[-1,0,2],[2,0,1],[0,-1,0],[0,2,3]])){const X=x+ox,Y=y+oy;if(inTown(X,Y,2)||!free(X,Y)||ground[I(X,Y)]===G.PATH||ground[I(X,Y)]===G.BRIDGE||npcs.some(n=>Math.hypot(n.x-X,n.y-Y)<7))continue;
        ok=addN({id:tag+c,x:X,y:Y,dir,trainer:1,n:r.pick(TRAINER_JOB)+' '+names[nn++%names.length],lv:Math.round(l0+(l1-l0)*f),size:tag==='r'?(c>1?2:1):(c>2?3:2),hyb:tag==='s'&&c>=2,sw:tag==='s'&&c>=1,look:r.int(0,LOOKS.length-1)});if(ok)break}}}};
  placeTrainers(r1,5,4,9,'r');placeTrainers(r2,6,11,16,'s');
  const TALK={a:[['Wear a wild monster down before you throw a ring. A tired soul pushes back less.','Breeding keeps both parents. Fusing does not, so say goodbye properly.'],
      ['Every move has its own beat. Watch the big square close and hit it when it meets the small one.','Finish the whole combo and the last hit lands much harder.'],
      ['The door is open at my place. Come in, wipe your feet.','Two wild ones were dancing in the grass. Give it a minute and there is an egg. Give it a sneak and it could be yours.'],
      [`Take the road to ${tB}. They have a Fusion Lab, a Move Factory and a blacksmith.`]],
    b:[['Five parts, five donors. Head for the face, torso for hide, arms for punch, legs for speed, tail for the second type.','Fusing Temper with Regrowth gives something that refuses to stay down.'],
      ['At the Move Factory I pressed a Fire chip into a Water chip and got steam out of it.','A move you use often gets better. Mastery, they call it.'],
      ['Give your monster a sword. Any monster. The worm next door holds a katana with its mind.','No arms? It will manage. They always manage.'],
      ['The Game Corner takes real coins and gives back stories. Mostly stories.']],
    c:[['The Splice Cup is three rounds in the Stadium. Bring three monsters, healthy ones.','Last year\'s champion had a monster with moves nobody had names for.'],
      ['Thick Hide and Adaptive in one fusion. That is all I will say.','Every city breeder keeps a halo or a comet tail hidden in the family.'],
      ['When the square turns red, do not hit. Counter.','Miss a counter and you will feel it.'],
      ['Meet me by the fountain, I said. It is a big fountain.'],['I come to the plaza for the pigeons. They come for me.'],['Somebody walked out of the shop with a Gilded Ring last week. Sneaked right behind the counter. Bold.']]};
  for(const t of towns)TALK[t.id].forEach((lines,i)=>{for(let k=0;k<90;k++){const x=t.x+r.int(-t.hw+3,t.hw-3),y=t.y+r.int(-4,4);if(buildings.some(b=>Math.abs(b.dx-x)<=1&&(y===b.dy+1))||(x===start.x&&y===start.y)||obj[I(x,y)])continue;if(addN({id:'t'+t.id+i,x,y,dir:0,n:names[nn%names.length],lines,more:TALK_MORE[t.id][i].map(s=>s.map(l=>l.replace('{b}',tB))),wander:1,town:t.id,hx:x,hy:y,look:r.int(0,LOOKS.length-1)})){nn++;break}}});
  /* things lying around */
  const items=[],pool=['ring','ring','ring','tonic','tonic','gring','mutagen','catalyst','revive','coins','coins','chip','chip','chip'];
  for(let k=0;k<36;k++)for(let t=0;t<60;t++){const x=r.int(6,WW-7),y=r.int(6,WH-7),i=I(x,y);if(!free(x,y)||inTown(x,y,1)||obj[i]||ground[i]===G.PATH||items.some(o=>Math.hypot(o.x-x,o.y-y)<6))continue;
    const it=pool[k%pool.length];items.push({id:'i'+k,x,y,it,n:it==='ring'?2:it==='coins'?r.int(4,9)*10:1,mv:it==='chip'?r.pick(BASE_MOVES).n:null});break}
  const lvAt=(x,y)=>{const d=dist[I(clamp(Math.round(x),0,WW-1),clamp(Math.round(y),0,WH-1))];return clamp(Math.round(2.6+11*Math.max(0,d-8)/far),3,15)};
  return{seed,name:tA,ground,bio,obj,tall,solid,towns,buildings,decor,npcs,items,nests,glades,start,dist,far,I,inb,lvAt,roads:main,
    biome:(x,y)=>BIO_KEYS[bio[I(clamp(x,0,WW-1),clamp(y,0,WH-1))]],
    townAt:(x,y)=>towns.find(t=>Math.abs(x-t.x)<=t.hw&&Math.abs(y-t.y)<=t.hh)||null};
}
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
function wildPool(species,biome){
  const o={};for(const s of species){if(s.rar===3||s.queen)continue;const w=[10,4.5,1.6][s.rar];if(s.home===biome)o[s.id]=w;else if(s.rar===0)o[s.id]=.7}
  if(!Object.keys(o).some(i=>species[i].home===biome))for(const s of species)if(s.rar<2&&!s.queen)o[s.id]=(o[s.id]||0)+2;
  return o;
}

/* overview map, a few pixels per tile */
function worldMap(w,k=3){
  const c=document.createElement('canvas');c.width=WW*k;c.height=WH*k;const x=c.getContext('2d');x.fillStyle='#2f7fc0';x.fillRect(0,0,c.width,c.height);
  const TC={meadow:'#4f9c34',marsh:'#2f7f6c',badlands:'#b4582f',storm:'#6a70a0',gloom:'#43306c',frost:'#78b0c0'};
  for(let y=0;y<WH;y++)for(let a=0;a<WW;a++){const i=w.I(a,y),g=w.ground[i];if(!g){if((a*5+y*3)%11===0){x.fillStyle='#5aa6dc';x.fillRect(a*k,y*k+1,2,1)}continue}x.fillStyle=GCOL[g];x.fillRect(a*k,y*k,k,k);
    const o=w.obj[i];if(o>0&&o<4){x.fillStyle=TC[BIO_KEYS[w.bio[i]]];x.fillRect(a*k,y*k,k-1,k-1)}else if(w.tall[i]){x.fillStyle=TC[BIO_KEYS[w.bio[i]]];x.fillRect(a*k+1,y*k+1,1,1)}}
  for(const b of w.buildings){x.fillStyle='#17102c';x.fillRect(b.x*k-1,b.y*k-1,b.w*k+2,b.h*k+2);x.fillStyle={rest:'#ff6b6b',shop:'#38a8e0',ranch:'#c0703a',fusion:'#8a5fe0',factory:'#f09030',stadium:'#ff3f55',house:'#58b874',smith:'#6a6478',arcade:'#e0409a'}[b.k];x.fillRect(b.x*k,b.y*k,b.w*k,b.h*k)}
  return c;
}
