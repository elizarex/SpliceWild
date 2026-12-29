/* The giant cities. Each is CTN x CTN tiles, about thirteen thousand to a side: far too much to hold, so none of it is stored.
   A city is made of superblocks (SB tiles a side) that are always built the same way from their address, and the game walks about in a window
   of WW x WH tiles that slides along underneath the player. To everything else the window looks like an ordinary island: W, with the same arrays.
   Positions: "global" counts from the city's own corner; S.x and S.y are window positions. CT.global and CT.local go between the two. */
const CSB=96,CTS=140,CTN=CSB*CTS,CTG=(CTS>>1)*CSB,CTH=1;
const CT={on:false,c:null,ox:0,oy:0,IW:null,CW:null,seen:null,
  global:(x,y)=>({x:x+CT.ox,y:y+CT.oy}),local:(gx,gy)=>{const x=gx-CT.ox,y=gy-CT.oy;return CT.on&&x>=2&&y>=2&&x<WW-2&&y<WH-2?{x,y}:null}};
const ctR=(...k)=>makeRng('ct'+(W?W.seed:'')+k.join('|')),ctH=(c,...k)=>hashStr('ct'+W.seed+c+k.join('|'))/4294967296%1;

/* ---------- districts: fourteen by fourteen, ten superblocks each ---------- */
const CTD=10,CT_T={
  downtown:{n:['Heights','Exchange','Cross','Centre','Row'],bio:'meadow',wall:[[.72,.76,.86],[.86,.84,.88],[.5,.56,.7],[.78,.68,.6]],roof:[.4,.42,.52],k:{tl:4,tm:5,ts:3,rs:3,bl:1,rd:1,sk:1,bg:2,cn:1},pitch:11,gap:.12,cross:3,tree:.35,npc:13,road:[.27,.28,.34]},
  oldtown:{n:['Lanes','Steps','Old Quarter','Yards','Wynd'],bio:'amber',wall:[[.95,.86,.68],[.84,.62,.46],[.92,.78,.62],[.76,.5,.4]],roof:[.62,.32,.24],k:{rw:7,hs:3,rs:4,ch:1},pitch:8,gap:.07,cross:4,tree:.16,npc:12,road:[.52,.46,.42]},
  neon:{n:['Lights','Strip','Neon Quarter','Arcades','Afterhours'],bio:'gloom',wall:[[.3,.24,.44],[.22,.24,.38],[.44,.26,.46],[.2,.3,.4]],roof:[.2,.16,.32],k:{mk:4,rs:7,bl:3,ts:3,tm:1,cn:2},pitch:9,gap:.05,cross:4,tree:.05,npc:15,road:[.2,.19,.27],sign:1},
  terrace:{n:['Terraces','Rows','Hill','Vale','End'],bio:'meadow',wall:[[.86,.56,.44],[.92,.84,.72],[.7,.44,.38],[.84,.76,.7]],roof:[.36,.36,.46],k:{rw:9,bl:2,rs:2},pitch:9,gap:.1,cross:3,tree:.3,npc:9,road:[.3,.3,.35]},
  suburb:{n:['Gardens','Green','Park Road','Orchards','Meadows'],bio:'meadow',wall:[[.98,.94,.84],[.84,.9,.94],[.96,.84,.8],[.86,.94,.82]],roof:[.76,.36,.3],k:{hs:7,rw:1,ap:3},pitch:12,gap:.55,cross:2,tree:.5,npc:6,road:[.34,.34,.38],yard:1},
  works:{n:['Works','Foundries','Sidings','Yard','Chimneys'],bio:'badlands',wall:[[.62,.44,.38],[.54,.5,.5],[.7,.56,.44],[.46,.44,.5]],roof:[.34,.32,.36],k:{wh:6,ft:4,bl:2,rs:1},pitch:11,gap:.22,cross:2,tree:.03,npc:7,road:[.3,.28,.28]},
  docks:{n:['Docks','Quays','Wharves','Basin','Harbour'],bio:'reef',wall:[[.5,.66,.76],[.8,.42,.34],[.86,.88,.88],[.42,.5,.6]],roof:[.28,.4,.54],k:{wh:6,rw:3,rs:2,bl:1},pitch:11,gap:.25,cross:2,tree:.04,npc:8,road:[.36,.37,.42],canal:.7},
  canals:{n:['Canals','Bridges','Waterside','Locks','Mirrors'],bio:'glass',wall:[[.92,.86,.9],[.76,.84,.9],[.95,.8,.72],[.82,.76,.88]],roof:[.44,.4,.6],k:{rw:6,bl:2,mk:2,rs:3},pitch:9,gap:.08,cross:3,tree:.25,npc:10,road:[.5,.48,.52],canal:1},
  estate:{n:['Estate','Towers','Blocks','Flats','Views'],bio:'storm',wall:[[.7,.7,.74],[.62,.66,.62],[.78,.72,.66],[.6,.6,.7]],roof:[.44,.44,.5],k:{ts:5,bl:6,tm:2,rd:1,ap:1},pitch:13,gap:.35,cross:2,tree:.22,npc:10,road:[.28,.29,.33]},
  campus:{n:['College','Cloisters','Halls','Library Side','Quads'],bio:'amber',wall:[[.8,.5,.4],[.9,.82,.68],[.72,.44,.38],[.84,.74,.6]],roof:[.32,.38,.4],k:{bl:4,ch:2,rw:3,hs:2},pitch:12,gap:.3,cross:2,tree:.5,npc:9,road:[.46,.42,.4],yard:1},
  gothic:{n:['Spires','Priory','Graves','Vespers','Saints'],bio:'bone',wall:[[.56,.54,.6],[.66,.6,.58],[.46,.44,.52],[.6,.58,.66]],roof:[.24,.24,.32],k:{ch:4,rw:5,hs:3,bl:1},pitch:10,gap:.2,cross:3,tree:.28,npc:6,road:[.36,.34,.38]},
  parkland:{n:['Common','Great Park','Heath','Ponds','Wilds'],bio:'canopy',wall:[[.9,.86,.74],[.8,.86,.74],[.9,.78,.66],[.76,.8,.7]],roof:[.36,.52,.38],k:{hs:4,rs:1,ap:2},pitch:20,gap:.7,cross:1,tree:.9,npc:6,road:[.42,.4,.38],yard:1,park:1}
},CT_KIND=Object.keys(CT_T);
/* what is found in which ring, from the middle outward; each city leans its own way */
const CT_RING=[['downtown'],['downtown','oldtown','neon','canals','downtown'],['oldtown','neon','terrace','campus','canals','gothic','parkland'],['terrace','estate','works','campus','parkland','suburb','gothic','neon'],['suburb','estate','works','terrace','parkland','docks'],['suburb','works','docks','estate','parkland'],['suburb','docks','parkland']];
const CT_LEAN={b:'works',c:'downtown',e:'docks',f:'works',h:'canals',i:'neon',k:'terrace',n:'neon'};
const CT_A=['Ash','Bell','Candle','Copper','Crook','Dapple','Drum','Elder','Fennel','Fiddle','Gallow','Ginger','Hollow','Ink','Juniper','Kettle','Lantern','Lark','Magpie','Marrow','Moth','Nettle','Onion','Otter','Pepper','Pewter','Plum','Quill','Raven','Rook','Saffron','Salt','Silver','Smoke','Spindle','Tallow','Thimble','Thorn','Tin','Umber','Velvet','Wax','Weaver','Whistle','Willow','Wren','Button','Treacle'];
const CT_B=['wick','gate','ford','side','well','stead','bury','combe','mere','cross','hythe','bourne'];
const ctDist_={};
function ctDistrict(c,dx,dy){
  dx=clamp(dx,0,13);dy=clamp(dy,0,13);const k=W.seed+c+dx+','+dy;if(ctDist_[k])return ctDist_[k];
  const r=ctR(c,'d',dx,dy),ring=Math.min(6,Math.floor(Math.hypot(dx-6.5,dy-6.5)*.98)),pool=CT_RING[ring];let t=dx===7&&dy===7?'downtown':r()<.2&&ring?CT_LEAN[c]:r.pick(pool);
  const P_=ctPlan(c),nm=P_&&P_.names&&P_.names[dx+','+dy];if(nm)t=nm[0];else if(P_&&P_.kind)t=P_.kind(dx,dy,t);
  const T=CT_T[t],used=ctR(c,'names').shuffle(CT_A.flatMap(a=>CT_B.map(b=>a+b))),n=nm?nm[1]:used[dy*14+dx]+(r()<.62?' '+r.pick(T.n):'');
  return ctDist_[k]={id:dx+','+dy,n,type:t,T,dx,dy};
}
CT.district=(gx,gy)=>ctDistrict(CT.c,Math.floor(gx/CSB/CTD),Math.floor(gy/CSB/CTD));

/* ---------- the twenty-four places everybody knows ---------- */
const CT_KEYS=['gate','plaza','market','station','park','docks','theatre','school','clinic','foundry','shrine','tower','cemetery','oldtown','university','casino','rooftops','canal','library','museum','bathhouse','garage','radio','undercity'];
const CT_AN={gate:'The Old Gate',plaza:'Grand Plaza',market:'The Long Market',station:'Central Station',park:'The Bandstand',docks:'Lighter Quay',theatre:'Theatre Square',school:'Schoolhouse Yard',clinic:'Mercy Court',foundry:'Foundry Yard',shrine:'The Small Shrine',tower:'Under the Tower',cemetery:'Quiet Ground',oldtown:'Old Well',university:'College Green',casino:'Lucky Corner',rooftops:'Washing Line Court',canal:'Lock Bridge',library:'Library Steps',museum:'Museum Lawn',bathhouse:'Steam Lane',garage:'Grease Yard',radio:'Mast Hill',undercity:'The Stairs Down'};
const ctAn_={};
function ctAnchors(c){
  const k=W.seed+c;if(ctAn_[k])return ctAn_[k];const G=CTG/CSB,r=ctR(c,'an'),spots=[];
  for(let y=-6;y<=5;y++)for(let x=-6;x<=5;x++)if((x||y)&&(x+y)%2===0&&!ctRiver(c,G+x,G+y)&&!ctFixed(c,G+x,G+y))spots.push([x,y,Math.hypot(x+.5,y+.5)+r()*1.6]);spots.sort((a,b)=>a[2]-b[2]);const near=spots.slice(0,23),o={},sb={};
  const first=['plaza','station','market'],rest=r.shuffle(CT_KEYS.filter(q=>q!=='gate'&&!first.includes(q)));[...first,...rest].forEach((q,i)=>{const[x,y]=near[i];o[q]=[G+x,G+y]});o.gate=[G,G];
  for(const q in o){const[x,y]=o[q];sb[x+','+y]=q;o[q]={x:x*CSB+52,y:y*CSB+52,n:CT_AN[q],k:q,sx:x,sy:y}}return ctAn_[k]={o,sb};
}
CT.at=(c,key)=>ctAnchors(c).o[key]||null;CT.anchors=c=>ctAnchors(c).o;

