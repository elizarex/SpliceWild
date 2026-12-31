// Screen-space landmarks stay in memory. Only selected angles go to a clip.
function axPoints(ui,v,controls,commit){
  const labels=['Chest','Hips','Head','Left elbow','Left hand','Right elbow','Right hand','Left knee','Left foot','Right knee','Right foot'];
  const pairs=[[1,0,'rx'],[0,2,'hx'],[0,3,'aL'],[3,4,'eL'],[0,5,'aR'],[5,6,'eR'],[1,7,'lA'],[7,8,'kA'],[1,9,'lB'],[9,10,'kB']];
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),box=document.createElement('div');
  canvas.style.cssText='position:absolute;cursor:crosshair;touch-action:none';
  ui.querySelector('section').before(canvas);ui.querySelector('#byhand').append(box);
  const steps=ui.querySelector('#steps');
  steps.innerHTML='<button id="who" class="step" aria-pressed="false"><b>1</b>Pick the fighter</button><button id="detect" class="step"><b>2</b>Read the movement</button><button id="apply" class="step"><b>3</b>Put it on the monster</button><div><select id="kind" aria-label="What to look for"><option value="auto">Find out what it is</option><option value="game">Game footage - lock fighter</option><option value="drawn">Drawn: sprite, stick figure, monster</option><option value="people">A realistic person</option></select><button id="side">Faces right</button></div>';
  box.innerHTML='<button id="points">Joints</button><select aria-label="Joint"></select><button id="follow">Follow 12 frames</button><button id="erase">Clear</button>';
  /* the next thing to press is the bright one */
  const lit=n=>{for(const[i,id]of['#who','#detect','#apply'].entries())steps.querySelector(id).classList.toggle('now',i+1===n)};
  const pick=box.querySelector('[aria-label=Joint]'),note=ui.querySelector('small');
  labels.forEach((n,i)=>pick.add(new Option(n,i)));
  let active=false,serial=0,model;
  const issues=new Map(),pins=new Set();
  let boundaries=[],drag=null;
  const history=[];
  function remember(entry){
    history.push(entry);
    if(history.length>12)history.shift();
  }
  const resetReview=()=>{issues.clear();pins.clear();history.length=0;drag=null;boundaries=[]};
  const review=document.createElement('div');
  review.innerHTML='<button id="checkPose">Next uncertain</button> <button id="undoPose">Undo joint</button> <label><input type="checkbox" checked> Blend edits</label>';
  const followBar=document.createElement('div');
  followBar.innerHTML='<button id="pinPrev">Track joint back</button><button id="pinNext">Track joint ahead</button><span id="pinStatus" aria-live="polite"></span>';
  review.prepend(followBar);
  box.append(review);
  const snapshot=()=>({rows:new Map(frames),flags:new Map(issues),fixed:new Set(pins)});
  const crosses=(a,b)=>boundaries.some(t=>Math.min(a,b)<t&&t<=Math.max(a,b));
  review.querySelector('#checkPose').onclick=()=>{
    const ts=[...issues.keys()].filter(t=>t>=controls.start()&&t<=controls.end()).sort((a,b)=>a-b);
    if(!ts.length){note.textContent='No flagged frames.';return}
    const t=ts.find(x=>x>stamp()+.001)??ts[0],bad=issues.get(t);serial++;
    start();pick.value=String(bad[0]);controls.go(t);paint();
    note.textContent='Check '+bad.map(i=>labels[i]).join(', ')+'.';
  };
  review.querySelector('#undoPose').onclick=()=>{
    const undo=history.pop();if(!undo)return;
    serial++;frames.clear();issues.clear();pins.clear();
    for(const [t,P] of undo.rows)frames.set(t,P);
    for(const [t,P] of undo.flags)issues.set(t,P);
    for(const id of undo.fixed)pins.add(id);
    drag=null;paint();
  };
  const frames=new Map(),stamp=()=>Math.round(v.currentTime*10000)/10000;
  function at(t){
    if(frames.has(t))return frames.get(t);
    let a=-Infinity,b=Infinity;
    for(const k of frames.keys()){if(k<t&&k>a)a=k;if(k>t&&k<b)b=k}
    if(!isFinite(a)||!isFinite(b)||crosses(a,b)||auto&&b-a>.18)return [];
    return frames.get(a).map((p,i)=>{
      const q=frames.get(b)[i];if(!p||!q)return null;
      const u=(t-a)/(b-a);return [p[0]+u*(q[0]-p[0]),p[1]+u*(q[1]-p[1])];
    });
  }
  function paint(){
    canvas.hidden=!active||v.hidden;
    if(canvas.hidden||!v.videoWidth)return;
    const rect=v.getBoundingClientRect(),parent=v.parentNode.host.getBoundingClientRect();
    const s=Math.min(rect.width/v.videoWidth,rect.height/v.videoHeight);
    const w=canvas.width=Math.round(s*v.videoWidth),h=canvas.height=Math.round(s*v.videoHeight);
    Object.assign(canvas.style,{left:rect.left-parent.left+(rect.width-w)/2+'px',top:rect.top-parent.top+(rect.height-h)/2+'px',pointerEvents:ui.querySelector('#move').ariaPressed==='true'?'none':'auto'});
    const now=stamp(),row=at(now),flags=issues.get(now)||[];
    const status=review.querySelector('#pinStatus');
    const msg=flags.length?'Check '+flags.map(i=>labels[i]).join(', '):pins.has(now+'/'+pick.value)?'Pinned '+labels[+pick.value]:'';
    if(status.textContent!==msg)status.textContent=msg;
    review.querySelector('#undoPose').disabled=!history.length;
    const jump=review.querySelector('#checkPose');
    jump.disabled=!issues.size;
    const label=issues.size?'Next uncertain ('+issues.size+')':'Next uncertain';
    if(jump.textContent!==label)jump.textContent=label;
    ctx.lineWidth=2;ctx.strokeStyle='#56ffea';
    for(const [i,j] of pairs)if(row[i]&&row[j]){
      ctx.strokeStyle=flags.includes(j)?'#ff9764':'#56ffea';
      ctx.beginPath();ctx.moveTo(row[i][0]*w,row[i][1]*h);ctx.lineTo(row[j][0]*w,row[j][1]*h);ctx.stroke();
    }
    ctx.strokeStyle='#56ffea';
    const mark_=boxing&&boxing.from?[...boxing.from,...boxing.to]:who&&Math.abs(who.t-stamp())<.05?who.b:null;if(mark_){ctx.strokeStyle='#ffc23c';ctx.setLineDash([6,4]);ctx.strokeRect(mark_[0]*w,mark_[1]*h,(mark_[2]-mark_[0])*w,(mark_[3]-mark_[1])*h);ctx.setLineDash([]);ctx.strokeStyle='#56ffea'}
    row.forEach((p,i)=>{if(p){ctx.fillStyle=i===+pick.value?'#ffde52':pins.has(now+'/'+i)?'#55f8a8':flags.includes(i)?'#ff6755':'white';ctx.beginPath();ctx.arc(p[0]*w,p[1]*h,5,0,7);ctx.fill();ctx.stroke()}});
  }
  function placeJoint(t,row,j,dst){
    row[j]=dst;
    if(!pins.has(t+'/'+(j-1))){
      const m=axHinge(row,j,v.videoWidth,v.videoHeight);
      if(m){
        row[j-1]=m;
        issues.set(t,[...new Set([...(issues.get(t)||[]),j-1])]);
      }
    }
    frames.set(t,row);
  }
  function mark(e){
    const t=stamp(),j=+pick.value;
    if(!drag){
      remember(snapshot());
      drag=at(t).slice();
    }
    const row=drag.slice(),src=row[j],dst=spot(e).map(x=>Math.max(0,Math.min(1,x)));
    placeJoint(t,row,j,dst);pins.add(t+'/'+j);
    const bad=issues.get(t)?.filter(i=>i!==j);
    if(bad?.length)issues.set(t,bad);else issues.delete(t);
    if(src&&auto&&review.querySelector('input').checked){
      for(const [u,P] of history[history.length-1].rows){
        if(u===t||!P[j]||pins.has(u+'/'+j)||crosses(t,u))continue;
        const weight=Math.max(0,1-Math.abs(t-u)/.14)**2;
        if(!weight)continue;
        const q=P.slice();
        q[j]=P[j].map((x,i)=>Math.max(0,Math.min(1,x+weight*(dst[i]-src[i]))));
        placeJoint(u,q,j,q[j]);
      }
    }
    paint();
  }
  const spot=e=>[e.offsetX/canvas.width,e.offsetY/canvas.height];
  canvas.onpointerdown=e=>{drag=null;controls.pause();if(boxing){serial++;boxing={from:spot(e),to:spot(e)};if(e.isTrusted)canvas.setPointerCapture(e.pointerId);return}serial++;if(e.isTrusted)canvas.setPointerCapture(e.pointerId);mark(e)};
  canvas.onpointercancel=()=>{drag=null};
  canvas.onpointerup=()=>{drag=null;if(!boxing||!boxing.from)return;const{from:p,to:q}=boxing,b=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];if(b[2]-b[0]<.015||b[3]-b[1]<.03){note.textContent='A bit bigger: drag from one corner to the other.';boxing={};return}who={t:stamp(),b};boxing=null;seat.setAttribute('aria-pressed','false');note.textContent='Got it. Now read the movement.';lit(2);paint()};
  canvas.onpointermove=e=>{if(boxing){if(boxing.from&&canvas.hasPointerCapture(e.pointerId)){boxing.to=spot(e);paint()}return}if(canvas.hasPointerCapture(e.pointerId))mark(e)};
  pick.onchange=paint;
  const start=()=>{active=true;controls.pause();paint()};
  box.querySelector('#points').onclick=()=>{active=!active;paint();note.textContent=active?'Select a joint and click the fighter. Mark another frame to interpolate.':''};
  box.querySelector('#erase').onclick=()=>{serial++;resetReview();frames.clear();who=auto=null;paint()};
  /* The whole take, by itself. The outline reader (animfind.js) knows anything that is drawn; the human model in vendor/pose
     knows realistic people. Both run here: the video goes nowhere and nothing is fetched from anybody else. */
  let who=null,boxing=null,face=1,auto=null;
  const wait=f=>new Promise(r=>setTimeout(r,f||0));
  async function still(t){if(Math.abs(v.currentTime-t)<1e-4&&v.readyState>=2&&!v.seeking)return true;return new Promise(ok=>{const end=x=>{clearTimeout(c);v.removeEventListener('seeked',yes);ok(x)},yes=()=>end(true),c=setTimeout(()=>end(false),4000);v.addEventListener('seeked',yes);v.currentTime=t})}
  async function human(){
    if(model)return model;
    if(typeof Pose==='undefined')await new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/pose/pose.js';s.onload=ok;s.onerror=()=>no(Error('The human model is not here.'));document.head.append(s)});
    /* the model travels as plain data: a web page may be refused files of a kind that it does not know */
    const at={},pack=await fetch('vendor/pose/model.json');if(!pack.ok)throw Error('The human model is not here.');for(const q of await pack.json()){const s=atob(q.data),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);at[q.name]=URL.createObjectURL(new Blob([b]))}
    const P=new Pose({locateFile:f=>at[f]||'vendor/pose/'+f});let got=null,deep=null;P.setOptions({modelComplexity:1,smoothLandmarks:false,staticImageMode:true,minDetectionConfidence:.25,minTrackingConfidence:.25});P.onResults(r=>{got=r.poseLandmarks||null;deep=r.poseWorldLandmarks||null});await P.initialize();for(const k in at)URL.revokeObjectURL(at[k]);
    const pic=document.createElement('canvas'),q=pic.getContext('2d');
    model={reset:()=>P.reset(),close:()=>P.close(),async look(b){const W=v.videoWidth,H=v.videoHeight,x=Math.max(0,b[0]*W),y=Math.max(0,b[1]*H),w=Math.min(W-x,(b[2]-b[0])*W),h=Math.min(H-y,(b[3]-b[1])*H),k=Math.min(4,512/Math.max(w,h));pic.width=Math.max(32,w*k);pic.height=Math.max(32,h*k);q.drawImage(v,x,y,w,h,0,0,pic.width,pic.height);got=deep=null;await P.send({image:pic});if(!got)return null;
      const p=got.map(a=>[(a.x*w+x)/W,(a.y*h+y)/H,a.visibility??1]),mid=(i,j)=>[(p[i][0]+p[j][0])/2,(p[i][1]+p[j][1])/2],one=i=>p[i][2]<.35||p[i][1]>1.02||p[i][0]<-.02||p[i][0]>1.02?null:[p[i][0],p[i][1]],o=[mid(11,12),mid(23,24),mid(7,8),one(13),one(15),one(14),one(16),one(25),one(27),one(26),one(28)];o.visibility=[13,14,15,16,25,26,27,28].map(i=>p[i][2]);o.sure=[11,12,23,24,13,14].reduce((s,i)=>s+p[i][2],0)/6;if(deep)o.w=deep.map(a=>[a.x,a.y,a.z,a.visibility??1]);return o}};
    return model}
  const seat=steps.querySelector('#who'),kind=steps.querySelector('#kind'),side=steps.querySelector('#side');
  const turnTo=f=>{face=f;side.textContent=f>0?'Faces right':'Faces left'};side.onclick=()=>{turnTo(-face);note.textContent='Forward is now to the '+(face>0?'right':'left')+'.'};
  seat.onclick=()=>{start();boxing=boxing?null:{};seat.setAttribute('aria-pressed',String(!!boxing));canvas.style.cursor='crosshair';note.textContent=boxing?'Drag a box round the fighter you want.':''};
  steps.querySelector('#detect').onclick=async()=>{
    start();boxing=null;seat.setAttribute('aria-pressed','false');const token=++serial,back=stamp(),a=controls.start(),b=controls.end(),len=b-a,alive=()=>token===serial;
    if(len<.1){note.textContent='The take is too short. Set In and Out first.';return}
    if(kind.value==='game'&&(!who||who.t<a-.05||who.t>b+.05)){
      note.textContent='Box one fighter inside this take first.';return
    }
    /* a blow lasts a tenth of a second: short takes are read at the full speed of the film */const rate=Math.min(controls.fps(),len<2.2?60:len<5?40:24,300/len);let n=Math.max(3,Math.floor(len*rate));const W=256,H=Math.max(32,Math.round(W*v.videoHeight/v.videoWidth)),times=[],F=[];small.width=W;small.height=H;
    try{
const want=Array.from({length:n},(_,i)=>Math.min(b-.001,a+(i+.5)/rate)),got=Array(n).fill(null),grab=()=>{g.drawImage(v,0,0,W,H);return g.getImageData(0,0,W,H).data};
      const tell=()=>{note.textContent='Looking through the take: '+Math.round(got.filter(Boolean).length/n*50)+'%'};tell();
      /* let it run and catch the frames as they come by: many times quicker than asking for them one at a time */
      if(kind.value!=="game"&&v.requestVideoFrameCallback&&!document.hidden&&await still(Math.max(0,a-.02))){if(!alive())return;
        await new Promise(done=>{let id=0,last=performance.now(),ended=0;const speed=v.playbackRate,end=()=>{if(ended)return;ended=1;clearInterval(dog);v.cancelVideoFrameCallback(id);v.pause();v.playbackRate=speed;done()},dog=setInterval(()=>{tell();if(!alive()||performance.now()-last>1500||v.currentTime>=b||v.ended)end()},120);
          const see=(now,m)=>{if(ended)return;last=performance.now();const i=Math.round((m.mediaTime-a)*rate-.5);if(m.mediaTime>b+.02||!alive())return end();if(i>=0&&i<n&&!got[i])got[i]=[m.mediaTime,grab()];id=v.requestVideoFrameCallback(see)};id=v.requestVideoFrameCallback(see);v.playbackRate=1.5;v.play().catch(end)})}
      if(!alive())return;
      /* a seventh of a second without a frame is bridged by itself */
      const holds=i=>{/* a short take gets every single frame, even if that means asking for it */if(n<=150)return false;const w=Math.max(1,Math.round(rate*.14));let l=i,r=i;while(l>=0&&!got[l])l--;while(r<n&&!got[r])r++;return l>=0&&r<n&&r-l<=w+1};
      for(let i=0;i<n;i++)if(!got[i]&&!holds(i)){if(!await still(want[i]))throw Error('The video would not hold still. Try a shorter take.');if(!alive())return;got[i]=[v.currentTime,grab()];if(i%4===0)tell()}
      for(const q of got)if(q){times.push(Math.round(q[0]*10000)/10000);F.push(q[1])}n=F.length;if(n<3)throw Error('Too few frames came out of this video.');
      const pick=who&&who.t>=a-.05&&who.t<=b+.05?who:null,target=pick&&{k:times.reduce((m,t,i)=>Math.abs(t-pick.t)<Math.abs(times[m]-pick.t)?i:m,0),x:(pick.b[0]+pick.b[2])/2,y:(pick.b[1]+pick.b[3])/2,box:pick.b},job=axFind.take(F,W,H,{target,gap:Math.round(rate*.22)});let r;
      while(!(r=job.next()).done){note.textContent='Following the fighter: '+Math.round(50+r.value*30)+'%';await wait();if(!alive())return}r=r.value;
      const game=kind.value==='game',anchors=target&&kind.value!=='drawn'&&axAnchor(F,W,H,target,r.cuts);
      const locked=anchors?.[target.k]?anchors:null;
      const accepts=(P,k)=>{
        if(!pick||kind.value==='drawn')return true;
        if(locked)return axInside(P,locked[k],W,H);
        const box=r.boxes[k];
        return !!box&&P[0]&&P[0][0]*W>=box[0]&&P[0][0]*W<=box[2]&&P[0][1]*H>=box[1]&&P[0][1]*H<=box[3];
      };
      const sure=r.sure.reduce((s,q)=>s+q,0)/Math.max(1,r.seen);let how='outline',rows=r.points,seen=r.seen;const near=k=>{const q=locked?locked[k]?.box:r.boxes[k];if(!q||sure<.3&&!pick)return[0,0,1,1];const w=(q[2]-q[0])/W,h=(q[3]-q[1])/H;
        if(game&&locked)return [q[0]/W,q[1]/H,q[2]/W,q[3]/H];
        return[Math.max(0,q[0]/W-w*.3),Math.max(0,q[1]/H-h*.22),Math.min(1,q[2]/W+w*.3),Math.min(1,q[3]/H+h*.22)]};
      if(game||kind.value==='people'||kind.value==='auto'&&sure<(pick?.36:.46)){
        let M=null;try{note.textContent='Checking for a realistic person...';M=await human()}catch(e){if(game&&location.protocol==='file:'&&!r.seen)throw Error('Game tracking needs the local web server. Use Drawn for offline file mode.');if(kind.value==='people')throw Error('The human model could not start here. Use Drawn instead.');console.warn(e)}
        if(M){let hits=0,tries=0;const all=game||kind.value==='people';if(!all)for(const u of[.1,.26,.42,.58,.74,.9]){const k=Math.floor(u*(n-1));await still(times[k]);if(!alive())return;let q=await M.look(near(k));if((!q||q.sure<.58)&&!pick){const w=await M.look([0,0,1,1]);if(w&&(!q||w.sure>q.sure))q=w}tries++;/* it has to be sure, and stand where the outline stands: it sees people in anything */const B=r.boxes[k];if(q&&q.sure>(pick?.68:.58)&&(!B||!pick||q[0][0]>B[0]/W-.05&&q[0][0]<B[2]/W+.05&&q[1][1]>B[1]/H-.05))hits++}
          if(all||hits>=(pick?5:3)){const out=[];let missed=0;const each=Math.max(1,Math.round(rate/32));for(let k=0;k<n;k+=each){if(pick&&!(locked?locked[k]:r.boxes[k]))continue;await still(times[k]);if(!alive())return;let q=await M.look(near(k));if(game&&locked){
              // A torso crop can fold a kick back onto the supporting foot.
              // Only take a wider reading when its torso still matches.
              const quality=P=>!P||!accepts(P,k)||P.sure<=.4?-1:
                P.sure*.4+P.visibility.reduce((a,v)=>a+v,0)*.075;
              const first=quality(q);
              if(first<0){
              if(missed===3)M.reset();
              const z=locked[k],x=z.x/W,y=z.y/H,u=z.H/W*.53,v=z.H/H*.67;
              const wide=await M.look([Math.max(0,x-u),Math.max(0,y-v*.78),Math.min(1,x+u),Math.min(1,y+v)]);
              if(quality(wide)>first)q=wide;
              }
            }
            if(!pick&&(!q||q.sure<.45)&&near(k)[2]-near(k)[0]<.99)q=await M.look([0,0,1,1])||q;if(!alive())return;out[k]=q&&q.sure>.4&&accepts(q,k)?q:null;missed=out[k]?0:missed+1;if(k%6===0){note.textContent='Reading the person: '+Math.round(80+k/n*20)+'%';frames.set(times[k],out[k]||[]);paint()}}
            const ok=out.filter(Boolean).length*each;if(ok>n*.3||all&&ok>0){/* the depth as well: then it does not matter where the camera stood */const ks=out.map((q,k)=>k).filter(k=>k%each===0),A=axBody.read(ks.map(k=>out[k]&&out[k].w||null));ks.forEach((k,i)=>{if(out[k]&&A[i])out[k].a=A[i]});r.sideOn=A.side;if(Math.abs(A.side)>.6)r.faces=A.side>0?1:-1;rows=game?Array.from({length:n},(_,k)=>out[k]||r.points[k]):out;seen=Math.min(n,ok);how=game?'game':'person'}}}}
      if(!alive())return;
      resetReview();boundaries=r.cuts.map(k=>times[k]);
      rows=Array.from({length:n},(_,k)=>{
        const P=rows[k];
        if(!P||!accepts(P,k))return null;
        return P;
      });
      const swapped=game&&locked?axUncross(rows,locked,times,r.cuts,W,H):new Map();
      const estimates=game&&locked?axBridge(rows,locked,times,r.cuts,W,H):new Map();
      seen=rows.filter(Boolean).length;
      for(let k=0;k<n;k++){
        const P=rows[k],bad=[...(estimates.get(k)||[]),...(swapped.get(k)||[])];
        if(!P){
          if(how!=='person'||!rows[k-1]||!rows[k+1])issues.set(times[k],[0,1]);
          continue;
        }
        if((P.sure??r.sure[k])<.46)bad.push(0);
        if(game&&locked&&P[8]&&P[10]&&Math.hypot((P[8][0]-P[10][0])*W,(P[8][1]-P[10][1])*H)<locked[k].H*.12)
          bad.push(7,8,9,10);
        for(const [a,j,c] of [[0,3,4],[0,5,6],[1,7,8],[1,9,10]]){
          if(!P[j]||!P[c]||!P[a]){bad.push(!P[j]?j:c);continue}
          const dist=(p,q)=>Math.hypot((p[0]-q[0])*W,(p[1]-q[1])*H);
          const u=dist(P[a],P[j]),v=dist(P[j],P[c]);
          if(Math.min(u,v)*3<Math.max(u,v))bad.push(j);
        }
        if(bad.length)issues.set(times[k],[...new Set(bad)]);
      }
      frames.clear();rows.forEach((P,k)=>{if(P)frames.set(times[k],Object.assign([...P],P.a?{a:P.a}:{}))});turnTo(r.faces);auto={a,b,hits:r.hits.map(k=>(times[k]-a)/len),still:r.drift<.35&&!r.cuts.length,flat:how!=='person'||Math.abs(r.sideOn??1)>.6,n,how};await still(rows[0]?times[0]:back);
      const share=Math.min(100,Math.round(seen/n*100)),q=how==='game'?'the selected fighter':how==='person'?'a realistic person':'a drawn fighter',cut=r.cuts.length?` There ${r.cuts.length>1?'are '+r.cuts.length+' cuts':'is a cut'} in this take: one shot at a time gives the best result.`:'';
      note.textContent=!seen?'Nobody found. Pick the fighter with a box and read it again.':`Followed ${q} in ${share}% of ${n} frames, found ${r.hits.length} blow${r.hits.length===1?'':'s'}.${how==='outline'&&sure<.45&&!pick?' Not sure about it: pick the fighter with a box.':''}${cut} ${issues.size?'Check '+issues.size+' flagged frames under Joints.':'Now put it on the monster.'}`;lit(seen?3:1);paint()
    }catch(e){if(alive())note.textContent=e.message}
  };
  // Bounded local greyscale patch matching. Drop uncertain matches at cuts.
  const small=document.createElement('canvas'),g=small.getContext('2d',{willReadFrequently:true});
  function pixels(){
    g.drawImage(v,0,0,small.width,small.height);
    return g.getImageData(0,0,small.width,small.height).data;
  }
  // A correction can replace just one limb on an already analysed take.
  // Stop on a cut, a later manual pin or a failed forward/backward match.
  async function trace(dir){
    start();
    const j=+pick.value,t=stamp(),origin=at(t)[j];
    if(!origin){note.textContent='Mark '+labels[j]+' first.';return}
    const token=++serial,rate=controls.fps();
    const saved=snapshot();
    small.width=320;small.height=Math.max(16,Math.round(320*v.videoHeight/v.videoWidth));
    const seed=pixels(),limit=dir>0?controls.end():controls.start();
    let point=origin,prev=seed,done=0,why='',last=t;
    const trackTimes=auto?[...frames.keys()].filter(u=>(u-t)*dir>.001).sort((a,b)=>dir*(a-b)):[];
    for(let i=1;i<=12;i++){
      const u=trackTimes[i-1]??Math.round((last+dir/rate)*10000)/10000;
      if((limit-u)*dir<0||Math.abs(u-last)>.18||crosses(t,u)){why='Shot boundary.';break}
      if(pins.has(u+'/'+j)){why='Kept your next pin.';break}
      if(!await still(u)){why='Seek failed.';break}
      if(token!==serial)return;
      const next=pixels(),q=axPatch(seed,prev,next,small.width,small.height,origin,point);
      if(!q){why='Match lost. Mark this frame to continue.';break}
      // A flat pose edit must not be hidden by the previous 3D angles.
      const row=at(u).slice();
      placeJoint(u,row,j,q);
      if(!done)remember(saved);
      done++;prev=next;point=q;last=u;paint();
    }
    if(token!==serial)return;
    note.textContent=labels[j]+' tracked across '+done+' frames. '+why;
    paint();
  }
  review.querySelector('#pinNext').onclick=()=>trace(1);
  review.querySelector('#pinPrev').onclick=()=>trace(-1);
  function match(a,b,p){
    if(!p)return null;
    const w=small.width,h=small.height,x=Math.round(p[0]*w),y=Math.round(p[1]*h);
    if(x<5||y<5||x>=w-5||y>=h-5)return null;
    let best=Infinity,out=null;
    for(let j=-12;j<=12;j++)for(let i=-12;i<=12;i++){
      if(x+i<5||y+j<5||x+i>=w-5||y+j>=h-5)continue;
      let err=i*i+j*j;
      for(let r=-4;r<=4;r++)for(let c=-4;c<=4;c++){
        const k=((y+r)*w+x+c)*4+1;
        err+=Math.abs(a[k]-b[k+(j*w+i)*4]);
      }
      if(err<best){best=err;out=[(x+i)/w,(y+j)/h]}
    }
    return best<2900?out:null;
  }
  box.querySelector('#follow').onclick=async()=>{
    start();const token=++serial;
    let points=at(stamp()),prior=stamp();
    if(!points.some(Boolean)){note.textContent='Detect or mark joints first.';return}
    small.width=320;small.height=Math.round(320*v.videoHeight/v.videoWidth);
    let prev=pixels();
    for(let i=0;i<12&&v.currentTime+1/controls.fps()<controls.end();i++){
      const done=new Promise(resolve=>{v.addEventListener('seeked',()=>resolve(true),{once:true});setTimeout(()=>resolve(false),2000)});
      controls.go(v.currentTime+1/controls.fps());
      if(!await done||serial!==token)return;
      if(crosses(prior,stamp())){note.textContent='Stopped at a cut.';return}
      prior=stamp();const next=pixels();
      points=frames.get(stamp())||points.map(p=>match(prev,next,p));prev=next;
      if(!points.some(Boolean)){note.textContent='Track lost. Mark this frame again.';return}
      frames.set(stamp(),points);paint();
    }
    note.textContent='Review the track and correct drift before applying.';
  };
  steps.querySelector('#apply').onclick=()=>{
    const a=controls.start(),b=controls.end(),rows=[...frames].filter(([t])=>t>=a-.0001&&t<=b+.0001).sort((x,y)=>x[0]-y[0]).map(([t,P])=>[Math.min(1,Math.max(0,(t-a)/(b-a))),P]);
    const whole=auto&&Math.abs(auto.a-a)<.01&&Math.abs(auto.b-b)<.01?auto:null,keys=axFind.keys(rows,face,v.videoWidth/v.videoHeight,!!whole&&whole.still,!!whole&&whole.flat);
    if(keys.length)commit(keys,whole?{len:Math.round((b-a)*1000),hits:whole.hits,whole:true}:null);
    note.textContent=keys.length?'It is on. '+keys.length+' keys'+(whole?', at the speed of the video. Press Play below.':'.'):'Nothing to put on yet: read the movement first.';if(keys.length)lit(0);
  };
  const resize=new ResizeObserver(paint);resize.observe(v);
  return {paint,steps:lit,reset(){serial++;active=false;who=auto=boxing=null;resetReview();frames.clear();paint()},dispose(){serial++;model?.close();resize.disconnect()}};
}

