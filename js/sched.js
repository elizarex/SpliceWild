/* The clock-work behind the people in cast*.js. Where somebody is comes from the clock and nothing else; only the dozen nearest to you have a body.
   A body lives in W.npcs like any other townsperson, but it never makes a tile solid: it steps aside instead, so it cannot shut you in or stand in a door.
   S.cz = {m:{id:{n times met, d last day, q lines used, k hours known, t ties known}}, j:{story: step, or 99}, f: the story you are following} */
const CZ_CITIES='bcefhikn',CZ_MAX=12,CZ_DONE=99;
const czObj=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
const czClean=v=>{const s=czObj(v),o={m:{},j:{},f:null};for(const id in czObj(s.m)){if(!gdHas(CZ_BY,id))continue;const a=czObj(s.m[id]);o.m[id]={n:gdInt(a.n,0,9999,0),d:gdInt(a.d,-1,1e6,-1),q:gdInt(a.q,0,1e6,0),k:gdInt(a.k,0,65535,0),t:gdInt(a.t,0,65535,0)}}for(const J of CZ_JOBS)if(gdHas(czObj(s.j),J.id)){const k=gdInt(s.j[J.id],0,CZ_DONE,0);o.j[J.id]=k>=J.steps.length?CZ_DONE:k}if(CZ_JOBS.some(J=>J.id===s.f)&&o.j[s.f]!==undefined&&o.j[s.f]!==CZ_DONE)o.f=s.f;return o};
{const o=cleanSave;cleanSave=raw=>{const d=o(raw);if(d.cz!==undefined)d.cz=czClean(d.cz);return d}}
const czS=()=>{const s=S.cz;if(!s||typeof s!=='object'||!s.m||!s.j||typeof s.m!=='object'||typeof s.j!=='object')S.cz=czClean(s);return S.cz};
const czM=id=>{const s=czS();return s.m[id]=s.m[id]||{n:0,d:-1,q:0,k:0,t:0}};

/* ---------- what they look like ---------- */
const CZ_COL={plum:'#7a4a8a',moss:'#6a8a4c',rust:'#b8623a',navy:'#33446e',cream:'#ece0c4',mustard:'#d8a838',teal:'#2f8f8a',rose:'#d8809a',slate:'#6a7688',coal:'#3a3844',wine:'#8a2f4a',sky:'#6aa8d8',sand:'#c8a878',mint:'#8ccfae',brick:'#b04a3c',lilac:'#ab94d8',olive:'#7c7a40',snow:'#eef0f2',flame:'#e8622c',pine:'#2f6a50',brown:'#6b4226'},
  CZ_HAIR={black:'#1d1626',brown:'#5a3a24',ginger:'#c0622c',blond:'#dcb45c',red:'#a8322a',white:'#ecebe6',grey:'#a4a3a6',lilac:'#b79ae0',mint:'#8fd8b4',sky:'#74b4e4',flame:'#ee6a30'},CZ_SKIN=['#f8dcc4','#f2c8a0','#e0a878','#c68a5c','#a06a42','#7a4c30','#5c3824'],CZ_BAG=['#7a5a3a','#4a5a6a','#8a3a3a','#5a6a4a'],CZ_PANT=['#2c3044','#4a4038','#3a4a42','#54485c','#6a5a48'];
function czLook(p){
  if(p.look)return p.look;const T=p.lookText.split(' '),fem=T[0][0]==='f',age=+T[0].slice(1),h=hashStr(p.id+p.n),o={p:{fem:fem?1:0,age:clamp((age-8)/78,.02,1),kid:0,scar:0}},sc=[1,1,1];
  for(const t of T.slice(1)){const[a,b]=t.split(':');if(/^s\d$/.test(a))o.skin=CZ_SKIN[+a[1]];else if(a==='h')o.hair=CZ_HAIR[b];else if(a==='hat')o.hat=CZ_COL[b];else if(['bob','long','tied','bald','slick','short','crop','messy'].includes(a))o.p.hair=a;else if(a==='beard')o.beard=1;else if(a==='apron')o.apron='#f4efe2';else if(a==='scar')o.p.scar=1;else if(a==='smirk')o.p.smirk=5;else if(a==='tall')sc[1]*=1.09;else if(a==='small'){sc[0]*=.92;sc[1]*=.88;sc[2]*=.92}else if(a==='broad'){sc[0]*=1.16;sc[2]*=1.14}else if(a==='thin'){sc[0]*=.88;sc[2]*=.9}else if(a==='kid')o.p.kid=1;else if(CZ_COL[a])o.shirt=CZ_COL[a]}
  if(o.p.kid){const k=.62+age*.017;for(let i=0;i<3;i++)sc[i]*=k}else if(age>72)sc[1]*=.95;if(fem&&!['short','crop','bald'].includes(o.p.hair))o.long=1;if(o.p.hair==='bald'&&!o.hat)o.hair=o.hair||'#a4a3a6';
  o.bag=CZ_BAG[h%4];o.pants=CZ_PANT[(h>>>3)%5];if(h%3)o.nobag=1;const L=MT_LOOK({hat:null,...o});p.age=age;p.scale=sc;const k='cz_'+p.id;LOOKS[k]=L;return p.look=k;
}
for(const p of CZ_CAST)czLook(p);
const CZ_NAME={};for(const p of CZ_CAST)CZ_NAME[p.n]=p;
{const o=bdWho;bdWho=w=>CZ_NAME[w]?[w,LOOKS[CZ_NAME[w].look]]:o(w)}

/* ---------- where they are ---------- */
const CZ_AFTER=CZ_JOBS.filter(J=>J.after);
/* the day of somebody, with whatever has changed in it since you helped */
function czDay(p){
  let D=p.day;for(const J of CZ_AFTER)if(J.after[p.id]&&S&&czS().j[J.id]===CZ_DONE){const key=J.id;if(!p.alt)p.alt={};if(!p.alt[key]){let L=D.map(e=>e.slice());for(const[a,b,pl,act]of J.after[p.id]){const N=[];for(const e of L){if(e[1]<=a||e[0]>=b){N.push(e);continue}if(e[0]<a)N.push([e[0],a,e[2],e[3]]);if(e[1]>b)N.push([b,e[1],e[2],e[3]])}N.push([a,b,pl,act]);L=N.sort((x,y)=>x[0]-y[0])}p.alt[key]=L}D=p.alt[key]}
  return D;
}
const czWhere=(p,h=mtHour())=>{const D=czDay(p);for(const e of D)if(h>=e[0]&&h<e[1])return e;return D[D.length-1]};
const czIx=(p,e)=>Math.max(0,czDay(p).indexOf(e));
const czPlace=pl=>pl==='home'?'home':pl.startsWith('v:')?(CZ_VEN[pl.slice(2)]||['somewhere'])[0]:CZ_ANCHOR[pl]||'somewhere';
/* which corner of the city a venue is at: where it was really built, if this city has it */
const czNear=(c,id)=>{const v=typeof VENUES!=='undefined'&&VENUES.find(v=>v.id===id);return v&&CZ_ANCHOR[v.near]&&(!v.city||v.city==='*'||String(v.city).includes(c))?v.near:CZ_VEN[id][1]};
/* the city that you are standing in, if it is one of the eight */
const czCity=()=>{if(!W||room)return null;if(typeof CT!=='undefined'&&CT.on)return CT.c;const t=W.townAt(S.x,S.y);if(t)return CZ_CITIES.includes(t.id)?t.id:null;const c=cz.c,T=c&&W.towns.find(t=>t.id===c);return T&&Math.abs(S.x-T.x)<T.hw+12&&Math.abs(S.y-T.y)<T.hh+12?c:null};
const czBig=()=>typeof CT!=='undefined'&&!!CT.on;
const czOrigin=()=>{if(!czBig())return[0,0];const g=CT.global(0,0);return[g.x,g.y]};
const czOpen=(x,y)=>W.inb(x,y)&&!W.solid[W.I(x,y)]&&!W.lava[W.I(x,y)];
const czDoor=(x,y)=>nearBy().buildings.some(b=>Math.abs(b.dx-x)<2&&(y===b.dy+1||y===b.dy+2))||W.buildings.length<400&&W.buildings.some(b=>Math.abs(b.dx-x)<2&&(y===b.dy+1||y===b.dy+2));
const cz={c:null,on:[],t:0,h:-1,fresh:1,o:[0,0],W:null,map:null,mapKey:'',plan:0,say:0,far:new Map(),spots:new Map(),cool:0};