/* ---------- one superblock ---------- */
/* geometry kinds: footprint, floors, and what is behind the door */
const CK={tl:{w:8,h:6,f:[13,20],r:'ct_lobby'},tm:{w:6,h:5,f:[9,13],r:'ct_lobby'},ts:{w:5,h:5,f:[6,9],r:'ct_lobby'},bl:{w:7,h:5,f:[4,5],r:'ct_lobby'},rw:{w:3,h:4,f:[2,3],r:'ct_home'},rs:{w:4,h:4,f:[2,3],r:'ct_home'},hs:{w:4,h:4,f:[1,2],r:'ct_home'},wh:{w:8,h:5,f:[2,2],r:'ct_store'},ft:{w:6,h:5,f:[2,3],r:'ct_store'},mk:{w:4,h:4,f:[3,4],r:'ct_home'},rd:{w:8,h:8,f:[8,13],r:'ct_lobby'},sk:{w:9,h:8,f:[24,36],r:'ct_lobby'},bg:{w:12,h:7,f:[6,11],r:'ct_lobby'},cn:{w:6,h:6,f:[3,4],r:'ct_lobby'},ap:{w:7,h:5,f:[2,3],r:'ct_lobby'},ch:{w:5,h:6,f:[2,3],r:'ct_hall'}};
const CT_SVC=['rest','shop','smith','fusion','ranch','factory','arcade'];
const ctVen=c=>typeof VENUES==='undefined'?[]:VENUES.filter(v=>v.city==='*'||!v.city||String(v.city).includes(c));
/* near the middle every square has the kind of streets round it that you would expect to find there */
const CT_AROUND={gate:'oldtown',plaza:'downtown',market:'oldtown',station:'downtown',park:'parkland',docks:'docks',theatre:'neon',school:'terrace',clinic:'terrace',foundry:'works',shrine:'canals',tower:'downtown',cemetery:'gothic',oldtown:'oldtown',university:'campus',casino:'neon',rooftops:'estate',canal:'canals',library:'campus',museum:'campus',bathhouse:'neon',garage:'works',radio:'estate',undercity:'gothic'};
function ctKindAt(c,sx,sy,d){const G=CTG/CSB;if(Math.abs(sx-G)>8||Math.abs(sy-G)>8)return d;const A=ctAnchors(c).o;let b=null,bd=2.3;for(const k in A){if(!CT_AROUND[k])continue;const e=Math.hypot(A[k].sx-sx,A[k].sy-sy);if(e<bd){bd=e;b=k}}if(!b)return d;const t=CT_AROUND[b];return{...d,type:t,T:CT_T[t]}}
const ctSb_=new Map();
function ctBlock(c,sx,sy){
  const key=W.seed+c+sx+','+sy;let q=ctSb_.get(key);if(q){ctSb_.delete(key);ctSb_.set(key,q);return q}
  const n=CSB*CSB,g=new Uint8Array(n),o=new Uint8Array(n),s=new Uint8Array(n),t=new Uint8Array(n),B=[],D=[],N=[],It=[],Si=[],r=ctR(c,sx,sy),d=ctKindAt(c,sx,sy,ctDistrict(c,Math.floor(sx/CTD),Math.floor(sy/CTD))),T=d.T,I=(x,y)=>y*CSB+x;
  q={g,o,s,t,B,D,N,It,Si,d,bio:BIO_KEYS.indexOf(T.bio)};ctSb_.set(key,q);if(ctSb_.size>170)ctSb_.delete(ctSb_.keys().next().value);
  /* the sea, with a promenade along it */
  const edge=Math.min(sx,sy,CTS-1-sx,CTS-1-sy);if(edge<2){g.fill(0);s.fill(1);Object.assign(q,ctShape(c,sx,sy,[]));for(let i=0;i<q.Z.length;i++)q.Z[i]=CTH;q.wz=CTH;return q}
  const flat=[];
  g.fill(G.PAVE);const road=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g[I(x,y)]=G.PATH};road(2,0,5,95);road(0,2,95,5);
  const fix=(x,y,v)=>{o[I(x,y)]=v;s[I(x,y)]=1},an=ctAnchors(c).sb[sx+','+sy],id=`C${c}${sx}_${sy}_`,TL=v=>1+(v%3);
  /* avenue furniture: lamps and trees along the kerb */
  for(let i=10;i<94;i+=7)for(const f of[(a,b)=>[a,b],(a,b)=>[b,a]]){const lamp=(i/7|0)%2;for(const k of[1,6]){const[x,y]=f(k,i+(k===6?3:0));if(lamp)fix(x,y,7);else if(r()<T.tree*1.4)fix(x,y,TL(r.int(0,2)))}}
  /* where nothing may be built */
  const keep=ctSkyKeep(c,sx,sy);let pl=null;
  const rv=an?null:ctRiver(c,sx,sy);if(rv)for(let y=0;y<CSB;y++)for(let x=Math.max(0,Math.floor(rv.L[y]-rv.h-1));x<Math.min(CSB,rv.L[y]+rv.h+1);x++){const i=I(x,y),d=Math.abs(x+.5-rv.L[y]);if(d>=rv.h)continue;o[i]=0;if(g[i]===G.PATH||y>=47&&y<=49){s[i]=0;if(g[i]!==G.PATH)g[i]=G.PATH}else{g[i]=0;s[i]=1}}
  if(an){pl={x0:32,y0:40,x1:72,y1:64};keep.push(pl);flat.push({x0:30,y0:32,x1:74,y1:66,cx:52,cy:52,r:22,wet:1})}
  const canal=!an&&!rv&&!ctFixed(c,sx,sy)&&T.canal&&r()<T.canal?r.int(40,56):-1;if(canal>0){for(let y=canal;y<canal+5;y++)for(let x=15;x<88;x++){g[I(x,y)]=0;s[I(x,y)]=1}keep.push({x0:8,y0:canal-1,x1:95,y1:canal+5});flat.push({x0:14,y0:canal-1,x1:88,y1:canal+6,cx:50,cy:canal,r:7.5,wet:1});for(const x0 of[r.int(24,34),r.int(58,70)])for(let y=canal;y<canal+5;y++)for(let x=x0;x<x0+4;x++){g[I(x,y)]=G.PATH;s[I(x,y)]=0}}
  const park=!an&&!rv&&!ctFixed(c,sx,sy)&&(T.park?r()<.62:r()<.05);if(park){keep.push({x0:12,y0:12,x1:91,y1:91});ctPark(q,r,I,fix,T,flat)}
  const wetAt=(x,y,w,h)=>{if(!rv)return false;for(let j=Math.max(0,y-1);j<=Math.min(CSB,y+h+1);j++)if(rv.L[j]>x-rv.h-3&&rv.L[j]<x+w+rv.h+3)return true;return false},hit=(x,y,w,h)=>wetAt(x,y,w,h)||keep.some(k=>x+w>k.x0-1&&x<=k.x1+1&&y+h>k.y0-1&&y<=k.y1+1);
  /* rows of buildings, each with a street in front. The gaps between them never quite line up */
  const kinds=[];for(const k in T.k)for(let i=0;i<T.k[k];i++)kinds.push(k);const put=(k,x,y,x_={})=>{const K=CK[k]||BUILD[k],b={id:id+B.length,x,y,w:K.w,h:K.h,dx:x+((K.w-1)>>1),dy:y+K.h-1,town:c,city:c,...x_};
      if(CK[k]){const f=x_.f||r.int(K.f[0],K.f[1])+(K.f[1]>4?Math.round(r()*(K.f[1]>8?7:3)*Math.exp(-((sx-70)**2+(sy-70)**2)/160)):K.f[1]<4&&k!=='wh'&&r()<.35?1:0);Object.assign(b,{k:K.r,g:k,f,v:r.int(0,3),t:d.type,H:1.2+f*1.15})}else b.k=k;for(let j=0;j<K.h;j++)for(let i=0;i<K.w;i++){s[I(x+i,y+j)]=1;o[I(x+i,y+j)]=0}B.push(b);return b};
  if(an){ctPlaza(q,r,I,fix,put,an,c,T);}
  {const F=!an&&ctFixed(c,sx,sy);if(F)for(const[k,x,y]of F(rv&&rv.L)){const K=BUILD[k];for(let j=y-1;j<y+K.h+5;j++)for(let i=x-1;i<=x+K.w;i++){const q=I(i,j);if(g[q]&&!s[q])g[q]=G.PAVE}put(k,x,y,{fixed:1});keep.push({x0:x-1,y0:y-1,x1:x+K.w,y1:y+K.h+5})}}
  const st=Math.max(3,T.pitch-6);
  for(let y=9;y<90;){const row0=B.length;let x=8+(r()<.25?1:0),tallest=4;const cr=[];for(let i=0;i<T.cross;i++)cr.push(r.int(14+i*80/T.cross|0,(i+1)*80/T.cross|0));
    while(x<94){const c0=cr.find(v=>v>=x-1&&v<=x+1);if(c0!=null){cr.splice(cr.indexOf(c0),1);x+=4;continue}
      const pick=r.pick(kinds),K=CK[pick],svc=r()<.028?CT_SVC[r.int(0,6)]:null,w=svc?BUILD[svc].w:K.w,h=svc?BUILD[svc].h:K.h;if(x+w>95||y+h>93){x+=2;if(x+3>95||y+4>93)break;if(CK.rw.w+x<95&&y+4<93&&T.k.rw&&!hit(x,y,3,4)){put('rw',x,y);x+=3}continue}
      if(hit(x,y,w,h+1)){x++;continue}
      put(svc||pick,x,y);tallest=Math.max(tallest,h);x+=w;if(T.yard&&r()<.6){for(let j=0;j<2;j++)for(let i=0;i<w;i++){const X=x-w+i,Y=y+h+j;if(X<95&&Y<94&&X!==x-w+((w-1)>>1)&&!hit(X,Y,1,1)&&!s[I(X,Y)])g[I(X,Y)]=G.MEADOW}}
      if(r()<T.gap*.45)x+=r.int(1,T.yard?3:2)}
    y+=Math.max(5,tallest)+st}
  Object.assign(q,ctShape(c,sx,sy,flat));if(rv)q.wz=CTH;ctSkyLay(c,sx,sy,q,I);
  /* no building may stand on the step of another */
  for(const b of B){const i=I(b.dx,Math.min(95,b.dy+1));if(!(q.dt&&q.dt[i]===2)){s[i]=0;o[i]=0}if(g[i]===G.MEADOW)g[i]=G.PATH}
  /* back streets: trees, lamps, benches, bins */
  for(let k=0;k<70;k++){const x=r.int(9,94),y=r.int(9,94);if(s[I(x,y)]||g[I(x,y)]===G.PATH||hit(x,y,1,1))continue;const side=(s[I(x,y-1)]?1:0)+(s[Math.min(n-1,I(x,y+1))]?1:0)+(s[I(x-1,y)]?1:0)+(s[Math.min(n-1,I(x+1,y))]?1:0);if(side!==1||B.some(b=>Math.abs(b.dx-x)<2&&y-b.dy>0&&y-b.dy<3))continue;/* never close a passage */
    let run=0;for(const[a,b_]of[[1,0],[0,1]]){let w=0;for(const z of[-1,1])for(let e=1;e<4;e++){const X=x+a*e*z,Y=y+b_*e*z;if(X<0||Y<0||X>95||Y>95||s[I(X,Y)])break;w++}if(w<3)run++}if(run)continue;
    if(r()<T.tree)fix(x,y,TL(r.int(0,2)));else if(r()<.4)fix(x,y,7);else if(r()<.4)fix(x,y,8)}
  /* a door that nobody could get to is no door at all: that plot becomes a yard */
  {const see=new Uint8Array(n),Q=[I(3,3)];see[Q[0]]=1;for(let k=0;k<Q.length;k++){const i=Q[k],x=i%CSB,y=(i/CSB)|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=I(X,Y);if(X<0||Y<0||X>95||Y>95||see[j]||s[j])continue;see[j]=1;Q.push(j)}}
    for(let k=B.length-1;k>=0;k--){const b=B[k];if(see[I(b.dx,Math.min(95,b.dy+1))])continue;for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++){s[I(b.x+i,b.y+j)]=0;g[I(b.x+i,b.y+j)]=G.MEADOW}B.splice(k,1)}}
  ctSkyFolk(c,sx,sy,q,r,d,id);
  rrPut(c,sx,sy,an,q,I);
  /* somebody to meet */
  const free=()=>{for(let k=0;k<30;k++){const x=r.int(1,94),y=r.int(1,94);if(!s[I(x,y)]&&g[I(x,y)]!==0&&!B.some(b=>Math.abs(b.dx-x)<2&&y>b.dy&&y<b.dy+3))return[x,y]}return null},nn=Math.round(T.npc*(an?3.4:2.3));
  for(let i=0;i<nn;i++){const p=free();if(!p)continue;const L=ctLines(r,d,c);N.push({id:id+'n'+i,x:p[0],y:p[1],dir:r.int(0,3),n:ctFolk(r),lines:L[0],more:L.slice(1),look:'ct'+r.int(0,63),wander:1,town:c})}
  if(r()<.55){const p=free();if(p){const lv=ctLv(c,sx,sy);N.push({id:id+'t',x:p[0],y:p[1],dir:r.int(0,3),trainer:1,n:r.pick(['Street Battler','Bike Courier','Night Porter','Roof Runner','Off-duty Clerk','Busker','Tram Driver','Pigeon Keeper'])+' '+ctFolk(r).split(' ')[0],lv,size:lv<8?1:lv<16?2:3,hyb:lv>=13,sw:lv>=11,look:r.int(0,7),town:c})}}
  if(r()<.5){const p=free();if(p)It.push({id:id+'i',x:p[0],y:p[1],...r.pick([{it:'coins',n:r.int(2,12)*10},{it:'ring',n:2},{it:'tonic',n:1},{it:'revive',n:1},{it:'gring',n:1},{it:'berry',n:2}].filter(z=>z.it==='coins'||ITEMS[z.it]))})}
  /* a street sign on the corner */
  {const A=ctAnchors(c).o,gx=sx*CSB,gy=sy*CSB,L=Object.values(A).map(a=>({a,d:Math.hypot(a.x-gx,a.y-gy)})).sort((a,b)=>a.d-b.d).slice(0,3),way=a=>{const x=a.x-gx,y=a.y-gy;return Math.abs(x)>Math.abs(y)*2?x>0?'east':'west':Math.abs(y)>Math.abs(x)*2?y>0?'south':'north':(y>0?'south':'north')+(x>0?'-east':'-west')};
    const nm=ctStreet(c,sx,0),nm2=ctStreet(c,sy,1);if(!s[I(7,7)]){s[I(7,7)]=1;Si.push({x:7,y:7,lines:[`${nm}, at ${nm2}. ${d.n}.`,L.map(({a,d})=>d<60?`${a.n}: you are here`:`${a.n}: ${Math.round(d/CSB)||1} block${Math.round(d/CSB)>1?'s':''} ${way(a)}`).join('. ')+'.']});D.push({k:'sign',x:7,y:7,w:1,h:1})}}
  return q;
}
const ctStreet=(c,i,way)=>{const r=ctR(c,'st',i,way);return i===(CTG/CSB)?(way?'Gate Street':'Grand Avenue'):`${r.pick(CT_A)} ${way?r.pick(['Street','Lane','Row','Passage','Hill']):r.pick(['Avenue','Road','Way','Parade','Walk'])}`};
const ctLv=(c,sx,sy)=>{const b=(W.towns.find(t=>t.id===c)||{lv:10}).lv,d=Math.hypot(sx-CTS/2,sy-CTS/2)/70;return clamp(Math.round(b+d*18),4,50)};
/* grass, water, a path that wanders, and tall grass with something in it */
function ctPark(q,r,I,fix,T,flat){
  const{g,o,s,t}=q;for(let y=12;y<92;y++)for(let x=12;x<92;x++)g[I(x,y)]=G.MEADOW;const px=r.int(30,64),py=r.int(28,60),rx=r.int(7,13),ry=r.int(5,9);flat.push({x0:px-rx-1,y0:py-ry-1,x1:px+rx+2,y1:py+ry+2,cx:px,cy:py,r:8,wet:1});
  for(let y=12;y<92;y++)for(let x=12;x<92;x++){const e=((x-px)/rx)**2+((y-py)/ry)**2;if(e<1){g[I(x,y)]=0;s[I(x,y)]=1}}
  const line=(x0,y0,x1,y1)=>{let x=x0,y=y0;for(let k=0;k<260&&(x!==x1||y!==y1);k++){for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(x+a<92&&y+b<92&&g[I(x+a,y+b)]){g[I(x+a,y+b)]=G.PATH;t[I(x+a,y+b)]=0}if(r()<Math.abs(x1-x)/(Math.abs(x1-x)+Math.abs(y1-y)))x+=Math.sign(x1-x);else y+=Math.sign(y1-y)}};
  for(let y=13;y<91;y++)for(let x=13;x<91;x++){const i=I(x,y);if(g[i]!==G.MEADOW)continue;const v=h2(x>>3,y>>3,q.d.dx*7+q.d.dy);if(v>.62&&h2(x,y,3)>.12)t[i]=1;else if(h2(x,y,9)<.055)fix(x,y,1+(h2(x,y,4)*3|0));else if(h2(x,y,9)<.075)o[i]=5}
  line(12,20,91,r.int(60,90));line(r.int(16,30),12,r.int(50,80),91);line(12,88,91,14);
}
/* an open square with something worth meeting at in the middle, and doors along the top */
function ctPlaza(q,r,I,fix,put,an,c,T){
  const{g,s,D,B}=q;for(let y=40;y<=64;y++)for(let x=32;x<=72;x++){g[I(x,y)]=((x+y)%9===0||x===32||x===72||y===40||y===64)?G.PATH:G.PAVE}
  if(an==='park'||an==='university'||an==='museum'||an==='cemetery')for(let y=43;y<=62;y++)for(let x=34;x<=70;x++)if((x<46||x>58)&&y!==52&&y!==53)g[I(x,y)]=G.MEADOW;
  if(an==='docks'||an==='canal'){for(let y=58;y<=64;y++)for(let x=32;x<=72;x++)if(x<50||x>53){g[I(x,y)]=0;s[I(x,y)]=1}}
  const dec=(k,x,y,w,h)=>{D.push({k,x,y,w,h});for(let j=0;j<h;j++)for(let i=0;i<w;i++)s[I(x+i,y+j)]=1};dec('ct_'+an,50,44,5,4);
  /* services and venues, all along the north side */
  const L=[];if(an==='gate')L.push('rest','shop','smith');if(an==='station')L.push('station','rest','shop');if(an==='market')L.push('shop','smith','factory');if(an==='plaza')L.push('rest','fusion','ranch');if(an==='casino')L.push('arcade');if(an==='clinic')L.push('rest');if(an==='foundry')L.push('factory','smith');if(an==='school')L.push('ranch');
  for(const v of ctVen(c))if(v.near===an)L.push(v.k||'v_'+v.id);let x=33;for(const k of L){const K=BUILD[k];if(!K||x+K.w>72)continue;const y=40-K.h;for(let j=-1;j<=K.h;j++)for(let i=-1;i<=K.w;i++)g[I(x+i,y+j)]=G.PAVE;put(k,x,y,{an});x+=K.w+1}
  for(const[a,b]of[[36,46],[36,58],[68,46],[68,58],[46,42],[58,42]])if(!s[I(a,b)]&&g[I(a,b)])fix(a,b,7);for(const[a,b]of[[40,50],[64,50],[40,56],[63,56]])if(!s[I(a,b)]&&g[I(a,b)])dec('bench',a,b,2,1);
  for(let a=34;a<=70;a+=6)for(const b of[42,62])if(a!==52&&!s[I(a,b)]&&g[I(a,b)]&&!(b===42&&B.some(q=>Math.abs(q.dx-a)<2)))fix(a,b,b===42?8:1+r.int(0,2));for(const[a,b]of[[44,46],[61,46],[44,54],[61,54],[38,52],[66,52]])if(!s[I(a,b)]&&g[I(a,b)])fix(a,b,8);
  if(an==='market')for(let i=0;i<5;i++)dec('stall',34+i*8-(i>2?-2:0),60,3,2);if(an==='cemetery')for(let i=0;i<18;i++){const a=35+(i%6)*2+(i%6>2?20:0),b=44+(i/6|0)*5;if(!s[I(a,b)])dec('ct_grave',a,b,1,1)}
  if(an==='gate')dec('ct_arch',47,62,1,1),dec('ct_arch',57,62,1,1);
}

