// Screen-space landmarks stay in memory. Only selected angles go to a clip.
function axPoints(ui,v,controls,commit){
  const labels=['Chest','Hips','Head','Left elbow','Left hand','Right elbow','Right hand','Left knee','Left foot','Right knee','Right foot'];
  const pairs=[[1,0,'rx'],[0,2,'hx'],[0,3,'aL'],[3,4,'eL'],[0,5,'aR'],[5,6,'eR'],[1,7,'lA'],[7,8,'kA'],[1,9,'lB'],[9,10,'kB']];
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),box=document.createElement('div');
  canvas.style.cssText='position:absolute;cursor:crosshair;touch-action:none';
  ui.querySelector('section').before(canvas);ui.querySelector('article').append(box);
  box.innerHTML='<button id="points">Points</button><select aria-label="Joint"></select><button id="detect">Detect</button><button id="follow">Track +12</button><button id="apply">Apply keys</button><button id="erase">Clear points</button>';
  const pick=box.querySelector('select'),note=ui.querySelector('small');
  labels.forEach((n,i)=>pick.add(new Option(n,i)));
  let active=false,serial=0,model,selected=null;
  const frames=new Map(),stamp=()=>Math.round(v.currentTime*10000)/10000;
  function at(t){
    if(frames.has(t))return frames.get(t);
    let a=-Infinity,b=Infinity;
    for(const k of frames.keys()){if(k<t&&k>a)a=k;if(k>t&&k<b)b=k}
    if(!isFinite(a)||!isFinite(b))return [];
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
    const row=at(stamp());
    ctx.lineWidth=2;ctx.strokeStyle='#56ffea';
    for(const [i,j] of pairs)if(row[i]&&row[j]){
      ctx.beginPath();ctx.moveTo(row[i][0]*w,row[i][1]*h);ctx.lineTo(row[j][0]*w,row[j][1]*h);ctx.stroke();
    }
    row.forEach((p,i)=>{if(p){ctx.fillStyle=i===+pick.value?'#ffde52':'white';ctx.beginPath();ctx.arc(p[0]*w,p[1]*h,5,0,7);ctx.fill();ctx.stroke()}});
  }
  function mark(e){
    const t=stamp(),row=at(t).slice();
    row[+pick.value]=[e.offsetX/canvas.width,e.offsetY/canvas.height];frames.set(t,row);paint();
  }
  canvas.onpointerdown=e=>{controls.pause();serial++;if(e.isTrusted)canvas.setPointerCapture(e.pointerId);mark(e)};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))mark(e)};
  pick.onchange=paint;
  const start=()=>{active=true;controls.pause();paint()};
  box.querySelector('#points').onclick=()=>{active=!active;paint();note.textContent=active?'Select a joint and click the fighter. Mark another frame to interpolate.':''};
  box.querySelector('#erase').onclick=()=>{serial++;frames.clear();selected=null;paint()};
  box.querySelector('#detect').onclick=async()=>{
    start();const token=++serial;note.textContent='Loading pose detector. Video stays on this device.';
    try{
      if(!model){
        const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
        const api=await import(base+'/vision_bundle.mjs');
        const vision=await api.FilesetResolver.forVisionTasks(base+'/wasm');
        const detector=await api.PoseLandmarker.createFromOptions(vision,{numPoses:2,baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'}});
        if(token!==serial){detector.close();return}
        model=detector;
      }
      const people=model.detect(v).landmarks;
      if(!people.length)throw Error('No fighter detected.');
      const target=at(stamp())[0]||selected||[.5,.5];
      const d=p=>Math.hypot(p[11].x-target[0],p[11].y-target[1]);
      const p=people.sort((a,b)=>d(a)-d(b))[0];
      const mid=(i,j)=>[(p[i].x+p[j].x)/2,(p[i].y+p[j].y)/2];
      selected=mid(11,12);
      frames.set(stamp(),[selected,mid(23,24),...[0,13,15,14,16,25,27,26,28].map(i=>p[i].visibility<.45?null:[p[i].x,p[i].y])]);
      paint();note.textContent='Check the joints. Place Chest on a different fighter to switch.';
    }catch(e){note.textContent=e.message+' Mark points manually to track offline.'}
  };
  // Bounded local greyscale patch matching. Drop uncertain matches at cuts.
  const small=document.createElement('canvas'),g=small.getContext('2d',{willReadFrequently:true});
  function pixels(){
    g.drawImage(v,0,0,small.width,small.height);
    return g.getImageData(0,0,small.width,small.height).data;
  }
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
    let points=at(stamp());
    if(!points.some(Boolean)){note.textContent='Detect or mark joints first.';return}
    small.width=320;small.height=Math.round(320*v.videoHeight/v.videoWidth);
    let prev=pixels();
    for(let i=0;i<12&&v.currentTime+1/controls.fps()<controls.end();i++){
      const done=new Promise(resolve=>{v.addEventListener('seeked',()=>resolve(true),{once:true});setTimeout(()=>resolve(false),2000)});
      controls.go(v.currentTime+1/controls.fps());
      if(!await done||serial!==token)return;
      const next=pixels();
      points=frames.get(stamp())||points.map(p=>match(prev,next,p));prev=next;
      if(!points.some(Boolean)){note.textContent='Track lost. Mark this frame again.';return}
      frames.set(stamp(),points);paint();
    }
    note.textContent='Review the track and correct drift before applying.';
  };
  box.querySelector('#apply').onclick=()=>{
    const a=controls.start(),b=controls.end(),keys=[];
    for(const [t,row] of [...frames].sort((x,y)=>x[0]-y[0])){
      if(t<a-.0001||t>b+.0001)continue;
      for(const [i,j,k] of pairs){
        const p=row[i],q=row[j];if(!p||!q)continue;
        const angle=Math.atan2((q[0]-p[0])*v.videoWidth,(q[1]-p[1])*v.videoHeight*(j<=2?-1:1));
        keys.push([Math.min(1,Math.max(0,(t-a)/(b-a))),k,angle]);
      }
    }
    if(keys.length)commit(keys);
    note.textContent=keys.length?keys.length+' angle keys applied to selected role.':'Mark both ends of a limb first.';
  };
  const resize=new ResizeObserver(paint);resize.observe(v);
  return {paint,reset(){serial++;active=false;selected=null;frames.clear();paint()},dispose(){serial++;model?.close();resize.disconnect()}};
}