/* A flood over open ground around a point. One buffer, used again and again */
const CZR=46,CZN=CZR*2+1,czD=new Int16Array(CZN*CZN),czP=new Int32Array(CZN*CZN),czQ=new Int32Array(CZN*CZN);let czX0=0,czY0=0,czLen=0;
function czFlood(x,y,far=CZR,to=null,shut=null){
  czD.fill(-1);czX0=x-CZR;czY0=y-CZR;let n=0,h=0;const s=CZR*CZN+CZR;czD[s]=0;czP[s]=-1;czQ[n++]=s;while(h<n){const i=czQ[h++],a=i%CZN,b=(i/CZN)|0,d=czD[i];if(to&&a+czX0===to[0]&&b+czY0===to[1])break;if(d>=far*2)continue;for(let k=0;k<4;k++){const X=a+DIRS[k][0],Y=b+DIRS[k][1];if(X<0||Y<0||X>=CZN||Y>=CZN)continue;const j=Y*CZN+X;if(czD[j]>=0||!czOpen(X+czX0,Y+czY0)||shut&&shut[0]===X+czX0&&shut[1]===Y+czY0)continue;czD[j]=d+1;czP[j]=i;czQ[n++]=j}}
  return czLen=n;
}
const czDist=(x,y)=>{const a=x-czX0,b=y-czY0;return a<0||b<0||a>=CZN||b>=CZN?-1:czD[b*CZN+a]};
const czBack=(x,y)=>{const p=[];let i=(y-czY0)*CZN+x-czX0;if(czDist(x,y)<0)return p;while(czP[i]>=0){p.push([i%CZN+czX0,((i/CZN)|0)+czY0]);i=czP[i]}return p.reverse()};
/* on the small island the twenty-four corners of a city are shared out over the middle of the town */
function czSmall(c){
  const key=W.seed+c;if(cz.mapKey===key)return cz.map;const T=W.towns.find(t=>t.id===c),M={};let sx=T.x,sy=T.y;for(let r=0;r<8&&!czOpen(sx,sy);r++)for(let k=0;k<4;k++){const x=T.x+DIRS[k][0]*r,y=T.y+DIRS[k][1]*r;if(czOpen(x,y)){sx=x;sy=y;break}}
  czFlood(sx,sy);const L=[];for(let y=T.y-T.hh+2;y<=T.y+T.hh-2;y++)for(let x=T.x-T.hw+2;x<=T.x+T.hw-2;x++)if(czDist(x,y)>=0&&czOpen(x+1,y)&&!czDoor(x,y)&&!czDoor(x+1,y))L.push([x,y,hashStr(key+x+','+y)]);
  L.sort((a,b)=>a[2]-b[2]);const pick=[];for(const gap of[5,4,3])for(const q of L)if(pick.length<40&&!pick.some(p=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])<gap))pick.push(q);
  Object.keys(CZ_ANCHOR).concat(Object.keys(CZ_VEN).map(v=>'v:'+v)).forEach((k,i)=>{const q=pick[i%pick.length]||[sx,sy];M[k]={x:q[0],y:q[1]}});cz.mapKey=key;return cz.map=M;
}
/* a venue that has really been built, wherever it calls itself so */
const czBuilt=id=>W.buildings.find(b=>b.k==='v_'+id||b.vn===id);
/* the middle of a place in window coordinates; null when that part of the city is not loaded */
function czAt(c,pl){
  if(!czBig())return czSmall(c)[pl];if(pl.startsWith('v:')){const b=czBuilt(pl.slice(2));if(b)return{x:b.dx,y:b.dy+4};pl=czNear(c,pl.slice(2))}
  const g=CT.at(c,pl);return g?CT.local(g.x,g.y):null;
}
/* the same in city coordinates, for telling people the way */
const czFar=(c,pl)=>{if(!czBig()){const q=czSmall(c)[pl];return q&&{x:q.x,y:q.y}}return CT.at(c,pl.startsWith('v:')?czNear(c,pl.slice(2)):pl)};
/* standing room at a place: pairs of tiles side by side, clear of doors */
function czSpots(c,pl){
  const q=czAt(c,pl);if(!q)return null;const o=cz.o,key=pl+(q.x+o[0])+','+(q.y+o[1]),k=cz.spots.get(key);if(k)return k;let sx=q.x,sy=q.y,ok=czOpen(sx,sy);for(let r=1;r<9&&!ok;r++)for(let a=-r;a<=r&&!ok;a++)for(const[x,y]of[[q.x+a,q.y-r],[q.x+a,q.y+r],[q.x-r,q.y+a],[q.x+r,q.y+a]])if(czOpen(x,y)){sx=x;sy=y;ok=1;break}
  if(!ok)return null;czFlood(sx,sy,9);const n=czLen,L=[],R=[];for(let i=0;i<n;i++){const j=czQ[i];L.push([j%CZN+czX0,((j/CZN)|0)+czY0])}
  for(const[x,y]of L){if(R.length>=8)break;if(!czOpen(x+1,y)||czDist(x+1,y)<0||czDoor(x,y)||czDoor(x+1,y)||R.some(r=>Math.abs(r[0]-o[0]-x)<4&&Math.abs(r[1]-o[1]-y)<2))continue;R.push([x+o[0],y+o[1]])}
  if(!R.length)R.push([sx+o[0],sy+o[1],1]);if(cz.spots.size>200)cz.spots.clear();cz.spots.set(key,R);return R;
}
/* which half of which pair. Two people with something between them take the two halves of one */
function czSeat(p,pl){
  const R=czSpots(cz.c,pl);if(!R)return null;const at=cz.on.filter(a=>a.pl===pl&&a.p!==p&&a.seat),used=(i,k)=>cz.on.some(a=>a.p!==p&&a.seat&&a.seat[2]===R[i][0]+k&&a.seat[3]===R[i][1]),mine=at.find(a=>p.ties.some(t=>t.o===a.p.id)&&!used(a.seat[0],1-a.seat[1])&&!R[a.seat[0]][2]);
  if(mine)return[mine.seat[0],1-mine.seat[1],R[mine.seat[0]][0]+1-mine.seat[1],R[mine.seat[0]][1]];
  const s=hashStr(p.id+pl)%R.length;for(let k=0;k<R.length;k++){const i=(s+k)%R.length;if(!used(i,0)&&!used(i,1))return[i,0,...R[i]]}for(let i=0;i<R.length;i++)if(!used(i,1)&&!R[i][2])return[i,1,R[i][0]+1,R[i][1]];return null;
}

