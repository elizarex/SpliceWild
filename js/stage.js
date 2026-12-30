/* The stage: scenes played IN the place where you are standing, by people with bodies. Juniper Hale, for Dez and Rocky.
   It draws doubles over the running world (street, field, giant city, any room), so there is nothing to put back afterwards.

   HOW TO WRITE ONE. It is an ordinary chapter event (see saga.js) and passes check_story.js. New:
     npc:{who,spot,hint}       the event waits for you: somebody stands at the spot with a mark over their head. spot: stadium rest home stairs door town
     cast:{who:[x,z,yaw]}      who is on stage from the start. x is right, z is towards the camera, one step is one tile. 'me' and 'lead' are always there
     ['say',who,lines,[directions]]    ['ask',who,lines,choices,[directions]]    ['wait',ms,[directions]]
     ['wait',0,{if:'cond',then:[steps],else:[steps]}]     a line may begin with "?cond|" and is only said when it holds
   who: any name saga.js knows, 'Any Name' with LOOKS['Any Name'], or 'ash#0' to 'ash#2' for somebody's own monsters (rivalarc.js)
   cond: flag  !flag  flag=2  rel.ash>6  won.ash>0  met.ash>1  rib>4  love, joined with &
   Directions:
     ['cam',kind,a,b,{mv,f,d}]  kinds: two ots face low wide high back lead side   mv: push pull arc crane still. Without one the camera follows the talk by itself
     {own:1}: only this one, seen from where they are facing (with 'back': over their own shoulder)
     ['put',who,x,z,towards]  ['in',who,[from],[to],{run,go,glide}]  ['walk',who,[x,z] or who,{run,go,glide}]  ['out',who,[x,z],{run,go}]     go: do not wait for it
     ['turn',who,towards: who, [x,z] or an angle]  ['look',who,at]  ['act',who,clip,ms]  ['face',who,face]  ['lift',who,height]  ['hide',who]
     ['hit',a,b,clip,answer]  ['clash',a,b,blows]  ['throw',a,b,item]  ['shake',n]  ['puff',who]  ['heart',who]
     ['prop',name,...arguments]  ['strike']  ['fade',0 or 1]  ['title',words]  ['snd',key]  ['music',key]  ['wait',ms]  ['hold']  ['if',cond,[then],[else]]
   Esc skips to the next choice or fight. */
let RS=null,raEv=null;
const raS=()=>{const q=S.ra=S.ra&&typeof S.ra==='object'&&!Array.isArray(S.ra)?S.ra:{};for(const k of['at','tm','c'])if(!q[k]||typeof q[k]!=='object')q[k]={};return q};
{const o=cleanSave;cleanSave=raw=>{const d=o(raw);if(d.ra!==undefined){const g=d.ra&&typeof d.ra==='object'&&!Array.isArray(d.ra)?d.ra:{},n={at:{},tm:{},c:{},T:gdNum(g.T,0,1e9,0)};for(const k of Object.keys(g.at||{}).slice(0,80))if(typeof g.at[k]==='string')n.at[k.slice(0,24)]=gdText(g.at[k],24);for(const k of Object.keys(g.tm||{}).slice(0,24)){const v=g.tm[k]||{};n.tm[k.slice(0,12)]={m:gdInt(v.m,0,9999,0),w:gdInt(v.w,0,9999,0),ty:gdHas(TYPES,v.ty)?v.ty:''}}for(const k of Object.keys(g.c||{}).slice(0,60))n.c[k.slice(0,24)]=gdNum(g.c[k],-1e9,1e9,0);d.ra=n}return d}}
/* ---------- conditions ---------- */
let raVal=k=>{if(k==='vane')return S.vane?1:0;if(k.startsWith('cir.'))return met(k.slice(4)).m;const q=sgS(),[a,b]=k.split('.');if(b&&a==='rel')return q.rel[b]||0;if(b&&(a==='won'||a==='met')){const t=raS().tm[b]||{};return(a==='won'?t.w:t.m)||0}if(k==='rib')return ribN();if(k==='love')return q.flag.ashlove===1?1:0;if(k==='end')return S.end==='hold'?1:0;return q.flag[k]??(q.done[k]?1:0)};
const raIf=c=>!c||c.split('&').every(p=>{const m=p.trim().match(/^(!?)([\w.]+)(?:([=<>])(-?\d+))?$/);if(!m)return false;const v=raVal(m[2]),r=m[3]==='='?v===+m[4]:m[3]==='>'?v>+m[4]:m[3]==='<'?v<+m[4]:!!v;return m[1]?!r:r});
const raLines=l=>[].concat(l||[]).map(t=>{const m=/^\?([^|]+)\|/.exec(t);return m?raIf(m[1])?t.slice(m[0].length):null:t}).filter(t=>t!=null);

/* ---------- who somebody is, as a body ---------- */
const RA_KID=new Set(['pim','nell']);
/* faces for the people of the older chapters, who had a name and nothing else */
{const L=(n,o)=>{if(!LOOKS[n])LOOKS[n]=MT_LOOK(o)},F={fem:1},old={age:.88};
 L('Nan Ferrow',{shirt:'#7a4a6a',hair:'#e0dcd4',long:1,apron:'#f4ead4',p:{...F,...old}});L('Father Ignace Sorrow',{shirt:'#1c1a24',hair:'#8a8478',p:{age:.65}});L('Maud Grist',{shirt:'#a8705a',hair:'#d8d4cc',long:1,apron:'#efe6d2',p:{...F,...old}});L('Somebody in grey',{shirt:'#6a6a70',hair:'#8a8a90',hat:'#5a5a60',pants:'#5a5a60',bag:'#6a6a70',p:{age:.6}});
 L('An old man on a gate',{shirt:'#7a6a4a',hat:'#5a4a32',hair:'#e8e4dc',beard:1,p:old});L('A woman with a line of washing',{shirt:'#4f8a9a',hair:'#5a3a26',long:1,apron:'#f0ead8',p:{...F,age:.5}});L('A farmer, at a table',{shirt:'#a85a3a',hat:'#d8b060',hair:'#4a3626',beard:1,p:{age:.6}});L('A boy with a torch',{shirt:'#3a6ab8',hair:'#3a2a1a',p:{kid:1,age:.06}});
 L('A night watchman',{shirt:'#28304a',hat:'#28304a',hair:'#a8a49c',beard:1,p:{age:.7}});L('A man with a pot of glue',{shirt:'#c8883a',hair:'#6a4a2a',apron:'#8a7a5a',p:{age:.5}});L('A girl with a book of labels',{shirt:'#d86a8a',hair:'#2a1a16',long:1,p:{...F,kid:1,age:.08}});L('A woman in a cardigan',{shirt:'#6a9a5a',hair:'#7a4a2a',long:1,p:{...F,age:.45}});
 L('A small old lady',{shirt:'#b88ac8',hair:'#f0ece4',long:1,p:{...F,age:.95}});L('A professor with a little brush',{shirt:'#a89a6a',hair:'#c8c0b0',hat:'#8a7a4a',beard:1,p:{age:.75}});L('A man patting his pockets',{shirt:'#5a4a6a',hair:'#3a2a22',hat:'#3a3040',p:{age:.55}});
 for(const n of['Master Quill','Dolly Maroney','Dame Hester Rusk','Perpetua Gavell','Miss Folio','Tuppence Rudd','Velvet Static','Mags Underhill','Winnie Tock','Ma Ladle'])L(n,{shirt:['#8a4a5a','#4a6a8a','#5a7a4a','#8a6a3a'][hashStr(n)%4],hair:['#d8d4cc','#5a3a26','#2a1a16'][hashStr(n)%3],long:1,p:{fem:1,age:.6}});
 for(const n of['Knuckles Maroney','Mister Sudds','Moss Tully','Marlow Tench','Dr Hale Umber','Sexton Barrow','Mister Tally','Skid Rudd','Lorenzo Slide'])L(n,{shirt:['#4a5a7a','#7a5a3a','#5a5a62','#3a6a5a'][hashStr(n)%4],hair:['#a8a49c','#3a2a22','#6a4a2a'][hashStr(n)%3],p:{age:.6}})}