/* ---------- the people on the street ---------- */
{const r=makeRng('ctlooks');for(let i=0;i<64;i++){const age=r(),fem=r.chance(.5)?1:0;LOOKS['ct'+i]=MT_LOOK({shirt:r.pick(['#c94f4f','#3f7fb8','#4f9a62','#d9a13c','#7a5aa8','#2f3b4f','#e8e0cc','#b0603a','#5a8a8a','#c86a9a','#6a6a72','#8fae4a']),skin:r.pick(['#f3cfae','#e0a478','#c98d62','#a8714a','#8a5a3a','#6a4229','#f6dcc4']),hair:age>.78?r.pick(['#d8d4cc','#a8a49c']):r.pick(['#2a1a16','#4a2a1a','#7a4a26','#c8a050','#1a1420','#a83a2a','#5a5a62']),hat:r.chance(.24)?r.pick(['#2f3b4f','#7a2a2a','#d9a13c','#3a5a3a','#4a4a52']):null,pants:r.pick(['#2c3044','#4a3a2a','#3a3a40','#5a5a6a','#6a4a3a']),bag:r.pick(['#5a4a3a','#7a3a2a','#3a4a5a']),long:fem&&r.chance(.6)?1:0,beard:!fem&&age>.4&&r.chance(.35)?1:0,p:{age,fem,kid:0}})}}
const CT_FN=['Ada','Bram','Cora','Dev','Edda','Fitz','Greta','Hugo','Ivo','June','Kit','Lena','Milo','Nadia','Oren','Petra','Quentin','Rosa','Sami','Tilda','Uma','Victor','Willa','Xan','Yara','Zeb','Anya','Bodo','Clem','Dot','Esme','Finn','Gwen','Hal','Iris','Jonah','Kaya','Lorna','Moss','Nell'],CT_LN=['Pike','Marsh','Tull','Vickers','Bright','Odum','Lacey','Crumb','Starling','Hobb','Quist','Farrow','Mudge','Penny','Rusk','Selwyn','Tansley','Umber','Wick','Yarrow','Ibarra','Okoro','Lindqvist','Moreau','Haddad','Szabo'];
const ctFolk=r=>r.pick(CT_FN)+' '+r.pick(CT_LN);
const CT_SAY={any:['I have lived here all my life and I have been to nine streets.','You are looking up. That is how we know.','Left, left, right, and then you will be lost, but nearer.','There are two hundred districts. I have fallen out with four of them.','My sister lives on the other side of the city. We write.','If you hear a bell, that is the tram. If you hear two bells, that is an apology.','I moved here for the quiet. I was very badly advised.','Nobody has ever seen the whole of it. One man tried. He sends a card at new year.','Read the signs on the corners. They were put up by somebody who got lost and took it personally.','Cabs are quicker. Cabs know things.'],
downtown:['Eleven lifts in that building, and they all smell of the same man.','I work on the nineteenth floor. I have never been told what we do.','The windows up there are cleaned by a monster called Desmond. He waves.'],oldtown:['That street is older than the city. The city grew round it and was very polite.','My house leans on her house. Her house leans on the church. We do not ask what the church leans on.','There used to be a well. People used to say good night to it.'],neon:['It is always ten past one in the morning here. The clocks gave up.','That sign has been flickering for six years. It is spelling something. We are on the fourth letter.','I came for the noodles. That was a Tuesday. I do not know which.'],
terrace:['Forty-one identical doors. My husband has been home to six of them.','She scrubs her step every day. I scrub mine every day and a half. It keeps her sharp.','We share a wall. I know all of his songs.'],suburb:['We have a hedge. They have a hedge. It has become a whole thing.','It is quiet out here. You can hear people thinking about their lawns.','A wild one had kittens in our shed. They are not kittens. We are calling them kittens.'],works:['The night shift says the big furnace talks. The day shift says it has nothing to say.','I make the small part. He makes the other small part. Nobody has met the person who makes the big part.','Mind your feet. Mind all of your feet, if you have brought that one.'],
docks:['The tide brings in crates with no names on. We put them in the shed with the other ones.','A ferryman used to stand just there and not look at the water. Thirty years. We never asked.','It smells better when the wind changes. It has not changed.'],canals:['Every bridge has a troll. Ours does the crossword.','If you drop something in, say so out loud. Somebody downstream will catch it.','I see the lights in the water. Then I look up, and there are not as many lights.'],estate:['Fourteen floors, one lift, and a goose. Do not get in with the goose.','You can see the dome from the roof. My lad used to like it. Now he keeps his curtains shut.','We all came down when the power went. It was the best night we ever had.'],
campus:['I am studying dreams. I have not slept in three days. It is going very well.','There is a book missing from the library, and seven people have looked for it.','My thesis is that monsters are ideas. My professor went very quiet, and gave me a biscuit.'],gothic:['The bells ring seven. There are eight bells.','Somebody leaves flowers on the one with no name. They are always wet, even when it has not rained.','I like it here. Nobody is in a hurry.'],parkland:['Keep to the path. The grass is lovely. The grass is also occupied.','I feed the ducks. Lately something has been feeding the ducks before me.','That pond has no bottom. The council have asked us to stop saying so.']};
const CT_DARK=['The street lamps went out on our road. All but the one outside my window.','I counted the houses in my row. Then I counted them again.','They all lie down facing the same way now. Every one. Go and look.','Do not take the stairs down. They have added some.','My little one asked who the tall man was. I said, what tall man? She said, never mind.','I dreamed of a door. Everybody at work dreamed of a door.','I have stopped putting the bins out. Something puts them back.'];
const ctLines=(r,d,c)=>{const a=r.shuffle([...CT_SAY[d.type],...CT_SAY.any]);return[[a[0]],[a[1]],[a[2]]]};

