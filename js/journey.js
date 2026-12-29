/* Getting about in a big country: what you have seen of it, the map, the little map, signposts, landmarks, running and riding.
   S.fog: which 8-tile squares you have seen (packed bits). S.marks: landmarks found. S.got.saddle: you may ride. */
const FC=8,FW=Math.ceil(WW/FC),FH=Math.ceil(WH/FC);let fog=null,fogN=0,fogAt=-1,fogCv=null;
function fogOpen(){
  fog=new Uint8Array(FW*FH);fogAt=-1;fogN=0;fogCv=null;S.marks=S.marks||{};
  if(S.fog)try{const b=atob(S.fog);for(let i=0;i<fog.length;i++)if(b.charCodeAt(i>>3)>>(i&7)&1){fog[i]=1;fogN++}}catch(e){}
  for(const t of W.towns)if(S.visited[t.id])fogSee(t.x,t.y,4);fogSee(S.x,S.y,3);
}
function fogSee(x,y,r=2.6){const cx=x/FC-.5,cy=y/FC-.5;let n=0;for(let b=Math.max(0,Math.floor(cy-r));b<=Math.min(FH-1,cy+r+1);b++)for(let a=Math.max(0,Math.floor(cx-r));a<=Math.min(FW-1,cx+r+1);a++)if(Math.hypot(a-cx,b-cy)<=r&&!fog[b*FW+a]){fog[b*FW+a]=1;n++}if(n){fogN+=n;fogCv=null;const o=new Uint8Array(Math.ceil(fog.length/8));for(let i=0;i<fog.length;i++)if(fog[i])o[i>>3]|=1<<(i&7);S.fog=btoa(String.fromCharCode(...o))}return n}
const seenAt=(x,y)=>!!fog&&!!fog[clamp(Math.floor(y/FC),0,FH-1)*FW+clamp(Math.floor(x/FC),0,FW-1)];