/* {n,look,c}: a name, a person's look, or a monster */
function raWho(w){
  if(w==='me'||w==='you')return{n:'You',look:HERO};const m=/^(\w+)#(\d)$/.exec(w);if(m){const t=typeof raTeam==='function'?raTeam(m[1]):[],c=t[+m[2]]||t[t.length-1];return c?{n:nameOf(c),c}:null}
  const[n,l]=bdWho(w);return!l?null:l.g?{n,c:l}:{n,look:l};
}
const raIsBody=w=>!!w&&!!raWho(w);
const raLook=w=>({ash:'ash',man:'vane',me:'me'})[w]||(LOOKS['rv_'+w]?'rv_'+w:LOOKS['sg_'+w]?'sg_'+w:w);

/* ---------- finding room ---------- */
const raOwn=new Set;   /* tiles that people of ours stand on, and that a scene may use */
const raFree=(x,z)=>{const X=Math.floor(x),Z=Math.floor(z);if(X===S.x&&Z===S.y||raOwn.has(X+','+Z))return room?room.inb(X,Z):W.inb(X,Z);if(solidAt(X,Z)){return false}return room?X>0&&Z>0&&X<=room.w&&Z<=room.h:true};
const RA_LEAF=[[.38,0],[-.38,0],[0,.38],[0,-.38]],RA_HIGH={stall:2.9,statue:3,clocktower:9,lanterns:2.6};
/* how high something solid stands at a point, for the camera */
function raTall(x,z){
  const X=Math.floor(x),Z=Math.floor(z);if(room){if(Z<1)return 2.4;if(!room.inb(X,Z)||X<1||X>room.w||Z>room.h)return 0;return room.tallB&&room.tallB[room.I(X,Z)]?1.7:room.solid[room.I(X,Z)]?.8:0}
  if(!W.inb(X,Z))return 99;const g=heightAt(x,z),i=W.I(X,Z);
  /* a stall has a roof, and the roof sticks out */
  for(const d of nearBy().decor){const h=RA_HIGH[d.k];if(h&&x>d.x-.55&&x<d.x+d.w+.55&&z>d.y-.7&&z<d.y+d.h+.7)return g+h}
  /* and so do the leaves of a tree */
  for(const[a,b]of RA_LEAF){const u=Math.floor(x+a),v=Math.floor(z+b);if((u!==X||v!==Z)&&W.inb(u,v)){const o=W.obj[W.I(u,v)];if(o>=1&&o<=3)return g+3}}
  if(!W.solid[i])return g;
  for(const b of nearBy().buildings)if(X>=b.x&&X<b.x+b.w&&Z>=b.y-1&&Z<b.y+b.h)return(b.by??heightAt(b.dx+.5,b.dy+1.5))+(b.H?b.H+2.4:b.k==='league'?14:b.k==='stadium'?5:4);
  const o=W.obj[i];return o>=1&&o<=3?g+3.2:o===7?Math.hypot(x-X-.5,z-Z-.5)<.24?g+2.9:g/* a lamp post is thin, but it is there */:W.npcs.some(n=>n.x===X&&n.y===Z)?g:g+1.5;
}
const raRot=(q,a,b)=>{const c=Math.cos(q),s=Math.sin(q);return[a*c+b*s,-a*s+b*c]},raPt=(a,b)=>{const[x,z]=raRot(RS.th,a,b);return{x:RS.cx+x,z:RS.cz+z}};
/* the best spot near here: flat, empty, and with nothing between the camera and the people */
function raFind(cx,cy){
  if(room)return{x:clamp(cx,2.4,room.w-.4),z:clamp(cy,2.2,room.h+.2),th:0};
  const N=13,ok=new Uint8Array(729),hg=new Float32Array(729),x0=Math.floor(cx)-N,y0=Math.floor(cy)-N,at=(x,z)=>{const a=Math.floor(x)-x0,b=Math.floor(z)-y0;return a<0||b<0||a>26||b>26?-1:b*27+a};
  for(let b=0;b<27;b++)for(let a=0;a<27;a++){const X=x0+a,Y=y0+b;ok[b*27+a]=W.inb(X,Y)&&raFree(X+.5,Y+.5)?CT.on&&W.ground[W.I(X,Y)]===G.PATH&&!W.obj[W.I(X,Y)]?1:2:0;hg[b*27+a]=W.inb(X,Y)?heightAt(X+.5,Y+.5):0}
  const q0=Math.round(VW.yaw/(PI/2));let best=null,bs=-1e9;
  for(let dz=-6;dz<=6;dz++)for(let dx=-6;dx<=6;dx++){const X=Math.floor(cx)+dx+.5,Z=Math.floor(cy)+dz+.5,h0=hg[at(X,Z)];if(!ok[at(X,Z)])continue;
    for(let k=0;k<4;k++){const th=(q0+k)*PI/2;let s=-Math.hypot(dx,dz)*.55-(k===0?0:k===2?1.6:.9);
      for(let b=-2;b<=5;b++)for(let a=-3;a<=3;a++){const[u,v]=raRot(th,a,b),i=at(X+u,Z+v);if(i<0){s-=1;continue}const core=b<=1&&Math.abs(a)<=2;s+=ok[i]?core?ok[i]*.6:ok[i]*.22:core?-2.2:b>1?-.75:-.3;if(core)s-=Math.min(3,Math.abs(hg[i]-h0)*2)}
      if(s>bs){bs=s;best={x:X,z:Z,th}}}}
  return best||{x:cx,z:cy,th:0};
}
/* the nearest free spot to a mark, not on top of anybody */
function raSnap(x,z,who){
  const bad=(a,b)=>!raFree(a,b)||Object.values(RS.act).some(q=>q.id!==who&&!q.gone&&Math.hypot((q.gx??q.x)-a,(q.gz??q.z)-b)<.52);if(!bad(x,z))return{x,z};
  for(let r=.35;r<6;r+=.35)for(let i=0;i<12;i++){const a=x+Math.sin(i/12*6.283+RS.th+.3)*r,b=z+Math.cos(i/12*6.283+RS.th+.3)*r;if(!bad(a,b))return{x:a,z:b}}return{x,z};
}
/* a way from here to there round the furniture */
function raPath(x0,z0,x1,z1){
  const line=(a,b,c,d)=>{const n=Math.ceil(Math.hypot(c-a,d-b)*4);for(let i=1;i<=n;i++)if(!raFree(a+(c-a)*i/n,b+(d-b)*i/n))return false;return true};if(line(x0,z0,x1,z1))return[[x1,z1]];
  const s=[Math.floor(x0),Math.floor(z0)],t=[Math.floor(x1),Math.floor(z1)],k=(a,b)=>a+','+b,from=new Map([[k(...s),null]]),q=[s];for(let h=0;h<q.length&&h<900;h++){const[a,b]=q[h];if(a===t[0]&&b===t[1]){const p=[];let c=q[h];while(c){p.unshift([c[0]+.5,c[1]+.5]);c=from.get(k(...c))}p.shift();if(p.length)p[p.length-1]=[x1,z1];const o=[];let e=[x0,z0];for(let i=0;i<p.length;i++)if(i===p.length-1||!line(...e,...p[i+1])){o.push(p[i]);e=p[i]}return o}
    for(const[u,v]of DIRS){const X=a+u,Z=b+v;if(from.has(k(X,Z))||Math.abs(X-s[0])>14||Math.abs(Z-s[1])>14||!raFree(X+.5,Z+.5))continue;from.set(k(X,Z),q[h]);q.push([X,Z])}}
  return[[x1,z1]];
}

