'use strict';
/* How you look at the world: a low camera behind your shoulder that you can swing all the way round, and snapshot mode. */

/* ---------- third person camera ---------- */
const VW={yaw:0,to:0,pitch:.32,dist:7.6,vx:0,vz:0,ax:0,az:0,go:0,dir:-1,still:9,lift:0,up:0,drag:null};
const turnTo=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
/* the arrow keys mean what they look like on screen: turns a screen direction into a map direction. Goes by where the camera is heading */
const QTURN={0:2,1:0,2:3,3:1};
function camDir(d){if(room)return d;let k=((Math.round(VW.to/(PI/2))%4)+4)%4;while(k--)d=QTURN[d];return d}
/* how high a building stands at this spot, with a little room round it */
const roofAt=(x,z)=>{let h=-99;if(CT.on)return h;for(const b of nearBy().buildings)if(x>b.x-.7&&x<b.x+b.w+.7&&z>b.y-.7&&z<b.y+b.h+.7)h=Math.max(h,heightAt(b.dx+.5,b.dy+1.5)+(b.k==='league'?12:b.k==='stadium'?4.6:b.k==='flats'?6.4:b.k==='station'?4.2:b.k==='house'||b.k==='rest'||b.k==='shop'?3.3:3.9));return h};
const wallTop=(x,z)=>roofAt(x,z);
function landCam(px,pz,y,dt){
  if(snapM){snapCamera(px,pz,y,dt);return}
  const walk=P.t<1,w=walk?DIRS[S.dir]:[0,0];VW.still+=dt;
  if(S.dir!==VW.dir){VW.dir=S.dir;VW.go=0}VW.go=walk?VW.go+dt:Math.max(0,VW.go-dt*3);
  if(storyCast.length)VW.to=0;
  /* only if you ask for it in Options: after a good stretch in one direction, one clean quarter or half turn */
  else if(S.camFollow&&!VW.drag&&VW.still>1.5&&VW.go>1.1){const q=Math.atan2(-DIRS[S.dir][0],-DIRS[S.dir][1]);if(Math.abs(turnTo(VW.to,q))>.2)VW.to+=turnTo(VW.to,q);VW.go=0}
  VW.yaw+=turnTo(VW.yaw,VW.to)*(1-Math.exp(-dt*(VW.drag?24:5.2)));
  /* look a little way ahead of where you are going, so walking toward the camera is not walking blind */
  const sy=Math.sin(VW.yaw),cy=Math.cos(VW.yaw),back=w[0]*sy+w[1]*cy;{const k=back>.5?2.1:keys.has('run')?1.15:.75,o=6.5;for(let i=0;i<2;i++){const h=dt/2;VW.vx+=((w[0]*k-VW.ax)*o*o-2*o*VW.vx)*h;VW.vz+=((w[1]*k-VW.az)*o*o-2*o*VW.vz)*h;VW.ax+=VW.vx*h;VW.az+=VW.vz*h}}
  /* never dive into a wall: when a building stands where the camera wants to be, rise over it instead */
  const D=VW.dist,fx=px+VW.ax,fz=pz+VW.az;let need=back>.5?.14:0;
  for(let i=0;i<12;i++){const p=Math.min(1.15,VW.pitch+need),H=D*Math.cos(p),h=D*Math.sin(p);let ok=roofAt(fx+sy*H,fz+cy*H)+.8<y+1.05+h;
    for(let t=.3;ok&&t<.95;t+=.16)if(roofAt(px+(fx-px+sy*H)*t,pz+(fz-pz+cy*H)*t)-.5>y+1+h*t)ok=need>.62;
    if(ok)break;need+=.09}
  VW.up+=(need-VW.up)*(1-Math.exp(-dt*(need>VW.up?3.4:1.5)));
  /* on the great stairs, facing up them, tip your head back */
  const L_=W.league,awe=L_&&Math.cos(VW.yaw)>.8&&Math.abs(px-L_.x-.5)<10&&pz>L_.yT+1&&pz<L_.yB+18?1:0;VW.awe=(VW.awe||0)+(awe-(VW.awe||0))*(1-Math.exp(-dt*1.3));
  const p=Math.min(1.15,VW.pitch*(1-VW.awe*.45)+VW.up),H=D*Math.cos(p),Y=D*Math.sin(p);
  let lift=0;for(let i=1;i<=8;i++){const t=i/8;lift=Math.max(lift,heightAt(fx+sy*H*t,fz+cy*H*t)+.8-(y+1.05+Y*t))}VW.lift+=(lift-VW.lift)*(1-Math.exp(-dt*3.5));
  cam3.aspect=lowW/lowH;cam3.fov=48;cam3.near=.25;cam3.far=330;cam3.updateProjectionMatrix();
  cam3.position.set(fx+sy*H,y+1.05+Y+VW.lift,fz+cy*H);const a=.8+D*.1;cam3.lookAt(fx-sy*a,y+1.1+VW.awe*2,fz-cy*a);cam3.updateMatrixWorld();
}
/* where on the ground a click lands: walk along the ray until it dips under the land */
function groundPoint(px,py){
  const o=cam3.position,a=_v.set(px/vw*2-1,1-py/vh*2,.5).unproject(cam3).sub(o).normalize(),d=[a.x,a.y,a.z];
  if(room){const t=-(o.y-.05)/d[1];return{x:o.x+d[0]*t,y:o.z+d[2]*t}}
  let t=1;for(;t<60;t+=.25){const x=o.x+d[0]*t,z=o.z+d[2]*t,h=o.y+d[1]*t;if(h<Math.max(heightAt(x,z),wallTop(x,z)-1.6))break}
  return{x:o.x+d[0]*t,y:o.z+d[2]*t};
}
const lookFree=()=>mode==='world'&&!room&&$('sheet').hidden;
V.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerdown',e=>{if(e.target===V&&(e.button===2||e.button===1)&&(lookFree()||snapM)){e.preventDefault();e.stopImmediatePropagation();VW.drag={x:e.clientX,y:e.clientY}}else if(snapM&&e.target===V){e.stopImmediatePropagation();VW.drag={x:e.clientX,y:e.clientY}}},true);
addEventListener('pointermove',e=>{const q=VW.drag;if(!q)return;const dx=e.clientX-q.x,dy=e.clientY-q.y;q.x=e.clientX;q.y=e.clientY;
  if(snapM){snapM.yaw-=dx*.005;snapM.pitch=clamp(snapM.pitch+dy*.004,-.5,1.35);return}VW.still=0;VW.to-=dx*.006;VW.pitch=clamp(VW.pitch+dy*.004,.06,1.1)},true);