/* ---------- bodies ---------- */
/* g is the place in the city, n.x is the place in the window that is loaded now. When the window slides, everybody is put back where they were */
function czPut(a){const n=a.n,[ox,oy]=cz.o;n.x=a.gx-ox;n.y=a.gy-oy;n.sx=a.hx-ox;n.sy=a.hy-oy;n.fx=n.sx+(n.x-n.sx)*n.t;n.fy=n.sy+(n.y-n.sy)*n.t}
function czIn(p,e,x,y){
  const n={id:'cz_'+p.id,cz:p.id,n:p.n,look:p.look,dir:0,t:1,w:1,lines:[p.lines[0][1]],act:null,small:0,x,y,hx:x,hy:y},a={p,n,e,pl:e[2],st:'at',gx:x+cz.o[0],gy:y+cz.o[1],hx:x+cz.o[0],hy:y+cz.o[1],path:[],next:Math.random()*3,seat:null,wait:0};
  n.act=()=>czTalk(a);cz.on.push(a);W.npcs.push(n);W.nb=null;czPut(a);return a;
}
function czOut(a){const i=cz.on.indexOf(a);if(i>=0)cz.on.splice(i,1);const j=W.npcs.indexOf(a.n);if(j>=0){W.npcs.splice(j,1);W.nb=null}}
const czEmpty=()=>{for(const a of cz.on.slice())czOut(a)};
const czGap=a=>Math.max(Math.abs(a.gx-cz.o[0]-S.x),Math.abs(a.gy-cz.o[1]-S.y));
/* a way there over open ground; false if there is none */
function czGo(a,gx,gy){const x=gx-cz.o[0],y=gy-cz.o[1],fx=a.gx-cz.o[0],fy=a.gy-cz.o[1];if(Math.abs(x-fx)>=CZR||Math.abs(y-fy)>=CZR)return false;czFlood(fx,fy,CZR,[x,y],[S.x,S.y]);if(czDist(x,y)<0)return false;a.path=czBack(x,y).map(q=>[q[0]+cz.o[0],q[1]+cz.o[1]]);cz.plan=1;return true}
/* an open tile about r steps off, towards a direction if there is one, and out of your sight if it can be done */
function czEdge(x,y,r,dx=0,dy=0){czFlood(x,y,r);const n=czLen;let best=null,bs=-1e9;for(let i=n-1;i>=0&&i>n-260;i--){const j=czQ[i],X=j%CZN+czX0,Y=((j/CZN)|0)+czY0,see=Math.max(Math.abs(X-S.x),Math.abs(Y-S.y)),s=(see>13?30:see)+((X-x)*dx+(Y-y)*dy)*1.2+(hashStr(X+','+Y)%7);if(s>bs&&!czDoor(X,Y)){bs=s;best=[X,Y]}}return best}
/* time to be somewhere else */
function czLeave(a){
  a.st='go';a.seat=null;const{p,e}=a,[ox,oy]=cz.o;let q=null;a.pl=e[2];
  if(e[2]!=='home'){const s=czSeat(p,e[2]);if(s&&czGo(a,s[2],s[3])){a.seat=s;return}q=czFar(cz.c,e[2])}
  else{/* home is behind the nearest door that they can get to */const L=nearBy().buildings.filter(b=>b.k==='house'||b.k==='flats').sort((u,v)=>Math.hypot(u.dx+ox-a.gx,u.dy+oy-a.gy)-Math.hypot(v.dx+ox-a.gx,v.dy+oy-a.gy)),b=L[hashStr(p.id)%Math.min(3,L.length||1)];if(b&&czGo(a,b.dx+ox,b.dy+1+oy)){a.end=1;return}q=czBig()?CT.at(cz.c,p.home):null}
  const x=a.gx-ox,y=a.gy-oy,d=q?Math.hypot(q.x-a.gx,q.y-a.gy)||1:1,t=czEdge(x,y,22,q?(q.x-a.gx)/d:0,q?(q.y-a.gy)/d:0);a.end=1;if(!t||!czGo(a,t[0]+ox,t[1]+oy))a.path=[];
}
function czStep(a,dt){
  const n=a.n;if(n.t<1){czPut(a);return}
  if(a.aside&&(a.aside-=dt)<=0){a.aside=0;const q=a.st==='at'?a.seat&&[a.seat[2],a.seat[3]]:a.re;a.re=null;if(q&&!czGo(a,q[0],q[1]))a.path=[]}
  if(a.path.length&&!a.aside){
    const[gx,gy]=a.path[0],x=gx-cz.o[0],y=gy-cz.o[1],me=x===S.x&&y===S.y||P.trail&&x===P.trail.x&&y===P.trail.y;
    if(me||!czOpen(x,y)||n.w>1.5){n.w=Math.max(0,n.w-dt);a.wait+=dt;if(a.wait>.7&&!cz.plan){a.wait=0;const[ex,ey]=a.path[a.path.length-1];if(!czGo(a,ex,ey)||!a.path.length){a.path=[];if(a.st==='go'&&!a.end)a.again=1}}return}
    a.wait=0;a.path.shift();n.dir=DIRS.findIndex(([u,v])=>u===gx-a.gx&&v===gy-a.gy);if(n.dir<0)n.dir=0;a.hx=a.gx;a.hy=a.gy;a.gx=gx;a.gy=gy;n.t=0;czPut(a);return}
  if(a.st==='go'){if(a.end){const d=czGap(a);if(a.e[2]==='home'||d>13||(a.legs=(a.legs||0)+1)>4){czOut(a);return}if(!cz.plan)czLeave(a);return}a.st='at';a.next=.4}
  if(a.st==='at'&&(a.next-=dt)<0&&!a.aside)czPose(a);
}
/* what somebody does with their hands */
function czPose(a){
  const n=a.n,act=CZ_ACT[a.e[3]]||CZ_ACT.think,L=act[1],two=czWith(a),stare=dread()>2&&mtHour()>=3&&mtHour()<3.35;n.noLook=a.e[3]==='haunt'||stare?1:0;
  if(stare){/* for a few minutes every night they all look the same way */const g=W.league;n.dir=g&&!czBig()?(Math.abs(g.x-n.x)>Math.abs(g.yT-n.y)?g.x>n.x?2:1:g.yT>n.y?0:3):0;a.next=2;return}
  if(two){n.dir=two.gx>a.gx?2:two.gx<a.gx?1:two.gy>a.gy?0:3}else if(a.e[3]==='fish'||a.e[3]==='watch'&&Math.random()<.5)n.dir=czWater(n)??n.dir;else if(['patrol','search','count'].includes(a.e[3])&&!cz.plan&&Math.random()<.6&&a.seat){/* a few steps, and back again */const s=a.seat,t=a.out?[s[2],s[3]]:[s[2]+Math.round(Math.random()*8-4),s[3]+Math.round(Math.random()*4-2)];a.out=!a.out;if(czOpen(t[0]-cz.o[0],t[1]-cz.o[1])&&!czDoor(t[0]-cz.o[0],t[1]-cz.o[1]))czGo(a,t[0],t[1])}else if(Math.random()<.3)n.dir=[0,1,2,0][Math.floor(Math.random()*4)];
  const again=['sweep','feed','dance','play','practise','dig','exercise'].includes(a.e[3]);a.next=again?(act[2]||1200)/1000+.15+Math.random()*.4:2.2+Math.random()*4;if(L){n.cue=[L[Math.floor(Math.random()*L.length)],act[2]||1100];if(n.cue[0]==='sweep')n.cue[0]='czsweep';if(n.cue[0]==='feed')n.cue[0]='czfeed'}
}
const czWater=n=>{for(let r=1;r<5;r++)for(const k of[0,1,2,3]){const x=n.x+DIRS[k][0]*r,y=n.y+DIRS[k][1]*r;if(W.inb(x,y)&&W.ground[W.I(x,y)]===G.WATER)return k}return null};
const czWith=a=>a.seat&&cz.on.find(b=>b!==a&&b.st==='at'&&b.seat&&b.pl===a.pl&&b.seat[0]===a.seat[0]&&!b.path.length)||null;
CLIPS.czsweep=(p,o)=>{const e=K(p,0,0,.1,1,.9,1,1,0),q=Math.sin(p*18.8);o.rx+=.16*e;o.aR+=(-.75+q*.3)*e;o.aL+=(-.95+q*.3)*e;o.oR-=.2*e;o.oL-=.25*e;o.ry+=q*.3*e;o.hx+=.2*e};
CLIPS.czfeed=(p,o)=>{const e=K(p,0,0,.25,1,.75,1,1,0),q=p>.35&&p<.6?1:0;o.rx+=.2*e;o.hx+=.3*e;o.aR+=(-.7-q*.5)*e;o.oR+=(.1+q*.35)*e;o.aL+=-.5*e;o.face='happy'};