/* ---------- actors ---------- */
const RA_SLOT=[[.85,.1],[1.7,-.75],[-1.75,-.35],[.05,-1.35],[2.5,.35],[-2.5,.3],[1,-1.9],[-.95,-1.8],[2.9,-1.2],[-2.9,-1.1]];
function raActor(w,x,z,yaw){
  const o=raWho(w);if(!o)return null;const a=RS.act[w]=RS.act[w]||{id:w,yaw:0,lift:0,noLook:1,up:!!CT.up};a.n=o.n;a.c=o.c;a.lk=o.look;a.gone=0;const kid=RA_KID.has(w)||o.look&&o.look.p&&o.look.p.kid;
  a.key='RA:'+w+(o.c?o.c.id+(o.c.w||''):o.look===LOOKS.ash?'k'+(sgS().flag.ashis||0):'');a.make=o.c?()=>{const m=monModel(o.c);if(/^(mob|vane)/.test(w))m.userData.rig.persona='fierce';return m}:()=>{const m=personModel(o.look,o.look===HERO?5:hashStr(w)%40+3);return m};a.sc=o.c?0:kid?.74:1;a.h=o.c?1.05:1.28*(kid?.74:1);
  if(x!=null){const p=raSnap(x,z,w);a.x=p.x;a.z=p.z}if(yaw!=null)a.yaw=yaw;a.gx=a.gz=undefined;a.path=[];a.mv=0;return a;
}
const raGY=a=>CT.on&&!room&&a.up?ctY(a.x,a.z,true):heightAt(a.x,a.z),raHY=a=>raGY(a)+(a.lift||0)+a.h*.86;
const raAt=q=>typeof q==='string'?RS.act[q]:q;
function raYaw(a,t){if(typeof t==='number')return t+RS.th;if(Array.isArray(t)){const p=raPt(t[0],t[1]);return Math.atan2(p.x-a.x,p.z-a.z)}const b=raAt(t);return b&&b!==a?Math.atan2(b.x-a.x,b.z-a.z):a.yaw}
/* everybody listens to whoever is talking */
function raMove(dt){
  for(const id in RS.act){const a=RS.act[id];if(a.gone)continue;if(a.path.length){const[x,z]=a.path[0],dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),v=(a.run?4.3:a.glide?2.1:1.9)*dt*(typeof acGo==='function'?acGo(a,dt,d):1)/* acting: wind up, get going, slow down */;a.yaw=a.back?a.yaw:Math.atan2(dx,dz);a.mv=a.glide?0:1;if(d<=v){a.x=x;a.z=z;a.path.shift();if(!a.path.length){a.mv=0;a.gx=a.gz=undefined;if(a.end!=null){a.yaw=raYaw(a,a.end);a.end=null}if(a.leave)a.gone=1}}else{a.x+=dx/d*v;a.z+=dz/d*v}
      if(!a.glide&&!a.c&&(a.ft=(a.ft||0)-dt)<0){a.ft=a.run?.2:.36;snd('step')}}
    if(a.kz){a.kz*=Math.exp(-dt*7);if(Math.abs(a.kz)<.02)a.kz=0}}
}
function raDraw(t,dt){
  const R=RS;if(!R||R.paused)return;raMove(dt);const c=cam3.position,hide=(k,o)=>{const e=ents.get(k);if(e){e.o.position.y=-999;used.add(k)}};
  for(const k of ents.keys())if(k==='me'||k==='meax'||S.party[0]&&k.startsWith('lead'+S.party[0].id))hide(k);
  const L=Object.values(R.act).filter(a=>!a.gone),nm=new Set(Object.values(R.act).map(a=>a.n));
  for(const n of(room||nearBy()).npcs){const x=(n.fx??n.x)+.5,z=(n.fy??n.y)+.6;if(R.hid.has(n.id)||nm.has(n.n)||Math.hypot(x-c.x,z-c.z)<2.8||L.some(a=>Math.hypot(a.x-x,a.z-z)<1.25))hide('n'+n.id)}
  if(room)room.mons.forEach((m,i)=>{const x=m.fx+.5,z=m.fy+.55;if(Math.hypot(x-c.x,z-c.z)<3.2||L.some(a=>Math.hypot(a.x-x,a.z-z)<1.25))hide('m'+i)});
  for(const a of L){const lk=a.look&&R.act[a.look]||(R.sp&&R.sp!==a?R.sp:R.ls);a.e=ent(a.key,a.make,a.x-(a.kz?Math.sin(a.yaw)*a.kz:0),a.z-(a.kz?Math.cos(a.yaw)*a.kz:0),(typeof acYaw==='function'?acYaw:(q,y)=>y)(a,a.yaw+(a===R.sp&&!a.mv&&!a.cue&&R.cam&&R.cam.k!=='back'?clamp(turnTo(a.yaw,Math.atan2(c.x-a.x,c.z-a.z)),-.42,.42):0),dt),t,a.mv&&!(a.acW>0)?1:0,{scale:a.sc||1,shadow:a.c?.95:.62,actor:a});const g=a.e.m.userData.rig;
    if(a.c&&!a.sc){const tp=a.e.m.userData.top||1.2,sz=a.c.g.sz?a.c.g.sz[0]:1;a.sc=clamp(1.12/tp,.55,1.25)*clamp(sz,.85,1.7);a.h=Math.min(2.6,tp*a.sc)}
    if(a.lift){a.e.o.position.y+=a.lift+Math.sin(t*1.7)*.03;if(a.e.o.children[1])a.e.o.children[1].visible=a.lift<.7}
    if(g){if(a.wear!==undefined&&a.wore!==a.wear+a.key){g.wear(a.wear);a.wore=a.wear+a.key}if(lk&&lk!==a&&!lk.gone&&!a.mv){let d=Math.atan2(lk.x-a.x,lk.z-a.z)-a.e.yaw;while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;g.look=Math.abs(d)<2.2?clamp(d,-1,1):null}else g.look=null}}
}