/* ---------- each step outside ---------- */
function journeyStep(){
  if(Math.random()<.012&&W.biome(S.x,S.y)==='storm')snd('thunder');
  const k=Math.floor(S.y/4)*1000+Math.floor(S.x/4);if(k!==fogAt){fogAt=k;fogSee(S.x,S.y,3.2)}
  for(const m of nearBy().marks)if(!S.marks[m.id]&&Math.hypot(S.x-m.x,S.y-m.y)<(m.w?7:9)){S.marks[m.id]=1;const n=Object.keys(S.marks).length,c=40+m.lv*8;S.coins+=c;snd('win');fogSee(m.cx,m.cy,5);toast(`You found ${m.n}. Landmark ${n} of ${W.marks.length}. A passing sailor is so impressed that you get ${c} coins.`.replace('A passing sailor is',r1(['A passing sailor is','Somebody behind a rock is','The Rambler Society is'])),5200);hud();save();if(n===W.marks.length){S.bag.mutagen=(S.bag.mutagen||0)+3;S.bag.gring=(S.bag.gring||0)+5;toast('Every landmark on the map. The Rambler Society sends 5 Gilded Rings, 3 Mutagens and a badge that says "Walker".',7000)}break}
}
/* signposts and landmarks, close enough to read */
const signNear=()=>{if(room||!W)return null;const[a,b]=DIRS[S.dir],l=nearBy().signs;return l.find(s=>s.x===S.x+a&&s.y===S.y+b)||l.find(s=>Math.abs(s.x-S.x)+Math.abs(s.y-S.y)===1)||null};
const markNear=()=>{if(room||!W)return null;return nearBy().marks.find(m=>m.w?S.x>=m.cx-(m.w>>1)-1&&S.x<=m.cx-(m.w>>1)+m.w&&S.y>=m.cy-(m.h>>1)-1&&S.y<=m.cy-(m.h>>1)+m.h+1:Math.abs(S.x-m.x)<=2&&Math.abs(S.y-m.y)<=2)||null};
const MARK_SAY={
  stones:[['Nine stones in a ring. The middle one is warm.','You have the strong feeling that you walked in on a conversation.'],['Still nine. You counted twice. The second time it felt rude.']],
  deadtree:[['It has been dead for three hundred years. It has not let that slow it down.','Something with small orange eyes watches from the hollow. It seems to live alone and like it.'],['The hollow has a doormat now. It says "No".']],
  canyon:[['You drop a pebble off the bridge and count. You get to six and lose interest. The pebble has not.','A sign on the rail says "Do not lean". Someone has leaned on the sign.'],['You wait. There is the pebble.']],
  crater:[['A lake on top of a mountain. Nobody carried it up here. People have asked around.','It is perfectly round and perfectly still. You feel underdressed.'],['Your reflection waves first.']],
  wreck:[['Half a ship. The front half. It looks like it was winning.','The logbook has one entry: "Land! Told you."'],['The tide comes in, looks at the ship, and goes out again.']],
  lighthouse:[['The lamp goes round. It has never once found what it is looking for.','A note on the door: "Back soon." The ink is on its third coat.'],['You wave at the lamp. Every eleven seconds, it is the brightest thing that ever happened to you.']],
  mine:[['Knock, knock, says the dark. You did not start this.','The boards say KEEP OUT. The other side of the boards says THANK YOU.'],['Knock, knock. You are not going to ask who is there. It is a trick.']],
  hanging:[['The vines go up until they stop being your problem.','One of them is a bell pull. Somewhere very far overhead, somebody says "In a minute!"'],['"In a MINUTE!"']],
  ruins:[['Somebody built half a palace here and went to lunch.','The floor is swept. Nobody has lived here for a thousand years, and the floor is swept.'],['There is a broom behind the third pillar. It is not your broom. You leave it alone.']],
  cathedral:[['The wind leans on the glass and the whole hall sings one note. It holds it like it is proud of it.','You hum back. It stops. It is thinking.'],['It has learned your note. It is flat, but so were you.']],
  bones:[['The last big one lay down here for a nap. That was some time ago.','You are standing where its lunch used to go.'],['You say something respectful. The ribs creak. That was a yes or the wind.']],
  observatory:[['A brass eye as long as a boat, pointed at the moon. The moon has asked them to stop.','The logbook says "still there", four thousand times, in very good handwriting.'],['Tonight\'s entry: "Still there. A visitor, too. Also still there."']],
  cave:[['You shout hello. The cave shouts back "Good evening", which is not how echoes work.','You decide the conversation went well and stand further away.'],['"You again," says the echo.']],
  volcano:[['The mountain clears its throat. Everything on it stops to listen, you included.','It is very hot, very loud, and somebody has left a deck chair up here.'],['The deck chair is occupied now. You did not see by whom. You did not ask.']],
  door:[['A door in the mountain. No handle, no hinges, no keyhole. Seven empty eyes, in a ring.','You knock. After a while, very politely, something knocks back.'],['You put your ear to it. On the other side, something has its ear to it too.']]
};
async function lookMark(m){
  if(typeof Saga!=='undefined'&&Saga.mark&&await Saga.mark(m))return;
  const l=MARK_SAY[m.id]||[['It is very impressive from here.']],C=S.chat=S.chat||{},k=C['m_'+m.id]||0;C['m_'+m.id]=Math.min(k+1,l.length-1);await say(m.n,l[Math.min(k,l.length-1)]);
}
const lookSign=s=>s.act?s.act():say('Signpost',s.lines);

/* ---------- running and riding ---------- */
let riding=false;const RIDE=['quad','brute','bird','snake','worm','bug'];
const canRide=c=>c&&c.hp>0&&RIDE.includes(show('torso',c.g.torso));
function toggleRide(){
  if(room||!S.got.saddle||!isFree())return;if(riding){riding=false;snd('step');return hud()}
  const c=S.party[0];if(!c)return;if(!canRide(c))return toast(c.hp>0?`${nameOf(c)} is not built for passengers. Put something with a proper back at the front of your team.`:`${nameOf(c)} needs a rest first.`,4200);
  riding=true;sneakTog=sneaking=false;cry(c,'love',{vol:.6});emote(emo,P.fx+.5,heightAt(P.fx+.5,P.fy+.5)+1.3,P.fy+.6,'note',[1,.85,.3],{size:.26});hud();
  if(!S.tipRide){S.tipRide=1;toast(`You climb onto ${nameOf(c)}. Press R again to get off.`,4200)}
}
/* tiles per second on foot */
const walkSpeed=()=>{const s=typeof Saga!=='undefined'&&Saga.speed?Saga.speed():1;if(room)return sneaking?2.6:6;if(riding&&!canRide(S.party[0]))riding=false;return sneaking?3:riding?14.4*(s>1?1.1:1):keys.has('run')?10.8*s:6*s};

