/* The Island Railway. Eight cities, each cut into five districts round a centre, tied together by ten lines.
   Everything here is placed after the island has been made, so no old island changes shape. */
Object.assign(BUILD,{flats:{n:'Apartments',w:8,h:5},station:{n:'Station',w:4,h:3}});
const MT_CITY={
  b:{ln:'Millwheel Loop',c:'#c98b3c',wall:[[.93,.84,.68],[.82,.62,.46],[.95,.9,.8]],roof:[.56,.32,.24],mood:'amber',d:['Millrace Rows','The Lofts','Flour Street','Wheelworks','Willow Bank']},
  c:{ln:'Central Loop',c:'#e0503c',wall:[[.95,.88,.76],[.78,.42,.36],[.86,.84,.88]],roof:[.3,.4,.56],mood:'meadow',d:['Lantern Rows','Cloudrise','Copper Lane','Union Yards','King\'s Green']},
  f:{ln:'Shaft Loop',c:'#8a6d5a',wall:[[.74,.66,.6],[.62,.46,.38],[.84,.78,.7]],roof:[.34,.32,.36],mood:'badlands',d:['Pickaxe Row','Upper Shaft','Ore Street','Deep Works','Quarry Pond']},
  k:{ln:'Mesa Loop',c:'#e07a2c',wall:[[.95,.72,.5],[.86,.52,.36],[.98,.86,.66]],roof:[.66,.3,.2],mood:'badlands',d:['Sunbaked Row','Red Terrace','Drum Street','Windpump Yard','Juniper Park']},
  e:{ln:'Harbour Loop',c:'#2c86c8',wall:[[.86,.92,.96],[.5,.68,.8],[.96,.9,.8]],roof:[.28,.42,.58],mood:'reef',d:['Netmenders Row','Gull Heights','Fish Street','Dry Dock','Seawall Gardens']},
  h:{ln:'Prism Loop',c:'#8f62d8',wall:[[.86,.84,.96],[.66,.7,.88],[.95,.88,.95]],roof:[.46,.36,.66],mood:'meadow',d:['Prism Row','Skylight Court','Mirror Street','Furnace End','Crystal Pond']},
  n:{ln:'Carousel Loop',c:'#e04c98',wall:[[1,.86,.72],[.94,.62,.66],[.72,.86,.9]],roof:[.76,.26,.36],mood:'meadow',d:['Caravan Row','Bigtop Heights','Toffee Street','Backstage Yard','Carousel Park']},
  i:{ln:'Neon Loop',c:'#19a99a',wall:[[.46,.42,.62],[.34,.36,.52],[.58,.46,.6]],roof:[.2,.18,.32],mood:'gloom',d:['Neon Row','Tower Nine','Electric Avenue','The Substation','Moonlit Gardens']}};
const MT_X={ex:{n:'Island Express',c:'#d4a017'},cn:{n:'Country Line',c:'#4f8f4a'}};
const MTV={cafe:{n:'Cafe',h:[4,20]},bar:{n:'Noodle Bar',h:[15,25]},office:{n:'Office',h:[8,22]},works:{n:'Works',h:[6,22]},museum:{n:'Museum',h:[9,28]},clinic:{n:'Monster Clinic',h:[0,24]},school:{n:'School',h:[8,22]},street:{n:'Street',h:[0,24]}};
const mtT=c=>W.towns.find(t=>t.id===c)||stTown(c),mtDist=(c,d)=>d<0?(isCity(c)?mtT(c).n+' Central':mtT(c)?mtT(c).n:c):MT_CITY[c]?MT_CITY[c].d[d]:c;
const mtBlock=(c,d,b)=>d<0?'the Apartments':d===1?`${MT_CITY[c].d[1].replace(/^The /,'')} House`:['Weaver House','Orchard House'][b];
/* stops that the map stops admitting to. Never the way in, never the shops */
const mtLost=(c,d)=>{const k=dread();if(k<3||d<0||d===2||!isCity(c))return false;return hashStr(S.seed+'lost'+c+d)%100<(k===3?14:30)};
const mtId=(c,d)=>c+(d<0?'':d),mtOf=id=>({c:id[0],d:id.length>1?+id[1]:-1});

