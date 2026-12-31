/* Photos and movies out of the game. Prefix mv. A photo can go to your computer as PNG or JPEG the moment you take it.
   A movie is what the camera sees: the picture of the game with the filter on it, and its sound, without any buttons or bars.
   MP4 is H.264 where the browser can make it (Chrome and Edge can), and up to a minute. GIF is made here, up to ten seconds, without sound.
   It goes on when you leave the camera: walk, fight, then press F9. Nothing is kept in the save. */
const MV={on:0,kind:'mp4',photo:'album',t0:0,rec:null,cv:null,fr:null,last:0,busy:0,tag:null,tick:0},MV_MAX={mp4:60,gif:10};
try{const q=JSON.parse(localStorage.getItem('splicewild.movie')||'{}');if(['mp4','gif'].includes(q.kind))MV.kind=q.kind;if(['album','png','jpeg'].includes(q.photo))MV.photo=q.photo}catch(e){}
const mvKeep=()=>{try{localStorage.setItem('splicewild.movie',JSON.stringify({kind:MV.kind,photo:MV.photo}))}catch(e){}};
const mvStamp=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`splicewild_${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`};
/* the live page may only save through its own door */
async function mvSave(blob,name){
  if(typeof dl!=='undefined'&&dl){try{await dl.save({filename:name,data:blob});toast(name+' is saved.',4200);return 1}catch(e){toast('It was not saved.',4200);return 0}}
  const u=URL.createObjectURL(blob),a=el('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),8000);toast(name+' is saved.',4200);return 1}
/* ---------- photos ---------- */
const mvBlob=(c,k)=>new Promise(r=>c.toBlob(r,'image/'+k,.93));
async function mvPhoto(c,k){const b=await mvBlob(c,k);if(b)await mvSave(b,mvStamp()+(k==='png'?'.png':'.jpg'))}
{const o=takeSnap;takeSnap=function(){const was=snapLast;o();if(MV.photo!=='album'&&snapLast&&snapLast!==was)mvPhoto(snapLast,MV.photo)}}
/* every photo in the album, as either kind */
{const o=albumPanel;albumPanel=function(big){o(big);const A=album();if(big==null||!A[big])return;const old=[...$('pbody').querySelectorAll('button')].find(b=>b.textContent==='Download');if(!old)return;
  const get=async k=>{if(snapLast&&big===0)return mvPhoto(snapLast,k);const i=new Image;i.src=A[big].d;await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return mvPhoto(c,k)};
  old.replaceWith(el('button.sun',{onclick:()=>get('png')},'Save as PNG'),el('button.sun',{onclick:()=>get('jpeg')},'Save as JPEG'))}}
/* ---------- movies ---------- */
const MV_TYPES=['video/mp4;codecs="avc1.640028,mp4a.40.2"','video/mp4;codecs="avc1.4D401F,mp4a.40.2"','video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs=avc1','video/mp4;codecs=avc1.42E01E'],MV_ELSE=['video/mp4','video/webm;codecs="vp9,opus"','video/webm;codecs="vp8,opus"','video/webm'];
const mvType=()=>{if(typeof MediaRecorder==='undefined')return null;const L=(a)=>a.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}});const h=L(MV_TYPES);if(h)return{t:h,h264:1,ext:'.mp4'};const q=L(MV_ELSE);return q?{t:q,h264:0,ext:q.includes('mp4')?'.mp4':'.webm'}:null};
function mvStart(){
  if(MV.on||MV.busy)return;const gif=MV.kind==='gif',W_=gif?480:1280,H_=Math.round(W_*GLC.height/GLC.width/2)*2,c=MV.cv=document.createElement('canvas');c.width=W_;c.height=H_;MV.x=c.getContext('2d',{willReadFrequently:gif});MV.fr=[];MV.last=0;
  if(!gif){const T=mvType();if(!T||!c.captureStream){toast('This browser cannot record video. GIF works.',4200);MV.cv=null;return}
    const st=c.captureStream(30);MV.snd=null;try{if(AC&&AC.state==='running'&&!S.mute){const d=AC.createMediaStreamDestination(),g=AC.createGain();g.gain.value=.5;aOut().connect(g);g.connect(d);MV.snd=g;for(const a of d.stream.getAudioTracks())st.addTrack(a)}}catch(e){}
    const P_=[];let R;try{R=new MediaRecorder(st,{mimeType:T.t,videoBitsPerSecond:9e6,audioBitsPerSecond:16e4})}catch(e){try{R=new MediaRecorder(st)}catch(q){toast('This browser would not start recording. GIF works.',4200);MV.cv=null;return}}
    R.ondataavailable=e=>e.data&&e.data.size&&P_.push(e.data);R.onerror=()=>{MV.on&&mvStop()};R.onstop=async()=>{for(const t of st.getTracks())t.stop();if(MV.snd){try{aOut().disconnect(MV.snd)}catch(e){}MV.snd=null}MV.busy=0;MV.cv=null;mvTag();if(snapM)snapUi();const b=new Blob(P_,{type:(R.mimeType||T.t).split(';')[0]});if(!b.size){toast('Nothing was recorded.');return}
      await mvSave(b,mvStamp()+(b.type.includes('mp4')?'.mp4':'.webm'));if(!T.h264)toast('This browser has no H.264 of its own, so the movie is in another format. Chrome or Edge on Windows make H.264.',7000)};MV.rec=R;R.start(1000)}
  MV.on=1;MV.t0=performance.now();mvTag();snd('tap');if(snapM)snapUi()}