/* ---------- the camera ---------- */
const raLen=(a,b)=>Math.hypot(a,b)||1;
function raShot(kind,A,B,o={}){
  const R=RS,F={x:Math.sin(R.th),z:Math.cos(R.th)},L=Object.values(R.act).filter(a=>!a.gone&&!a.leave);if(!A||A.gone)A=R.act.me;if(!B||B.gone||B===A)B=A===R.act.me?L.find(a=>a!==A&&!a.c)||null:R.act.me;
  const hy=raHY(A),fc={x:Math.sin(A.yaw),z:Math.cos(A.yaw)},f=o.f||({two:36,ots:35,face:30,low:42,wide:40,high:42,back:44,side:36,lead:32}[kind]||36);let q,p,skip=[A,B];
  const mid=B?{x:(A.x+B.x)/2,z:(A.z+B.z)/2}:A;let S_=F;if(B){const dx=B.x-A.x,dz=B.z-A.z,l=raLen(dx,dz);S_={x:-dz/l,z:dx/l};if(S_.x*F.x+S_.z*F.z<0)S_={x:-S_.x,z:-S_.z}}
  if(kind==='two'){const g=B?raLen(A.x-B.x,A.z-B.z):0,d=2.15+g*.95,y=(raGY(A)+(B?raGY(B):raGY(A)))/2;q=[mid.x,y+.72,mid.z];p=[mid.x+S_.x*d,y+1.3,mid.z+S_.z*d]}
  else if(kind==='ots'&&B){const dx=B.x-A.x,dz=B.z-A.z,l=raLen(dx,dz),k=B.c?.8:1.2,h=Math.max(raHY(B)+.22,hy+.05);q=[A.x,hy-.08,A.z];p=[B.x+dx/l*k+S_.x*.66,h,B.z+dz/l*k+S_.z*.66]}
  else if(kind==='wide'){let x=0,z=0,r=1.2;for(const a of L){x+=a.x;z+=a.z}x/=L.length||1;z/=L.length||1;for(const a of L)r=Math.max(r,Math.hypot(a.x-x,a.z-z));r=Math.min(r,5);const d=3.1+r*1.35,y=heightAt(x,z);q=[x,y+.62,z];p=[x+F.x*d,y+1.75+r*.22,z+F.z*d];skip=L}
  else if(kind==='high'){const y=raGY(A);q=[mid.x,y+.2,mid.z];p=[mid.x+F.x*2.9,y+4.6,mid.z+F.z*2.9];skip=L}
  else if(kind==='back'){const y=raGY(A);q=[A.x+fc.x*3.4,y+.95,A.z+fc.z*3.4];p=[A.x-fc.x*2.1+S_.x*.55,y+1.75,A.z-fc.z*2.1+S_.z*.55]}
  else if(kind==='low'){const y=raGY(A),vx=fc.x*.8+F.x*.75,vz=fc.z*.8+F.z*.75,l=raLen(vx,vz);q=[A.x,y+A.h*.8+(A.lift||0),A.z];const d=1.5+A.h*.85;p=[A.x+vx/l*d,y+.34+(A.lift||0)*.3,A.z+vz/l*d]}
  else{const d=(kind==='side'?2.5:1.75)*Math.max(.72,A.h/1.28),vx=fc.x*.85+F.x*.8,vz=fc.z*.85+F.z*.8,l=raLen(vx,vz);q=[A.x,hy-.045*d,A.z];p=[A.x+vx/l*d,hy+.03,A.z+vz/l*d]}
  /* swing round, or come closer, until nothing is in the way */
  const cost=(px,py,pz)=>{let c=0;for(let i=1;i<=12;i++){const u=i/12,x=q[0]+(px-q[0])*u,y=q[1]+(py-q[1])*u,z=q[2]+(pz-q[2])*u;if(y<raTall(x,z)+(i>10?.35:.05))c+=i>9?3:2;if(!room&&y<heightAt(x,z)+.18)c+=2}for(const a of L){if(a===A)continue;const vx=px-q[0],vz=pz-q[2],l2=vx*vx+vz*vz||1,u=clamp(((a.x-q[0])*vx+(a.z-q[2])*vz)/l2,0,1),d=Math.hypot(q[0]+vx*u-a.x,q[2]+vz*u-a.z),y=q[1]+(py-q[1])*u,hh=raGY(a)+a.h;if(Math.hypot(px-a.x,pz-a.z)<(a.c?.95:.62)&&!(kind==='ots'&&a===B))c+=6;else if((!skip.includes(a)||a.c&&kind==='face')&&d<(a.c?.55:.34)&&y<hh+.12&&u>.12)c+=2.5}return c};
  const back=['face','low','ots','lead','side'].includes(kind);let best=null,bc=1e9;const v=[p[0]-q[0],p[2]-q[2]];for(const m of[1,.84,.68])for(const w of[0,.32,-.32,.64,-.64,1,-1,1.5,-1.5,2.3,-2.3]){const c=Math.cos(w),s=Math.sin(w);let x=q[0]+(v[0]*c+v[1]*s)*m,z=q[2]+(-v[0]*s+v[1]*c)*m,y=p[1]+(1-m)*.3;if(room){x=clamp(x,1.2,room.w+.8);z=clamp(z,1.5,room.h+7)}for(const up of[0,1.1]){const k=cost(x,y+up,z)+Math.abs(w)*(kind==='ots'?1.5:.7)+(1-m)*1.6+up*1.3+(room&&z<q[2]+.35?3:0)+(back?Math.max(0,.15-((x-q[0])*fc.x+(z-q[2])*fc.z)/raLen(x-q[0],z-q[2]))*3:0);if(k<bc-1e-6){bc=k;best=[x,y+up,z]}}if(bc<.01)break}
  p=best;const mv=o.mv||(kind==='wide'||kind==='high'?'crane':'push'),mix=(k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k];let p2=p,q2=q;
  if(mv==='push')p2=mix(.1);else if(mv==='pull'){p2=p;p=mix(.3)}else if(mv==='crane')p2=[p[0],p[1]+.35,p[2]];else if(mv==='arc'){const w=.34,c=Math.cos(w),s=Math.sin(w),x=p[0]-q[0],z=p[2]-q[2];p2=[q[0]+x*c+z*s,p[1],q[2]-x*s+z*c]}else if(mv==='rise'){p2=[p[0],p[1]+1.6,p[2]]}
  R.cam={p,p2,q,q2,f,t:0,d:o.d||7,r:o.r||0,k:kind,trk:o.trk?A:null,ax:A.x,az:A.z};
}
function raCam(dt){
  const R=RS,c=R.cam;if(!c)return;c.t+=dt;const u=clamp01(c.t/c.d),e=isStill.matches?0:u*(2-u),L=(a,b,i)=>a[i]+(b[i]-a[i])*e,tx=c.trk?c.trk.x-c.ax:0,tz=c.trk?c.trk.z-c.az:0,j=isStill.matches?0:R.jolt||0;R.jolt=j>.004?j*Math.exp(-dt*7):0;
  cam3.fov=c.f*(lowW<lowH*1.35?1.18:1);cam3.updateProjectionMatrix();const q=[L(c.q,c.q2,0)+tx,L(c.q,c.q2,1),L(c.q,c.q2,2)+tz];cam3.position.set(L(c.p,c.p2,0)+tx+(Math.random()-.5)*j,L(c.p,c.p2,1)+(Math.random()-.5)*j,L(c.p,c.p2,2)+tz);
  /* the words stand on the bottom of the picture, so the people stand a little higher */
  cam3.lookAt(q[0],q[1]-(R.words?raLen(raLen(q[0]-cam3.position.x,q[2]-cam3.position.z),q[1]-cam3.position.y)*Math.tan(c.f*PI/360)*.2:0),q[2]);if(c.r)cam3.rotateZ(c.r*PI/180);cam3.updateMatrixWorld();R.dist=Math.hypot(q[0]-cam3.position.x,q[1]-cam3.position.y,q[2]-cam3.position.z);
}
{const o=storyCam;storyCam=function(px,pz,dt){if(RS&&!RS.paused){raCam(dt);return}o(px,pz,dt)}}
{const o=drawStory;drawStory=function(t,dt){o(t,dt);if(RS&&!room)raDraw(t,dt)}}
/* the light comes round a little towards the lens, so that nobody has to act with a black face */
const raSun=new THREE.Vector3(),raAmb=new THREE.Vector3();
{const o=draw;draw=function(sc,cam){if(!RS||RS.paused||cam!==cam3||!RS.cam)return o(sc,cam);U.uFocus.value.set(lowW/2,lowH/2,2,RS.dist||4);const s=U.uSun.value,a=U.uAmb.value,q=RS.cam.q;raSun.copy(s);raAmb.copy(a);const x=cam3.position.x-q[0],z=cam3.position.z-q[2],l=raLen(x,z);s.set(s.x*.45+x/l*.62+z/l*.22,s.y*.62+.12,s.z*.45+z/l*.62-x/l*.22).normalize();a.multiplyScalar(1.1);const m=(a.x+a.y+a.z)/3;if(m<.5)a.multiplyScalar(Math.min(1.45,.5/m));try{o(sc,cam)}finally{s.copy(raSun);a.copy(raAmb)}}}
{const o=drawWorld;drawWorld=(now,dt)=>{o(now,dt);if(RS&&!RS.paused)X.clearRect(0,0,lowW,lowH)}}
{const o=drawRoom;drawRoom=(now,dt)=>{const R=room;if(!RS||RS.paused||!R)return o(now,dt);const c=R.cast2,l=R.over;R.over=null;R.cast2=(t,d)=>{if(c)c.call(R,t,d);raDraw(t,d);raCam(d)};try{o(now,dt)}finally{R.cast2=c;R.over=l}X.clearRect(0,0,lowW,lowH)}}