/* ---------- the picture of the land: two pixels to a tile, lit from the north-west ---------- */
const MK=2;let mapCv=null,mapFor='';
function worldMap(w){
  if(mapCv&&mapFor===w.seed)return mapCv;const c=document.createElement('canvas');c.width=WW*MK;c.height=WH*MK;const x=c.getContext('2d'),im=x.createImageData(c.width,c.height),d=im.data,rgb_=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
  const GC=[];for(const k in GCOL)GC[k]=rgb_(GCOL[k]);const TC=BIO_KEYS.map(k=>rgb_(BIOMES[k].map)),HWd=WW+1;
  for(let y=0;y<WH;y++)for(let a=0;a<WW;a++){const i=y*WW+a,g=w.ground[i],o=w.obj[i];let r_,shore=0;
    if(!g){if(w.lava[i])r_=[255,122,34];else{for(const j of[i-1,i+1,i-WW,i+WW])if(w.ground[j])shore=1;r_=shore?[104,190,226]:w.high[i]?[92,176,226]:((a*5+y*3)%23===0?[62,138,198]:[47,123,186])}}
    else r_=o>0&&o<4&&w.ground[i]!==8?TC[w.bio[i]]:GC[g];
    const h=w.hgt[y*HWd+a],k=g?clamp(1+(h-w.hgt[(y+1)*HWd+a+1])*-.26+h*.022,.55,1.3)*(o===9?.72:1):1;
    for(let q=0;q<4;q++){const p=((y*MK+(q>>1))*c.width+a*MK+(q&1))*4;let m=k;if(g&&w.tall[i]&&(q===1||q===2)){d[p]=(r_[0]+TC[w.bio[i]][0])/2*m;d[p+1]=(r_[1]+TC[w.bio[i]][1])/2*m;d[p+2]=(r_[2]+TC[w.bio[i]][2])/2*m}else{if(o>0&&o<4&&q===3)m*=.8;d[p]=r_[0]*m;d[p+1]=r_[1]*m;d[p+2]=r_[2]*m}d[p+3]=255}}
  x.putImageData(im,0,0);
  for(const b of w.buildings){x.fillStyle='#17102c';x.fillRect(b.x*MK-1,b.y*MK-1,b.w*MK+2,b.h*MK+2);x.fillStyle={rest:'#ff6b6b',shop:'#38a8e0',ranch:'#c0703a',fusion:'#8a5fe0',factory:'#f09030',stadium:'#ff3f55',house:'#58b874',smith:'#6a6478',arcade:'#e0409a',flats:'#d8b48a',station:'#2c6fb0',league:'#ffd23f'}[b.k];x.fillRect(b.x*MK,b.y*MK,b.w*MK,b.h*MK)}
  mapFor=w.seed;return mapCv=c;
}
/* clouds over whatever you have not seen, one pixel to a square, smoothed when drawn */
function fogMap(){if(fogCv)return fogCv;const c=document.createElement('canvas');c.width=FW;c.height=FH;const x=c.getContext('2d'),im=x.createImageData(FW,FH);for(let i=0;i<fog.length;i++){const n=h2w(i%FW,(i/FW)|0)*14;im.data.set([26+n,30+n,74+n*1.4,fog[i]?0:255],i*4)}x.putImageData(im,0,0);return fogCv=c}