for(const k of['pointerup','pointercancel','blur'])addEventListener(k,()=>{VW.drag=null},true);
addEventListener('wheel',e=>{if(e.ctrlKey||typeof mode==='undefined')return;if(snapM){if(e.target===V){snapM.fov=clamp(snapM.fov*(e.deltaY>0?1.08:.926),12,75);snapUi()}return}if(lookFree()){VW.dist=clamp(VW.dist*(e.deltaY>0?1.1:.91),4.2,15);if(S)S.camD=VW.dist}},{passive:true});
function camKey(e){
  const k=e.key.toLowerCase();if(!lookFree())return false;
  if(k==='q'||k==='e'){VW.still=0;const q=PI/2,n=VW.to/q;VW.to=(k==='q'?Math.ceil(n-.02)-1:Math.floor(n+.02)+1)*q;return true}
  if(k==='v'){VW.still=9;const d=DIRS[S.dir];VW.to=VW.yaw+turnTo(VW.yaw,Math.atan2(-d[0],-d[1]));VW.pitch=.32;return true}
  if(k==='p'){openSnap();return true}return false;
}

/* ---------- snapshot mode ---------- */
let snapM=null,snapAsk=false;
const SNAP_KEY='splicewild.album',LOOK={
  Clean:'none',Warm:'sepia(.28) saturate(1.35) brightness(1.04)',Dream:'saturate(1.25) brightness(1.12) contrast(.88)',Cold:'hue-rotate(12deg) saturate(.85) brightness(1.05)',Comic:'contrast(1.35) saturate(1.6)',Noir:'grayscale(1) contrast(1.3)',Old:'sepia(.8) contrast(1.05) brightness(.98)'},
  POSES={'None':null,'Wave':['wave',1300],'Cheer':['cheer',1000],'Flex':['flexing',1500],'Dance':['dance',1900],'Point':['point',1100],'Laugh':['laugh',1100],'Bow':['bow',1200],'Shock':['surprise',900]},FRAMES=['No frame','Postcard','Instant'];