/* a thing in the hand: one small mesh each, made once */
const CZ_GEO={},CZ_PROP={
  broom(g){g.limb([0,.42,.1],[0,-.42,.16],.014,.014,'board',[.66,.48,.3],{n:5});g.limb([0,-.36,.155],[0,-.56,.19],.03,.085,'fur',[.86,.7,.36],{n:7,cap:1})},
  book(g){for(const s of[-1,1])g.quad([.13,-.03,.12],[.13+s*.12,.01,.12],[.13+s*.12,.1,.26],[.13,.06,.26],'white',[.97,.94,.86],{n:[0,1,-.3]});g.box(.0,-.05,.1,.26,-.035,.26,'board',[.6,.22,.24],{back:1})},
  rod(g){g.limb([0,-.05,-.12],[0,.75,1.05],.016,.006,'board',[.5,.34,.2],{n:5});g.limb([0,.75,1.05],[0,-.5,1.15],.004,.004,'white',[.95,.95,1],{n:3});g.ellipsoid(0,-.5,1.15,.035,.035,.035,'white',[.9,.2,.18],{seg:6,ring:4})},
  cards(g){for(let i=0;i<4;i++){const a=(i-1.5)*.26,c=Math.cos(a),s=Math.sin(a);g.quad([.02+s*.02-.035*c,0,.06+i*.003],[.02+s*.02+.035*c,s*.03,.06+i*.003],[.02+s*.13+.035*c,.13*c,.06+i*.003],[.02+s*.13-.035*c,.13*c,.06+i*.003],'white',i%2?[1,.98,.94]:[.94,.9,.88],{n:[0,.3,-1]})}},
  brush(g){g.limb([0,-.05,0],[0,.14,.12],.01,.008,'board',[.8,.6,.34],{n:5});g.limb([0,.14,.12],[0,.19,.155],.014,.004,'fur',[.86,.26,.3],{n:5})},
  fiddle(g){g.ellipsoid(.12,.02,.08,.1,.07,.035,'board',[.72,.4,.18],{seg:9,ring:5});g.ellipsoid(.2,.05,.08,.07,.055,.032,'board',[.72,.4,.18],{seg:8,ring:5});g.limb([.25,.07,.09],[.46,.16,.1],.014,.011,'board',[.3,.18,.12],{n:5})}};
const czGeo=k=>{if(CZ_GEO[k])return CZ_GEO[k];const g=new Geo();g.exact=1;g.at(0,0,0);CZ_PROP[k](g);return CZ_GEO[k]=g.build()};
{const o=ent;ent=function(key,make,x,z,yaw,t,walk,q){
  if(key.charCodeAt(0)!==110||key.charCodeAt(1)!==99||key.charCodeAt(2)!==122)return o(key,make,x,z,yaw,t,walk,q);
  const a=cz.on.find(a=>a.n===q.actor);if(!a)return o(key,make,x,z,yaw,t,walk,q);const e=o(key,make,x,z,yaw,t,walk,q),s=a.p.scale,R=e.m.userData.rig,prop=(CZ_ACT[a.e[3]]||[])[3],want=a.st==='at'&&prop&&!a.aside?prop:null;
  e.m.scale.set(s[0],s[1],s[2]);if(e.czp!==want){if(e.czm){e.czm.parent.remove(e.czm);e.czm=null}e.czp=want;const j=want&&R&&R.armR&&R.armR.userData.j&&R.armR.userData.j[0];if(j){e.czm=new THREE.Mesh(czGeo(want),plainMat);e.czm.position.set(-.013,-.2,.03);j.add(e.czm)}if(R)R.hold=want==='book'?'read':null}
  czThin(e,a,R,t,walk);
  if(R){if(e.czs===undefined)e.czs=R.persona;const z=a.st==='at'&&(a.e[3]==='nap'||a.e[3]==='bathe'||a.e[3]==='sleep');R.persona=z?'sleepy':e.czs;const hf=a.e[3]==='haunt'?'shut':a.e[3]==='cry'&&a.st==='at'?'sad':null;if((R.hf||null)!==hf)R.wear(hf)}
  return e;
}}

/* A whole person is a dozen meshes, and a dozen people would be a hundred and fifty. Only the two or three nearest are whole.
   The others are the same person poured into one mesh, four times over: two poses for what they are doing and two for walking, changed like the pages of a flick book */