/* ---------- the network: stops, lines, and the shortest way between two of them ---------- */
let mtNet_=null;
function mtNet(){
  if(mtNet_&&mtNet_.seed===W.seed)return mtNet_;const T=W.towns.filter(t=>W.buildings.some(b=>b.k==='station'&&b.town===t.id)),lines=[],D=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const tour=(L,ring)=>{let P_=L.slice();const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=D(p[i-1],p[i]);return ring?s+D(p[p.length-1],p[0]):s};P_.sort((a,b)=>a.x-b.x);for(let go=1;go;){go=0;let best=len(P_);for(let i=0;i<P_.length-1;i++)for(let j=i+1;j<P_.length;j++){const q=[...P_.slice(0,i),...P_.slice(i,j+1).reverse(),...P_.slice(j+1)],l=len(q);if(l<best-.01){best=l;P_=q;go=1}}}return P_};
  const ct=T.filter(t=>isCity(t.id)),ex=tour(ct,1).map(t=>t.id);lines.push({k:'ex',...MT_X.ex,s:[...ex,ex[0]],x:1});lines.push({k:'cn',...MT_X.cn,s:tour(T,0).map(t=>t.id)});
  for(const t of ct){const M=MT_CITY[t.id];lines.push({k:t.id,n:M.ln,c:M.c,s:[t.id,t.id+2,t.id+0,t.id+4,t.id+1,t.id+3,t.id],loop:1})}
  lines.push({k:'nm',n:'Night Mail',c:'#4a4fae',s:['c',...STK]});for(const k of STK)T.push(stTown(k));
  const adj={};for(const l of lines)for(let i=1;i<l.s.length;i++){const[a,b]=[l.s[i-1],l.s[i]];(adj[a]=adj[a]||[]).push([b,l]);(adj[b]=adj[b]||[]).push([a,l])}
  return mtNet_={seed:W.seed,T,lines,adj,stops:Object.keys(adj)};
}
/* fewest stops, with a change of line counting as two */
function mtRoute(a,b){
  const N=mtNet(),best={},Q=[{id:a,l:null,c:0,p:[]}];while(Q.length){Q.sort((x,y)=>x.c-y.c);const q=Q.shift(),k=q.id+(q.l?q.l.k:'');if(best[k]!=null)continue;best[k]=1;if(q.id===b)return q;for(const[n,l]of N.adj[q.id]||[]){Q.push({id:n,l,c:q.c+1+(q.l&&q.l!==l?2:0),p:[...q.p,[n,l]]})}}return null;
}
const mtLegs=r=>{const L=[];for(const[n,l]of r.p){const e=L[L.length-1];if(e&&e.l===l){e.to=n;e.n++}else L.push({l,to:n,n:1})}return L};
const mtCityOf=id=>id[0],mtFare=(a,b)=>S.got.mtPass?0:mtCityOf(a)===mtCityOf(b)?3:10+6*mtRoute(a,b).p.filter(([n])=>n.length===1).length;
/* you may ride to anywhere you have walked into, and one stop past it */
const mtOpen=id=>{const c=id[0];if(STO[c]&&!stReady(c))return false;if(S.visited[c])return true;return(mtNet().adj[c]||[]).some(([n])=>n.length===1&&S.visited[n])};
const mtRuns=(h=mtHour())=>h>=5||h<1,mtLast=(h=mtHour())=>h>=.3&&h<1;