const album=()=>{try{return JSON.parse(localStorage.getItem(SNAP_KEY))||[]}catch(e){return[]}};
function openSnap(){
  if(room){toast('Step outside to take a snapshot. The light is better.');return}if(!isFree()||P.t<1)return;
  keys.clear();P.path=[];hold=null;mode='snap';snapM={yaw:VW.yaw,pitch:.22,fov:42,x:P.fx+.5,y:0,z:P.fy+.6,look:'Clean',pose:'None',frame:0,held:false,me:true,t:0,keys:new Set(),repose:0};$('hud').hidden=true;$('toasts').replaceChildren();
  const box=el('div',{id:'snap'},el('div.sview',el('i'),el('i'),el('i'),el('i')),el('p.sinfo'),el('div.sbar2'));document.body.append(box);snapM.box=box;snapUi();snd('up');
}
function closeSnap(){if(!snapM)return;snapM.box.remove();GLC.style.filter='';snapM=null;mode='world';$('hud').hidden=false;hud()}
function snapUi(){
  const M=snapM;if(!M)return;GLC.style.filter=LOOK[M.look]==='none'?'':LOOK[M.look];M.box.className=['','post','inst'][M.frame];
  const next=(o,k)=>{const a=Object.keys(o);return a[(a.indexOf(k)+1)%a.length]},b=(l,v,f,c='')=>el('button'+c,{onclick:e=>{e.currentTarget.blur();f();snapUi()}},el('small',l),v);
  M.box.querySelector('.sbar2').replaceChildren(
    b('Filter',M.look,()=>M.look=next(LOOK,M.look)),b('Your pose',M.pose,()=>{M.pose=next(POSES,M.pose);M.repose=0}),b('Monster',M.mpose||'None',()=>{M.mpose=next(POSES,M.mpose||'None');M.repose=0}),
    b('Frame',FRAMES[M.frame],()=>M.frame=(M.frame+1)%3),b('Time',M.held?'Frozen':'Moving',()=>M.held=!M.held),b('You',M.me?'In shot':'Hidden',()=>M.me=!M.me),
    el('button.big.sun',{onclick:e=>{e.currentTarget.blur();snapAsk=true}},'Take photo',el('small','Space')),el('button',{onclick:()=>{closeSnap();albumPanel()}},'Album'),el('button',{onclick:closeSnap},'Back',el('small','Esc')));
  M.box.querySelector('.sinfo').textContent=`Drag to look, WASD to move, Q and E for height, wheel to zoom. ${Math.round(42/M.fov*10)/10}x`;
}
addEventListener('keydown',e=>{if(!snapM)return;const k=e.key.toLowerCase();e.stopImmediatePropagation();if(k==='r'&&typeof mvToggle==='function'){e.preventDefault();if(!e.repeat)mvToggle();return}if(k==='escape'||k==='p'){e.preventDefault();return closeSnap()}if(k===' '||k==='enter'){e.preventDefault();if(!e.repeat)snapAsk=true;return}if(/^(arrow.*|[wasdqe])$/.test(k)){e.preventDefault();snapM.keys.add(k)}},true);
addEventListener('keyup',e=>{if(snapM)snapM.keys.delete(e.key.toLowerCase())},true);
/* the photographer floats round the player, up to twelve tiles away */
function snapCamera(px,pz,y,dt){
  const M=snapM,K=M.keys,on=(...a)=>a.some(k=>K.has(k))?1:0,sy=Math.sin(M.yaw),cy=Math.cos(M.yaw),f=(on('w','arrowup')-on('s','arrowdown'))*dt*5,r=(on('d','arrowright')-on('a','arrowleft'))*dt*5;
  M.x+=-sy*f+cy*r;M.z+=-cy*f-sy*r;M.y=clamp(M.y+(on('e')-on('q'))*dt*2.6,-.7,9);const dx=M.x-px,dz=M.z-pz,l=Math.hypot(dx,dz);if(l>12){M.x=px+dx/l*12;M.z=pz+dz/l*12}
  const D=4.6,cp=Math.cos(M.pitch),b=heightAt(M.x,M.z)+.75+M.y,X_=M.x+sy*D*cp,Z_=M.z+cy*D*cp,Y_=Math.max(b+Math.sin(M.pitch)*D,heightAt(X_,Z_)+.25);
  cam3.aspect=lowW/lowH;cam3.fov=M.fov;cam3.near=.15;cam3.far=330;cam3.updateProjectionMatrix();cam3.position.set(X_,Y_,Z_);cam3.lookAt(M.x,b,M.z);cam3.updateMatrixWorld();
  if(performance.now()>M.repose){M.repose=performance.now()+1500;const q=POSES[M.pose],m=POSES[M.mpose||'None'];if(q)P.cue=q.slice();if(m&&P.trail)P.trail.cue=m.slice()}
}
/* who is in the picture: on screen, close enough, and not behind the camera */
function snapCast(){
  const out=[],seen=(c,x,y)=>{const q=project(cam3,x,heightAt(x,y)+.6,y);if(q.w<1&&q.x>lowW*.04&&q.x<lowW*.96&&q.y>lowH*.04&&q.y<lowH*.98&&cam3.position.distanceTo(_v.set(x,heightAt(x,y),y))<16)out.push(c)};
  const L=S.party[0],T=P.trail;if(L&&T&&(T.fx!==P.fx||T.fy!==P.fy))seen(L,T.fx+.5,T.fy+.55);for(const r of roam)seen(r.c,r.fx+.5,r.fy+.55);return out;
}
function takeSnap(){
  snapAsk=false;const M=snapM;if(!M)return;const w=1280,h=Math.round(w*GLC.height/GLC.width),c=document.createElement('canvas'),post=M.frame===1,inst=M.frame===2,pad=post?34:inst?46:0,foot=post?96:inst?150:0;c.width=w;c.height=h;const x=c.getContext('2d');
  x.fillStyle=post?'#fffaf0':'#fdfdfb';x.fillRect(0,0,w,h);const iw=w-pad*2,ih=h-pad-(foot||pad),s=Math.max(iw/GLC.width,ih/GLC.height),sw=iw/s,sh=ih/s;x.imageSmoothingQuality='high';x.filter=LOOK[M.look];x.drawImage(GLC,(GLC.width-sw)/2,(GLC.height-sh)/2,sw,sh,pad,pad,iw,ih);x.filter='none';
  const cast=snapCast(),t=W.townAt(S.x,S.y),b=BIOMES[W.biome(S.x,S.y)].n,place=t?t.n:b[0].toUpperCase()+b.slice(1),names=[...new Set(cast.map(nameOf))].slice(0,3),cap=place+', '+dayName();
  if(foot){x.fillStyle='#2a2140';x.textAlign='left';x.font=(inst?46:40)+'px "Chakra Petch","Arial Narrow",sans-serif';x.fillText(cap,pad+6,h-foot+(inst?74:58));x.font='26px "Barlow","Trebuchet MS",sans-serif';x.fillStyle='#8a5a3c';x.textAlign='right';x.fillText(names.length?'With '+names.join(', '):'Splicewild',w-pad-6,h-foot+(inst?72:56))}
  S.snaps=S.snaps||{};let fresh=0;for(const k of cast)if(k.sp>=0&&!S.snaps[k.sp]){S.snaps[k.sp]=1;fresh++}if(fresh)trainerXp(fresh*4);
  const th=document.createElement('canvas');th.width=640;th.height=Math.round(640*h/w);th.getContext('2d').drawImage(c,0,0,th.width,th.height);const A=album();A.unshift({d:th.toDataURL('image/jpeg',.82),c:cap,n:names.join(', ')});while(A.length>16)A.pop();for(;A.length;A.pop())try{localStorage.setItem(SNAP_KEY,JSON.stringify(A));break}catch(e){}
  snapLast=c;snd('snap');const f=el('div',{id:'whiteout'});document.body.append(f);setTimeout(()=>{f.classList.add('go');setTimeout(()=>f.remove(),320)},40);save();
  toast(fresh?`Snapped! ${fresh} new kind${fresh>1?'s':''} for your album, ${Object.keys(S.snaps).length} of ${SP.length} so far.`:'Snapped! It is in your album.',2600);
}
let snapLast=null;
let dl=null;try{window.claude?.use?.('downloads')?.then(d=>dl=d)}catch(e){}
async function savePic(src,name){
  if(dl){try{const b=await(await fetch(src)).blob();await dl.save({filename:name,data:b});toast('Photo saved.')}catch(e){toast('That photo was not saved. You can also right-click it and choose Save image.',4200)}return}
  const a=el('a',{href:src,download:name});document.body.append(a);a.click();a.remove();toast('Saving. If nothing downloads, right-click the photo and choose Save image.',4200)}