const czCast_=new Map(),czM1=new THREE.Matrix4(),czM2=new THREE.Matrix4(),czN=new THREE.Matrix3(),czV=new THREE.Vector3();
function czMelt(g){
  g.updateMatrixWorld(true);czM1.copy(g.matrixWorld).invert();const L=[];let n=0;const go=o=>{if(!o.visible||o.userData.cast)return;if(o.isMesh&&o.geometry.attributes.cen){L.push(o);n+=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count}for(const c of o.children)go(c)};go(g);
  const K_=['position','normal','uv','color','sway','gloss','cen'],A={},G_=new THREE.BufferGeometry();for(const k of K_)A[k]=new Float32Array(n*L[0].geometry.attributes[k].itemSize);let at=0;
  for(const m of L){czM2.multiplyMatrices(czM1,m.matrixWorld);czN.getNormalMatrix(czM2);const q=m.geometry,ix=q.index,c=ix?ix.count:q.attributes.position.count;for(const k of K_){const s=q.attributes[k],z=s.itemSize,src=s.array,to=A[k];for(let i=0;i<c;i++){const j=(ix?ix.getX(i):i)*z,o=(at+i)*z;for(let u=0;u<z;u++)to[o+u]=src[j+u];if(k==='position'||k==='cen'||k==='normal'){czV.set(src[j],src[j+1],src[j+2]);k==='normal'?czV.applyMatrix3(czN).normalize():czV.applyMatrix4(czM2);to[o]=czV.x;to[o+1]=czV.y;to[o+2]=czV.z}}}at+=c}
  for(const k of K_)G_.setAttribute(k,new THREE.BufferAttribute(A[k],L[0].geometry.attributes[k].itemSize));G_.computeBoundingSphere();return G_;
}
function czPages(e,a,R){
  const act=CZ_ACT[a.e[3]]||CZ_ACT.think,key=a.p.id+(a.st==='at'?a.e[3]:'')+dread();let q=czCast_.get(key);if(q){czCast_.delete(key);czCast_.set(key,q);return q}if(cz.melt)return null;cz.melt=1;
  const T=R.t,w=R.w,cl=R.clip,tl=R.tilt,lk=R.look,rs=e.m.rotation.y,per=2*PI/10.5,base=Math.ceil(T/per)*per+per*4-(R.seed%9)%per;R.look=null;R.talk=0;R.tilt=0;q=[];
  const c=act[1]&&act[1][0],clip=({sweep:'czsweep',feed:'czfeed'})[c]||c;for(const[i,at]of[[0,.35],[1,.62]]){R.w=0;R.clip=null;R.t=T+i;if(a.st==='at'&&clip)R.play(clip,4000,{at});for(let k=0;k<3;k++)R.tick(T+i+.05*(k+1),0,true);q.push(czMelt(e.m))}
  R.clip=null;for(const s of[.25,.75]){for(let k=0;k<3;k++){R.w=1;R.t=base+(k+s)*per-.05;R.tick(base+(k+s)*per,1,true)}q.push(czMelt(e.m))}
  R.t=T;R.w=w;R.clip=cl;R.tilt=tl;R.look=lk;R.tick(T+.001,0,true);czCast_.set(key,q);if(czCast_.size>26){const[k,o]=czCast_.entries().next().value;czCast_.delete(k);for(const g of o)g.dispose()}return q;
}
function czThin(e,a,R,t,walk){
  if(!R)return;const rt=R.inner;let q=null;if(!a.full&&!R.talk){q=czPages(e,a,R)}
  if(!q){if(e.czq){e.czq.visible=false;rt.visible=true;e.czq=null;e.m.userData.tick=e.czt}return}
  if(!e.czo){e.czo=new THREE.Mesh(q[0],plainMat);const c=new THREE.Mesh(q[0],castMat);c.onBeforeRender=castTick;c.renderOrder=.5;c.userData.cast=1;c.frustumCulled=false;e.czo.add(c);e.m.add(e.czo);e.czt=e.m.userData.tick}
  if(!e.czq){e.czq=e.czo;e.czq.visible=true;rt.visible=false;e.m.userData.tick=null}
  const g=q[walk?2+(Math.floor(t*3.4+a.p.age)&1):Math.floor(t*(a.e[3]==='dance'?2.4:.8)+a.p.age*.37)&1];if(e.czo.geometry!==g){e.czo.geometry=g;e.czo.children[0].geometry=g}e.czo.position.y=walk?Math.abs(Math.sin(t*10.6))*.05:0;
}
const czWhole=()=>{const L=cz.on.map(a=>[czGap(a)-(cz.talk&&(cz.talk.a===a||cz.talk.b===a)?2:0),a]).sort((a,b)=>a[0]-b[0]);L.forEach(([d,a],i)=>{a.full=i<3&&d<7})};

/* ---------- once in a while: who ought to be here? ---------- */
function czLook4(c){
  const h=mtHour(),jump=cz.h<0?1:Math.abs(((h-cz.h+36)%24)-12)>.25;cz.h=h;if(cz.c!==c||cz.W!==W||jump||cz.fresh){czEmpty();cz.c=c;cz.W=W;cz.fresh=1}
  const target=czTarget(),L=[];for(const p of CZ_CAST){if(p.c!==c)continue;const a=cz.on.find(a=>a.p===p),e=czWhere(p,h);if(a){if(a.e!==e){const moved=a.pl!==e[2]||a.end;a.e=e;if(moved){a.end=0;a.legs=0;a.must=1}}continue}if(e[2]==='home')continue;const q=czAt(c,e[2]);if(!q)continue;const d=Math.max(Math.abs(q.x-S.x),Math.abs(q.y-S.y));if(d<30)L.push([target===p.id?-1:d,p,e])}
  L.sort((a,b)=>a[0]-b[0]);
  for(const[,p,e]of L){if(cz.on.length>=CZ_MAX)break;const s=czSeat(p,e[2]);if(!s)continue;const x=s[2]-cz.o[0],y=s[3]-cz.o[1],see=Math.max(Math.abs(x-S.x),Math.abs(y-S.y)),late=(h-e[0]+24)%24;
    if(!cz.fresh&&see<14||!cz.fresh&&late<.5){/* they walk in */if(cz.plan)break;const t=czEdge(x,y,20);if(!t||Math.max(Math.abs(t[0]-S.x),Math.abs(t[1]-S.y))<12){if(see<14)continue}else{const a=czIn(p,e,t[0],t[1]);a.st='go';a.seat=s;if(!czGo(a,s[2],s[3])){czOut(a)}break}}
    if(x===S.x&&y===S.y)continue;const a=czIn(p,e,x,y);a.seat=s}
  cz.fresh=0;czMarks();
}
function czFrame(dt){
  const c=typeof early==='function'&&early()?null:czCity();if(!c){if(cz.on.length)czEmpty();cz.c=null;cz.fresh=1;return}
  const o=czOrigin();if(o[0]!==cz.o[0]||o[1]!==cz.o[1]){cz.o=o;for(const a of cz.on)czPut(a);W.nb=null;cz.t=0}cz.plan=0;cz.melt=0;
  if((cz.t-=dt)<0||cz.W!==W){cz.t=.3;czLook4(c);czWhole();czWatch();for(const a of cz.on)if(!W.npcs.includes(a.n)){W.npcs.push(a.n);W.nb=null}}
  for(let i=cz.on.length-1;i>=0;i--){const a=cz.on[i];if(czGap(a)>38){czOut(a);continue}if((a.must||a.again)&&!cz.plan&&a.n.t>=1){a.must=a.again=0;czLeave(a)}czStep(a,dt)}
  czChat(dt);
}
{const o=questTick;questTick=dt=>{o(dt);if(!room)czFrame(dt)}}
/* anything that moves you without walking starts the street again from the clock */
{const o=closeRoom;closeRoom=(...a)=>{cz.fresh=1;return o(...a)}}