/* ---------- the map on the wall ---------- */
const MT_W=1320,MT_H=690;
function mtLayout(){
  const N=mtNet();if(N.pos)return N.pos;const T=N.T,x0=Math.min(...T.map(t=>t.x)),x1=Math.max(...T.map(t=>t.x)),y0=Math.min(...T.map(t=>t.y)),y1=Math.max(...T.map(t=>t.y)),P_={};
  for(const t of T)P_[t.id]=[110+(t.x-x0)/(x1-x0)*(MT_W-220),100+(t.y-y0)/(y1-y0)*(MT_H-200)];
  const need=(a,b)=>isCity(a)&&isCity(b)?214:isCity(a)||isCity(b)?150:100;
  for(let k=0;k<400;k++)for(const a in P_)for(const b in P_)if(a<b){const dx=P_[b][0]-P_[a][0],dy=(P_[b][1]-P_[a][1])*1.12,d=Math.hypot(dx,dy)||1,m=need(a,b);if(d<m){const q=(m-d)/d*.25;P_[a][0]-=dx*q;P_[b][0]+=dx*q;P_[a][1]-=dy*q;P_[b][1]+=dy*q}for(const c of[a,b]){const r=isCity(c)?88:50;P_[c][0]=clamp(P_[c][0],r,MT_W-r);P_[c][1]=clamp(P_[c][1],r-8,MT_H-r)}}
  for(const a in P_)P_[a]=P_[a].map(v=>Math.round(v/10)*10);
  /* a city is a small ring: the centre is its corner nearest the middle of the map */
  const out={};for(const t of T){const p=P_[t.id];if(!isCity(t.id)){out[t.id]=p;continue}const a=Math.atan2(MT_H/2-p[1],MT_W/2-p[0]),q=Math.round(a/(PI/3))*(PI/3),R=58,at=i=>[p[0]+Math.cos(q+i*PI/3)*R*1.18,p[1]+Math.sin(q+i*PI/3)*R];[t.id,t.id+2,t.id+0,t.id+4,t.id+1,t.id+3].forEach((s,i)=>out[s]=at(i));out['@'+t.id]=p}
  return N.pos=out;
}
const mtBend=(a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.min(Math.abs(dx),Math.abs(dy)),sx=Math.sign(dx),sy=Math.sign(dy);if(m<8||Math.abs(Math.abs(dx)-Math.abs(dy))<8)return`L${b}`;return Math.abs(dx)>Math.abs(dy)?`L${a[0]+(Math.abs(dx)-m)/2*sx},${a[1]} L${b[0]-(Math.abs(dx)-m)/2*sx},${b[1]} L${b}`:`L${a[0]},${a[1]+(Math.abs(dy)-m)/2*sy} L${b[0]},${b[1]-(Math.abs(dy)-m)/2*sy} L${b}`};
function mtMap(here,pick){
  const N=mtNet(),P_=mtLayout(),X_='http://www.w3.org/2000/svg',s=(t,a,...k)=>{const e=document.createElementNS(X_,t);for(const q in a)e.setAttribute(q,a[q]);e.append(...k);return e},svg=s('svg',{viewBox:`0 0 ${MT_W} ${MT_H}`,class:'mtmap',role:'img','aria-label':'Map of the Island Railway'}),d=dread(),info=el('div.mtinfo'),dots={};let sel=null;
  const show_=id=>{const m=mtOf(id),open=mtOpen(id),here_=id===here,lost=mtLost(m.c,m.d),L=N.lines.filter(l=>l.s.includes(id)),t=mtT(m.c),r=here_||lost?null:mtRoute(here,id),fare=r&&mtFare(here,id);
    svg.querySelectorAll('.hot').forEach(e=>e.remove());if(r){let a=here;for(const[n]of r.p){const l=r.p.find(q=>q[0]===n)[1];path_([a,n],l,'hot');a=n}for(const e of Object.values(dots))svg.append(e);svg.querySelectorAll('text.city').forEach(e=>svg.append(e))}
    const chips=L.map(l=>el('span.mtl',{style:`background:${l.c}`},l.n));
    info.replaceChildren(...[el('b',S.visited[m.c]||m.d<0||open?mtDist(m.c,m.d):'Not on your map yet'),...chips,el('small',lost?'There is no such stop. The clerk says that there has never been one.':here_?'You are here.':!open&&STO[m.c]&&!stReady(m.c)?`They are still laying the rails. This stop opens when you hold ${STO[m.c].need} ribbon${STO[m.c].need>1?'s':''}.`:!open?'Too far for now. Ride to a place you know, and the next stop along opens up.':m.d<0?`${isCity(m.c)?'City':'Town'}, level ${t.lv}. ${isCity(m.c)?'The stadium is in the middle.':STO[m.c]?stDone(m.c)?'You know this place now.':'Something is happening here.':'No stadium here.'}`:['Where most people live. Two apartment houses.','The high apartment house, and the school.','Shops, food, and most of the noise.','Where the work is done.','Trees, a museum, and the clinic.'][m.d]),r?el('small',mtLegs(r).map((g,i)=>`${i?'change to the ':'Take the '}${g.l.n} for ${g.n} stop${g.n>1?'s':''}`).join(', ')+'.'):null,r&&open&&pick?el('div.row',el('button.sun',{disabled:S.coins<fare||!mtRuns(),onclick:()=>pick(id,fare)},fare?`Ride for ${fare} coins`:'Ride')):null].filter(Boolean))};
  const path_=(ids,l,cls)=>{let p='M'+P_[ids[0]];for(let i=1;i<ids.length;i++){const a=P_[ids[i-1]],b=P_[ids[i]];p+=l.loop?`L${b}`:mtBend(a,b)}svg.append(s('path',{d:p,class:'case'+(cls?' '+cls:'')}),s('path',{d:p,stroke:l.c,class:(l.x?'xp ':'')+(cls||'')}));if(l.x&&!cls)svg.append(s('path',{d:p,class:'xs'}))};
  for(let y=0;y<MT_H;y+=60)svg.append(s('path',{d:`M0,${y}H${MT_W}`,class:'grid'}));for(let x=0;x<MT_W;x+=60)svg.append(s('path',{d:`M${x},0V${MT_H}`,class:'grid'}));
  for(const l of N.lines.slice().sort((a,b)=>(b.k==='cn')-(a.k==='cn')))path_(l.s,l);
  if(d>1&&(!mtRuns()||S.got.pipMap)&&!S.got.mtEnd)svg.append(s('path',{d:`M${P_.c} l60,60 l0,90 l140,140 L${MT_W+20},${MT_H-40}`,class:'ghost'}));
  for(const id of N.stops){const m=mtOf(id),p=P_[id],big=m.d<0,lost=mtLost(m.c,m.d),open=mtOpen(id),g=s('g',{class:'st'+(open?'':' off')+(lost?' lost':'')+(id===here?' here':''),transform:`translate(${p})`,tabindex:0,role:'button','aria-label':mtDist(m.c,m.d)},s('circle',{r:16,class:'hit'}),big&&isCity(id)?s('rect',{x:-10,y:-10,width:20,height:20,rx:7}):s('circle',{r:big?7:5.5}));
    if(lost)g.append(s('path',{d:'M-8,-6L8,6M-8,6L8,-6',class:'x'}));if(id===here)g.append(s('circle',{r:16,class:'ring'}));
    if(!isCity(m.c))g.append(s('text',{y:p[1]>MT_H-60?-14:25,'text-anchor':'middle'},S.visited[m.c]||open?mtT(m.c).n:'?'));
    g.onclick=()=>{sel=id;snd('tap');show_(id)};g.onmouseenter=()=>{if(!sel)show_(id)};g.onkeydown=e=>{if(e.key==='Enter'){e.stopPropagation();g.onclick()}};dots[id]=g;svg.append(g)}
  for(const t of N.T)if(isCity(t.id)){const p=P_['@'+t.id];svg.append(s('text',{x:p[0],y:p[1]+5,class:'city','text-anchor':'middle'},S.visited[t.id]||mtOpen(t.id)?t.n:'?'))}
  setTimeout(()=>show_(here));return[el('div.mtwrap',svg),info];
}
function mtPanel(here){
  const h=mtHour(),run=mtRuns(),m=mtOf(here);
  openPanel('The Island Railway','#2c5f8a',()=>[...mtMap(here,(id,f)=>{if(f&&!pay(f))return;closePanel();mtBoard(here,id)}),el('p.tiny',`It is ${mtTime(h)}. ${run?mtLast(h)?'The last trains are running now.':'Trains run from 05:00. The last one leaves just before 01:00.':'The line is closed until 05:00. There is a bench.'} ${S.got.mtPass?'Your season ticket covers every ride.':''}`),el('div.row',S.got.mtPass?null:el('button',{disabled:S.coins<600,onclick:()=>{if(pay(600)){S.got.mtPass=1;snd('up');toast('A season ticket. It has your face on it. Your face looks surprised.');mtPanel(here);save()}}},'Season ticket, 600 coins: every ride free'),m.d>=0?el('button',{onclick:()=>{closePanel();mtFoot(m.c)}},'Walk to the centre, free'):null)]);
}
/* the long way round, for when the trains have stopped */
function mtFoot(c){S.clock+=25;const b=mtStation(c);snd('door');wipe(()=>{closeRoom(false);place(b.dx,b.dy+1);S.dir=0;hud();save();toast(`You walk to ${mtDist(c,-1)}. It takes a good while. It is ${mtTime()}.`)})}

