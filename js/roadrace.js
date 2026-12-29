/* Town to town, against Gaz Gasket. Whoever wins, you end up in the next city: it is a road, and that is where it goes.
   It borrows the rally's road from redline.js and puts cars on it. S.wh.r = {city you left from: races won}. */
const RR_TRIP={b:'c',c:'e',e:'n',n:'i',i:'h',h:'f',f:'k',k:'b'},RR_ORD='bcenihfk';
/* [length, bend, climb, country] */
Object.assign(COURSES,{
 road_b:[[220,0,0,'meadow'],[180,.5,.1],[160,-.6,.2],[200,0,-.25],[180,.8,0],[160,-.8,0],[260,0,.1,'amber'],[180,-.6,.25],[220,.4,-.3],[160,.9,0],[260,0,0,'meadow'],[200,-.7,.2],[180,.6,-.2],[300,0,0],[180,-.5,0],[320,0,0]],
 road_c:[[200,0,0,'meadow'],[220,-.6,-.1],[180,.7,0],[240,0,.2,'canopy'],[180,-.8,0],[200,.6,-.2],[220,-.4,0],[200,0,-.25],[180,.9,0],[260,-.3,0,'meadow'],[220,-.7,.1],[220,.5,0],[340,0,0]],
 road_e:[[220,0,0,'meadow'],[200,.6,.1],[220,-.5,0],[200,.8,.2,'amber'],[200,-.8,-.2],[260,0,0],[180,.6,0],[220,-.6,.2,'canopy'],[220,.4,-.2],[200,-.9,0],[260,0,0,'amber'],[340,0,0]],
 road_n:[[200,0,0,'amber'],[200,-.7,.2],[220,.5,0],[200,0,.3,'badlands'],[220,.7,0],[200,-.7,-.3],[240,0,0,'tunnel'],[240,.5,0,'storm'],[200,-.8,.2],[220,.6,-.2],[240,-.5,0],[340,0,0]],
 road_i:[[220,0,0,'storm'],[200,.8,.2],[200,-.8,0],[240,0,.3],[220,.6,-.3,'bone'],[200,-.9,0],[220,.5,.2],[260,0,0,'storm'],[200,-.6,-.2],[220,.8,0],[340,0,0]],
 road_h:[[220,0,0,'bone'],[200,-.6,.2],[220,.8,0,'badlands'],[260,0,.3],[200,-.9,-.1],[220,.7,0,'tunnel'],[240,-.5,0,'tunnel'],[220,.8,-.3,'badlands'],[240,-.6,0],[340,0,0]],
 road_f:[[200,0,0,'badlands'],[180,.9,.2],[180,-.9,.2],[180,.9,.2],[180,-.9,0],[240,0,-.3],[220,.6,-.3],[220,-.6,0],[260,0,0],[220,.8,.1],[340,0,0]],
 road_k:[[240,0,0,'badlands'],[220,-.5,-.2],[220,.6,-.2],[240,0,0,'amber'],[200,-.8,.1],[200,.8,0],[260,0,-.2],[220,-.6,0,'meadow'],[220,.5,.1],[200,-.4,0],[340,0,0]]});
RCOL.meadow=[[.42,.68,.3],[.38,.63,.27]];RAIR.meadow=[[.7,.88,1],[.7,.66,.5]];RPROP.meadow='meadow';
function rrCar(scene,id,ci,look,seed){const w=whOf(id),g=new THREE.Group(),tip=new THREE.Group(),b=new THREE.Mesh(whGeo(w,ci),plainMat);b.rotation.y=PI;tip.add(b);g.add(tip,shadowMesh(w.two?1.2:2.4));scene.add(g);const a={g,tip,k:id,lat:0,y:0,vy:0,lean:0,mon:null,car:1};
  if(look&&(w.two||w.b.open)){const m=personModel(look,seed||5),h=new THREE.Group();m.position.set(w.two?0:-.24,w.two?.24:.12,w.two?-.24:-.62);if(!w.two)m.scale.setScalar(.9);h.rotation.y=PI;h.add(m);tip.add(h);a.m=m}return a}