function albumPanel(big){
  const A=album();openPanel('Snapshot album','#a3402f',()=>{
    if(big!=null&&A[big]){const q=A[big],full=snapLast&&big===0?snapLast.toDataURL('image/png'):q.d;return[el('img.bigpic',{src:full,alt:q.c}),el('p',q.c+(q.n?'. With '+q.n:'')),el('div.row',el('button.sun',{onclick:()=>savePic(full,'splicewild-'+(big+1)+(full===q.d?'.jpg':'.png'))},'Download'),el('button',{onclick:()=>{A.splice(big,1);if(big===0)snapLast=null;try{localStorage.setItem(SNAP_KEY,JSON.stringify(A))}catch(e){}albumPanel()}},'Throw away'),el('button',{onclick:()=>albumPanel()},'Back to the album'))]}
    const n=Object.keys(S.snaps||{}).length;return[el('p',`${n} of ${SP.length} kinds photographed. A new kind in the picture is worth trainer experience. The album keeps your last 16 photos in this browser.`),A.length?el('div.album',A.map((q,i)=>el('button',{onclick:()=>albumPanel(i)},el('img',{src:q.d,alt:q.c}),el('small',q.c)))):el('p.tiny','No photos yet. Press P outside.'),el('div.row',el('button.sun',{onclick:()=>{closePanel();openSnap()}},'Take a snapshot'))]})
}