/* ---------- things on the ground ---------- */
const RA_PROP={
  mask(g,x,z,y=0,o={}){g.at(x,y,z,o.k||.8,o.yaw||0);g.ellipsoid(0,.13,0,.15,.12,.2,'white',[.86,.82,.72],{seg:9,ring:6});g.ellipsoid(0,.12,.17,.085,.08,.12,'white',[.78,.74,.64],{seg:7,ring:5});for(const s of[-1,1]){g.ellipsoid(s*.065,.22,.06,.026,.02,.034,'white',[.03,.02,.03],{seg:5,ring:3});g.limb([s*.09,.18,-.1],[s*.25,.28,-.2],.045,.03,'white',[.34,.28,.22],{n:6});g.limb([s*.25,.28,-.2],[s*.22,.42,-.32],.03,.006,'white',[.34,.28,.22],{n:6})}g.at(0,0,0)},
  bag(g,x,z){g.at(x,0,z);g.ellipsoid(0,.17,0,.24,.19,.16,'fabric',[1,.8,.34],{seg:9,ring:6});g.box(-.2,.2,.08,.2,.3,.18,'fabric',[.85,.62,.2],{back:1});g.limb([-.16,.3,0],[0,.52,-.04],.02,.02,'fabric',[.7,.5,.2],{n:5});g.limb([0,.52,-.04],[.16,.3,0],.02,.02,'fabric',[.7,.5,.2],{n:5});g.at(0,0,0)},
  table(g,x,z,w=1.5){g.at(x,0,z);g.box(-w/2,.56,-.36,w/2,.62,.36,'board',[.62,.42,.27],{back:1});for(const a of[-1,1])for(const b of[-.28,.28])g.limb([a*(w/2-.09),0,b],[a*(w/2-.09),.57,b],.035,.035,'board',[.5,.34,.22],{n:4});g.at(0,0,0)},
  bench(g,x,z,yaw=0){g.at(x,0,z,1,yaw);g.box(-.72,.3,-.17,.72,.37,.17,'board',[.6,.4,.26],{back:1});g.box(-.72,.45,-.22,.72,.72,-.17,'board',[.56,.37,.24],{back:1});for(const a of[-.6,.6]){g.box(a-.04,0,-.15,a+.04,.31,.15,'metal',[.25,.25,.3],{back:1});g.box(a-.03,.3,-.22,a+.03,.72,-.17,'metal',[.25,.25,.3],{back:1})}g.at(0,0,0)},
  cart(g,x,z){g.at(x,0,z);g.box(-.75,.42,-.4,.75,.74,.4,'board',[.78,.36,.28],{back:1});for(const s of[-1,1]){g.limb([s*.5,.24,.43],[s*.5,.24,.49],.24,.24,'white',[.3,.2,.16],{n:12,cap:1});g.limb([s*.68,.7,-.3],[s*.68,1.6,-.3],.028,.028,'board',[.5,.34,.22],{n:4});g.limb([s*.68,.7,.3],[s*.68,1.5,.3],.028,.028,'board',[.5,.34,.22],{n:4})}for(let i=0;i<6;i++){const a=-.84+i*.28;g.quad([a,1.46,.46],[a+.28,1.46,.46],[a+.28,1.68,-.42],[a,1.68,-.42],'fabric',i%2?[.96,.93,.86]:[.86,.3,.26],{n:[0,1,.3]})}for(let i=0;i<7;i++)g.ellipsoid(-.55+(i%4)*.36,.8,-.12+(i>3?.24:0),.12,.08,.1,'white',[.86,.58,.28],{seg:8,ring:5});g.at(0,0,0)},
  board(g,x,z){g.at(x,0,z);for(const s of[-1,1])g.limb([s*.62,0,0],[s*.56,1.75,-.08],.03,.03,'board',[.5,.34,.22],{n:4});g.box(-.78,.7,-.06,.78,1.72,-.01,'board',[.8,.68,.46],{back:1});const r=makeRng('ramap'),p=[];for(let i=0;i<11;i++){const a=i/11*6.283,X=Math.sin(a)*(.42+r()*.12),Y=1.2+Math.cos(a)*(.28+r()*.07);p.push([X,Y]);g.ellipsoid(X,Y,.0,.026,.026,.02,'white',[.8,.1,.1],{seg:6,ring:4})}for(const[X,Y]of p)g.limb([X,Y,.005],[0,1.2,.005],.004,.004,'white',[.8,.1,.1],{n:3,s:-1});g.ellipsoid(0,1.2,.01,.045,.045,.02,'white',[1,.85,.2],{seg:8,ring:5});g.at(0,0,0)},
  tin(g,x,z,y=0){g.at(x,y,z);g.limb([0,0,0],[0,.18,0],.2,.2,'metal',[.36,.48,.62],{n:14});for(let i=0;i<9;i++){const a=i*2.4,q=.03+i*.014;g.ellipsoid(Math.sin(a)*q,.185,Math.cos(a)*q,.036,.014,.036,'white',[[.9,.3,.3],[.3,.6,.8],[.95,.85,.5],[.3,.3,.34]][i%4],{seg:7,ring:3})}g.at(0,0,0)},
  pie(g,x,z,y=0){g.at(x,y,z);g.limb([0,0,0],[0,.07,0],.15,.19,'metal',[.7,.7,.74],{n:12});g.ellipsoid(0,.07,0,.18,.07,.18,'white',[.9,.64,.32],{seg:12,ring:5});g.at(0,0,0)},
  sandwich(g,x,z,y=0){g.at(x,y,z);for(const[a,c]of[[0,[.95,.86,.62]],[.05,[.42,.7,.3]],[.08,[.95,.86,.62]]])g.box(-.14,a,-.1,.14,a+.04,.1,'white',c,{back:1});g.at(0,0,0)},
  rings(g,n=7,x=0,z=0){for(let i=0;i<n;i++){const X=x-(n-1)*.17+i*.34;g.at(X,.02,z);for(let k=0;k<10;k++){const a=k*.6283,b=(k+1)*.6283;g.limb([Math.sin(a)*.11,0,Math.cos(a)*.11],[Math.sin(b)*.11,0,Math.cos(b)*.11],.022,.022,'gold',[1.1,.86,.4],{n:4,s:-1})}}g.at(0,0,0)},
  cloth(g,x,z,w=1.6){g.at(x,0,z);g.box(-w/2,.625,-.42,w/2,.64,.42,'white',[.97,.95,.9],{back:1});g.quad([-w/2,.3,.425],[w/2,.3,.425],[w/2,.64,.425],[-w/2,.64,.425],'white',[.9,.88,.84],{n:[0,.2,1]});g.limb([0,.64,0],[0,.84,0],.025,.02,'white',[.95,.93,.85],{n:6});g.ellipsoid(0,.9,0,.025,.06,.025,'white',[1.3,.8,.3],{seg:6,ring:4,s:-1});for(const s of[-1,1])g.limb([s*.4,.64,0],[s*.4,.655,0],.15,.15,'white',[1,1,1],{n:12,cap:1});g.at(0,0,0)},
  basket(g,x,z){g.at(x,0,z);g.limb([0,0,0],[0,.24,0],.2,.28,'board',[.74,.54,.3],{n:12});g.ellipsoid(0,.24,0,.25,.06,.25,'fabric',[.95,.93,.88],{seg:10,ring:4});g.at(0,0,0)},
  stump(g,x,z){g.at(x,0,z);g.limb([0,0,0],[0,.34,0],.26,.22,'board',[.46,.32,.22],{n:9,cap:1});g.at(0,0,0)},
  wall(g,x,z,w=4){g.at(x,0,z);for(let i=0;i<w*2;i++)for(let j=0;j<3;j++)g.rbox?g.box(-w/2+i*.5+(j%2?.2:0),j*.22,-.14,-w/2+i*.5+.47+(j%2?.2:0),j*.22+.21,.14,'rock',mulc([.62,.58,.54],.85+h2(i,j,4)*.3),{back:1}):0;g.at(0,0,0)}
};
function raProp(k,...a){const f=RA_PROP[k]||SG_PROP[k];if(!f)return;const g=new Geo();g.at(0,0,0);f(g,...a);const m=new THREE.Mesh(g.build(),plainMat);m.position.set(RS.cx,heightAt(RS.cx,RS.cz),RS.cz);m.rotation.y=RS.th;(room?roomScene:worldScene).add(m);RS.junk.push(m)}
const raStrike=()=>{for(const m of RS.junk){m.parent&&m.parent.remove(m);m.geometry.dispose()}RS.junk=[]};