/* ---------- outsides ---------- */
/* walls in shade still catch the sky */
function ctSky2(g){for(let i=0;i<g.n.length;i+=3)if(Math.abs(g.n[i+1])<.35&&g.n[i+2]<.5){const x=g.n[i],z=g.n[i+2],y=z<-.3?.6:.34,l=Math.hypot(x,y,z);g.n[i]=x/l;g.n[i+1]=y/l;g.n[i+2]=z/l}}
const ctGeos={};
function ctGeo(b){
  const k=b.g+b.f+b.v+b.t;if(ctGeos[k])return ctGeos[k];const T=CT_T[b.t],K=CK[b.g],g=new Geo(),w=K.w,D=K.h-.12,r=makeRng('ctg'+k),wall=mulc(mixc(T.wall[b.v],[r(),r(),r()],.07),b.t==='neon'?1:.84),trim=mulc(wall,.72),fh=1.15,F=b.f,z0=.25,H=.2+F*fh+.35,dx=(w-1)>>1,lit=()=>r()<.42?-2:0;g.at(0,0,0);
  const face=(s,u0,y,uw,h,cell,col,o={})=>{const e=.02;if(s===0)g.quad([u0,y,D+e],[u0+uw,y,D+e],[u0+uw,y+h,D+e],[u0,y+h,D+e],cell,col,{n:[0,.3,.95],...o});else if(s===1)g.quad([u0+uw,y,z0-e],[u0,y,z0-e],[u0,y+h,z0-e],[u0+uw,y+h,z0-e],cell,col,{n:[0,.3,-.95],...o});else if(s===2)g.quad([w-.1+e,y,u0+uw],[w-.1+e,y,u0],[w-.1+e,y+h,u0],[w-.1+e,y+h,u0+uw],cell,col,{n:[.95,.3,0],...o});else g.quad([.1-e,y,u0],[.1-e,y,u0+uw],[.1-e,y+h,u0+uw],[.1-e,y+h,u0],cell,col,{n:[-.95,.3,0],...o})};
  const tower=b.g==='tl'||b.g==='tm'||b.g==='ts',cell=tower?b.v%2?'metal':'plaster':b.g==='rw'||b.g==='bl'||b.g==='wh'||b.g==='ft'?b.v%3?'brick':'plaster':b.g==='ch'?'brick':'plaster',step=tower?3:1.5;
  g.box(.1,-6,z0,w-.1,.02,D,'rock',[.58,.55,.58],{back:1,step:4});if(CT_ODD[b.g]){CT_ODD[b.g](g,{b,w,D,z0,H,F,fh,wall,trim,cell,T,r,face,lit,dx});ctSky2(g);return ctGeos[k]=g.build()}
  g.box(.1,0,z0,w-.1,H,D,cell,wall,{back:1,step});g.box(.02,0,z0-.06,w-.02,.18,D+.08,'pave',mulc(trim,1.1),{back:1,step:3});
  const strip=tower&&b.v===1;for(let f=0;f<F;f++){const y=.42+f*fh;for(const s of[0,1,2,3]){const L=s<2?w-.2:D-z0,o=s<2?.1:z0,n=Math.max(1,Math.floor((L-.3)/(strip?1.6:1.05))),sp=L/n;for(let i=0;i<n;i++){const u=o+sp*i+sp*(strip?.04:.2),uw=sp*(strip?.92:.6);if(f===0&&s===0&&u+uw>dx-.15&&u<dx+1.15)continue;if(f===0&&b.g==='rs'&&s===0)continue;face(s,u,y,uw,fh*(strip?.62:.6),'window',s===1?[.7,.74,.86]:WHITE,{s:lit()})}
      if(!strip&&f&&tower&&f%4===0)face(s,o,y-.2,L,.09,'white',trim)}}
  /* door */
  const dc=r.pick([[.66,.3,.26],[.26,.42,.58],[.3,.48,.36],[.56,.4,.3],[.5,.34,.54]]);face(0,dx+.04,.05,.92,1.25,'door',dc);g.box(dx-.12,1.34,D,dx+1.12,1.46,D+.42,'plaster',trim,{back:1});
  if(tower||b.g==='bl'){g.box(dx-.5,1.5,D-.02,dx+1.5,1.62,D+.7,'metal',mulc(trim,.9),{back:1});for(const s of[dx-.42,dx+1.42])g.limb([s,0,D+.62],[s,1.5,D+.62],.05,.05,'metal',STEEL,{n:5})
    g.box(.04,H,z0-.08,w-.04,H+.22,D+.08,'plaster',trim,{back:1,step:4});const q=b.v;if(q===0){g.box(w*.3,H+.2,z0+.8,w*.7,H+1.3,D-1,cell,trim,{back:1});g.limb([w/2,H+1.3,D/2],[w/2,H+4.4,D/2],.06,.02,'metal',STEEL,{n:4});g.ellipsoid(w/2,H+4.5,D/2,.1,.1,.1,'white',[1,.2,.2],{seg:6,ring:4,s:-1})}
    else if(q===1){for(let i=0;i<3;i++)g.box(.5+i*.5,H+.2+i*.7,z0+.4+i*.4,w-.5-i*.5,H+.9+i*.7,D-.4-i*.4,cell,wall,{back:1});}
    else if(q===2){for(const[x,z]of[[w*.28,1.6],[w*.7,2.6]]){g.limb([x,H+.2,z],[x,H+.7,z],.05,.05,'metal',STEEL,{n:4});g.limb([x,H+.7,z],[x,H+1.7,z],.62,.62,'board',[.58,.4,.3],{n:9,cap:1});g.limb([x,H+1.7,z],[x,H+2.2,z],.7,0,'shingle',T.roof,{n:9})}}
    else{g.box(w*.2,H+.2,z0+.5,w*.45,H+.8,z0+1.4,'metal',[.6,.62,.68],{back:1});for(let i=0;i<4;i++)g.limb([w*.55+i*.5,H+.2,D-.8],[w*.55+i*.5,H+1.1,D-.8],.03,.03,'metal',STEEL,{n:4});g.limb([w*.5,H+1.05,D-.8],[w*.55+1.7,H+1.05,D-.8],.02,.02,'metal',STEEL,{n:3});for(let i=0;i<3;i++)g.quad([w*.58+i*.5,H+.5,D-.8],[w*.58+i*.5+.34,H+.5,D-.8],[w*.58+i*.5+.34,H+1.03,D-.8],[w*.58+i*.5,H+1.03,D-.8],'fabric',[[.95,.95,.9],[.8,.4,.4],[.4,.6,.8]][i],{n:[0,.3,.9]})}
    if(b.g==='bl')for(let f=1;f<F;f++)for(let i=0;i<3;i++){const x=.5+i*2.2;if(r()<.5)continue;const y=.2+f*fh;g.box(x,y,D,x+1.3,y+.07,D+.42,'pave',[.8,.77,.75],{back:1});g.box(x,y+.07,D+.38,x+1.3,y+.4,D+.42,'metal',[.34,.36,.46],{back:1})}}
  const gable=(H0,c,over=.12,rise=1)=>{const m=(z0+D)/2;g.quad([-over+.1,H0,D+over],[w-.1+over,H0,D+over],[w-.1+over,H0+rise,m],[-over+.1,H0+rise,m],'shingle',c,{n:[0,.8,.6]});g.quad([w-.1+over,H0,z0-over],[-over+.1,H0,z0-over],[-over+.1,H0+rise,m],[w-.1+over,H0+rise,m],'shingle',mulc(c,.9),{n:[0,.8,-.6]});for(const s of[.1,w-.1])g.tri([s,H0,z0],[s,H0,D],[s,H0+rise,m],cell,mulc(wall,.92),{n:[s<1?-.95:.95,.2,0]})};
  if(b.g==='rw'||b.g==='hs'){gable(H-.02,T.roof,.12,b.g==='hs'?1.5:1.05);g.box(w-1,H,1,w-.6,H+1.5,1.4,'brick',[.6,.4,.36],{back:1});if(b.g==='hs'){g.box(dx-.5,1.4,D,dx+1.5,1.5,D+.8,'shingle',T.roof,{back:1})}}
  if(b.g==='rs'){g.box(.2,.3,D,w-.2,.42,D+.06,'board',trim);for(const x of[.25,dx+1.2]){const e=x<1?dx-.15:w-.25;if(e-x>.3)face(0,x,.45,e-x,.86,'window',WHITE,{s:-2})}const c=r.pick([[.86,.3,.3],[.25,.52,.75],[.3,.62,.42],[.92,.68,.24]]);for(let i=0;i<w*2-1;i++)g.quad([.25+i*.5,1.5,D+.85],[.75+i*.5,1.5,D+.85],[.75+i*.5,1.86,D+.02],[.25+i*.5,1.86,D+.02],'white',i%2?[.96,.94,.9]:c,{n:[0,.8,.55]});g.box(.04,H,z0-.04,w-.04,H+.3,D+.06,'plaster',trim,{back:1});
    if(T.sign){const nc=r.pick([[1.2,.3,.6],[.3,1.1,1.2],[1.2,.9,.3],[.5,1.2,.5]]);g.box(w-.5,1.9,D,w-.4,H-.2,D+.7,'metal',[.14,.12,.2],{back:1});for(let i=0;i<Math.floor((H-2.4)/.6);i++)for(const s of[-1,1])g.box(w-.45+s*.06-.02,2.05+i*.6,D+.14,w-.45+s*.06+.02,2.45+i*.6,D+.56,'white',nc,{s:-1})}}
  if(b.g==='mk'){for(let f=0;f<F;f++){const y=.2+(f+1)*fh+.1,e=.5-f*.06;g.quad([-e,y,D+e],[w+e,y,D+e],[w-.4,y+.5,D-.4],[.4,y+.5,D-.4],'shingle',T.roof,{n:[0,.8,.6]});g.quad([w+e,y,z0-e],[-e,y,z0-e],[.4,y+.5,z0+.4],[w-.4,y+.5,z0+.4],'shingle',T.roof,{n:[0,.8,-.6]});g.quad([w+e,y,D+e],[w+e,y,z0-e],[w-.4,y+.5,z0+.4],[w-.4,y+.5,D-.4],'shingle',T.roof,{n:[.6,.8,0]});g.quad([-e,y,z0-e],[-e,y,D+e],[.4,y+.5,D-.4],[.4,y+.5,z0+.4],'shingle',T.roof,{n:[-.6,.8,0]});for(const x of[-e+.1,w+e-.1])g.ellipsoid(x,y-.28,D+e-.1,.13,.18,.13,'white',f%2?[1.2,.7,.2]:[1.2,.28,.2],{seg:7,ring:4,s:-1})}}
  if(b.g==='wh'||b.g==='ft'){const n=Math.round(w/2);for(let i=0;i<n;i++){const a=.1+i*(w-.2)/n,e=a+(w-.2)/n;g.quad([a,H,D],[e,H+1,D],[e,H+1,z0],[a,H,z0],'metal',T.roof,{n:[-.5,.85,0]});g.quad([e,H,D],[e,H,z0],[e,H+1,z0],[e,H+1,D],'window',WHITE,{n:[.95,.3,0]});g.tri([a,H,D],[e,H,D],[e,H+1,D],cell,wall,{n:[0,.2,.95]});g.tri([e,H,z0],[a,H,z0],[e,H+1,z0],cell,wall,{n:[0,.2,-.95]})}
    if(b.g==='wh')g.quad([w-2.9,.05,D+.03],[w-.5,.05,D+.03],[w-.5,1.7,D+.03],[w-2.9,1.7,D+.03],'metal',mulc(dc,1.1),{n:[0,.3,.95]});else for(const x of[w-1.2,w-2.6]){g.limb([x,H,1.4],[x,H+5.2,1.4],.44,.3,'brick',[.72,.46,.4],{n:9});g.limb([x,H+4.6,1.4],[x,H+4.9,1.4],.36,.36,'white',[.9,.86,.8],{n:9})}}
  if(b.g==='ch'){gable(H-.02,T.roof,.14,2.4);const x=dx+.5;g.box(x-.9,0,D-.6,x+.9,H+2.6,D+.02,'brick',mulc(wall,1.05),{back:1,step:1.5});g.limb([x,H+2.6,D-.3],[x,H+6.2,D-.3],1.25,0,'shingle',T.roof,{n:4,tw:.785});g.limb([x,H+1.7,D+.02],[x,H+1.7,D+.08],.46,.46,'white',[.8,.6,1],{n:10,cap:1,s:-2});g.quad([x-.5,.05,D+.05],[x+.5,.05,D+.05],[x+.5,1.5,D+.05],[x-.5,1.5,D+.05],'door',[.4,.28,.24],{n:[0,.3,.95]})}
  ctSky2(g);
  return ctGeos[k]=g.build();
}
/* the monuments: each of the twenty-four squares can be told from the others across a roof */
const ctMon=(f)=>(g,i)=>f(g),CT_RK=[.66,.62,.68];
Object.assign(DECOR,{
  ct_grave(g){SG_PROP.grave(Object.assign(Object.create(g),{at(){return this}}))},
  ct_arch(g){g.box(-.5,0,-.5,.5,5,.5,'rock',CT_RK,{back:1});g.ellipsoid(0,5.4,0,.6,.6,.6,'rock',CT_RK,{seg:8,ring:5})},
  ct_gate(g){for(const x of[-2,2])g.box(x-.5,0,-.7,x+.5,6,.7,'rock',CT_RK,{back:1});g.box(-2.7,6,-.8,2.7,7.4,.8,'rock',mulc(CT_RK,1.1),{back:1});g.limb([0,6.7,.8],[0,6.7,.9],.55,.55,'white',[1,.95,.8],{n:12,cap:1,s:-2});g.limb([0,7.4,0],[0,10,0],.9,0,'shingle',[.6,.3,.26],{n:4,tw:.785})},
  ct_plaza(g){for(const[r,y,h]of[[2.4,0,.4],[1.5,.4,.8]])g.limb([0,y,0],[0,y+h,0],r,r*.96,'pave',[.86,.84,.86],{n:14,cap:1});g.limb([0,1.2,0],[0,3.2,0],.4,.3,'pave',[.9,.88,.86],{n:8});propStatue_(g,3.2)},
  ct_market(g){g.limb([0,0,0],[0,3.4,0],.12,.1,'board',[.6,.4,.3],{n:6});for(let i=0;i<10;i++){const a=i*.628,b=a+.628;g.tri([0,4.3,0],[Math.sin(a)*2.4,3.1,Math.cos(a)*2],[Math.sin(b)*2.4,3.1,Math.cos(b)*2],'fabric',i%2?[.96,.94,.9]:[.86,.34,.3],{n:[Math.sin(a)*.5,.8,Math.cos(a)*.5]})}for(let i=0;i<5;i++)g.box(-1.6+i*.7,0,-.4,-1.1+i*.7,.6,.5,'board',[.8,.6,.36],{back:1})},
  ct_station(g){g.box(-.6,0,-.6,.6,5.6,.6,'brick',[.8,.5,.42],{back:1});for(const[x,z,n]of[[0,.62,[0,.2,.95]],[0,-.62,[0,.2,-.95]]])g.limb([x,4.7,z*.98],[x,4.7,z*1.06],.5,.5,'white',[1,.98,.9],{n:12,cap:1,s:-2});g.limb([0,5.6,0],[0,7.2,0],.95,0,'shingle',[.2,.42,.6],{n:4,tw:.785})},
  ct_park(g){g.limb([0,0,0],[0,.5,0],2.3,2.3,'pave',[.9,.88,.86],{n:8,cap:1});for(let i=0;i<8;i++){const a=i*.785;g.limb([Math.sin(a)*2,.5,Math.cos(a)*1.8],[Math.sin(a)*2,2.6,Math.cos(a)*1.8],.07,.07,'metal',[.94,.92,.9],{n:5})}g.limb([0,2.6,0],[0,4,0],2.6,0,'shingle',[.3,.55,.44],{n:8})},
  ct_docks(g){g.limb([0,0,0],[0,.6,0],1.2,1,'rock',CT_RK,{n:8,cap:1});g.limb([-.2,.6,0],[.6,6,0],.16,.12,'metal',[.86,.6,.2],{n:6});g.limb([.6,6,0],[-3,7.4,0],.12,.07,'metal',[.86,.6,.2],{n:5});g.limb([-2.8,7.3,0],[-2.8,3,0],.02,.02,'metal',STEEL,{n:3});g.box(-3.3,2.2,-.4,-2.3,3,.4,'board',[.7,.5,.34],{back:1})},
  ct_theatre(g){for(const s of[-1,1]){g.ellipsoid(s*.9,2.4,0,.75,.95,.3,'white',s<0?[.98,.95,.86]:[.3,.24,.34],{seg:10,ring:7});for(const e of[-1,1])g.ellipsoid(s*.9+e*.26,2.6,.26,.12,.09,.08,'white',s<0?[.1,.08,.1]:[1,.9,.7],{seg:6,ring:4});g.limb([s*.9,0,0],[s*.9,1.5,0],.14,.1,'metal',[.8,.66,.3],{n:6})}g.limb([0,0,0],[0,.4,0],2,1.9,'pave',[.6,.2,.26],{n:12,cap:1})},
  ct_school(g){g.limb([0,0,0],[0,4.4,0],.08,.05,'metal',STEEL,{n:5});g.quad([0,3.4,0],[1.7,3.4,.1],[1.7,4.3,.1],[0,4.3,0],'fabric',[.9,.4,.3],{n:[0,.3,.9]});g.box(-1.6,0,-.2,-.6,1.1,.2,'board',[.5,.36,.26],{back:1});g.quad([-1.5,.2,.22],[-.7,.2,.22],[-.7,1,.22],[-1.5,1,.22],'white',[.16,.3,.24],{n:[0,.2,1]})},
  ct_clinic(g){g.box(-.45,0,-.45,.45,4.4,.45,'plaster',WHITE,{back:1});for(const s of[-1,1])g.box(-1.3,2.7,s*.46-.02,1.3,3.5,s*.46+.02,'white',[.25,.8,.66],{back:1,s:-1});g.box(-.4,1.9,.46,.4,4.3,.5,'white',[.25,.8,.66],{s:-1})},
  ct_foundry(g){g.limb([0,0,0],[0,1,0],1.6,1.3,'brick',[.6,.42,.36],{n:9,cap:1});g.box(-1.1,1,-.6,1.1,1.8,.6,'metal',[.34,.34,.4],{back:1});g.limb([1.1,1.5,0],[2,1.6,0],.3,.05,'metal',[.34,.34,.4],{n:6});g.limb([-1.4,1.9,0],[.6,3.6,0],.1,.1,'board',[.6,.42,.28],{n:5});g.box(.2,3.2,-.4,1.1,3.9,.4,'metal',[.5,.5,.56],{back:1})},
  ct_shrine(g){for(const x of[-1.3,1.3])g.limb([x,0,.6],[x,3.2,.6],.16,.14,'board',[.8,.24,.2],{n:7});g.box(-1.9,3.1,.4,1.9,3.36,.8,'board',[.8,.24,.2],{back:1});g.box(-1.5,2.5,.5,1.5,2.68,.7,'board',[.8,.24,.2],{back:1});g.box(-.5,0,-1,.5,1.3,-.2,'board',[.5,.36,.3],{back:1});g.limb([0,1.3,-.6],[0,2,-.6],.9,0,'shingle',[.3,.3,.36],{n:4,tw:.785});for(let i=0;i<4;i++)SG_PROP_wax(g,-.6+i*.4,-.05)},
  ct_tower(g){for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])g.limb([a*1.9,0,b*1.7],[a*.3,15,b*.3],.16,.08,'metal',[.78,.36,.3],{n:4});for(let i=0;i<9;i++){const y=1+i*1.6,k=1.9-(y/15)*1.6;for(const[a,b,c,d]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])g.limb([a*k,y,b*k*.9],[c*(k-.17),y+1.6,d*(k-.17)*.9],.05,.05,'metal',[.84,.8,.78],{n:3})}g.limb([0,15,0],[0,21,0],.1,.02,'metal',STEEL,{n:4});g.ellipsoid(0,21,0,.24,.24,.24,'white',[1.2,.2,.2],{seg:7,ring:5,s:-1});g.limb([0,14.4,0],[0,15,0],.9,.9,'metal',[.9,.86,.84],{n:10,cap:1})},
  ct_cemetery(g){g.box(-1,0,-1,1,2.4,1,'rock',CT_RK,{back:1});g.limb([0,2.4,0],[0,3.6,0],1.5,0,'rock',mulc(CT_RK,.8),{n:4,tw:.785});g.quad([-.45,0,1.02],[.45,0,1.02],[.45,1.7,1.02],[-.45,1.7,1.02],'door',[.3,.28,.34],{n:[0,.2,1]})},
  ct_oldtown(g){g.limb([0,0,0],[0,.9,0],1.1,1.1,'rock',CT_RK,{n:10});g.limb([0,.2,0],[0,.5,0],.95,.95,'white',[.05,.08,.14],{n:10,cap:1});for(const x of[-1,1])g.limb([x,.8,0],[x,2.6,0],.09,.09,'board',[.5,.36,.26],{n:5});g.limb([0,2.5,0],[0,3.5,0],1.7,0,'shingle',[.6,.32,.26],{n:4,tw:.785})},
  ct_university(g){g.limb([0,0,0],[0,1,0],1.2,1,'pave',[.86,.8,.72],{n:8,cap:1});propStatue_(g,1);g.box(-2.2,0,-.3,-1.4,.7,.3,'board',[.5,.34,.26],{back:1})},
  ct_casino(g){for(let i=0;i<3;i++){const y=.6+i*1.5;g.box(-.75+i*.1,y-.6,-.7,.75+i*.1,y+.8,.7,'white',[[.95,.95,.92],[.9,.3,.34],[.95,.95,.92]][i],{back:1});for(let k=0;k<=i*2;k++)g.ellipsoid(-.3+(k%2)*.6,y-.2+(k>>1)*.4,.74,.12,.12,.04,'white',i===1?WHITE:[.1,.08,.12],{seg:7,ring:4})}},
  ct_rooftops(g){for(const x of[-2.2,2.2])g.limb([x,0,0],[x,3.4,0],.1,.07,'board',[.55,.4,.3],{n:5});for(const y of[2.4,3.2]){g.limb([-2.2,y,0],[2.2,y,0],.02,.02,'metal',STEEL,{n:3});for(let i=0;i<6;i++)g.quad([-1.9+i*.65,y-.7,.02],[-1.4+i*.65,y-.7,.02],[-1.4+i*.65,y,.02],[-1.9+i*.65,y,.02],'fabric',[[.95,.95,.9],[.8,.36,.4],[.36,.56,.8],[.9,.8,.4]][(i+(y>3))%4],{n:[0,.3,.95]})}},
  ct_canal(g){for(const x of[-1.8,1.8]){g.box(x-.3,0,-.4,x+.3,2.4,.4,'board',[.42,.3,.24],{back:1})}for(let i=0;i<4;i++)g.box(-1.6,.3+i*.5,-.08,1.6,.6+i*.5,.08,'board',[.5,.38,.28],{back:1});g.limb([-1.8,2.3,0],[2.6,2.6,.4],.1,.08,'board',[.9,.9,.86],{n:5})},
  ct_library(g){for(let i=0;i<5;i++)g.box(-1.5+(i%2)*.24,i*.62,-1,1.3+(i%2)*.24,.56+i*.62,.9,'board',[[.7,.28,.26],[.26,.42,.6],[.84,.68,.34],[.32,.52,.38],[.5,.36,.56]][i],{back:1});g.box(-.9,3.1,-.6,.9,3.3,.7,'white',[.96,.94,.86],{back:1})},
  ct_museum(g){g.box(-2,0,-.9,2,.7,.9,'pave',[.86,.84,.86],{back:1});for(let i=0;i<7;i++){const x=-1.7+i*.56;g.limb([x,.9,-.5],[x+.1,2.3-Math.abs(i-3)*.2,0],.08,.06,'bark',[.95,.9,.8],{n:5});g.limb([x+.1,2.3-Math.abs(i-3)*.2,0],[x,.9,.5],.06,.05,'bark',[.95,.9,.8],{n:5})}g.ellipsoid(2,2.2,0,.6,.45,.4,'bark',[.95,.9,.8],{seg:8,ring:5});for(const s of[-1,1])g.limb([2.2,2.5,s*.2],[2.7,3.2,s*.5],.12,0,'bark',[.9,.84,.7],{n:5})},
  ct_bathhouse(g){g.limb([0,0,0],[0,.8,0],1.9,1.8,'rock',[.5,.5,.56],{n:12});g.limb([0,.4,0],[0,.66,0],1.7,1.7,'white',[.5,.8,.84],{n:12,cap:1});for(let i=0;i<6;i++){const a=i*1.047;g.ellipsoid(Math.sin(a)*1.9,.5,Math.cos(a)*1.7,.5,.42,.5,'rock',CT_RK,{seg:7,ring:4})}g.limb([0,.6,0],[0,3,0],.2,.14,'board',[.6,.42,.3],{n:6});g.quad([-.9,2,.12],[.9,2,.12],[.9,3,.12],[-.9,3,.12],'fabric',[.3,.42,.66],{n:[0,.2,1]})},
  ct_garage(g){for(let k=0;k<4;k++)for(let i=0;i<10;i++){const a=i*.628,b=a+.628;g.limb([Math.sin(a)*.8,.24+k*.46,Math.cos(a)*.8],[Math.sin(b)*.8,.24+k*.46,Math.cos(b)*.8],.24,.24,'metal',[.16,.16,.2],{n:6})}g.box(-.2,2,-.2,.2,4.2,.2,'metal',STEEL,{back:1});g.ellipsoid(0,4.4,0,.6,.6,.2,'metal',[.86,.6,.2],{seg:8,ring:5})},
  ct_radio(g){g.limb([0,0,0],[0,17,0],.2,.06,'metal',[.86,.84,.86],{n:5});for(let i=0;i<4;i++){const a=i*1.57+.785;g.limb([Math.sin(a)*2.4,0,Math.cos(a)*2],[0,13,0],.025,.025,'metal',STEEL,{n:3})}for(let i=0;i<4;i++)g.ellipsoid(0,5+i*4,0,.16,.16,.16,'white',[1.2,.2,.2],{seg:6,ring:4,s:-1});g.ellipsoid(.6,9,.4,.8,.8,.3,'metal',[.9,.9,.94],{seg:9,ring:5})},
  ct_undercity(g){g.box(-1.6,0,-1.2,-1.3,1.1,1.4,'metal',[.3,.44,.4],{back:1});g.box(1.3,0,-1.2,1.6,1.1,1.4,'metal',[.3,.44,.4],{back:1});g.quad([-1.3,.03,1.3],[1.3,.03,1.3],[1.3,.03,-1.2],[-1.3,.03,-1.2],'white',[.03,.02,.04],{n:[0,1,0]});for(const x of[-1.45,1.45])g.limb([x,1,1.3],[x,3.6,1.3],.07,.07,'metal',[.3,.44,.4],{n:5});g.box(-1.6,3.3,1.2,1.6,3.8,1.4,'white',[.2,.5,.44],{back:1,s:-1})}
});
function propStatue_(g,y){g.limb([0,y,0],[0,y+.2,0],.6,.6,'pave',[.8,.78,.8],{n:8,cap:1});const c=[.52,.62,.58];g.limb([0,y+.2,0],[0,y+1.7,0],.34,.24,'metal',c,{n:7});g.ellipsoid(0,y+2,0,.26,.3,.26,'metal',c,{seg:8,ring:6});g.limb([.2,y+1.5,0],[.9,y+2.3,.2],.1,.08,'metal',c,{n:5});g.ellipsoid(.95,y+2.4,.2,.2,.2,.2,'metal',[.9,.74,.3],{seg:7,ring:5})}
function SG_PROP_wax(g,x,z){g.limb([x,0,z],[x,.24,z],.05,.045,'white',[.94,.9,.8],{n:6,cap:1});g.ellipsoid(x,.32,z,.03,.07,.03,'white',[1.3,.8,.3],{seg:5,ring:3,s:-1})}