/* ---------- the map: wheel or buttons to zoom, drag or arrow keys to move, click a town to travel ---------- */
const mapView={x:0,y:0,z:0,pick:null};
const MARK_ICON={stones:'#9fb6c8',deadtree:'#b08a6a',canyon:'#e08a4a',crater:'#6fc8f0',wreck:'#c89a6a',lighthouse:'#ff6a5a',mine:'#8a90c8',hanging:'#5ad07a',ruins:'#e8d8b0',cathedral:'#f0a8d8',bones:'#fff2d8',observatory:'#d8b050',cave:'#a8d8f0',volcano:'#ff7a2a',door:'#b07ae0'};
function mapPanel(){
  if(!fog)return;const cv=el('canvas',{id:'map',role:'img',ariaLabel:'Map of the island'}),info=el('div',{id:'mapinfo'}),V_=mapView,me=room?[room.ox,room.oy]:[S.x,S.y];
  let w=960,h=520,fit=1;const base=worldMap(W);if(!V_.z||V_.seed!==W.seed){V_.z=3.2;V_.seed=W.seed}V_.x=me[0]+.5;V_.y=me[1]+.5;V_.pick=null;
  const X2=x=>(x-V_.x)*V_.z+w/2,Y2=y=>(y-V_.y)*V_.z+h/2,hits=[];
  const hold_=()=>{V_.z=clamp(V_.z,fit,12);const a=w/2/V_.z,b=h/2/V_.z;V_.x=WW<=2*a?WW/2:clamp(V_.x,a,WW-a);V_.y=WH<=2*b?WH/2:clamp(V_.y,b,WH-b)};
  function paint(){
    hold_();const x=cv.getContext('2d'),z=V_.z;x.fillStyle='#1a1e4a';x.fillRect(0,0,w,h);x.imageSmoothingEnabled=z<MK;x.drawImage(base,X2(0),Y2(0),WW*z,WH*z);x.imageSmoothingEnabled=true;x.drawImage(fogMap(),X2(0),Y2(0),FW*FC*z,FH*FC*z);x.imageSmoothingEnabled=false;hits.length=0;
    const text=(s,a,b,c='#fff',size=8)=>{x.font=size+'px "Chakra Petch","Arial Narrow",sans-serif';const tw=x.measureText(s).width;a=Math.round(clamp(a-tw/2,4,w-tw-4));b=Math.round(b);x.fillStyle='#17102c';for(const[p,q]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[2,2]])x.fillText(s,a+p,b+q);x.fillStyle=c;x.fillText(s,a,b)};
    const dot=(a,b,r,c)=>{x.fillStyle='#17102c';x.fillRect(a-r-2,b-r-2,r*2+4,r*2+4);x.fillStyle='#fff';x.fillRect(a-r-1,b-r-1,r*2+2,r*2+2);x.fillStyle=c;x.fillRect(a-r,b-r,r*2,r*2)};
    const gem=(a,b,r,c)=>{for(const[k,q]of[[r+3,'#17102c'],[r+1.5,'#fff'],[r,c]]){x.fillStyle=q;x.beginPath();x.moveTo(a,b-k);x.lineTo(a+k,b);x.lineTo(a,b+k);x.lineTo(a-k,b);x.fill()}};
    for(const n of W.nests)if(!S.beat['nest'+n.id]&&seenAt(n.x,n.y))dot(X2(n.x+.5),Y2(n.y+.5),3,'#ff4fb0');
    for(const m of W.marks)if(S.marks[m.id]||seenAt(m.cx,m.cy)){const a=X2(m.cx+.5),b=Y2(m.cy+.5);if(S.marks[m.id]){gem(a,b,6,MARK_ICON[m.id]);if(z>2.4||V_.pick===m)text(m.n,a,b+20,'#ffe9a8');hits.push({m,a,b})}else{gem(a,b,5,'#8a8fb8');text('?',a+1,b+4)}}
    for(const t of W.towns){const a=X2(t.x+.5),b=Y2(t.y+.5),v=S.visited[t.id];if(!v&&!seenAt(t.x,t.y))continue;if(z<3.4)dot(a,b,t.city?6:5,v?'#ffcf2e':'#c8ccdf');text((rib().won[t.id]?'★ ':'')+t.n,a,z<3.4?b-13:Y2(t.y-t.hh)-6,v?'#fff':'#c8ccdf',z>5?12:8);hits.push({t,a,b})}
    if(typeof mapPins==='function')for(const p of mapPins()||[]){const a=X2(p.x+.5),b=Y2(p.y+.5);x.fillStyle='#17102c';x.beginPath();x.arc(a,b-13,8,0,7);x.fill();x.beginPath();x.moveTo(a-6,b-9);x.lineTo(a+6,b-9);x.lineTo(a,b+2);x.fill();x.fillStyle=p.c||'#ff5a5a';x.beginPath();x.arc(a,b-13,6,0,7);x.fill();if(p.n)text(p.n,a,b-26,'#ffd7d7')}
    /* you: an arrow the way you face */
    const a=X2(me[0]+.5),b=Y2(me[1]+.5),an=[PI/2,PI,0,-PI/2][S.dir];x.save();x.translate(a,b);x.rotate(an);for(const[k,c]of[[13,'#17102c'],[11,'#fff'],[8,'#ff9a1f']]){x.fillStyle=c;x.beginPath();x.moveTo(k,0);x.lineTo(-k*.75,-k*.8);x.lineTo(-k*.35,0);x.lineTo(-k*.75,k*.8);x.fill()}x.restore();
  }
  function tell(){
    const p=V_.pick,near=fogN/fog.length;let l;
    if(p&&p.hw)l=[el('b',p.n),S.visited[p.id]?`${isCity(p.id)?'City':'Town'}, level ${p.lv}.${ringInfo(p)} `:'You have not been there yet. Walk in once and you can travel back any time.',S.visited[p.id]?el('button.sun',{onclick:()=>{closePanel();travel(p)}},'Travel here'):null];
    else if(p)l=[el('b',p.n),`Wild level around ${p.lv}.`];
    else l=[el('b',`${Math.round(near*100)}% explored`),`Landmarks ${Object.keys(S.marks).length} of ${W.marks.length}. Pink dots are nests with something unusual inside. Seed: ${W.seed}`];
    info.replaceChildren(...l.filter(Boolean));
  }
  const zoom=(k,a=w/2,b=h/2)=>{const gx=(a-w/2)/V_.z+V_.x,gy=(b-h/2)/V_.z+V_.y;V_.z=clamp(V_.z*k,fit,12);V_.x=gx-(a-w/2)/V_.z;V_.y=gy-(b-h/2)/V_.z;paint()};
  const btn=(s,f,t)=>el('button',{onclick:f,title:t},s),size=()=>{w=Math.max(320,cv.clientWidth|0);h=Math.max(240,Math.min(innerHeight-290,Math.round(w*.62)));cv.width=w;cv.height=h;cv.style.height=h+'px';fit=Math.min(w/WW,h/WH);paint()};
  let drag=null;
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.25:.8,e.offsetX,e.offsetY)},{passive:false});
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);drag={x:e.offsetX,y:e.offsetY,vx:V_.x,vy:V_.y,far:0}});
  cv.addEventListener('pointermove',e=>{if(!drag){cv.style.cursor=hits.some(q=>Math.hypot(q.a-e.offsetX,q.b-e.offsetY)<16)?'pointer':'grab';return}const dx=e.offsetX-drag.x,dy=e.offsetY-drag.y;drag.far=Math.max(drag.far,Math.hypot(dx,dy));V_.x=drag.vx-dx/V_.z;V_.y=drag.vy-dy/V_.z;paint()});
  cv.addEventListener('pointerup',e=>{const d=drag;drag=null;if(!d||d.far>5)return;const q=hits.map(q=>({q,d:Math.hypot(q.a-e.offsetX,q.b-e.offsetY)})).filter(q=>q.d<(q.q.t&&V_.z>3.4?q.q.t.hh*V_.z:18)).sort((a,b)=>a.d-b.d)[0];V_.pick=q?q.q.t||q.q.m:null;tell();paint()});
  const key=e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]}[e.key];if(!document.contains(cv))return removeEventListener('keydown',key,true);if(m){e.preventDefault();e.stopPropagation();V_.x+=m[0]*90/V_.z;V_.y+=m[1]*90/V_.z;paint()}else if(e.key==='+'||e.key==='=')zoom(1.3);else if(e.key==='-')zoom(.77);else if(e.key==='m'||e.key==='M'){e.preventDefault();e.stopPropagation();closePanel()}};addEventListener('keydown',key,true);
  openPanel(W.name+' island','#1f6fb0',()=>[el('div',{id:'mapbox'},cv,el('div',{id:'mapbtns'},btn('+',()=>zoom(1.4),'Zoom in'),btn('-',()=>zoom(.7),'Zoom out'),btn('Me',()=>{V_.x=me[0]+.5;V_.y=me[1]+.5;V_.z=Math.max(V_.z,3.2);paint()},'Find me'),btn('All',()=>{V_.z=fit;paint()},'Whole island'))),info,
    el('div.row',W.towns.filter(t=>S.visited[t.id]).map(t=>el('button.sun',{onclick:()=>{closePanel();travel(t)}},'Travel to '+t.n))),el('p.tiny',{style:'margin-top:8px'},'Drag to look around, wheel to zoom, click a place to read about it. Clouds hide what you have not seen.')],()=>removeEventListener('keydown',key,true));
  size();tell();if(document.fonts&&document.fonts.load)document.fonts.load('12px "Chakra Petch"').then(()=>document.contains(cv)&&paint()).catch(()=>{});
}