const rrSpeed=id=>.9+(whOf(id).top-13)/25*.2;
LOOKS.rr_gaz=MT_LOOK({shirt:'#e8641c',hair:'#f0d060',skin:'#e8b088',pants:'#28304a',nobag:1,p:{hair:'slick',age:.3,smirk:7}});
const RR_SAY={ahead:['"Is that all of it? Is that ALL of the pedal?"','"I can see your face from here! It is behind me!"','"I have had time to do my hair! It did not need doing!"','"Tell the next town I said hello! Oh wait. I will."'],behind:['"That is not fair! You went round the corner!"','"I am letting you! I am LETTING you!"','"My mirrors are off! This does not count!"','"You are blocking the view of my car!"']};
const rrLock=c=>{const n=RR_TRIP[c],i=RR_ORD.indexOf(n);return S.visited[n]||c==='b'||ribN()>=Math.max(1,i-1)};
async function rrGaz(c){
  if(early())return say('Gaz Gasket',['Come back when you are old enough to be overtaken.'],LOOKS.rr_gaz);
  const q=whS(),n=RR_TRIP[c],T=(CT.IW||W).towns.find(t=>t.id===n),L=WHEELS.filter(w=>w.id in q.o&&w.id!=='bike');
  if(!S.got.rrGaz){S.got.rrGaz=1;await say('Gaz Gasket',['Gaz Gasket. You have heard of me. No? You have heard me, then. Both exhausts. All night.','I race town to town. No rings, no stopwatch. There is one road out, and one of us gets to the other end of it first.'],LOOKS.rr_gaz)}
  if(!rrLock(c)){await say('Gaz Gasket',[`${T.n}? In THAT condition? They would eat you, and then they would eat my upholstery. Win a few more ribbons.`],LOOKS.rr_gaz);mode='world';return}
  if(!L.length){await say('Gaz Gasket',['On a push bike? I am a show-off. I am not a monster. Go and see Baz, or that old girl at the mill. She has got a moped she wants rid of.'],LOOKS.rr_gaz);mode='world';return}
  const best=L.slice().sort((a,b)=>b.top-a.top),cur=L.find(w=>w.id===q.c),pick=[...(cur?[cur]:[]),...best.filter(w=>w!==cur)].slice(0,3),k=await say('Gaz Gasket',[r1(['You, me, and a road that cannot be bothered with a speed limit.','I am off anyway. I might as well be off with somebody to beat.','Last one there buys the chips.']),`Next stop, ${T.n}. It is level ${T.lv} out that way. Win or lose, that is where you will be standing.`],LOOKS.rr_gaz,[...pick.map(w=>'Race in the '+w.n),'Not today']);
  if(k==null||k>=pick.length){mode='world';return}
  await rrRace(c,pick[k].id);
}
async function rrRace(c,id){
  const q=whS(),n=RR_TRIP[c],won0=(q.r||{})[c]||0;if(WV.on)whOff(1);WV.park=null;P.path=[];after=null;keys.clear();hold=null;q.c=id;
  let nt=6,last=0;const chat=setInterval(()=>{if(!rl||rl.state!=='run'||--nt>0)return;const g=rl.R[0].s-rl.s,k=g>3?'ahead':g<-3?'behind':0;if(!k)return;nt=9;last=(last+1)%4;rlNote(RR_SAY[k][last])},1000);
  let r;try{r=await rlRace('road_'+c,{you:id,yc:q.o[id]||0,rival:'dumpa',skill:clamp(.89*rrSpeed(id)*(1+Math.min(3,won0)*.015),.8,1.02)})}finally{clearInterval(chat)}
  /* the road goes to the next town, whoever wins */
  const T=(CT.IW||W).towns.find(t=>t.id===n);q.r=q.r||{};let pay=0,ex='';if(r.won){pay=won0?90:450;S.coins+=pay;q.r[c]=Math.min(99,won0+1);if(RR_ORD.split('').every(k=>q.r[k])&&!('dumpa'in q.o)){q.o.dumpa=0;ex=' You have beaten him down every road on the island. He gives you the keys to the Dumpa and walks off. He walks FAST.'}}else{const f=Math.min(S.coins,40);S.coins-=f;ex=f?` The chips cost you ${f} coins.`:' He has to buy the chips. He is furious.'}
  if(room)closeRoom(false);if(CT.on)CT.leave();S.visited[n]=1;CT.enter(n,'gate');ctMark();music('auto');mode='world';$('hud').hidden=false;S.clock+=12;hud();checkGoals();
  await say('Gaz Gasket',r.won?r1([['The sun was in my eyes. And the road. The road was in my eyes.','Same again from here. When my hands stop doing that.'],['You cheated. I do not know how. Going faster, I think.']]):r1([['Chips! Big ones! With the GOOD vinegar!','You are not bad. You are not me, but who is? Me.'],['Did you stop for a sandwich? Tell me that you stopped for a sandwich.']]),LOOKS.rr_gaz);
  mode='world';toast(`${T.n}. ${r.won?`You got here first, in ${r.time.toFixed(1)} seconds. ${pay} coins.`:'You got here second.'}${ex}`,6500);save(true);
}
/* he waits in every big city: outside the dealer in Anvildell, by the garage in the others, sitting on his own bonnet */
const RR_CAR={m:null};
function rrPut(c,sx,sy,an,q,I){const at=c==='b'?(sx===71&&sy===71?[28,22]:null):an==='garage'?[50,47]:null;if(!at)return;for(let r=0;r<9;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const x=at[0]+i,y=at[1]+j,k=I(x,y);if(q.s[k]||!q.g[k]||q.B.some(b=>Math.abs(b.dx-x)<2&&y>b.dy&&y<b.dy+3))continue;q.N.push({id:'gaz_'+c,x,y,dir:0,n:'Gaz Gasket',lines:[''],look:'rr_gaz',town:c,mark:'!',act:()=>rrGaz(c)});return}}
function rrShow(){const n=CT.on&&!room?nearBy().npcs.find(n=>String(n.id).startsWith('gaz_')):null;if(!RR_CAR.m){if(!n)return;RR_CAR.m=new THREE.Mesh(whGeo(whOf('dumpa'),1),plainMat)}if(!n){if(RR_CAR.m.parent)RR_CAR.m.parent.remove(RR_CAR.m);return}if(RR_CAR.m.parent!==worldScene)worldScene.add(RR_CAR.m);RR_CAR.m.position.set(n.x+.5,heightAt(n.x+.5,n.y-1.4)+.02,n.y-1.4);RR_CAR.m.rotation.y=PI/2}