/* ---------- directions ---------- */
const raWait=ms=>new Promise(r=>{const t0=performance.now(),k=()=>!RS||RS.skip||performance.now()-t0>=ms?r():requestAnimationFrame(k);k()});
const raStill=a=>new Promise(r=>{const t0=performance.now(),k=()=>{if(!RS)return r();const L=(a?[a]:Object.values(RS.act)).filter(q=>q.path.length);if(RS.skip||performance.now()-t0>7000)for(const q of L){const p=q.path[q.path.length-1];q.x=p[0];q.z=p[1];q.path=[];q.mv=0;q.gx=q.gz=undefined;if(q.end!=null){q.yaw=raYaw(q,q.end);q.end=null}if(q.leave)q.gone=1}else if(L.length)return requestAnimationFrame(k);r()};k()});
const raBlow=async(a,b,clip,ans)=>{if(!a||!b)return;const ms=560,tor=a.c?monBuild(a.c).f.torso:'';clip=clip||(a.c?r1(STRIKES[tor]||STRIKES.biped):r1(['jab','cross','kick']));a.yaw=raYaw(a,b.id);b.yaw=raYaw(b,a.id);a.cue=[clip,ms];a.kz=-.35;await raWait(ms*(HITP[clip]||.48));if(!RS)return;
  if(ans==='guard'||ans==='parry'||ans==='dodge'){b.cue=[ans,420];snd(ans==='dodge'?'whirl':'block')}else{b.cue=[ans||'flinch',ans==='knock'?900:ans==='ko'?1500:420];snd(ans==='knock'||ans==='ko'?'thud':'hit2');RS.jolt=ans==='knock'||ans==='ko'?.16:.07;b.kz=.3;emote(emo,(a.x+b.x)/2,raHY(b)-.15,(a.z+b.z)/2+.1,'puff',[1,.96,.8],{size:.42,life:.3})}await raWait(ms*.42)};
async function raDirs(D){
  for(const s of D||[]){const R=RS;if(!R)return;const[k,a,b,c,d]=s,A=typeof a==='string'?R.act[a]:null;
    if(k==='cam'){R.sync&&await R.sync;const oc=c&&typeof c==='object'/* the options may come without a second person */;raShot(a,raAt(b||'me'),raAt(oc?'':c||''),(oc?c:d)||{});R.keep=1}
    else if(k==='put'){const p=raPt(b,c),q=raActor(a,p.x,p.z);if(q)q.yaw=raYaw(q,d??'me')}
    else if(k==='in'||k==='walk'||k==='out'){const o=(k==='in'?d:c)||{};let q=A;if(k==='in'){const f=raPt(...b);q=raActor(a);if(!q)continue;const s0=raSnap(f.x,f.z,a);q.x=s0.x;q.z=s0.z;q.leave=0}if(!q)continue;const to=k==='in'?c:b;let e;if(typeof to==='string'){const T=R.act[to];if(!T)continue;const l=raLen(q.x-T.x,q.z-T.z);e={x:T.x+(q.x-T.x)/l*.95,z:T.z+(q.z-T.z)/l*.95};q.end=to}else{e=raPt(...to);if(k!=='out')q.end=o.to??(a==='me'||a==='lead'?R.sp?R.sp.id:'lead':'me')}
      if(k!=='out')e=raSnap(e.x,e.z,a);q.gx=e.x;q.gz=e.z;q.path=raPath(q.x,q.z,e.x,e.z);q.run=o.run;q.glide=o.glide;q.back=o.back;q.leave=k==='out'?1:0;if(o.to!=null)q.end=o.to;if(!o.go)await raStill(q)}
    else if(k==='turn'){if(A)A.yaw=raYaw(A,b)}else if(k==='look'){if(A)A.look=b}
    else if(k==='act'){if(A)A.cue=[b,c||1100]}else if(k==='face'){if(A)A.wear=b}
    else if(k==='lift'){if(A)A.lift=b}else if(k==='hide'){if(A)A.gone=1}
    else if(k==='hit')await raBlow(A,raAt(b),c,d);
    else if(k==='clash'){const B_=raAt(b);for(let i=0;i<(c||4);i++){if(!RS||RS.skip)break;const f=i%2?[B_,A]:[A,B_];raShot(i%3===2?'low':i%2?'side':'two',f[0],f[1],{mv:'arc',d:1.6});await raBlow(f[0],f[1],null,['guard','flinch','dodge','flinch'][(i*7+1)%4])}}
    else if(k==='throw'){const B_=raAt(b);if(A&&B_){A.cue=['overhead',600];await raWait(300);snd('whirl');const n=14;for(let i=0;i<n;i++)setTimeout(()=>{if(RS&&!RS.paused)emote(emo,A.x+(B_.x-A.x)*i/n,raHY(A)+Math.sin(i/n*3.14)*.6,A.z+(B_.z-A.z)*i/n,'puff',c||[1,.86,.5],{size:.2,life:.12})},i*22);await raWait(320);B_.cue=['flinch',450];snd('thud');R.jolt=.06}}
    else if(k==='shake'){R.jolt=isStill.matches?0:(a||.15);snd('thud')}
    else if(k==='puff'){if(A)for(let i=0;i<8;i++){const w=i/8*6.283;emo.add({x:A.x+Math.sin(w)*.3,y:raGY(A)+.15,z:A.z+Math.cos(w)*.2,vx:Math.sin(w)*1.6,vz:Math.cos(w),vy:.4,life:.45,size:.34,cell:'puff',col:[.95,.94,.88]})}}
    else if(k==='heart'){if(A)for(let i=0;i<5;i++)emote(emo,A.x+(Math.random()-.5)*.5,raHY(A)+.2,A.z+.05,'heart',[1,.32,.5],{size:.24})}
    else if(k==='prop')raProp(...s.slice(1));else if(k==='strike')raStrike();
    else if(k==='fade'){R.black.style.transition='opacity .35s';R.black.style.opacity=a?1:0;await raWait(380)}
    else if(k==='title'){R.cap.textContent=raTx(a);snd('gong');await raWait(2600);R.cap&&(R.cap.textContent='')}
    else if(k==='snd')snd(a);else if(k==='music'){music(a);if(typeof acSong==='function')acSong(a)}else if(k==='wait')await raWait(a);else if(k==='hold')await raStill();
    else if(k==='if')await raDirs(raIf(a)?b:c);else if(typeof acDir==='function')await acDir(s,A)}
}
const raTx=t=>sgTx(t)[0];