/* ---------- the window ---------- */
const CTB={};
function ctArrays(){if(CTB.g)return;const N=WW*WH;for(const k of['g','o','s','t','b','z'])CTB[k]=new Uint8Array(N);CTB.h=new Float32Array((WW+1)*(WH+1));CTB.dt=new Uint8Array(N);CTB.dd=new Uint8Array(N);CTB.dk=new Float32Array(N);CTB.wz=[];CTB.dist=new Int16Array(N);CTB.ld=new Uint8Array(N);CTB.px=new Uint8Array(N*4)}
/* put the superblocks under the window together. ox and oy are always whole superblocks */
function ctFill(){
  ctArrays();const{g,o,s,t,b,dist,h,ld}=CTB,c=CT.c,CW=CT.CW,B=[],D=[],N=[],It=[],Si=[],X0=CT.ox/CSB,Y0=CT.oy/CSB,{dt,dd,dk}=CTB,HW=WW+1;dt.fill(0);CTB.wz=[];
  for(let sy=0;sy*CSB<WH;sy++)for(let sx=0;sx*CSB<WW;sx++){const q=ctBlock(c,X0+sx,Y0+sy),bx=sx*CSB,by=sy*CSB,w=Math.min(CSB,WW-bx);
    for(let y=0;y<CSB&&by+y<WH;y++){const i=(by+y)*WW+bx,j=y*CSB,e=j+w;g.set(q.g.subarray(j,e),i);o.set(q.o.subarray(j,e),i);s.set(q.s.subarray(j,e),i);t.set(q.t.subarray(j,e),i);b.fill(q.bio,i,i+w);if(q.dt){dt.set(q.dt.subarray(j,e),i);dd.set(q.dd.subarray(j,e),i);dk.set(q.dk.subarray(j,e),i)}}
    for(let y=0;y<=CSB&&by+y<=WH;y++){const j=y*(CSB+1);h.set(q.Z.subarray(j,j+Math.min(CSB+1,WW+1-bx)),(by+y)*HW+bx)}CTB.wz[sy*8+sx]=q.wz;
    const mv=(L,out)=>{for(const a of L){const x=a.x+bx,y=a.y+by;if(x+(a.w||1)>=WW||y+(a.h||1)>=WH)continue;const n={...a,x,y};if(a.dx!=null){n.dx=a.dx+bx;n.dy=a.dy+by}out.push(n)}};mv(q.B,B);mv(q.D,D);mv(q.It,It);mv(q.Si,Si);
    for(const a of q.N){const x=a.x+bx,y=a.y+by;if(x<WW-1&&y<WH-1)N.push({...a,x,y,hx:x,hy:y})}}
  for(let i=0;i<g.length;i++){const wet=!g[i];dist[i]=wet||s[i]&&!o[i]?-1:20;ld[i]=wet?(i>WW&&i<g.length-WW&&(g[i-1]||g[i+1]||g[i-WW]||g[i+WW])?1:3):0}
  /* where there is water the ground drops away under it */
  for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(!g[y*WW+x]){const z=CTB.wz[((y/CSB)|0)*8+((x/CSB)|0)]-1.55;for(const k of[y*HW+x,y*HW+x+1,(y+1)*HW+x,(y+1)*HW+x+1])if(h[k]>z)h[k]=z}
  const hz=(x,y)=>{x=clamp(x,0,WW-.01);y=clamp(y,0,WH-.01);const a=x|0,e=y|0,u=x-a,v=y-e;return(h[e*HW+a]*(1-u)+h[e*HW+a+1]*u)*(1-v)+(h[(e+1)*HW+a]*(1-u)+h[(e+1)*HW+a+1]*u)*v};for(const q of B)q.by=Math.max(hz(q.dx+.1,q.dy+1.2),hz(q.dx+.9,q.dy+1.2));for(const q of D)q.by=hz(q.x+q.w/2,q.y+q.h/2);
  for(const n of N)if(!n.up)s[n.y*WW+n.x]=1;
  const grid=new Map(),into=(k,q)=>{const i=Math.floor(q.y/CS)*1000+Math.floor(q.x/CS);let e=grid.get(i);if(!e)grid.set(i,e={decor:[],buildings:[],nests:[]});e[k].push(q)},none={decor:[],buildings:[],nests:[]};D.forEach((d,i)=>{d.i=i;into('decor',d)});for(const q of B)into('buildings',q);
  const IB=CT.IW.buildings;B.find=f=>{for(const q of B)if(f(q))return q;return IB.find(f)};
  Object.assign(CW,{ground:g,obj:o,solid:s,tall:t,bio:b,hgt:h,dist,buildings:B,decor:D,npcs:N,items:It,signs:Si,nests:[],marks:[],glades:[],spars:[],nb:null,gone:[],cell:(x,y)=>grid.get(y*1000+x)||none});
  if(typeof thinOut==='function')thinOut();ctMapDraw();
}
function ctWorld(c){
  const IW=CT.IW,t=IW.towns.find(q=>q.id===c),CW=Object.create(IW);CT.CW=CW;ctArrays();CTB.z.fill(0);
  const town={...t,n:t.n,x:0,y:0,hw:9999,hh:9999,h:CTH,city:1,id:c};
  Object.assign(CW,{league:null,lava:CTB.z,high:CTB.z,deck:CTB.z,questNight:[],questGlint:null,questWant:null,townAt:()=>town,mark:()=>null,start:{x:-1,y:-1},ctTown:town,
    biome:(x,y)=>BIO_KEYS[CTB.b[clamp(y|0,0,WH-1)*WW+clamp(x|0,0,WW-1)]],lvAt:(x,y)=>ctLv(c,(x+CT.ox)/CSB,(y+CT.oy)/CSB)});return CW;
}
/* going in and coming out */
CT.enter=(c,at='gate',gx,gy)=>{
  if(!isCity(c))return false;if(room)closeRoom(false);if(!CT.on)CT.IW=W;CT.back=CT.on?CT.back:{x:S.x,y:S.y};W=CT.IW;const A=CT.at(c,at)||CT.at(c,'gate');if(gx==null){gx=A.x;gy=A.y+5}
  CT.c=c;CT.on=true;ctWorld(c);ctCentre(gx,gy);W=CT.CW;ctFill();let x=gx-CT.ox,y=gy-CT.oy;[x,y]=ctFree(x,y);ctStand(x,y);ctSeen();S.visited[c]=1;hud();return true;
};
CT.go=(gx,gy)=>{ctCentre(gx,gy);ctFill();const[x,y]=ctFree(gx-CT.ox,gy-CT.oy);ctStand(x,y);ctSeen();hud()};
const ctCentre=(gx,gy)=>{const m=(v,w)=>clamp(Math.round((v-w/2)/CSB)*CSB,0,CTN-Math.ceil(w/CSB)*CSB);CT.ox=m(gx,WW);CT.oy=m(gy,WH)};
function ctFree(x,y){x=clamp(Math.round(x),3,WW-4);y=clamp(Math.round(y),3,WH-4);for(let r=0;r<40;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const X=x+a,Y=y+b;if(X>2&&Y>2&&X<WW-3&&Y<WH-3&&!CTB.s[Y*WW+X]&&CTB.g[Y*WW+X])return[X,Y]}return[x,y]}
function ctStand(x,y){riding=false;S.x=x;S.y=y;Object.assign(P,{fx:x,fy:y,t:1,path:[]});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};after=null;ctCars.length=0;CTC.n=0;W.nb=null;resetWilds();CT.up=0;CT.wasUp=0;camY=heightAt_(x,y);openWorldScene();birds=[]}
CT.leave=(x,y)=>{if(!CT.on)return;if(room)closeRoom(false);const c=CT.c,t=CT.IW.towns.find(q=>q.id===c),b=CT.IW.buildings.find(b=>b.town===c&&b.k==='rest');W=CT.IW;CT.on=false;CT.c=null;ctCars.length=0;ctCarOff();for(const o of birds||[])worldScene.remove(o.o);birds=null;if(x==null){x=b.dx;y=b.dy+2;if(W.solid[W.I(x,y)])y=b.dy+1}
  riding=false;S.x=x;S.y=y;Object.assign(P,{fx:x,fy:y,t:1,path:[]});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};after=null;W.nb=null;S.ct&&(S.ct.in=0);resetWilds();camY=heightAt_(x,y);openWorldScene();hud();save()};