/* ---------- in your way? ---------- */
function czAside(a){
  const n=a.n;if(n.t<1)return false;const opts=[(S.dir===0||S.dir===3)?1:0,(S.dir===0||S.dir===3)?2:3,S.dir].map(k=>[a.gx+DIRS[k][0],a.gy+DIRS[k][1]]),T=P.trail;let q=opts.find(([x,y])=>{const X=x-cz.o[0],Y=y-cz.o[1];return czOpen(X,Y)&&!(T&&T.x===X&&T.y===Y)&&!cz.on.some(b=>b.gx===x&&b.gy===y)&&!npcAt(X,Y)});
  /* nowhere to go: you change places */
  if(!q)q=[S.x+cz.o[0],S.y+cz.o[1]];a.hx=a.gx;a.hy=a.gy;[a.gx,a.gy]=q;n.t=0;n.dir=DIRS.findIndex(([u,v])=>u===a.gx-a.hx&&v===a.gy-a.hy);if(n.dir<0)n.dir=0;czPut(a);a.aside=3.5;if(a.path.length){const e=a.path[a.path.length-1];a.path=[];a.aside=.8;a.re=e}W.nb=null;if(Math.random()<.4)n.bark={t:r1(['Sorry!','After you.','Oh! Mind yourself.','I will budge up.']),u:performance.now()+1500};return true;
}
let czLean=0,czLeanT=0;
addEventListener('DOMContentLoaded',()=>{const o=tryStep;tryStep=(d,go)=>{
  if(!room&&cz.on.length){const x=S.x+DIRS[d][0],y=S.y+DIRS[d][1],a=cz.on.find(a=>a.n.x===x&&a.n.y===y);if(a&&!solidAt(x,y)){const now=performance.now();if(!go){S.dir=d;if(now-czLeanT>400)czLean=now;czLeanT=now;if(now-czLean<240)return false}if(!czAside(a))return false}}
  return o(d,go)}});

/* ---------- overheard ---------- */
const czShut=e=>['haunt','nap','sleep','cry'].includes(e[3]);
function czChat(dt){
  const now=performance.now(),c=cz.talk;if(c){if(now>c.u){const l=c.L[c.i++];if(!l||!cz.on.includes(c.a)||!cz.on.includes(c.b)||c.a.st!=='at'||c.b.st!=='at'){cz.talk=null;cz.say=7+Math.random()*9;return}const s=c.i%2?c.a:c.b,ms=1500+l.length*42;s.n.bark={t:l,u:now+ms};s.n.cue=[l.includes('!')?'point':'nod',800];c.u=now+ms+250}return}
  if((cz.say-=dt)>0)return;cz.say=2;
  for(const a of cz.on){if(a.st!=='at'||czGap(a)>9||a.aside||czShut(a.e))continue;const b=czWith(a);if(!b||czShut(b.e))continue;const t=a.p.ties.find(t=>t.o===b.p.id);if(!t||!t.tie.say.length)continue;const A=t.tie.a===a.p.id?a:b,B_=A===a?b:a;cz.talk={a:A,b:B_,L:t.tie.say[(cz.ti=(cz.ti||0)+1)%t.tie.say.length],i:0,u:0};
    /* you were close enough to work out how it is between them */
    if(czGap(a)<6)for(const[p,q]of[[a.p,b.p],[b.p,a.p]])if(czS().m[p.id])czM(p.id).t|=1<<p.ties.findIndex(t=>t.o===q.id);return}
}
const czWrap=(t,n=34)=>{if(t.length<=n)return[t];const o=[];let l='';for(const w of t.split(' ')){if((l+' '+w).length>n&&l){o.push(l);l=w}else l=l?l+' '+w:w}if(l)o.push(l);return o};
{const o=questLabels;questLabels=()=>{o();const now=performance.now();for(const a of cz.on){const n=a.n;if(!n.bark)continue;if(now>n.bark.u){n.bark=null;continue}if(czGap(a)>11)continue;const q=project(cam3,n.fx+.5,heightAt(n.fx+.5,n.fy+.6)+1.32*a.p.scale[1],n.fy+.6),L=n.bark.L||(n.bark.L=czWrap(n.bark.t));L.forEach((t,i)=>label(t,q.x,q.y-14-(L.length-1-i)*15,'#fff6e0','#2a1235'))}czArrow()}}

/* ---------- talking ---------- */
const czHi=h=>h<5?'You are up late.':h<11?'Good morning.':h<17?'Hello.':h<22?'Good evening.':'It is late. Hello.';
function czPool(p,e,h){
  const T=h>=5&&h<11?'m':h>=11&&h<17?'a':h>=17&&h<22?'e':'n',dk=dread()>0,A=[],B=[];for(const[k,t]of p.lines){if(k==='@'+e[3]||k==='#'+e[2])A.unshift(t);else if(k===T)A.push(t);else if(k==='x')B.push(t);else if(k===(dk?'d':'o'))B.push(t)}
  if(!A.length){const q=p.lines.filter(l=>l[0]===(dk?'d':'o'));A.push(q[q.length-1][1])}return[A,B];
}
const czKnow=(p,e)=>{czM(p.id).k|=1<<Math.min(15,czIx(p,e))};
/* where somebody is just now, as a friend of theirs would put it */
function czSaid(q){const e=czWhere(q);if(e[2]==='home')return e[3]==='sleep'||e[3]==='nap'?`${q.first} is at home in bed until ${mtTime(e[1]%24)}.`:`${q.first} is at home until ${mtTime(e[1]%24)}.`;return`At this hour? Try ${czPlace(e[2])}. Until ${mtTime(e[1]%24)}, or thereabouts.`}
async function czTalk(a){
  const{p,n}=a,m=czM(p.id),h=mtHour(),e=a.e,L=LOOKS[p.look],s=l=>{mode='talk';talkNpc=n;return say(p.n,sgTx([].concat(l)),L)};n.dir=[3,2,1,0][S.dir];n.bark=null;n.w=0;
  try{
    if(e[3]==='haunt'&&a.st==='at'){await s([`(${p.first} is standing quite still. Both eyes are shut.)`,...p.lines.filter(l=>l[0]==='@haunt').map(l=>l[1])]);czKnow(p,e);return}
    if(await czJobTalk(p,s))return;
    const day=mtDay(),first=!m.n,fresh=m.d!==day;if(fresh){m.n=Math.min(9999,m.n+1);m.d=day}const[A,B]=czPool(p,e,h),q=m.q++,O=[];
    if(first)O.push(`${czHi(h)} ${p.n}, ${p.job}.`);O.push(a.st==='go'?`I am just on my way ${e[2]==='home'?'home':'to '+czPlace(e[2])}.`:A[q%A.length]);if(B.length)O.push(B[q%B.length]);
    czKnow(p,e);if(fresh&&m.n===3){const it=['bun','tonic','ring','berry'].filter(k=>ITEMS[k])[hashStr(p.id)%2]||'tonic';S.bag[it]=(S.bag[it]||0)+2;O.push('Here. I had two of these over. I say over. I got them for you.');toast(`${p.first} gives you 2 × ${ITEMS[it].n}.`)}else if(fresh&&m.n===7){S.coins+=120;S.bag.gring=(S.bag.gring||0)+1;O.push('You always stop. Do you know that? Most people are on their way to somewhere. Put this in your pocket.');toast(`${p.first} gives you a Gilded Ring and 120 coins.`,4400);hud()}
    /* a bit of tomorrow, one piece at a time */
    else if(fresh&&m.n>1){const D=czDay(p),i=czIx(p,e),nx=D[(i+1)%D.length];if(!(m.k>>Math.min(15,D.indexOf(nx))&1)){czKnow(p,nx);O.push(nx[2]==='home'?`I go home at ${mtTime(nx[0]%24)}.`:`If you want me later, I am at ${czPlace(nx[2])} from ${mtTime(nx[0]%24)}.`)}}
    const T=p.ties.slice(0,3);mode='talk';talkNpc=n;const k=await say(p.n,sgTx(O),L,['Goodbye',...T.map(t=>`Ask about ${CZ_BY[t.o].n}`)]);
    if(k>0){const t=T[k-1],o=CZ_BY[t.o];m.t|=1<<p.ties.indexOf(t);const X=[t.t];if(o.c===p.c)X.push(czSaid(o));else X.push(`${o.first} is in another city. We write.`);await s(X)}
  }finally{mode='world';talkNpc=null;czMarks();hud();save()}
}