/* ---------- opening and closing ---------- */
const raCanStage=()=>S&&S.party.length&&!WV.on&&!film&&!arena.on&&!(room&&(room.hu||room.sth))&&!document.getElementById('vn')&&$('sheet').hidden;
/* does anybody in these steps have a mouth? */
const raTalks=st=>(st||[]).some(s=>(s[0]==='say'||s[0]==='ask')&&s[1]&&s[1]!=='lead'&&raIsBody(s[1])||s[0]==='ask'&&s[3].some(c=>raTalks(c[1]))||s[0]==='fight'&&(raTalks(s[2])||raTalks(s[3])));
/* or does anybody tell us anything at all? Then it is a scene as well (teller.js finds the pictures) */
const raTells=st=>(st||[]).some(s=>s[0]==='say'||s[0]==='ask'||s[0]==='fight'&&(raTells(s[2])||raTells(s[3])));
async function raOpen(ev){
  const n=raEv&&raEv.npc===ev?raEv.n:null,box=el('div',{id:'film'},el('u'),el('u'),el('p.fcap'),el('span.fskip','Esc to skip'),el('i.fblack',{style:'opacity:0;transition:opacity .22s'}));box.classList.add('telling','rastage');$('hud').hidden=true;$('act').hidden=true;$('toasts').replaceChildren();document.body.append(box);
  const black=box.querySelector('.fblack');await new Promise(r=>requestAnimationFrame(r));black.style.opacity=1;await wait(isStill.matches?0:230);
  raOwn.clear();if(n)raOwn.add(n.x+','+n.y);const near=n?[(n.x+P.fx)/2+.5,(n.y+P.fy)/2+.5]:[P.fx+.5,P.fy+.5],pl=raFind(...near),R=RS={ev:ev||{},cx:pl.x,cz:pl.z,th:pl.th,act:{},cam:null,junk:[],hid:new Set(n?[n.id]:[]),box,black,cap:box.querySelector('.fcap'),skip:0,paused:0,turn:0,seen:{},slot:0,roam:roam.splice(0),W0:W,room0:room};
  const C=ev&&ev.cast||{},me=C.me||[-.75,.1],ld=C.lead||[-1.5,-.7];
  if(room&&n){const a=raActor(R0(n,ev));if(a){a.x=(n.fx??n.x)+.5;a.z=(n.fy??n.y)+.55}}
  {const a=raActor('me'),p=room&&!C.me?{x:P.fx+.5,z:P.fy+.55}:raSnap(...Object.values(raPt(me[0],me[1])),'me');a.x=p.x;a.z=p.z}
  if(S.party[0]){const a=raActor('lead'),T=P.trail,p=room&&!C.lead&&T&&(T.fx!==P.fx||T.fy!==P.fy)?{x:T.fx+.5,z:T.fy+.55}:raSnap(...Object.values(raPt(ld[0],ld[1])),'lead');a.x=p.x;a.z=p.z}
  for(const w in C)if(w!=='me'&&w!=='lead'&&raIsBody(w)&&(!C[w][3]||raIf(C[w][3]))){const p=raPt(C[w][0],C[w][1]);raActor(w,p.x,p.z)}
  /* the person who was waiting for you is the first one on */
  if(ev&&ev.npc&&!R.act[ev.npc.who]){const p=raPt(...RA_SLOT[R.slot++]);raActor(ev.npc.who,p.x,p.z)}else if(n&&!room&&!R.act[R0(n,ev)]){const p=raPt(...RA_SLOT[R.slot++]);raActor(R0(n,ev),p.x,p.z)}
  const first=ev&&ev.npc&&R.act[ev.npc.who]||Object.values(R.act).find(a=>a.id!=='me'&&a.id!=='lead')||null;for(const id in R.act){const a=R.act[id],y=C[id]&&C[id][2];a.yaw=y!=null?raYaw(a,y):raYaw(a,id==='me'||id==='lead'?first?first.id:id==='me'?PI/2:'me':'me')}
  R.key=e=>{if(e.key==='Escape'){if(!RS||RS.paused)return;/* a film inside the scene has its own Escape */e.preventDefault();e.stopImmediatePropagation();RS.skip=1;raPushOn()}};addEventListener('keydown',R.key,true);
  raShot(first?'two':'side',first||R.act.me,R.act.me);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));black.style.opacity=0;return R;
}
const R0=(n,ev)=>n.raw||ev&&ev.npc&&ev.npc.who||'';
function raPushOn(){for(let i=0;i<40&&!$('talk').hidden&&talkNext&&!$('choices').children.length;i++)talkNext()}
async function raClose(){
  const R=RS;if(!R)return;const me=R.act.me,ld=R.act.lead;R.black.style.transition='opacity .22s';R.black.style.opacity=1;await wait(isStill.matches||R.skip?0:240);raStrike();RS=null;raOwn.clear();removeEventListener('keydown',R.key,true);talkNpc=null;
  if(W===R.W0&&!roam.length)roam.push(...R.roam);
  /* you stay where the scene left you, if a person can stand there */
  if(!room&&!R.room0&&W===R.W0&&!CT.up&&me&&!me.gone){const X=Math.floor(me.x),Y=Math.floor(me.z);if(W.inb(X,Y)&&!solidAt(X,Y)&&W.dist[W.I(X,Y)]>=0&&!W.npcs.some(n=>n.x===X&&n.y===Y)){S.x=X;S.y=Y;Object.assign(P,{fx:X,fy:Y,t:1,path:[]});let a=X,b=Y;if(ld){const u=Math.floor(ld.x),v=Math.floor(ld.z);if(Math.abs(u-X)+Math.abs(v-Y)<4&&!solidAt(u,v)){a=u;b=v}}P.trail={x:a,y:b,fx:a,fy:b,ox:a,oy:b};W.nb=null}}
  $('hud').hidden=false;R.black.style.opacity=0;R.box.querySelectorAll('u').forEach(u=>u.style.transform='translateY(-120%)');setTimeout(()=>R.box.remove(),isStill.matches?0:260);
}
const raPause=on=>{if(!RS)return;RS.paused=on;RS.box.hidden=!!on;RS.box.style.display=on?'none':'';if(!on){$('hud').hidden=true;$('act').hidden=true;RS.skip=0}};