/* the window slides when you come near its edge. Everything on screen moves by the same whole number of chunks, so nothing is built twice */
const CT_NEAR=136;
function ctSlide(){
  let dx=0,dy=0;const want=(v,w)=>v<CT_NEAR||v>w-CT_NEAR?Math.round((v-w/2)/CSB)*CSB:0;dx=want(S.x,WW);dy=want(S.y,WH);dx=clamp(CT.ox+dx,0,CTN-Math.ceil(WW/CSB)*CSB)-CT.ox;dy=clamp(CT.oy+dy,0,CTN-Math.ceil(WH/CSB)*CSB)-CT.oy;if(!dx&&!dy)return false;
  const was=new Map(CT.CW.npcs.filter(n=>Math.abs(n.x-S.x)<60&&Math.abs(n.y-S.y)<60).map(n=>[n.id,n]));CT.ox+=dx;CT.oy+=dy;ctFill();const sh=(o,xs,ys)=>{for(const k of xs)if(typeof o[k]==='number')o[k]-=dx;for(const k of ys)if(typeof o[k]==='number')o[k]-=dy};
  sh(S,['x'],['y']);sh(P,['fx','sx'],['fy','sy']);if(P.trail)sh(P.trail,['x','fx','ox'],['y','fy','oy']);P.path=P.path.map(i=>{const x=i%WW-dx,y=((i/WW)|0)-dy;return x>0&&y>0&&x<WW&&y<WH?y*WW+x:-1});if(P.path.includes(-1))P.path=[];after=null;
  /* people who were near stay exactly where they had got to */
  CT.CW.npcs.forEach((n,i)=>{const q=was.get(n.id);if(q){if(!n.up)CTB.s[n.y*WW+n.x]=0;sh(q,['x','fx','sx','hx'],['y','fy','sy','hy']);CT.CW.npcs[i]=q;if(!q.up)CTB.s[q.y*WW+q.x]=1}});
  for(const r of roam)sh(r,['x','fx','sx','tx','hx'],['y','fy','sy','ty','hy']);for(const n of nests)sh(n,['x'],['y']);for(const q of ctCars)sh(q,['x'],['z']);
  const keep=[...chunkMesh.values()];chunkMesh.clear();for(const q of keep){q.x-=dx/CS;q.y-=dy/CS;q.g.position.x-=dx;q.g.position.z-=dy;q.g.updateMatrixWorld(true);if(q.x>=0&&q.y>=0)chunkMesh.set(q.y*1000+q.x,q);else dropChunk(q)}
  for(const l of[glow,emo])for(const q of l.list||[]){q.x-=dx;q.z-=dy}cam3.position.x-=dx;cam3.position.z-=dy;W.nb=null;ctFar();fogAt=-1;return true;
}

/* ---------- drawing it ---------- */
{const o=landOpen;landOpen=()=>{if(!CT.on)return o();worldScene.add(seaMesh,worldSky);if(typeof sea!=='undefined')sea.visible=false;ctFar()}}
/* what is too far off to build properly: plain blocks with lit windows, up to where the fog closes */
const ctBox=new THREE.BoxGeometry(1,1,1);
function ctFar(){
  castLand();const N=WW*WH,{px,g,o,s,ld}=CTB;LD=ld;
  if(U.uMap.value)U.uMap.value.dispose();const T=new THREE.DataTexture(px,WW,WH,THREE.RGBAFormat);T.magFilter=T.minFilter=THREE.LinearFilter;T.needsUpdate=true;U.uMap.value=T;U.uWorld.value.set(WW,WH);
  if(far.g){worldScene.remove(far.g);far.g.traverse(m=>{if(m.geometry)m.geometry.dispose()})}const grp=far.g=new THREE.Group();worldScene.add(grp);
  const P_=[],Nn=[],ix=[],ST=8;for(let y=0;y<=WH;y+=ST)for(let x=0;x<=WW;x+=ST){const i=Math.min(WH-1,y)*WW+Math.min(WW-1,x);P_.push(x,g[i]?CTB.h[Math.min(WH,y)*(WW+1)+Math.min(WW,x)]-.35:CTB.h[Math.min(WH,y)*(WW+1)+Math.min(WW,x)]-.6,y);Nn.push(0,1,0)}const nx=WW/ST+1;for(let y=0;y<WH/ST;y++)for(let x=0;x<WW/ST;x++){const a=y*nx+x;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1)}
  {const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));G_.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));G_.setIndex(ix);const m=new THREE.Mesh(G_,farMat);m.renderOrder=-3;grp.add(m)}
  const G2=new Geo();for(const b of CT.CW.buildings){if(Math.abs(b.x-S.x)>250||Math.abs(b.y-S.y)>250)continue;const c=b.g?CT_T[b.t].wall[b.v]:[.9,.82,.72],r=b.g?CT_T[b.t].roof:[.8,.4,.36],H=(b.H||2.8)+3,w=b.w-.5,d=b.h-.7;G2.at(b.x+.25,b.by-3,b.y+.35);
    G2.quad([0,0,d],[w,0,d],[w,H,d],[0,H,d],'white',c,{n:[0,.3,.95]});G2.quad([w,0,0],[0,0,0],[0,H,0],[w,H,0],'white',c,{n:[0,.3,-.95]});G2.quad([w,0,d],[w,0,0],[w,H,0],[w,H,d],'white',c,{n:[.95,.3,0]});G2.quad([0,0,0],[0,0,d],[0,H,d],[0,H,0],'white',c,{n:[-.95,.3,0]});G2.quad([0,H,d],[w,H,d],[w,H,0],[0,H,0],'white',r,{n:[0,1,0]});
    if(H>6)for(let k=0;k<Math.min(9,H/2);k++){const u=h2(b.x+CT.ox+k,b.y+CT.oy,k)*(w-.7),y=4+h2(b.x+CT.ox,b.y+CT.oy+k,k+9)*(H-5);G2.quad([u,y,d+.03],[u+.6,y,d+.03],[u+.6,y+.55,d+.03],[u,y+.55,d+.03],'white',[1,.86,.52],{s:-2,n:[0,.3,.95]})}}
  ctSkyFar(G2);if(G2.p.length){const m=new THREE.Mesh(G2.build(),ctFarMat());grp.add(m)}
}
/* the far blocks step aside for the real ones */
let ctFM=null;function ctFarMat(){if(ctFM)return ctFM;const m=ctFM=plainMat.clone();for(const k in U)if(m.uniforms[k])m.uniforms[k]=U[k];m.uniforms.map=plainMat.uniforms.map;m.uniforms.uNear=U.uNear;m.vertexShader='uniform vec4 uNear;varying vec2 vNr;\n'+m.vertexShader.replace(/\}\s*$/,'vNr=(modelMatrix*vec4(position,1.)).xz-uNear.xy;}');m.fragmentShader=m.fragmentShader.replace(/void main\(\)\s*\{/,'varying vec2 vNr;uniform vec4 uNear;void main(){if(length(vNr)<uNear.z-1.)discard;');return m}
const ctShow=[];
{const o=buildChunk;buildChunk=(cx,cy)=>CT.on?ctChunk(cx,cy):o(cx,cy)}
function ctChunk(cx,cy){
  const grp=new THREE.Group(),p=new Geo(),cell=W.cell(cx,cy),own=landGround(cx,cy),w=new Geo();p.at(0,0,0);w.at(0,0,0);w.map=(c,u,v)=>[u,v];if(own)grp.add(own);const lv=turned(),bl=[],sg=new Geo(),HW=WW+1,Q=(a,e)=>CTB.h[e*HW+a],lay=(x,y,x0,y0,x1,y1,c)=>{/* paint that lies on the slope of its tile */const z=(a,e)=>{const u=a-x,v=e-y;return(Q(x,y)*(1-u)+Q(x+1,y)*u)*(1-v)+(Q(x,y+1)*(1-u)+Q(x+1,y+1)*u)*v+.025};p.quad([x0,z(x0,y1),y1],[x1,z(x1,y1),y1],[x1,z(x1,y0),y0],[x0,z(x0,y0),y0],'white',c,{n:[0,1,0]})};sg.at(0,0,0);sg.map=(c,u,v)=>[u,v];
  for(let y=cy*CS;y<Math.min(WH,(cy+1)*CS);y++)for(let x=cx*CS;x<Math.min(WW,(cx+1)*CS);x++){
    const i=y*WW+x,t=W.ground[i],o=W.obj[i],b=BIO_KEYS[W.bio[i]],gx=x+CT.ox,gy=y+CT.oy,ux=gx%CSB,uy=gy%CSB;
    if(!t){const wy=CTB.wz[((y/CSB)|0)*8+((x/CSB)|0)]-.58;w.quad([x,wy,y+1],[x+1,wy,y+1],[x+1,wy,y],[x,wy,y],'x',[1.02,1.02,1.05],{n:[0,1,0],uv:[(x&1)/2,(y&1)/2,(x&1)/2+.5,(y&1)/2+.5]});
      /* a stone edge wherever land meets it */
      p.at(0,0,0);for(const[a,c,A,B,n]of[[0,1,[x,y+1],[x+1,y+1],[0,.2,-1]],[0,-1,[x+1,y],[x,y],[0,.2,1]],[1,0,[x+1,y+1],[x+1,y],[-1,.2,0]],[-1,0,[x,y],[x,y+1],[1,.2,0]]])if(W.inb(x+a,y+c)&&W.ground[W.I(x+a,y+c)]){p.quad([A[0],wy-1,A[1]],[B[0],wy-1,B[1]],[B[0],wy+.72,B[1]],[A[0],wy+.72,A[1]],'rock',[.6,.57,.62],{n})}continue}
    /* paint on the avenues: a dashed middle, and bars where people cross */
    const vx=ux>=2&&ux<=5,vy=uy>=2&&uy<=5;if(vx&&uy>8&&ux===3&&uy%4<2){p.at(0,0,0);lay(x,y,x+.86,y,x+1,y+1,[.92,.86,.62])}if(vy&&ux>8&&uy===3&&ux%4<2){p.at(0,0,0);lay(x,y,x,y+.86,x+1,y+1,[.92,.86,.62])}
    if(vx&&uy===7||vy&&ux===7){p.at(0,0,0);for(const e of[.12,.6]){if(vx&&uy===7)lay(x,y,x+e,y+.05,x+e+.28,y+.95,[.94,.93,.9]);else lay(x,y,x+.05,y+e,x+.95,y+e+.28,[.94,.93,.9])}}
    if(ux===6&&uy>7||ux===1&&uy>7){p.at(0,0,0);const X=ux===6?x:x+1;const k0=Q(X,y),k1=Q(X,y+1);p.quad([X-.07,k0+.1,y],[X-.07,k1+.1,y+1],[X+.07,k1+.1,y+1],[X+.07,k0+.1,y],'pave',[.84,.82,.84],{n:[0,1,0]});for(const e of[-1,1])p.quad([X+e*.07,k0-.1,y],[X+e*.07,k1-.1,y+1],[X+e*.07,k1+.1,y+1],[X+e*.07,k0+.1,y],'pave',[.7,.68,.7],{n:[e,.3,0]})}if(uy===6&&ux>7||uy===1&&ux>7){p.at(0,0,0);const Y=uy===6?y:y+1;const k0=Q(x,Y),k1=Q(x+1,Y);p.quad([x,k0+.1,Y+.07],[x+1,k1+.1,Y+.07],[x+1,k1+.1,Y-.07],[x,k0+.1,Y-.07],'pave',[.84,.82,.84],{n:[0,1,0]});for(const e of[-1,1])p.quad([x,k0-.1,Y+e*.07],[x+1,k1-.1,Y+e*.07],[x+1,k1+.1,Y+e*.07],[x,k0+.1,Y+e*.07],'pave',[.7,.68,.7],{n:[0,.3,e]})}
    if(o||W.tall[i]){const X=x+.5,Z=y+.5,j=h2(gx,gy,3),hy=heightAt(X,Z);if(o>=1&&o<=3){p.at(X,hy-.05,Z,.92+j*.3,j*6);propTree(p,b,o-1)}else if(o===7){p.at(X,hy,Z,1.35);propLamp(p)}else if(o===8){p.at(X,hy,Z);propPlanter(p)}else if(o===5){p.at(X,hy,Z,1,j*6);dressBloom(p,b)}else if(W.tall[i]){p.at(X,hy,Z);propGrass(p,'meadow',(x*7+y*3)&3)}}
    else if(t===G.PAVE&&!W.solid[i]&&h2(gx,gy,21)<.02)ctLitter(p,x+.5,y+.5,h2(gx,gy,22))}
  for(const d of cell.decor){if(!DECOR[d.k])continue;p.at(d.x+d.w/2,d.by,d.y+d.h/2);DECOR[d.k](p,d.i)}
  for(const b of cell.buildings){const m=b.g?new THREE.Mesh(ctGeo(b),worldMat):townBuilding(b);m.userData.shared=1;m.position.set(b.x,b.by,b.y);bl.push([b,m]);if(b.g)ctSigns(sg,p,b,b.by);else{p.at(b.x,b.by,b.y);p.box(.12,-5,.15,b.w-.12,.02,b.h-.12,'rock',[.6,.57,.6],{back:1,step:4})}}
  ctSkyDraw(p,cx,cy);if(sg.p.length)grp.add(new THREE.Mesh(sg.build(),CT_SG));
  if(p.p.length){const m=new THREE.Mesh(drain(p.build(),lv),worldMat),k=new THREE.Mesh(m.geometry,castProps);k.onBeforeRender=castTick;k.renderOrder=.5;k.userData.shared=k.userData.cast=1;grp.add(m,k);grp.userData.cast=[k]}if(w.p.length)grp.add(new THREE.Mesh(w.build(),waterMat));grp.userData.homes=[];
  for(const[b,m]of bl){const k=new THREE.Mesh(m.geometry,castMat);k.userData.shared=k.userData.cast=1;k.onBeforeRender=castTick;k.position.copy(m.position);k.renderOrder=.5;grp.add(m,k);(grp.userData.cast=grp.userData.cast||[]).push(k);grp.userData.homes.push({m,x0:b.x-.4,z0:b.y-.4,x1:b.x+b.w+.4,z1:b.y+b.h+.4,z:b.by,H:b.by+(b.H||3.3),gx:b.x+CT.ox,gy:b.y+CT.oy,b})}
  return grp;
}
function ctLitter(p,x,z,v){p.at(x,heightAt(x,z)+.01,z,1,v*6);if(v<.3){p.limb([0,0,0],[0,.5,0],.17,.2,'metal',[.28,.4,.36],{n:7,cap:1})}else if(v<.55)p.quad([-.2,.02,.15],[.2,.02,.15],[.2,.02,-.15],[-.2,.02,-.15],'white',[.92,.9,.84],{n:[0,1,0]});else if(v<.8){p.box(-.25,0,-.2,.2,.36,.2,'board',[.7,.52,.34],{back:1})}else p.quad([-.34,.015,.34],[.34,.015,.34],[.34,.015,-.34],[-.34,.015,-.34],'metal',[.4,.4,.46],{n:[0,1,0]})}
/* whatever stands between the camera and the player is taken away until it does not */
function ctXray(px,pz){
  const c=cam3.position,ax=c.x,ay=c.y,az=c.z,bx=px,by=ctY(px,pz,'me')+1,bz=pz;for(const q of chunkMesh.values())for(const h of q.g.userData.homes||[]){const x0=h.gx-CT.ox-.4,z0=h.gy-CT.oy-.4,x1=x0+h.b.w+.8,z1=z0+h.b.h+.6;let t0=0,t1=1,hit=true;
      for(const[a,b,lo,hi]of[[ax,bx,x0,x1],[az,bz,z0,z1],[ay,by,h.z-6,h.H]]){const d=b-a;if(Math.abs(d)<1e-6){if(a<lo||a>hi)hit=false;continue}let u=(lo-a)/d,v=(hi-a)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if(t0>t1)hit=false;h.m.visible=!hit}
}

/* ---------- traffic ---------- */
const ctCars=[],CTC={n:0,m:[]},CT_CAR=['cab','van','car','bus'];
function ctCarGeo(k,c){const g=new Geo();g.at(0,0,0);const L=k==='bus'?2.6:k==='van'?1.7:1.5,Hh=k==='bus'?2.1:k==='van'?1.7:.8,C=k==='cab'?[.98,.76,.16]:k==='bus'?[.82,.24,.22]:c;g.rbox?g.rbox(-.82,.28,-L,.82,Hh,L,.14,'metal',C,{step:2,k:1}):g.box(-.82,.28,-L,.82,Hh,L,'metal',C,{back:1});
  if(k==='car'||k==='cab'){g.box(-.7,.8,-.9,.7,1.38,.7,'window',WHITE,{back:1});g.box(-.72,1.36,-.92,.72,1.46,.72,'metal',C,{back:1});if(k==='cab')g.box(-.25,1.46,-.2,.25,1.66,.06,'white',[1.2,1,.5],{back:1,s:-1})}else for(const s of[-1,1])for(let i=0;i<(k==='bus'?5:1);i++)g.quad([s*.84,k==='bus'?1.1:.95,-L+.3+i*.95+(s>0?.7:0)],[s*.84,k==='bus'?1.1:.95,-L+.3+i*.95+(s>0?0:.7)],[s*.84,k==='bus'?1.8:1.5,-L+.3+i*.95+(s>0?0:.7)],[s*.84,k==='bus'?1.8:1.5,-L+.3+i*.95+(s>0?.7:0)],'window',WHITE,{n:[s,.2,0],s:-2});
  for(const s of[-1,1]){g.quad([s*.5-.18,.5,L+.02],[s*.5+.18,.5,L+.02],[s*.5+.18,.72,L+.02],[s*.5-.18,.72,L+.02],'white',[1.3,1.2,.8],{n:[0,.2,1],s:-1});g.quad([s*.5+.18,.5,-L-.02],[s*.5-.18,.5,-L-.02],[s*.5-.18,.72,-L-.02],[s*.5+.18,.72,-L-.02],'white',[1.2,.15,.1],{n:[0,.2,-1],s:-1});for(const z of[-L+.45,L-.45])g.limb([s*.86,.28,z],[s*.66,.28,z],.28,.28,'metal',[.12,.12,.15],{n:9,cap:1})}return g.build()}
const ctCarGeos=[];
const ctCarOff=()=>{for(const m of CTC.m)m.visible=false;if(ctTr.m)ctTr.m.visible=false;ctTr.x=-999};
/* they keep to the avenues, on the right, and they stop for anybody at all */
function ctTraffic(dt){
  const night=nightness()>.5,want=night?7:13,gx=P.fx+CT.ox,gy=P.fy+CT.oy;
  for(let i=ctCars.length-1;i>=0;i--){const q=ctCars[i];if(Math.hypot(q.x-P.fx,q.z-P.fy)>84)ctCars.splice(i,1)}
  if(ctCars.length<want&&Math.random()<dt*5){const v=Math.random()<.5,s=Math.random()<.5?1:-1,line=v?Math.round((gx-3.5)/CSB):Math.round((gy-3.5)/CSB),off=(Math.random()<.5||ctCars.length<3?1:-1)*(ctCars.length<4&&!CTC.n?20+Math.random()*30:52+Math.random()*24);CTC.n=1;const L=line*CSB+(v?(s>0?3:5):(s>0?5:3));
    const q={v,s,k:CT_CAR[Math.random()<.24?0:Math.random()<.2?3:Math.random()<.3?1:2],c:Math.random()*5|0,sp:0,x:v?L-CT.ox:P.fx+off,z:v?P.fy+off:L-CT.oy,max:7+Math.random()*3};const i=(q.z|0)*WW+(q.x|0);if(CTB.g[i]===G.PATH&&!ctCars.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<7))ctCars.push(q)}
  let k=0;for(const q of ctCars){let stop=0;const L=q.k==='bus'?2.8:1.8,ahead=(x,z,w=1.15)=>{const a=q.v?(z-q.z)*q.s:(x-q.x)*q.s,b=q.v?Math.abs(x-q.x):Math.abs(z-q.z);return b<w&&a>0&&a<L+1+q.sp*.42};
    if(ahead(P.fx+.5,P.fy+.5)||P.trail&&ahead(P.trail.fx+.5,P.trail.fy+.5))stop=1;for(const o of ctCars)if(o!==q&&ahead(o.x,o.z,1.3))stop=1;for(const n of nearBy().npcs)if(ahead(n.x+.5,n.y+.5))stop=1;
    q.sp=stop?Math.max(0,q.sp-dt*20):Math.min(q.max,q.sp+dt*5);if(stop===1&&q.sp<.1&&ahead(P.fx+.5,P.fy+.5)){q.w=(q.w||0)+dt;if(q.w>2.4){q.w=-3;snd('blip')}}
    if(q.v)q.z+=q.s*q.sp*dt;else q.x+=q.s*q.sp*dt;const m=ctCarMesh(k,q.k,q.c),y0=heightAt(q.x,q.z),y1=heightAt(q.x+(q.v?0:q.s),q.z+(q.v?q.s:0));m.position.set(q.x,y0+.02,q.z);m.rotation.set(-Math.atan2(y1-y0,1),q.v?(q.s>0?0:PI):(q.s>0?PI/2:-PI/2),0);if(nightness()>.2)glow.add({x:q.x+(q.v?0:q.s*L),y:y0+.6,z:q.z+(q.v?q.s*L:0),life:.05,max:.02,size:1.5,col:[.6,.55,.36]});k++}
  k=ctHighLife(dt,k);for(;k<CTC.m.length;k++)CTC.m[k].visible=false;
}
function ctCarMesh(k,kd,c){const gi=kd+c,geo=ctCarGeos[gi]||(ctCarGeos[gi]=ctCarGeo(kd,[[.7,.2,.22],[.2,.4,.66],[.86,.86,.88],[.24,.26,.3],[.3,.54,.42]][c]));let m=CTC.m[k];if(!m){m=CTC.m[k]=new THREE.Mesh(geo,worldMat);m.rotation.order='YXZ';worldScene.add(m)}if(!m.parent)worldScene.add(m);m.geometry=geo;m.visible=true;return m}
const ctCarAt=(x,y)=>ctCars.some(q=>{const L=q.k==='bus'?2.6:1.6,a=q.v?.95:L,b=q.v?L:.95;return x+1>q.x-a+.2&&x<q.x+a-.2&&y+1>q.z-b+.2&&y<q.z+b-.2});