/* ---------- laying the stations into a finished island, and turning seven stadiums into homes ---------- */
const mtStation=c=>W.buildings.find(b=>b.k==='station'&&b.town===(STO[c]?'c':c));
function mtStamp(w){
  if(w.mt)return;w.mt=1;const I=w.I,mine=[];
  for(const b of w.buildings)if(b.k==='stadium'&&!isCity(b.town)){b.k='flats';b.city=b.town;b.d=-1;b.n=0}
  for(const t of w.towns){
    const near=w.buildings.filter(b=>b.town===t.id),busy=new Set();for(const q of w.npcs)busy.add(I(q.x,q.y));for(const q of w.items)busy.add(I(q.x,q.y));for(const q of w.signs)busy.add(I(q.x,q.y));
    const dec=(x,y)=>w.decor.some(d=>x>=d.x&&x<d.x+d.w&&y>=d.y&&y<d.y+d.h),bl=(x,y)=>near.some(b=>x>=b.x-1&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h+1),free=(x,y)=>w.inb(x,y)&&w.dist[I(x,y)]>=0&&!busy.has(I(x,y))&&w.ground[I(x,y)]!==G.WATER&&w.ground[I(x,y)]!==G.BRIDGE&&!w.lava[I(x,y)];
    const reach=()=>{const seen=new Uint8Array(w.solid.length),q=[I(t.x,t.y)];for(let r=0;r<9&&w.solid[q[0]];r++)q[0]=I(t.x+(r%3)*2-2,t.y+((r/3)|0)*2-2);seen[q[0]]=1;for(let k=0;k<q.length;k++){const i=q[k],x=i%WW,y=(i/WW)|0;for(const[a,b]of DIRS){const X=x+a,Y=y+b,j=I(X,Y);if(Math.abs(X-t.x)>t.hw+7||Math.abs(Y-t.y)>t.hh+7||!w.inb(X,Y)||seen[j]||w.solid[j])continue;seen[j]=1;q.push(j)}}return seen};
    const list=[];for(let y=t.y-t.hh-3;y<=t.y+t.hh+1;y++)for(let x=t.x-t.hw-3;x<=t.x+t.hw;x++){let ok=1,cost=0,hi=-99,lo=99;for(let b=-1;b<=4&&ok;b++)for(let a=-1;a<=4&&ok;a++){const X=x+a,Y=y+b,i=I(X,Y),in_=a>=0&&a<4&&b>=0&&b<3;if(!w.inb(X,Y)){ok=0;break}if(in_){if(dec(X,Y)||bl(X,Y)||busy.has(i)||w.ground[i]===G.WATER||w.ground[i]===G.BRIDGE||w.lava[i]||w.solid[i]&&!w.obj[i])ok=0;if(w.ground[i]===G.PATH||w.ground[i]===G.PAVE)cost+=1.6;if(w.obj[i])cost+=.3;const h=w.hgt[Y*(WW+1)+X];hi=Math.max(hi,h);lo=Math.min(lo,h)}else if(b===3&&a>=0&&a<4&&(!free(X,Y)||w.solid[i]&&!w.obj[i]||dec(X,Y)))ok=0}
      if(!ok||hi-lo>.7)continue;list.push([cost+(Math.abs(x+1.5-t.x)+Math.abs(y+2-t.y))*.42+(Math.abs(x+1.5-t.x)>t.hw-1||Math.abs(y+2-t.y)>t.hh-1?9:0)+(hi-lo)*6,x,y])}
    list.sort((a,b)=>a[0]-b[0]);const was=reach(),must=[...near.map(b=>I(b.dx,b.dy+1)),...w.npcs.filter(n=>n.town===t.id).map(n=>I(n.x,n.y+1))].filter(i=>was[i]);
    for(const[,x,y]of list.slice(0,40)){const keep=[];for(let b=0;b<4;b++)for(let a=0;a<4;a++){const i=I(x+a,y+b);keep.push([i,w.solid[i],w.obj[i]]);w.solid[i]=b<3?1:0;w.obj[i]=0}const now_=reach();if(!now_[I(x+1,y+3)]||must.some(i=>!now_[i])){for(const[i,s,o]of keep){w.solid[i]=s;w.obj[i]=o}continue}
      const b={k:'station',town:t.id,x,y,w:4,h:3,id:t.id+'station',theme:t.theme,dx:x+1,dy:y+2};for(let q=0;q<3;q++)for(let a=0;a<4;a++){const i=I(x+a,y+q);w.dist[i]=-1;w.tall[i]=0}for(let a=0;a<4;a++){w.ground[I(x+a,y+3)]=G.PAVE;w.tall[I(x+a,y+3)]=0}mine.push(b);w.buildings.push(b);break}
  }
  const extra=new Map();for(const b of mine){const k=Math.floor(b.y/CS)*1000+Math.floor(b.x/CS);extra.set(k,[...(extra.get(k)||[]),b])}const cell=w.cell;w.cell=(cx,cy)=>{const q=cell(cx,cy),e=extra.get(cy*1000+cx);return e?{...q,buildings:q.buildings.concat(e)}:q};
  w.npcs.push();mtNet_=null;fkAll=null;
}
/* ---------- the two new buildings, from outside ---------- */
const MT_GEO={
  station(){const g=new Geo(),q=(x,y,w,h,z,c,col,o={})=>g.quad([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],c,col,{n:[0,.3,.95],...o});g.at(0,0,0);const R=[.2,.42,.6];
    g.box(.1,0,.2,3.9,1.5,2.86,'brick',[.86,.56,.46]);g.box(.04,1.5,.1,3.96,1.66,2.98,'plaster',[.98,.94,.84],{back:1});for(let i=0;i<4;i++)for(let k=0;k<2;k++){g.quad([i,1.66+k*.45,2.98-k*1.42],[i+1,1.66+k*.45,2.98-k*1.42],[i+1,2.11+k*.45,1.56-k*1.42],[i,2.11+k*.45,1.56-k*1.42],'shingle',R,{n:[0,.9,.4]})}
    g.box(1.35,1.66,1.9,2.65,3.1,2.95,'brick',[.9,.62,.5]);g.limb([2,3.1,2.42],[2,4,2.42],.98,0,'shingle',R,{n:4,tw:.785});g.limb([2,2.5,2.94],[2,2.5,3.02],.44,.42,'white',[1,.98,.9],{n:14,cap:1,s:-2});g.limb([2,2.5,3.03],[2,2.8,3.03],.03,.02,'white',[.12,.1,.18],{n:4});g.limb([2,2.5,3.03],[2.18,2.42,3.03],.035,.025,'white',[.12,.1,.18],{n:4});
    q(1.04,0,.92,1.2,2.9,'door',[.42,.62,.86]);q(.22,.42,.66,.72,2.9,'window',WHITE,{s:-2});q(2.2,.42,.66,.72,2.9,'window',WHITE,{s:-2});q(3.05,.42,.66,.72,2.9,'window',WHITE,{s:-2});for(let i=0;i<8;i++)g.quad([i*.5,1.24,3.4],[i*.5+.5,1.24,3.4],[i*.5+.5,1.5,2.9],[i*.5,1.5,2.9],'white',i%2?[.96,.94,.9]:R,{n:[0,.8,.5]});for(const x of[.1,3.9])g.limb([x,0,3.32],[x,1.26,3.32],.05,.05,'metal',[.3,.34,.42],{n:6});return g.build()},
  flats(){const g=new Geo();g.at(0,0,0);const c=[[.94,.86,.74],[.86,.6,.5]],Fh=1.12;g.box(.1,0,.4,7.9,.22,4.86,'pave',[.8,.78,.8]);
    for(const[x0,x1,z,n,k]of[[.15,2.9,4.5,4,0],[2.9,5.1,4.84,5,1],[5.1,7.85,4.5,4,0]]){const H=.2+n*Fh;g.box(x0,.2,.4,x1,H,z,k?'brick':'plaster',c[k]);g.box(x0-.06,H,.34,x1+.06,H+.2,z+.06,'plaster',mulc(c[k],.8),{back:1});
      for(let f=0;f<n;f++){const y=.2+f*Fh,m=k?2:3,w=(x1-x0)/m;for(let i=0;i<m;i++){if(k&&f===0)continue;const x=x0+w*(i+.5),lit=h2(i+f*7,k+3,9)>.4;g.quad([x-.27,y+.34,z+.02],[x+.27,y+.34,z+.02],[x+.27,y+.92,z+.02],[x-.27,y+.92,z+.02],'window',WHITE,{n:[0,.3,.95],s:lit?-2:0});if(!k&&f&&i!==1){g.box(x-.4,y+.12,z,x+.4,y+.18,z+.34,'pave',[.8,.76,.74],{back:1});g.box(x-.4,y+.18,z+.3,x+.4,y+.42,z+.34,'metal',[.36,.4,.5],{back:1});if((i+f)%2)g.ellipsoid(x+.2,y+.3,z+.2,.14,.14,.1,'leaf',[.42,.72,.4],{seg:6,ring:4})}}}}
    g.quad([3.08,.1,4.88],[3.92,.1,4.88],[3.92,1.22,4.88],[3.08,1.22,4.88],'door',[.5,.34,.28],{n:[0,.3,.95]});g.quad([4.2,.4,4.88],[4.9,.4,4.88],[4.9,1.05,4.88],[4.2,1.05,4.88],'window',WHITE,{n:[0,.3,.95],s:-2});g.box(2.85,1.28,4.8,4.15,1.38,5.3,'plaster',[.86,.3,.3],{back:1});
    g.limb([1.4,4.7,2],[1.4,5.1,2],.05,.05,'metal',STEEL,{n:4});g.limb([1.4,5.05,2],[1.4,5.7,2],.5,.5,'board',[.6,.42,.3],{n:9,cap:1});g.limb([1.4,5.7,2],[1.4,6.05,2],.56,0,'shingle',[.4,.3,.34],{n:9});g.box(5.9,4.7,1.4,6.9,5.2,2.2,'metal',[.6,.62,.68]);g.limb([3.4,5.9,1.6],[3.4,7,1.6],.03,.02,'metal',STEEL,{n:4});return g.build()}
};