/* ---------- talking ---------- */
const RA_TONE=[[/\?\s*$/,['shrug','tap','nod','look']],[/!\s*$|!"/,['point','cheer','hop','stomp']],[/^\(/,[]],[/\.\.\./,['scratch','look']],[/\bsorry\b|\bsad\b|\bcry/i,['slump']],[/\bNo\b/,['no']],[/\bYes\b/,['nod']]];
function raMood(a,l,i){if(!a||a.c||a.mute)return;const h=hashStr(l)%10;for(const[re,c]of RA_TONE)if(re.test(l)){if(c.length&&h<6)a.cue=[c[h%c.length],1250];return}if(h<3)a.cue=[['nod','tap','look'][h],1200]}
function raAuto(A,w,raw){
  const R=RS;if(R.keep){R.keep=0;return}const ls=R.ls&&R.ls!==A&&!R.ls.gone?R.ls:R.act.me===A?null:R.act.me;R.turn++;
  if(!A){if(/\{lead\}/.test(raw)&&R.act.lead&&!R.act.lead.gone)raShot('lead',R.act.lead,null);else if(!R.cam||R.turn%3===0||R.cam.k==='lead')raShot('wide',R.act.me);return}
  const k=R.seen[w]=(R.seen[w]||0)+1,kind=k===1?'two':R.lastA!==A?(R.turn%3?'ots':'face'):['face','ots','two','face','low'][k%5===4&&!dread()?1:k%5];R.lastA=A;raShot(A.c?'side':kind,A,ls);
}
/* somebody speaks who is not here yet: they walk in */
async function raEnsure(w){
  const R=RS;if(!R||!w||R.act[w]&&!R.act[w].gone||!raIsBody(w))return R&&R.act[w];
  if(room){const o=raWho(w),n=room.npcs.find(q=>q.n===o.n);if(n){R.hid.add(n.id);raOwn.add(n.x+','+n.y);const a=raActor(w);a.x=(n.fx??n.x)+.5;a.z=(n.fy??n.y)+.55;a.yaw=raYaw(a,'me');return a}}
  const s=RA_SLOT[R.slot++%RA_SLOT.length],to=room?{x:R.act.me.x+s[0]+.5,z:R.act.me.z+s[1]}:raPt(...s),a=raActor(w);if(!a)return null;const fr=room?{x:room.ex+.5,z:room.h+.4}:raPt(s[0]<0?-5.5:5.5,s[1]+.6),p=raSnap(fr.x,fr.z,w),e=raSnap(to.x,to.z,w);a.x=p.x;a.z=p.z;a.gx=e.x;a.gz=e.z;a.path=raPath(p.x,p.z,e.x,e.z);a.end='me';R.act.me.yaw=Math.atan2(e.x-R.act.me.x,e.z-R.act.me.z);raShot(R.slot<2?'two':'wide',{...a,x:e.x,z:e.z},R.act.me);R.keep=1;await raStill(a);return a;
}
async function raSay(w,lines,D,opts){
  const o=w?raWho(w):null,L=raLines(lines),[n0,l0]=bdWho(w),n=o?o.n:n0,look=o?o.c||o.look:l0;let k=0;if(D)await raDirs(D);if(!RS)return 0;const A=await raEnsure(w);
  for(let i=0;i<L.length;i++){if(!RS)return 0;const t=raTx(L[i]),end=i===L.length-1;if(RS.skip&&!(opts&&end))continue;if(opts&&end)RS.skip=0;
    if(A&&RS.sp!==A){if(RS.sp)RS.ls=RS.sp;RS.sp=A;for(const id in RS.act){const a=RS.act[id];if(a!==A&&!a.gone&&!a.mv&&!a.fix&&Math.hypot(a.x-A.x,a.z-A.z)<7)a.yaw=raYaw(a,A.id)}if(!A.mv&&!A.fix){const to=RS.ls&&!RS.ls.gone&&RS.ls!==A?RS.ls:RS.act.me;if(to&&to!==A)A.yaw=raYaw(A,to.id)}}
    raAuto(A,w,L[i]);if(!A||!A.cue)raMood(A,t,i);RS.words=1;const p=say(n,[t],look,opts&&end?opts:null);if(A)talkNpc=A;k=await p;if(RS)RS.words=$('talk').hidden?0:1}
  return k;
}

/* ---------- the steps of a chapter, played on the stage ---------- */
let raDeep=0;
const raWhoIn=(st,out=[])=>{for(const s of st||[]){if((s[0]==='say'||s[0]==='ask')&&s[1]&&raIsBody(s[1])&&!out.includes(s[1]))out.push(s[1]);if(s[0]==='ask')s[3].forEach(c=>raWhoIn(c[1],out));if(s[0]==='fight'){raWhoIn(s[2],out);raWhoIn(s[3],out)}}return out};
async function raRun(steps,ctx){
  for(const s of steps||[]){const[k,a,b,c]=s;mode='talk';
    if(k==='say'){ctx.sp=a||ctx.sp;if(RS)await raSay(a,b,c);else{const L=raLines(b),[n,l]=bdWho(a);if(room)talkNpc=room.npcs.find(q=>q.n===n)||null;if(L.length)await say(n,sgTx(L),l)}}
    else if(k==='ask'){ctx.sp=a||ctx.sp;const C=c.filter(q=>!q[2]||raIf(q[2])),O=C.map(q=>raTx(q[0]));let i;if(RS)i=await raSay(a,b,s[4],O);else{const[n,l]=bdWho(a);i=await say(n,sgTx(raLines(b)),l,O)}
      if(RS&&!RS.skip&&RS.act.me&&!RS.act.me.gone&&a){const q=RS.act.me;q.cue=[r1(['nod','shrug','point','tap']),800];RS.keep=0;raShot('face',q,RS.act[a]);RS.words=0;await raWait(620)}
      if(!await raRun(C[clamp(i|0,0,C.length-1)][1],ctx))return false}
    else if(k==='film'){raPause(1);await sgFilm2(a,b,c,s[4],ctx);raPause(0);if(RS){mode='talk';RS.cam=null;RS.keep=0;raShot('wide',RS.act.me)}}
    else if(k==='fight'){raPause(1);const won=await sgFight(a);if(won===null){raPause(0);return false}if(RS){raPause(0);mode='talk';RS.keep=0;raShot(a.who&&RS.act[a.who]?'two':'wide',a.who&&RS.act[a.who]||RS.act.me)}if(!await raRun(won?b:c,ctx))return false}
    else if(k==='give'){const t=[];for(const i in a){if(i==='coins')S.coins+=a[i];else S.bag[i]=(S.bag[i]||0)+a[i];t.push(i==='coins'?`${a[i]} coins`:`${a[i]} × ${ITEMS[i].n}`)}snd('up');toast(`You get ${t.join(', ')}.`,4200)}
    else if(k==='rel')sgS().rel[a]=clamp((sgS().rel[a]||0)+b,-20,99);else if(k==='flag'){if(a.includes('.'))sgS().done[a]=1;else sgS().flag[a]=b??1;if(a==='ashis')sgLooks()}
    else if(k==='snd')snd(a);else if(k==='music'){music(a);if(typeof acSong==='function')acSong(a)}else if(k==='toast')toast(sgTx(a)[0],5200);else if(k==='heal')healAll();
    else if((k==='pay'||k==='sword'||k==='mood')&&typeof evStep==='function')await evStep(s);else if(k==='wait'){if(Array.isArray(b)){if(RS){RS.words=0;await raDirs(b)}}else if(b&&b.then){if(!await raRun(raIf(b.if)?b.then:b.else,ctx))return false}if(a)await(RS?raWait(a):wait(a))}}
  return true;
}
{const o=sgPlay;sgPlay=async(e,m)=>{if(sgBusy)return o(e,m);const w=raEv;raEv={...(w||{}),ev:e};try{return await o(e,m)}finally{raEv=null}}}
sgRun=async steps=>{
  if(raDeep)return raRun(steps,{});raDeep++;const ev=raEv&&raEv.ev,ctx={all:raWhoIn(steps),sp:null};let ok=false;
  try{if((ev&&ev.npc||raTells(steps))&&raCanStage()&&ev&&ev.stage!==0){if(raEv)raEv.npc=ev;await raOpen(ev)}ok=await raRun(steps,ctx)}finally{try{await raClose()}finally{raDeep=0}}return ok;
};

/* ---------- the older pictures get people in them ---------- */
const RA_NAMES=[['ash',/\bAsh\b/],['van',/Cassius|black coat|\bCorbin\b/],['nell',/small girl/],['tansy',/Tansy/],['mom',/\bMom\b/]];
function raFill(list,ctx){
  const who=ctx.sp&&raIsBody(ctx.sp)&&ctx.sp!=='lead'?ctx.sp:(ctx.all||[]).find(w=>w!=='lead'&&w!=='pal'),key={man:'van'}[who]||who;
  return list.map((s,i)=>{if(s.black)return s;const at=(s.at||[]).slice(),on=at.map(a=>a[0]),pr=(s.pr||[]).map(p=>p[0]),say=s.say||'',crowd=pr.some(p=>['seven','guest','eyes','robe'].includes(p)),quoted=/^"|" says|says? /.test(say),talk=(s.talk||[]).slice(),add=(w,x,z,y)=>{if(!on.includes(w)&&!at.some(a=>Math.hypot(a[1]-x,a[2]-z)<.55)){at.push([w,x,z,y]);on.push(w);return 1}};
    const P_=s.p&&[(s.p[0]+(s.p2||s.p)[0])/2,(s.p[2]+(s.p2||s.p)[2])/2],q=s.q||[0,1,0];
    if(on.every(w=>w==='me'||w==='lead')&&key&&quoted&&!crowd&&!/^"I (was|had|asked|did|cut|drew)/.test(say)||key&&!on.length&&!crowd&&!s.p){/* the one who is telling it stands in it */
      const me=at.find(a=>a[0]==='me'),x=me?-Math.sign(me[1]||1)*.75:0,z=me?Math.min(.2,me[2]-.5):s.pr&&s.pr.length?-.15:0;if(add(key,x,z,me?Math.atan2(me[1]-x,me[2]-z)*.5:.12)&&quoted)talk.push(key)}
    if(!on.length){if(P_){/* a close look at a thing: you are the one who is looking */const dx=P_[0]-q[0],dz=P_[1]-q[2],l=Math.hypot(dx,dz)||1,sx=-dz/l,sz=dx/l,d=pr.includes('seven')||pr.includes('eyes')?0:1;if(d){const z=Math.max(q[2],-1.1),k=1.0;add('me',q[0]+sx*k,z+sz*k+.1,Math.atan2(-sx,-sz-.1));add('lead',q[0]+sx*k*1.5,z+sz*k*1.5+.55,Math.atan2(-sx,-sz-.4))}}
      else if(!pr.includes('seven')&&!pr.includes('eyes')){const sd=i%2?1:-1;add('me',sd*1.15,.25,-sd*2.0);add('lead',sd*1.8,.7,-sd*2.1)}}
    return at.length===(s.at||[]).length?s:{...s,at,talk}});
}
async function sgFilm2(bio,light,list,o={},ctx={}){
  if(light==='storm')snd('thunder');list=raFill(list,ctx);const ex={};for(const s of list)for(const[w]of s.at||[])if(!['van','me','lead','ash','nell','tansy','mom'].includes(w)&&raWho(w)){const q=raWho(w);ex[w]=()=>q.c?monModel(q.c):personModel(q.look,hashStr(w)%40+3)}
  await stFilm(bio==='cellar'?'gloom':bio,SG_LT[light]||light,list.map(sgShot),{song:o.song,room:bio==='cellar'?sgCellar:null,tint:bio==='gloom'?null:SG_TINT[light],cast:{ash:()=>personModel(LOOKS.ash,6),nell:()=>personModel(LOOKS.sg_nell,7),tansy:()=>personModel(TANSY,6),mom:()=>personModel(LOOKS.mom,3),...ex}});
}