/* ---------- the little map in the corner ---------- */
let miniT=0;
function drawMini(now){
  const c=$('mini'),off=!!room||S.nomini||!fog||early();if(c.hidden!==off)c.hidden=off;if(off||now-miniT<120)return;miniT=now;
  const x=c.getContext('2d'),w=c.width,z=2,r=w/2/z,px=P.fx+.5,py=P.fy+.5,X2=a=>(a-px)*z+w/2,Y2=b=>(b-py)*z+w/2;x.imageSmoothingEnabled=false;x.fillStyle='#1a1e4a';x.fillRect(0,0,w,w);x.drawImage(worldMap(W),(px-r)*MK,(py-r)*MK,2*r*MK,2*r*MK,0,0,w,w);
  x.imageSmoothingEnabled=true;x.drawImage(fogMap(),(px-r)/FC,(py-r)/FC,2*r/FC,2*r/FC,0,0,w,w);
  const dot=(a,b,s,q)=>{a=clamp(Math.round(X2(a+.5)),6,w-6);b=clamp(Math.round(Y2(b+.5)),6,w-6);x.fillStyle='#17102c';x.fillRect(a-s-1,b-s-1,s*2+2,s*2+2);x.fillStyle=q;x.fillRect(a-s,b-s,s*2,s*2)},on=(a,b)=>Math.abs(a-px)<r&&Math.abs(b-py)<r;
  for(const n of nearBy().npcs)if(on(n.x,n.y)){if(n.trainer&&!S.beat[n.id])dot(n.x,n.y,1,'#ff5a6a');else if(n.mark)dot(n.x,n.y,2,n.mark==='!'?'#ffcf2e':'#5ae08a')}
  for(const m of W.marks)if(S.marks[m.id]&&on(m.cx,m.cy))dot(m.cx,m.cy,3,MARK_ICON[m.id]);
  if(typeof mapPins==='function')for(const p of mapPins()||[])dot(p.x,p.y,3,p.c||'#ff5a5a');
  /* the nearest town you know, so home is never lost */
  let b=null,bd=1e9;for(const t of W.towns)if(S.visited[t.id]){const d=Math.hypot(t.x-px,t.y-py);if(d<bd){bd=d;b=t}}if(b&&bd>r*.9){const a=Math.atan2(b.y-py,b.x-px);x.save();x.translate(w/2+Math.cos(a)*(w/2-11),w/2+Math.sin(a)*(w/2-11));x.rotate(a);for(const[k,q]of[[8,'#17102c'],[6,'#ffcf2e']]){x.fillStyle=q;x.beginPath();x.moveTo(k,0);x.lineTo(-k*.6,-k*.8);x.lineTo(-k*.6,k*.8);x.fill()}x.restore()}
  x.save();x.translate(w/2,w/2);x.rotate([PI/2,PI,0,-PI/2][S.dir]);for(const[k,q]of[[8,'#17102c'],[6,'#fff']]){x.fillStyle=q;x.beginPath();x.moveTo(k,0);x.lineTo(-k*.75,-k*.8);x.lineTo(-k*.75,k*.8);x.fill()}x.restore();
}
$('mini').onclick=()=>mode==='world'&&isFree()&&mapPanel();