/* ---------- small stories ---------- */
const czStepOf=J=>{const k=czS().j[J.id];return k===undefined||k>=J.steps.length?null:J.steps[k]};
const czOffer=p=>{const s=czS();return CZ_JOBS.find(J=>J.who===p.id&&s.j[J.id]===undefined&&ribN()>=J.rib[0]&&ribN()<=J.rib[1]&&(J.has||[]).every(sgHas)&&Object.values(s.j).filter(k=>k!==CZ_DONE).length<6)};
const czHour=(q,h=mtHour())=>!q.h||(q.h[0]<q.h[1]?h>=q.h[0]&&h<q.h[1]:h>=q.h[0]||h<q.h[1]);
const czWants=(p,e)=>CZ_JOBS.find(J=>{const q=czStepOf(J);return q&&q.t===p.id&&(!q.at||q.at===e[2])&&czHour(q)});
/* who or what the story that you follow is about just now */
const czFollow=()=>{const s=czS(),J=CZ_JOBS.find(J=>J.id===s.f);return J&&czStepOf(J)?J:null},czTarget=()=>{const J=czFollow(),q=J&&czStepOf(J);return q?q.t||q.s||null:null};
function czMarks(){for(const a of cz.on)a.n.mark=czWants(a.p,a.e)?'?':czOffer(a.p)?'!':''}
function czPay(J){const t=[];for(const k in J.pay){const v=k==='coins'?J.pay[k]+ribN()*20:J.pay[k];if(k==='coins')S.coins+=v;else S.bag[k]=(S.bag[k]||0)+v;t.push(k==='coins'?`${v} coins`:`${v} × ${ITEMS[k].n}`)}S.made.cz=(S.made.cz||0)+1;snd('up');toast(`${J.n}: finished. You get ${t.join(', ')}.`,5200)}
function czNext(J){const s=czS();s.j[J.id]=(s.j[J.id]??-1)+1;if(s.j[J.id]>=J.steps.length){s.j[J.id]=CZ_DONE;if(s.f===J.id)s.f=(CZ_JOBS.find(K=>czStepOf(K))||{}).id||null;czPay(J)}else{s.f=J.id;toast(sgTx(J.steps[s.j[J.id]].do)[0],6500)}cz.late=null;czMarks();save(true)}
/* the picture that goes with it. False only if you turned away from it */
async function czFilm(k){const e=SAGA.find(e=>[].concat(e.at||[]).includes(k));if(!e||sgS().done[e.id]||S.end||!sgIf(e))return true;await Saga.mark({id:k});return!!sgS().done[e.id]}
async function czTell(q,s){if(q.film&&q.t){await s(q.say.slice(0,2));if(!await czFilm(q.film))return false}else await s(q.say);if(q.pick){mode='talk';const who=q.t?CZ_BY[q.t]:null,k=await say(who?who.n:'',['...'],who?LOOKS[who.look]:null,q.pick.map(o=>o[0]));await s(q.pick[clamp(k|0,0,q.pick.length-1)][1])}if(q.film&&!q.t){if(!await czFilm(q.film))return false}return true}
async function czJobTalk(p,s){
  const J=czWants(p,czWhere(p)),m=czM(p.id);if(J){const q=czStepOf(J);if(!m.n){m.n=1;m.d=mtDay()}czKnow(p,czWhere(p));if(await czTell(q,s)){mode='talk';czNext(J)}return true}
  const N=czOffer(p);if(N){if(!m.n){m.n=1;m.d=mtDay()}czKnow(p,czWhere(p));await s(N.ask);mode='talk';const k=await say(p.n,['Will you?'],LOOKS[p.look],[N.yes,'Not today']);if(k===0){czNext(N);await s([sgTx(N.steps[0].do)[0]])}else await s(['No, no. I understand. You have got a face like somebody who has a lot to carry.']);return true}
  const s_=czS(),last=CZ_JOBS.filter(J=>J.who===p.id&&s_.j[J.id]===CZ_DONE).pop();if(last&&m.d!==mtDay()){m.n++;m.d=mtDay();czKnow(p,czWhere(p));await s(last.end);return true}
  return false;
}
/* the parts of a story where nobody has to be spoken to: you only have to be there, at the right hour */
function czWatch(){
  if(!isFree()||P.t<1&&P.path.length>3||sgBusy||cz.busy||performance.now()<cz.cool)return;const s=czS();
  for(const J of CZ_JOBS){const q=czStepOf(J);if(!q||J.who[0]!==cz.c)continue;
    if(q.by){const h=mtHour(),past=h>=q.by[0]&&h<q.by[0]+1.5;if(past&&cz.late!==J.id+mtDay()){cz.late=J.id+mtDay();toast(q.by[1],6000)}}
    if(q.s){const a=cz.on.find(a=>a.p.id===q.s&&a.st==='at'&&a.pl===q.at);if(!a||czGap(a)>6)continue}else if(q.g){if(!czHour(q))continue;const t=czAt(cz.c,q.g);if(!t||Math.max(Math.abs(t.x-S.x),Math.abs(t.y-S.y))>6)continue}else continue;
    cz.busy=1;P.path=[];after=null;keys.clear();hold=null;mode='talk';(async()=>{let ok=false;try{ok=await czTell(q,l=>{mode='talk';return say('',sgTx(l),null)})}finally{cz.busy=0;mode='world';$('hud').hidden=false;if(ok){if(q.s)czKnow(CZ_BY[q.s],czWhere(CZ_BY[q.s]));czNext(J)}else cz.cool=performance.now()+25000;hud()}})();return}
}
/* a small arrow for the story that you follow */
const czCompass=(dx,dy)=>['east','south-east','south','south-west','west','north-west','north','north-east'][Math.round(Math.atan2(dy,dx)/(PI/4)+8)%8];
function czGoal(J){
  const q=czStepOf(J);if(!q)return null;const id=q.t||q.s,c=J.who[0];if(!id)return{c,pl:q.g,when:czHour(q)?null:`from ${mtTime(q.h[0]%24)}`,n:czPlace(q.g)};
  const p=CZ_BY[id],e=czWhere(p);if((!q.at||e[2]===q.at)&&e[2]!=='home'&&czHour(q))return{c,id,pl:e[2],n:p.first};
  const h=mtHour(),D=czDay(p),nx=D.map(d=>[(d[0]-h+24)%24,d]).sort((a,b)=>a[0]-b[0]).find(([,d])=>d[2]!=='home'&&(!q.at||d[2]===q.at));return nx?{c,id,pl:nx[1][2],n:p.first,when:`from ${mtTime(nx[1][0]%24)}`}:null;
}
function czArrow(){
  if(mode!=='world'||room||!$('talk').hidden)return;const J=czFollow();if(!J||J.who[0]!==cz.c)return;const g=czGoal(J);if(!g)return;const a=g.id&&!g.when&&cz.on.find(a=>a.p.id===g.id),o=cz.o,t=a?{x:a.gx,y:a.gy}:czFar(cz.c,g.pl);if(!t)return;const dx=t.x-o[0]-P.fx,dy=t.y-o[1]-P.fy,d=Math.round(Math.hypot(dx,dy)),u=project(cam3,P.fx+.5,heightAt(P.fx+.5,P.fy+.6)+.6,P.fy+.6);
  if(d>4){const v=project(cam3,P.fx+.5+dx/d*2,heightAt(P.fx+.5,P.fy+.6)+.6,P.fy+.6+dy/d*2),r=Math.atan2(v.y-u.y,v.x-u.x),x=Math.round(u.x+Math.cos(r)*36),y=Math.round(u.y+Math.sin(r)*30);X.save();X.translate(x,y);X.rotate(r);for(const[k,c]of[[8,'#0b0820'],[6,'#7ff0c0']]){X.fillStyle=c;X.beginPath();X.moveTo(k,0);X.lineTo(-k*.7,-k*.8);X.lineTo(-k*.7,k*.8);X.fill()}X.restore()}
  label(`${g.n}${d>4?', '+d+' steps':''}${g.when?', '+g.when:''}`,lowW*.7,lowH-26,'#1c6b5a');
}