function mvStop(){if(!MV.on)return;MV.on=0;MV.busy=1;snd('snap');if(MV.rec){const R=MV.rec;MV.rec=null;try{R.stop()}catch(e){MV.busy=0}}else mvGif();mvTag();if(snapM)snapUi()}
const mvToggle=()=>MV.on?mvStop():mvStart();
/* called right after the game has drawn: the picture is still there */
function mvFrame(now){
  if(!MV.on)return;const s=(now-MV.t0)/1000,gif=MV.kind==='gif';if(s>=MV_MAX[MV.kind]){mvStop();return}
  if(now-MV.last<(gif?96:30))return;MV.last=gif&&MV.last?MV.last+100:now;if(now-MV.last>200)MV.last=now;const c=MV.cv,x=MV.x,g=GLC.width/GLC.height,a=c.width/c.height,sw=g>a?GLC.height*a:GLC.width,sh=g>a?GLC.height:GLC.width/a;
  x.imageSmoothingEnabled=GLC.width>c.width;x.filter=snapM&&LOOK[snapM.look]?LOOK[snapM.look]:'none';x.drawImage(GLC,(GLC.width-sw)/2,(GLC.height-sh)/2,sw,sh,0,0,c.width,c.height);x.filter='none';if(gif)MV.fr.push(x.getImageData(0,0,c.width,c.height).data);
  if(now>MV.tick){MV.tick=now+250;mvTag()}}
{const o=frame;frame=function(now){o(now);mvFrame(performance.now())}}
/* the red light. It is on the screen and not in the movie */
function mvTag(t){if(!MV.on&&!t&&!MV.busy){if(MV.tag){MV.tag.remove();MV.tag=null}return}if(!MV.tag){MV.tag=el('button',{id:'mvtag',type:'button',onclick:e=>{e.currentTarget.blur();mvStop()}});document.body.append(MV.tag)}
  const s=Math.floor((performance.now()-MV.t0)/1000);MV.tag.textContent=t||(MV.on?`${MV.kind==='gif'?'GIF':'MOVIE'}  0:${String(s).padStart(2,'0')} of ${MV.kind==='gif'?'0:10':'1:00'}   ${snapM?'R':'F9'} or a click stops it`:'Saving the movie');MV.tag.classList.toggle('on',!!MV.on)}