/* ---------- each frame, each step ---------- */
{const o=drawWorld;drawWorld=(now,dt)=>{o(now,dt)};
 const lf=landFrame;landFrame=(px,pz,y,t,dt)=>{lf(px,pz,y,t,dt);if(CT.on){ctTraffic(dt);ctXray(px,pz)}}}
{const o=setMood;setMood=(b,k)=>o(CT.on&&!room&&S&&W&&W.bio?W.biome(S.x,S.y):b,k)}
const ctMark=()=>{const q=S.ct=S.ct||{};q.in=1;q.c=CT.c;q.gx=S.x+CT.ox;q.gy=S.y+CT.oy;q.bx=CT.back?CT.back.x:0;q.by=CT.back?CT.back.y:0};
let ctName='';
function ctSeen(){const d=CT.district(S.x+CT.ox,S.y+CT.oy),q=S.ct=S.ct&&typeof S.ct==='object'?S.ct:{};q.seen=q.seen||{};const L=q.seen[CT.c]=q.seen[CT.c]||{},i=d.dy*14+d.dx,A=ctAnchors(CT.c).sb[Math.floor((S.x+CT.ox)/CSB)+','+Math.floor((S.y+CT.oy)/CSB)];
  if(A){q.an=q.an||{};const M=q.an[CT.c]=q.an[CT.c]||{};if(!M[A]){M[A]=1;toast(`${CT_AN[A]}. It is on your map now: a cab will take you here.`,4200)}}
  if(!L[i]){L[i]=1;S.coins+=25;toast(`${d.n}. District ${Object.keys(L).length} of 196. A cab will take you back here.`,4600)}ctMark()}
/* names, fog, the little map */
{const o=fogSee;fogSee=(x,y,r)=>CT.on?0:o(x,y,r)}{const o=rlFlyer;rlFlyer=()=>CT.on?false:o()}
const ctMini=document.createElement('canvas'),ctClear=document.createElement('canvas');ctClear.width=ctClear.height=4;
function ctMapDraw(){const{g,o,s,t,b,px}=CTB,rc=CT_KIND.reduce((q,k)=>(q[k]=CT_T[k],q),{});const cols={};
  for(let sy=0;sy*CSB<WH;sy++)for(let sx=0;sx*CSB<WW;sx++){const q=ctBlock(CT.c,CT.ox/CSB+sx,CT.oy/CSB+sy),T=q.d.T,rd=T.road.map(v=>v*255|0);for(let y=sy*CSB;y<Math.min(WH,(sy+1)*CSB);y++)for(let x=sx*CSB;x<Math.min(WW,(sx+1)*CSB);x++){const i=y*WW+x,j=i*4,G_=g[i];let c;if(!G_)c=[52,110,170];else if(s[i]&&!o[i])c=[186,120,96];else if(o[i]>=1&&o[i]<=3)c=[64,120,66];else if(G_===G.PATH)c=rd;else if(G_===G.MEADOW)c=t[i]?[92,160,74]:[124,188,96];else c=[190,184,180];px[j]=c[0];px[j+1]=c[1];px[j+2]=c[2];px[j+3]=G_?0:CTB.ld[i]*32}}
  if(ctMini.width!==WW*MK){ctMini.width=WW*MK;ctMini.height=WH*MK}const q=document.createElement('canvas');q.width=WW;q.height=WH;const x=q.getContext('2d'),im=x.createImageData(WW,WH);im.data.set(px);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;x.putImageData(im,0,0);const y=ctMini.getContext('2d');y.imageSmoothingEnabled=false;y.drawImage(q,0,0,WW*MK,WH*MK)}
{const o=worldMap;worldMap=w=>CT.on&&w===CT.CW?ctMini:o(w)}{const o=fogMap;fogMap=()=>CT.on?ctClear:o()}
/* roads take the colour of the district */
{const o=landGround;landGround=(cx,cy)=>{if(!CT.on)return o(cx,cy);const T=ctBlock(CT.c,Math.floor((cx*CS+CT.ox)/CSB),Math.floor((cy*CS+CT.oy)/CSB)).d.T,a=_tc[G.PATH],b=_tc[G.PAVE];_tc[G.PATH]=T.road;_tc[G.PAVE]=mixc([.74,.72,.74],T.wall[1],.16);try{return o(cx,cy)}finally{if(a)_tc[G.PATH]=a;else delete _tc[G.PATH];if(b)_tc[G.PAVE]=b;else delete _tc[G.PAVE]}}}