/* ---------- the People tab ---------- */
let czTab=null;
function czPeople(){
  const s=czS(),met=CZ_CAST.filter(p=>s.m[p.id]&&s.m[p.id].n),c=czTab||cz.c||(met[0]||{}).c||'b',town=k=>{const t=W.towns.find(t=>t.id===k);return t?t.n:k},J=CZ_JOBS.filter(J=>czStepOf(J)),done=CZ_JOBS.filter(J=>s.j[J.id]===CZ_DONE).length,here=met.filter(p=>p.c===c),R=()=>bagPanel('people');
  const card=p=>{const m=s.m[p.id],D=czDay(p),f=document.createElement('canvas');f.width=f.height=96;f.style.cssText='width:72px;height:72px;flex:none;align-self:flex-start';setTimeout(()=>{if(f.isConnected)f.getContext('2d').drawImage(personSnap(LOOKS[p.look]),0,0,96,96)},0);const k=D.map((e,i)=>m.k>>Math.min(15,i)&1?`${mtTime(e[0]%24)} to ${mtTime(e[1]%24)}: ${e[2]==='home'?'at home':czPlace(e[2])}${e[2]==='home'&&e[3]!=='sleep'||e[3]==='sleep'?'':', '+(CZ_ACT[e[3]]||[''])[0]}`:null).filter(Boolean),t=p.ties.filter((t,i)=>m.t>>i&1).map(t=>{const o=CZ_BY[t.o];return/^(is|was|has|used|does|would|will|once|owes|keeps|brings|gets|sends|secretly|leaves|thinks|plays|lodges|sells|buys|sings|loves|trades|avoids|looks|teaches|rings|works|employs|chases|chased|carries|watches|naps|preaches|checks|broadcasts|listens|loses|won|lost|made|makes|compares|shows|paid|rowed|helps|taught|tattooed|dug|corrects|admires|rides|builds|runs|feeds|hired|grateful|quietly)/.test(t.k)?`${SG_CAP(t.k)} ${o.n}`:`${SG_CAP(t.k)}: ${o.n}`});
    return el('div.item',{style:'align-items:flex-start'},f,el('div',el('b',p.n),el('small',`${SG_CAP(p.job)}. ${m.n>2?p.bio:''}`),...k.map(l=>el('small',l)),k.length<D.length?el('small',{style:'opacity:.7'},k.length?'You do not know the rest of the day yet. Stop and talk again.':'You do not know where to find them yet.'):null,...t.map(l=>el('small',{style:'color:#ffd98a'},l+'.'))))};
  return[J.length?el('h3','Things that people have asked of you'):null,J.length?el('div.list',J.map(j=>{const g=czGoal(j),w=g&&cz.c===g.c?czFar(cz.c,g.pl):null,dx=w?w.x-cz.o[0]-S.x:0,dy=w?w.y-cz.o[1]-S.y:0,d=Math.round(Math.hypot(dx,dy));return el('div.item',el('div',el('b',j.n),el('small',sgTx(czStepOf(j).do)[0]),el('small',{style:'opacity:.8'},`In ${town(j.who[0])}. It is ${mtTime()} now.${w&&d>6?` ${SG_CAP(g.n)}: about ${d} steps to the ${czCompass(dx,dy)}${g.when?', '+g.when:''}.`:''}`)),el('button'+(s.f===j.id?'.sun':''),{onclick:()=>{s.f=s.f===j.id?null:j.id;czMarks();R()}},s.f===j.id?'Following':'Follow'))})):null,
    el('h3',`People you have met: ${met.length} of ${CZ_CAST.length}`),done?el('p.tiny',`You have helped with ${done} of ${CZ_JOBS.length} things.`):null,el('div.tabs',[...CZ_CITIES].map(k=>el('button'+(k===c?'.on':''),{onclick:()=>{czTab=k;R()}},`${S.visited[k]?town(k):'?'} (${met.filter(p=>p.c===k).length})`))),
    here.length?el('div.list',here.map(card)):el('p.tiny',S.visited[c]?'Nobody here yet. People keep to their hours. If a street is empty, come back at another time of day.':'You have not been there yet.')];
}
{const o=bagPanel;bagPanel=(tab='items')=>{o(tab==='people'?'story':tab);const b=$('pbody'),t=b.querySelector('.tabs');if(!t)return;t.append(el('button'+(tab==='people'?'.on':''),{onclick:()=>{czTab=null;bagPanel('people')}},'People'));if(tab==='people'){for(const q of t.children)if(q!==t.lastChild)q.classList.remove('on');while(t.nextSibling)t.nextSibling.remove();b.append(...czPeople().flat(3).filter(Boolean))}}}

/* ---------- inside a venue ---------- */
/* if a room belongs to a place that somebody is at, they are in it */
{const o=makeRoom;makeRoom=b=>{const c=czCity(),R=o(b);try{const k=b&&(b.vn||String(b.k||'').replace(/^v_/,''));if(!R||!c||!CZ_VEN[k])return R;for(const p of CZ_CAST.filter(p=>p.c===c&&czWhere(p)[2]==='v:'+k).slice(0,4)){const q=mtFree(R),n=mtAdd(R,{id:'cz_'+p.id,cz:p.id,x:q[0],y:q[1],n:p.n,look:p.look,small:p.scale[1]<.85?1:0,still:1,stay:1,fixd:1,lines:[p.lines[0][1]]});if(n){const a={p,n,e:czWhere(p),st:'at'};n.act=()=>czTalk(a)}}}catch(x){console.error(x)}return R}}

/* the answers in a conversation, from the keyboard: 1 to 4, or up and down */
addEventListener('keydown',e=>{const t=$('talk');if(!t||t.hidden)return;const L=[...document.querySelectorAll('#choices button')];if(!L.length)return;if(/^[1-9]$/.test(e.key)){const b=L[+e.key-1];if(b&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();b.click()}}else if(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();const i=L.indexOf(document.activeElement),d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1;L[i<0?0:(i+d+L.length)%L.length].focus()}},true);
/* seen from outside, for tests and for the others */
const Cast={at:(id,h)=>{const e=czWhere(CZ_BY[id],h??mtHour());return{place:e[2],act:e[3],until:e[1]}},near:()=>cz.on.map(a=>a.p.id),here:(c,pl,h)=>CZ_CAST.filter(p=>p.c===c&&czWhere(p,h??mtHour())[2]===pl).map(p=>p.id)};