/* ---------- GIF: one set of 255 colours for the whole film, and only what has changed since the picture before ---------- */
function mvPalette(F){
  const H=new Uint32Array(32768),step=Math.max(4,Math.floor(F.length*F[0].length/4/400000))*4;for(const d of F)for(let i=0;i<d.length;i+=step)H[(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3]++;
  const L=[];for(let i=0;i<32768;i++)if(H[i])L.push([i>>10,i>>5&31,i&31,H[i]]);let B_=[L];const span=b=>{let best=0,ax=0,n=0;for(let k=0;k<3;k++){let a=99,z=-1;for(const c of b){if(c[k]<a)a=c[k];if(c[k]>z)z=c[k]}const s=(z-a)*[1,1.25,.8][k];if(s>best){best=s;ax=k}}for(const c of b)n+=c[3];return[best*Math.sqrt(n),ax]};
  let S_=B_.map(span);while(B_.length<255){let j=-1,m=0;S_.forEach((s,i)=>{if(B_[i].length>1&&s[0]>m){m=s[0];j=i}});if(j<0)break;const b=B_[j],k=S_[j][1];b.sort((p,q)=>p[k]-q[k]);let n=0;for(const c of b)n+=c[3];let a=0,i=0;while(i<b.length-1&&a+b[i][3]<=n/2){a+=b[i][3];i++}i=Math.max(1,i);const u=b.slice(0,i),v=b.slice(i);B_[j]=u;S_[j]=span(u);B_.push(v);S_.push(span(v))}
  const P_=B_.map(b=>{let r=0,g=0,l=0,n=0;for(const c of b){r+=c[0]*c[3];g+=c[1]*c[3];l+=c[2]*c[3];n+=c[3]}return[r/n*8.226,g/n*8.226,l/n*8.226]});
  const T=new Uint8Array(32768);for(let i=0;i<32768;i++){const r=(i>>10)*8.226,g=(i>>5&31)*8.226,b=(i&31)*8.226;let m=1e9,q=0;for(let k=0;k<P_.length;k++){const p=P_[k],e=(p[0]-r)**2*.9+(p[1]-g)**2*1.6+(p[2]-b)**2*.6;if(e<m){m=e;q=k}}T[i]=q}return{P:P_,T}}
function mvLzw(px,out){/* minimum code size 8 */
  out.push(8);let buf=[],acc=0,bits=0,size=9,next=258;const flush=f=>{while(bits>=8||f&&bits>0){buf.push(acc&255);acc>>>=8;bits-=8;if(buf.length===255){out.push(255);for(const b of buf)out.push(b);buf=[]}}},put=c=>{acc|=c<<bits;bits+=size;flush(0)};
  let D=new Map;put(256);let w=px[0];for(let i=1;i<px.length;i++){const k=px[i],q=w<<8|k,e=D.get(q);if(e!==undefined){w=e;continue}put(w);D.set(q,next);if(next===1<<size&&size<12)size++;next++;if(next>4095){put(256);D=new Map;next=258;size=9}w=k}
  put(w);put(257);bits=Math.max(0,bits);flush(1);if(buf.length){out.push(buf.length);for(const b of buf)out.push(b)}out.push(0)}
async function mvGif(){
  const F=MV.fr,c=MV.cv;MV.fr=null;if(!F||!F.length){MV.busy=0;mvTag();return}const W_=c.width,H_=c.height,rest=()=>new Promise(r=>setTimeout(r,0));mvTag('Making the GIF');await rest();
  try{const{P:P_,T}=mvPalette(F),parts=[],w2=(o,v)=>o.push(v&255,v>>8&255);let o=[71,73,70,56,57,97];w2(o,W_);w2(o,H_);o.push(0xF7,255,0);for(let i=0;i<256;i++){const p=P_[i]||[0,0,0];o.push(clamp(Math.round(p[0]),0,255),clamp(Math.round(p[1]),0,255),clamp(Math.round(p[2]),0,255))}o.push(33,255,11,...[...'NETSCAPE2.0'].map(s=>s.charCodeAt(0)),3,1,0,0,0);parts.push(new Uint8Array(o));
    const D_=[[0,8],[12,4],[3,11],[15,7]].map((r,i)=>[r[0]-7,r[1]-7]),was=new Uint8Array(W_*H_).fill(255),px=new Uint8Array(W_*H_);
    for(let f=0;f<F.length;f++){const d=F[f];let x0=W_,x1=-1,y0=H_,y1=-1;for(let y=0,i=0,j=0;y<H_;y++)for(let x=0;x<W_;x++,i++,j+=4){/* a still two by two raster hides the steps in a sky */const n=D_[(y&1)*2+(x&1)][0]*.55,r=d[j]+n,g=d[j+1]+n,b=d[j+2]+n,k=T[(r<0?0:r>255?31:r>>3)<<10|(g<0?0:g>255?31:g>>3)<<5|(b<0?0:b>255?31:b>>3)];if(k===was[i]&&f)px[i]=255;else{px[i]=k;was[i]=k;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
      if(x1<0){x0=y0=x1=y1=0}const w=x1-x0+1,h=y1-y0+1,q=new Uint8Array(w*h);for(let y=0;y<h;y++)q.set(px.subarray((y+y0)*W_+x0,(y+y0)*W_+x0+w),y*w);
      o=[33,249,4,f?5:4,10,0,255,0,44];w2(o,x0);w2(o,y0);w2(o,w);w2(o,h);o.push(0);mvLzw(q,o);parts.push(new Uint8Array(o));F[f]=null;if(f%4===3){mvTag(`Making the GIF, ${Math.round((f+1)/F.length*100)}%`);await rest()}}
    parts.push(new Uint8Array([59]));await mvSave(new Blob(parts,{type:'image/gif'}),mvStamp()+'.gif')
  }catch(e){console.error(e);toast('The GIF did not work out.')}finally{MV.busy=0;MV.cv=null;mvTag()}}
/* ---------- the buttons, in the bar of the camera ---------- */
{const o=snapUi;snapUi=function(){const B_=snapM&&snapM.box.querySelector('.sbar2'),at=B_?B_.scrollLeft:0;o();if(!snapM)return;const bar=snapM.box.querySelector('.sbar2'),b=(l,v,f,c='')=>el('button'+c,{onclick:e=>{e.currentTarget.blur();f();if(snapM)snapUi()}},el('small',l),v),take=bar.querySelector('.big');
  take.before(b('Photo goes to',{album:'Album',png:'Album and PNG',jpeg:'Album and JPEG'}[MV.photo],()=>{MV.photo={album:'png',png:'jpeg',jpeg:'album'}[MV.photo];mvKeep()}));
  take.after(b('Movie',MV.kind==='gif'?'GIF, 10 s':'MP4, 1 min',()=>{if(MV.on)return;MV.kind=MV.kind==='gif'?'mp4':'gif';mvKeep()}),el('button.sun.mvrec'+(MV.on?'.on':''),{disabled:!!MV.busy,onclick:e=>{e.currentTarget.blur();mvToggle()}},MV.on?'Stop':MV.busy?'Saving':'Record',el('small','R')));bar.scrollLeft=at}}
/* R in the camera (view.js asks). Everywhere else R has a job already, so there it is F9, and it also starts one from anywhere */
addEventListener('keydown',e=>{if(e.key!=='F9'||e.repeat||typeof mode==='undefined'||!S)return;e.preventDefault();e.stopImmediatePropagation();mvToggle()},true);
{const o=closeSnap;closeSnap=function(){o();if(MV.on)toast('Still recording. Press F9 to stop.',2600)}}
document.head.append(el('style',`#mvtag{position:fixed;left:50%;top:64px;transform:translateX(-50%);z-index:2147482000;border:0;border-radius:4px;background:#0c0a10e6;color:#fff;font:700 14px/1 "Chakra Petch","Arial Narrow",sans-serif;padding:9px 14px 9px 32px;white-space:pre;min-height:0;box-shadow:none;letter-spacing:0;cursor:pointer}#mvtag::before{content:"";position:absolute;left:12px;top:50%;width:11px;height:11px;margin-top:-5px;border-radius:50%;background:#8a8f98}#mvtag.on::before{background:#ff3b30;animation:mvtag 1s steps(2) infinite}@keyframes mvtag{50%{opacity:.25}}#snap .mvrec.on{background:#d5302b!important;color:#fff!important}@media (prefers-reduced-motion:reduce){#mvtag.on::before{animation:none}}`));