/* ---------- the city map, and cabs ---------- */
const ctFare=(gx,gy)=>S.got.ctPass?0:Math.max(10,Math.round(Math.hypot(gx-S.x-CT.ox,gy-S.y-CT.oy)/60)*5);
function ctCab(gx,gy,n){const f=ctFare(gx,gy);if(f&&!pay(f))return;closePanel();snd('flee');wipe(()=>{CT.go(gx,gy);S.clock+=6;toast(`${n}. ${f?`The cab costs ${f} coins. `:''}${r1(['The driver told you about his knees.','You went over a canal, twice. It may have been the same canal.','The driver never once looked at the road.','A small worm was asleep on the back seat. You did not disturb it.'])}`,4600);save()})}
function ctMapPanel(){
  const cv=el('canvas',{id:'map',role:'img',ariaLabel:'Map of the city'}),info=el('div',{id:'mapinfo'}),c=CT.c,q=S.ct||{},L=(q.seen||{})[c]||{},M=(q.an||{})[c]||{},A=ctAnchors(c).o,CL={downtown:'#7f8fc0',oldtown:'#c98d5a',neon:'#8a4fc8',terrace:'#b06a56',suburb:'#8fc07a',works:'#8a7466',docks:'#4f8fb0',canals:'#6fc0c8',estate:'#8a8f98',campus:'#c8a85a',gothic:'#6a6480',parkland:'#4f9a55'};
  let w=960,h=520,z=.11,vx=S.x+CT.ox,vy=S.y+CT.oy,pick=null,drag=null;const X2=x=>(x-vx)*z+w/2,Y2=y=>(y-vy)*z+h/2;
  function paint(){const x=cv.getContext('2d'),D=CTD*CSB;z=clamp(z,Math.min(w,h)/CTN*.96,3);x.fillStyle='#1c4a72';x.fillRect(0,0,w,h);for(let j=0;j<14;j++)for(let i=0;i<14;i++){const d=ctDistrict(c,i,j),on=L[j*14+i],a=X2(i*D),b=Y2(j*D),s=D*z;if(a>w||b>h||a+s<0||b+s<0)continue;x.fillStyle=on?CL[d.type]:'#2a3050';x.fillRect(a+1,b+1,s-2,s-2);if(on&&z>.05){x.strokeStyle='rgba(20,16,40,.35)';x.lineWidth=1;for(let k=1;k<CTD;k++){x.beginPath();x.moveTo(a+k*CSB*z,b);x.lineTo(a+k*CSB*z,b+s);x.moveTo(a,b+k*CSB*z);x.lineTo(a+s,b+k*CSB*z);x.stroke()}}}
    {const p=ctPlan(c);if(p&&p.river){x.strokeStyle='#5db4e0';x.lineWidth=Math.max(2.5,p.half*2*z);x.beginPath();for(let y=0;y<=CTN;y+=60)x.lineTo(X2(p.river(y)),Y2(y));x.stroke()}}
    if(z>.2)x.drawImage(ctMini,X2(CT.ox),Y2(CT.oy),WW*z,WH*z);const text=(s,a,b,sz,c)=>{x.font=`600 ${sz}px "Chakra Petch","Arial Narrow",sans-serif`;x.textAlign='center';x.lineWidth=4;x.strokeStyle='#17102c';x.strokeText(s,a,b);x.fillStyle=c;x.fillText(s,a,b);x.textAlign='left'};
    if(z>.045)for(let j=0;j<14;j++)for(let i=0;i<14;i++)if(L[j*14+i]){const d=ctDistrict(c,i,j);text(d.n,X2((i+.5)*D),Y2((j+.5)*D),clamp(D*z*.075,9,18),'#fff')}
    for(const k in A)if(M[k]||A[k].known||k==='gate'){const a=X2(A[k].x),b=Y2(A[k].y);x.fillStyle='#17102c';x.fillRect(a-6,b-6,12,12);x.fillStyle=pick===A[k]?'#fff':'#ffcf2e';x.fillRect(a-4,b-4,8,8);if(z>.12)text(A[k].n,a,b-11,12,'#ffe9a8')}
    const a=X2(S.x+CT.ox),b=Y2(S.y+CT.oy);x.save();x.translate(a,b);x.rotate([PI/2,PI,0,-PI/2][S.dir]);for(const[k,c_]of[[14,'#17102c'],[12,'#fff'],[9,'#ff9a1f']]){x.fillStyle=c_;x.beginPath();x.moveTo(k,0);x.lineTo(-k*.75,-k*.8);x.lineTo(-k*.35,0);x.lineTo(-k*.75,k*.8);x.fill()}x.restore()}
  const tell=()=>{const n=Object.keys(L).length;if(!pick)return info.replaceChildren(el('b',`${n} of 196 districts seen`),'Click a square or a yellow mark. Cabs go anywhere that you have already walked to.');const f=ctFare(pick.x,pick.y),ok=pick.open;info.replaceChildren(el('b',pick.n),ok?`${pick.t?pick.t[0].toUpperCase()+pick.t.slice(1)+'. ':''}${(Math.hypot(pick.x-S.x-CT.ox,pick.y-S.y-CT.oy)/1000).toFixed(1)} km away.`:'Nobody you know has been there. It is a long walk.',...(ok?[el('button.sun',{onclick:()=>ctCab(pick.x,pick.y,pick.n)},f?`Take a cab, ${f} coins`:'Take a cab')]:[]))};
  const zoom=(k,a=w/2,b=h/2)=>{const gx=(a-w/2)/z+vx,gy=(b-h/2)/z+vy;z=clamp(z*k,Math.min(w,h)/CTN*.96,3);vx=gx-(a-w/2)/z;vy=gy-(b-h/2)/z;paint()},size=()=>{w=Math.max(320,cv.clientWidth|0);h=Math.max(240,Math.min(innerHeight-290,Math.round(w*.62)));cv.width=w;cv.height=h;cv.style.height=h+'px';paint()};
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.3:.77,e.offsetX,e.offsetY)},{passive:false});cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);drag={x:e.offsetX,y:e.offsetY,vx,vy,f:0}});cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y;drag.f=Math.max(drag.f,Math.hypot(dx,dy));vx=drag.vx-dx/z;vy=drag.vy-dy/z;paint()});
  cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.f>5)return;let b=null,bd=14;for(const k in A)if(M[k]||A[k].known||k==='gate'){const r=Math.hypot(X2(A[k].x)-e.offsetX,Y2(A[k].y)-e.offsetY);if(r<bd){bd=r;b=A[k]}}if(b){b.open=1;pick=b}else{const gx=(e.offsetX-w/2)/z+vx,gy=(e.offsetY-h/2)/z+vy,i=Math.floor(gx/CSB/CTD),j=Math.floor(gy/CSB/CTD);if(i<0||j<0||i>13||j>13)pick=null;else{const D=ctDistrict(c,i,j);pick={n:L[j*14+i]?D.n:'Somewhere',t:L[j*14+i]?({downtown:'the towers',oldtown:'old streets',neon:'bright lights',terrace:'long rows of houses',suburb:'gardens',works:'factories',docks:'the waterfront',canals:'canals',estate:'tower blocks',campus:'colleges',gothic:'churches and graves',parkland:'green'})[D.type]:'',x:(i+.5)*CTD*CSB+3,y:(j+.5)*CTD*CSB+3,open:L[j*14+i]}}}tell();paint()});
  const key=e=>{if(!document.contains(cv))return removeEventListener('keydown',key,true);const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[e.key];if(m){e.preventDefault();e.stopPropagation();vx+=m[0]*90/z;vy+=m[1]*90/z;paint()}else if(e.key==='+'||e.key==='=')zoom(1.3);else if(e.key==='-')zoom(.77);else if(e.key.toLowerCase()==='m'){e.preventDefault();e.stopPropagation();closePanel()}};addEventListener('keydown',key,true);
  const btn=(s,f,t)=>el('button',{onclick:f,title:t},s);openPanel(CT.CW.ctTown.n,'#7a4fb0',()=>[el('div',{id:'mapbox'},cv,el('div',{id:'mapbtns'},btn('+',()=>zoom(1.5),'Zoom in'),btn('-',()=>zoom(.66),'Zoom out'),btn('Me',()=>{vx=S.x+CT.ox;vy=S.y+CT.oy;z=1;paint()},'Find me'),btn('All',()=>{z=0;vx=vy=CTN/2;paint()},'Whole city'))),info,el('div.row',el('button',{onclick:()=>{closePanel();wipe(()=>CT.leave())}},'Leave for the island')),el('p.tiny',{style:'margin-top:8px'},`${CT.CW.ctTown.n} is about thirteen kilometres across. Drag to look around, wheel to zoom. Street corners have signs.`)],()=>removeEventListener('keydown',key,true));size();tell();
}
{const o=mapPanel;mapPanel=()=>CT.on&&!room?ctMapPanel():CT.on&&room?ctMapPanel():o()}

/* ---------- the way in: a driver in every city town, and Central Station ---------- */
const ctDriver=async c=>{const t=CT.IW&&CT.on?CT.IW.towns.find(q=>q.id===c):W.towns.find(q=>q.id===c),k=await say('Cab driver',[`This? This is only the old gate. ${t.n} is behind it. All thirteen kilometres.`,'People come here, see one square and a stadium, and go home and say that they have seen the city. It is very funny. We do not correct them.'],LOOKS.ctdrv,['Take me in','Not today']);mode='world';if(k===0){snd('flee');wipe(()=>{CT.enter(c,'gate');save();toast('M opens the city map. Street corners have signs. Cabs go anywhere that you have already been.',6500)})}};
LOOKS.ctdrv=MT_LOOK({shirt:'#e8b020',hat:'#2a2a30',hair:'#4a3a2a',beard:1,p:{age:.6}});
{const o=placeQuests;placeQuests=()=>{o();const taken=new Set(),oth=W.npcs.map(n=>({x:n.x,y:n.y}));for(let i=0;i<W.towns.length;i++){const t=W.towns[i];if(!isCity(t.id))continue;const p=questSpot({c:i,at:[-3,2]},makeRng(W.seed+'cab'+t.id),taken,oth);if(!p)continue;const n={id:'cab_'+t.id,x:p.x,y:p.y,dir:0,n:'Cab driver',lines:[''],look:'ctdrv',town:t.id,mark:'!',act:()=>ctDriver(t.id)};W.npcs.push(n);W.solid[W.I(n.x,n.y)]=1}W.nb=null}}
/* trains: a ride that ends in a city comes up at Central Station; going back up the same stairs changes nothing */
{const e=mtEnter;mtEnter=b=>{if(b.k==='station'&&!room){CT.stair={c:b.town,ct:CT.on,x:S.x,y:S.y};CT.rode=0}return e(b)}}
{const o=mtBoard;mtBoard=(a,b)=>{CT.rode=1;return o(a,b)}}
{const o=closeRoom;closeRoom=(back=true)=>{const R=room,b=R&&R.b,mt=b&&String(b.id).startsWith('mt:');if(!mt)return o(back);const c=b.city||b.town,st=CT.stair;o(false);if(!back)return;
  if(!CT.rode&&st&&st.c===c){if(CT.on!==st.ct){if(st.ct)CT.enter(c,'station');else CT.leave(st.x,st.y)}else ctPut(st.x,st.y);return}
  if(isCity(c)&&(!STO[c]))return void CT.enter(c,'station');const s=(CT.on?CT.IW:W).buildings.find(q=>q.k==='station'&&q.town===c);if(CT.on)CT.leave(s?s.dx:null,s?s.dy+1:null);else if(s)ctPut(s.dx,s.dy+1)}}
const ctPut=(x,y)=>{S.x=x;S.y=y;S.dir=0;Object.assign(P,{fx:x,fy:y,t:1,path:[]});P.trail={x,y,fx:x,fy:y,ox:x,oy:y};W.nb=null;camY=heightAt_(x,y);CT.up=0;setMood(W.biome(x,y));streamChunks(20);hud()};
/* losing a fight: the nearest bed, in the city that you are in */
/* cars are in the way, politely */
/* saves: where you are in the city is kept apart from where you are on the island, so an older copy of the game still opens them */
{const o=cleanSave;cleanSave=raw=>{const d=o(raw),q=d.ct;if(q!==undefined){const n={in:q&&q.in?1:0,c:q&&typeof q.c==='string'?q.c.slice(0,1):'c',gx:gdInt(q&&q.gx,0,CTN,CTG),gy:gdInt(q&&q.gy,0,CTN,CTG),seen:{},an:{}};for(const k of['seen','an'])if(q&&q[k]&&typeof q[k]==='object')for(const c of Object.keys(q[k]).slice(0,8))if(/^[a-z]$/.test(c)&&q[k][c]&&typeof q[k][c]==='object'){n[k][c]={};for(const i of Object.keys(q[k][c]).slice(0,200))n[k][c][String(i).slice(0,14)]=1}d.ct=n}return d}}

/* ---------- behind the doors ---------- */
Object.assign(BUILD,{ct_lobby:{n:'Lobby',w:6,h:5},ct_store:{n:'Warehouse',w:8,h:5},ct_hall:{n:'Chapel',w:5,h:6}});
MT_ROOMS.ct_lobby=(R,b,put,who,pet,r)=>{Object.assign(R,{w:11,h:7,ex:5,n:`${ctR(b.id,'n').pick(CT_A)} ${b.f>8?'Tower':'House'}`,wall:mixc(CT_T[b.t]?CT_T[b.t].wall[b.v]:[.8,.8,.8],WHITE,.3),floor:'tile',fc:[.8,.8,.86]});put('counter',4,3,3,1);put('mmail',9,1,2,1);put('plant',1,1);put('plant',11,7);put('sofa',1,5,2,1);put('mvend',7,1,1,1,{act:mtVend});put('painting',3,1);
  who(5,2,'Porter',[''],{act:()=>ctPorter(b),look:'ct'+r.int(0,63)});who(9,5,ctFolk(r),ctLines(r,ctDistrict(CT.c||b.city,7,7),b.city)[0],{look:'ct'+r.int(0,63),wander:1})};
async function ctPorter(b){const k=await say('Porter',[r1(['Name? No, I do not need it. I just like asking.',`${b.f} floors. The lift does all of them but the ${b.f>12?'thirteenth':'second'}. It is shy.`,'Visitors sign the book. Nobody can read the book.'])],LOOKS.ctdrv,['Go up to the roof','Goodbye']);mode='world';if(k!==0)return;const g=CT.district((room.ox||0)+CT.ox,(room.oy||0)+CT.oy);let n=0;if(CT.on){const q=S.ct.seen[CT.c];for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=g.dx+a,y=g.dy+c;if(b.f>=9&&x>=0&&y>=0&&x<14&&y<14&&!q[y*14+x]&&n<2){q[y*14+x]=1;n++}}}
  await say('',[b.f>=9?'You can see a very long way. The city does not stop. It only gets paler.':'You can see over the next roof, and on to the one after.',n?`You mark ${n} new district${n>1?'s':''} on your map.`:r1(['Somebody has left two chairs up here, side by side.','{A} pigeon looks at you as if you had come to read the meter.'.replace('{A}','A'),'The dome is out there, shining. Your monster will not look at it.'])]);mode='world';save()}
MT_ROOMS.ct_store=(R,b,put,who,pet,r)=>{Object.assign(R,{w:14,h:8,ex:7,n:'Warehouse',wall:[.6,.46,.4],cell:'brick',floor:'metal',fc:[.62,.6,.62]});for(const[x,y]of r.shuffle([[1,1],[2,1],[1,2],[4,1],[5,1],[8,1],[9,1],[10,1],[12,1],[13,1],[13,2],[1,6],[2,6],[12,6],[13,6],[4,4],[5,4],[9,4],[10,4]]).slice(0,14))put(r()<.6?'crate':'barrel',x,y);who(7,3,'Foreman '+ctFolk(r).split(' ')[1],[r.pick(['It is all counted. It is all counted twice. There is still one extra.','If a crate hums, put it down and go and have your lunch.','Row nine is not ours. It was here when we bought the building.'])],{look:'ct'+r.int(0,63)});if(r()<.5)pet(spawn(r.pick(SP.filter(s=>s.rar<2)),9,r),4,6)};
MT_ROOMS.ct_hall=(R,b,put,who,pet,r)=>{Object.assign(R,{w:11,h:9,ex:5,n:`${ctR(b.id,'n').pick(CT_A)}wick Chapel`,wall:[.7,.66,.74],cell:'brick',floor:'pave',fc:[.72,.7,.74]});put('window',2,1);put('window',9,1);put('lamp',4,1);put('lamp',7,1);for(const y of[4,6])for(const x of[2,7])put('bench',x,y,3,1);who(5,2,'Verger',[r.pick(['You may light a candle. The white ones. Only the white ones.','The bell rings by itself at four. We have written to the bell.','People come in to be quiet. It is the most popular thing that we do.'])],{look:'ct'+r.int(0,63)})};
