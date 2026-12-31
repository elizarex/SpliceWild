// Local studio reference. Times sent to the editor are relative to the selected take.
function axVideo(host,onMark,onPoints,world=host,onOpen=()=>{}){
  const root=document.createElement('div');
  root.className='axVideo';root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:8';
  host.append(root);
  const ui=root.attachShadow({mode:'open'});
  ui.innerHTML=`<style>
    :host{font:600 13px/1.35 Arial,sans-serif;color:#eefaff}
    section{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;box-sizing:border-box;padding:10px 12px;display:flex;flex-direction:column;gap:8px;overflow:auto}
    section>*{pointer-events:auto}#room{flex:0 0 46%;min-height:120px;pointer-events:none;visibility:hidden}
    :host(.over) section{right:auto;width:330px;background:#0b1022e8;bottom:auto;max-height:100%}:host(.over) #room{display:none}:host(.none) #room{flex-basis:0;min-height:0}
    div{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    article{display:flex;flex-direction:column;gap:9px}article[hidden]{display:none}
    button,input,select{font:inherit;accent-color:#42deff;cursor:pointer;min-width:0}
    button,select,input[type=number]{background:#222f4b;color:#fff;border:1px solid #435474;padding:5px 9px;border-radius:5px;min-height:30px}
    button:hover,button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid #6eeafa}
    button[aria-pressed=true]{background:#106d94;border-color:#6eeafa}
    .step{flex:1 1 30%;text-align:left;padding:8px 10px;background:#17223d;line-height:1.25}.step b{display:block;color:#62edff;font-size:12px}.step.now{background:#ffd355;color:#13152a;border-color:#ffd355}.step.now b{color:#6a4a00}
    #open{background:#106d94;border-color:#6eeafa}
    input[type=range]{flex:1;width:76px}input[type=number]{width:56px}
    output{font-variant-numeric:tabular-nums;color:#a6f8fb}small{display:block;color:#ffe494;font-size:13px;min-height:1.35em}
    summary{cursor:pointer;color:#71e3ff}details>div{margin-top:7px}
    video{position:absolute;object-fit:contain;touch-action:none;user-select:none;background:#05070f;border-radius:6px}:host(.over) video{background:none}
  </style>
  <video muted playsinline hidden></video>
  <section><div><input type="file" accept="${AXC_OK}" multiple hidden>
    <button id="open">Open a video</button><button id="fold" hidden>Hide tools</button>
    <button id="clear" hidden>Close it</button></div>
    <p id="help" style="margin:0;font-weight:400">${AXC_SAY}. Drop it here, paste it, or pick it: it stays on your computer. Stick figures, sprites, monsters and people all work, and people may face the camera. A long clip with many moves is fine: I will find them.</p>
    <article id="ask" hidden></article>
    <div id="room"></div>
    <small role="status"></small>
    <article id="tools" hidden>
      <div><button id="prev" aria-label="Previous frame">−1</button><button id="play">Play</button>
      <button id="next" aria-label="Next frame">+1</button><input id="seek" aria-label="Reference time" type="range" min="0" step="any"><output></output></div>
      <div><button id="start" title="The take starts here">In</button><button id="end" title="The take ends here">Out</button><button id="full">Whole clip</button><button id="loop" aria-pressed="false">Loop</button><button id="find">Find the moves</button></div>
      <div id="moves" hidden></div>
      <div id="steps"></div>
      <details><summary>By hand, and how it is shown</summary>
        <div id="byhand"></div>
        <div><button id="mark">Contact on this frame</button><label><input id="fps" type="number" min="1" max="240" step="any" value="30" aria-label="Source frames per second"> fps</label></div>
        <div><button id="mode" aria-pressed="false">Lay over the monster</button><button id="move" aria-pressed="false">Move</button>
        <label for="scale">Size</label><input id="scale" type="range" min="20" max="240" value="100"><button id="reset">Fit</button></div>
      </details>
    </article>
  </section>`;
  const $=s=>ui.querySelector(s),v=$('video'),file=$('input'),panel=$('#tools'),note=$('small'),seek=$('#seek');
  let url='',first=0,last=0,x=0,y=0,drag=null,raf=0,dead=false,link=null;
  const active=id=>$(id).getAttribute('aria-pressed')==='true';
  const toggle=id=>$(id).setAttribute('aria-pressed',String(!active(id)));
  const bind=(id,fn)=>$(id).onclick=fn;
  const fps=()=>Math.min(240,Math.max(1,+$('#fps').value||30));
  const clamp=t=>Math.min(v.duration,Math.max(0,t));
  // A manual selection owns the playhead, even if frame-rate sampling is still running.
  let selection=0;
  const points=axPoints(ui,v,{pause(){selection++;pause();v.playbackRate=1},go,fps,start:()=>first,end:()=>last},(keys,all)=>{axVideo.last=keys;onPoints(keys,all);if(all)link={a:first,b:last}});
  function place(){
    const over=active('#mode'),moving=active('#move'),k=+$('#scale').value/100;
    root.classList.toggle('over',over);root.classList.toggle('none',!url);$('#help').hidden=!!url;const home=over?world:host;if(root.parentNode!==home&&!dead)home.append(root);
    if(!over){const R=$('#room').getBoundingClientRect(),H=root.getBoundingClientRect();Object.assign(v.style,{left:R.left-H.left+'px',top:R.top-H.top+'px',width:R.width+'px',height:R.height+'px',transform:'translate('+x+'px,'+y+'px) scale('+k+')',opacity:'1',pointerEvents:moving?'auto':'none',cursor:moving?'move':'default'});points.paint();return}
    Object.assign(v.style,{left:(over?50:24)+'%',top:'55%',width:(over?90:44)+'%',height:'70%',
      transform:'translate(-50%,-50%) translate('+x+'px,'+y+'px) scale('+k+')',
      opacity:over?'.5':'1',pointerEvents:moving?'auto':'none',cursor:moving?'move':'default'});points.paint();
  }
  function centre(){x=y=0;$('#scale').value=100;place()}
  bind('#mode',()=>{toggle('#mode');centre()});
  bind('#move',()=>{toggle('#move');place()});
  bind('#reset',centre);$('#scale').oninput=place;
  v.onpointerdown=e=>{if(!active('#move'))return;v.setPointerCapture(e.pointerId);drag=[e.clientX-x,e.clientY-y];e.preventDefault()};
  v.onpointermove=e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];place()}};
  v.onpointercancel=v.onpointerup=v.onlostpointercapture=()=>{drag=null};
  function show(){points.paint();
    seek.value=v.currentTime;
    $('output').textContent=v.currentTime.toFixed(3)+' s';
  }
  function bounds(){
    $('#start').textContent='In '+first.toFixed(2);
    $('#end').textContent='Out '+last.toFixed(2);
  }
  function pause(){cancelAnimationFrame(raf);v.pause();$('#play').textContent='Play'}
  function go(t){pause();note.textContent='';v.currentTime=clamp(t);show()}
  function tick(){
    if(!url||v.paused)return;
    if(v.currentTime>=last){
      if(!active('#loop'))return go(last);
      v.currentTime=first;
    }
    show();raf=requestAnimationFrame(tick);
  }
  function play(){
    if(!v.paused)return pause();
    if(v.currentTime<first||v.currentTime>=last)v.currentTime=first;
    const src=url;
    v.play().catch(err=>{if(src===url&&err.name!=='AbortError')note.textContent='Cannot play this video. Try another encoding.'});
  }
  v.onplaying=()=>{cancelAnimationFrame(raf);$('#play').textContent='Pause';tick()};
  v.onended=()=>{if(url&&v.ended){if(active('#loop'))play();else go(last)}};
  v.onpause=()=>{if(url&&v.paused)$('#play').textContent='Play'};
  bind('#play',play);bind('#loop',()=>toggle('#loop'));
  seek.oninput=()=>go(+seek.value);
  const step=d=>go(v.currentTime+d/fps());
  bind('#prev',()=>step(-1));bind('#next',()=>step(1));
  $('#fps').onchange=()=>{$('#fps').value=fps()};
  function trim(a,b){
    pause();note.textContent=a<b?'':'Out must come after In.';
    if(a<b){first=a;last=b;bounds();show()}
  }
  bind('#start',()=>trim(v.currentTime,last));bind('#end',()=>trim(first,v.currentTime));
  bind('#full',()=>trim(0,v.duration));
  bind('#mark',()=>{
    pause();const t=v.currentTime;
    if(t<first||t>last){note.textContent='Choose a frame between In and Out.';return}
    note.textContent='Contact marked at '+t.toFixed(3)+' s';onMark((t-first)/(last-first));
  });
  function clear(){turn++;$('#ask').hidden=true;points.reset();link=null;
    pause();v.removeAttribute('src');v.load();
    if(url)URL.revokeObjectURL(url);
    url='';drag=null;file.value='';note.textContent='';
    panel.hidden=v.hidden=$('#fold').hidden=$('#clear').hidden=true;
    $('#open').textContent='Open a video';$('#move').setAttribute('aria-pressed','false');
  }
  bind('#fold',()=>{
    panel.hidden=!panel.hidden;$('#fold').textContent=panel.hidden?'Tools':'Hide tools';
    if(panel.hidden){$('#move').setAttribute('aria-pressed','false');place()}
  });
  bind('#clear',clear);bind('#open',()=>file.click());
  file.onchange=()=>{
    if(!file.files.length)return;
    take([...file.files])
  };
  /* one at a time: a new file stops the one before */
  let turn=0,from='';
  async function take(list){
    clear();const me=++turn;$('#help').hidden=true;note.textContent='Opening…';$('#clear').hidden=false;
    try{const r=await axcOpen(list,q=>{if(me===turn)note.textContent='Taking it apart: '+Math.round(q*100)+'%'},ask);if(me!==turn||dead)return;if(!r){clear();return}
      from=r.from;if(r.fps)$('#fps').value=r.fps;known=!!r.fps;v.muted=true;v.src=url=URL.createObjectURL(r.blob)}
    catch(e){if(me!==turn)return;clear();note.textContent=e.name==='EncodingError'||e.name==='InvalidStateError'?'There is something in this file that the browser cannot read. MP4, WebM and GIF always work.':e.message}
  }
  let known=false;
  /* one picture that does not move: is it a sheet? Several pictures: how fast? */
  function ask(im,g){return new Promise(ok=>{const box=$('#ask'),me=turn,done=x=>{box.hidden=true;box.replaceChildren();ok(me===turn?x:null)};box.hidden=false;note.textContent='';
    const n=(l,v_,a=1,b=999)=>{const i=document.createElement('input');i.type='number';i.min=a;i.max=b;i.value=v_;const q=document.createElement('label');q.append(l+' ',i);return[q,i]},row=(...e)=>{const d=document.createElement('div');d.append(...e);return d},btn=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;return b};
    const[c1,cols]=n('Across',g.cols||1,1,64),[c2,rows]=n('Down',g.rows||1,1,64),[c3,num]=n('Pictures',g.n||1),[c4,sp]=n('A second',im?12:24,1,60),t=document.createElement('b'),cv=document.createElement('canvas');t.textContent=im?'A sprite sheet? This is how I would cut it.':g.n+' pictures, in the order of their names.';
    const draw=()=>{if(!im)return;const k=Math.min(1,420/im.width,240/im.height),w=cv.width=Math.round(im.width*k),h=cv.height=Math.round(im.height*k),x=cv.getContext('2d');x.fillStyle='#31405f';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);x.strokeStyle='#ffd355';x.lineWidth=1.5;for(let i=0;i<=cols.value;i++){x.beginPath();x.moveTo(i*w/cols.value,0);x.lineTo(i*w/cols.value,h);x.stroke()}for(let i=0;i<=rows.value;i++){x.beginPath();x.moveTo(0,i*h/rows.value);x.lineTo(w,i*h/rows.value);x.stroke()}};
    cols.oninput=rows.oninput=()=>{num.value=cols.value*rows.value;draw()};draw();box.append(t,...im?[cv,row(c1,c2,c3)]:[],row(c4,btn('Make a film of it',()=>done({cols:+cols.value||1,rows:+rows.value||1,n:im?+num.value||0:g.n,fps:Math.max(1,Math.min(60,+sp.value||12))})),btn('Leave it',()=>done(null))))})}
  /* how many pictures a second does this film really have? Ask the film */
  async function pace(){if(known||!v.requestVideoFrameCallback||document.hidden)return;const src=url,T=[],ticket=selection;await new Promise(ok=>{let id=0;const t0=performance.now(),end=()=>{clearTimeout(c);v.cancelVideoFrameCallback(id);ok()},c=setTimeout(end,3000),see=(_,m)=>{T.push(m.mediaTime);if(T.length>11)return end();id=v.requestVideoFrameCallback(see)};id=v.requestVideoFrameCallback(see);v.playbackRate=.25;v.play().catch(end)});if(src!==url||dead||ticket!==selection)return;v.pause();v.playbackRate=1;v.currentTime=first;
    const d=T.slice(1).map((t,i)=>t-T[i]).filter(q=>q>.004).sort((a,b)=>a-b);if(d.length<4)return;const q=1/d[Math.floor(d.length*.3)],near=[10,12,12.5,15,20,24,25,30,48,50,60,120].find(n=>Math.abs(n-q)<n*.06);$('#fps').value=near||Math.round(q)}
  /* what is in it: a look at small pictures, all the way through */
  let seek_=null;const until=t=>new Promise(ok=>{const e=()=>{clearTimeout(c);v.removeEventListener('seeked',e);ok()},c=setTimeout(e,2500);v.addEventListener('seeked',e);v.currentTime=t});
  async function moves(auto){
    const src=url,box=$('#moves'),me=turn,ticket=selection,D=v.duration;pause();const f=Math.min(fps(),D<20?15:D<60?10:6),n=Math.min(1200,Math.floor(D*f)),W=80,H=Math.max(24,Math.round(W*v.videoHeight/v.videoWidth)),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true}),got=Array(n).fill(null),grab=()=>{x.drawImage(v,0,0,W,H);return x.getImageData(0,0,W,H).data},live=()=>src===url&&me===turn&&ticket===selection&&!dead;$('#find').disabled=true;
    try{
      if(v.requestVideoFrameCallback&&!document.hidden){await until(0);if(!live())return;await new Promise(ok=>{let id=0,last=performance.now(),over=0;const end=()=>{if(over)return;over=1;clearInterval(dog);v.cancelVideoFrameCallback(id);if(live()){v.pause();v.playbackRate=1}ok()},dog=setInterval(()=>{if(!live())return end();note.textContent='Looking for moves: '+Math.round(v.currentTime/D*100)+'%';if(!live()||v.ended||performance.now()-last>1500)end()},120),see=(_,m)=>{if(over)return;last=performance.now();const i=Math.round(m.mediaTime*f);if(i>=0&&i<n&&!got[i])got[i]=grab();id=v.requestVideoFrameCallback(see)};id=v.requestVideoFrameCallback(see);v.playbackRate=D>12?4:2.5;v.play().catch(end)})}
      if(!live())return;let miss=0;for(let i=0;i<n;i++)if(!got[i]&&(!got[i-1]||!got[i+1])){await until(Math.min(D-.01,(i+.5)/f));if(!live())return;got[i]=grab();if(++miss%6===0)note.textContent='Looking for moves: '+Math.round(i/n*100)+'%'}
      const E=[0],C=[];let run=6;let at=got.findIndex(Boolean);for(let i=1;i<n;i++)E.push(0);for(let i=at+1;i<n;i++){/* a frame that was missed: what changed is shared out over the gap */if(!got[i])continue;const a=got[at],b=got[i],gap=i-at;at=i;let e=0,far=0;for(let k=0;k<a.length;k+=4){const d=Math.abs(a[k]-b[k])+Math.abs(a[k+1]-b[k+1])+Math.abs(a[k+2]-b[k+2]);e+=Math.min(160,d);if(d>110)far++}e/=a.length/4;far/=a.length/4;if(far>.38&&e>run*3)C.push(i);else{for(let k=0;k<gap;k++)E[i-k]=e/gap;run=run*.9+e*.1}}
      go(first);const L=axBody.split(E,C,f).slice(0,40);box.replaceChildren();box.hidden=L.length<2;note.textContent=L.length<2?(auto?'Ready. Pick the fighter, or let it choose.':'This is one move. Set In and Out by hand if you want less of it.'):`${L.length} moves in this clip. Choose one, then read it.`;
      if(L.length>1)L.forEach((m,i)=>{const b=document.createElement('button');b.textContent=`${i+1}: ${m.a.toFixed(1)} s`;b.title=`${m.a.toFixed(2)} to ${m.b.toFixed(2)}, ${(m.b-m.a).toFixed(1)} seconds`;b.setAttribute('aria-pressed','false');b.onclick=()=>{for(const q of box.children)q.setAttribute('aria-pressed',String(q===b));trim(m.a,Math.min(D,m.b));go(m.a);points.steps(1);play()};box.append(b)})
    }finally{$('#find').disabled=false;box.dataset.done=src}}
  bind('#find',()=>moves(false));
  v.onerror=()=>{if(url&&v.error){const was=from;clear();note.textContent=`This browser cannot read what is inside this ${was}. It is probably HEVC or ProRes: save it as MP4 with H.264 and it works.`}};
  v.onloadedmetadata=()=>{
    if(!url||!v.readyState)return;
    if(!v.videoWidth||!Number.isFinite(v.duration)||v.duration<=0){clear();note.textContent='No timed video track found.';return}
    seek.max=v.duration;trim(0,v.duration);centre();
    panel.hidden=v.hidden=$('#fold').hidden=false;$('#fold').textContent='Hide tools';$('#open').textContent='Replace';
    $('#moves').hidden=true;note.textContent='Ready. Pick the fighter, or let it choose.';place();points.steps(1);onOpen(true);const src=url,ticket=selection;pace().then(()=>{if(src!==url||dead||ticket!==selection)return;if(v.duration>2.5)moves(true);else $('#moves').dataset.done=src});
  };
  for(const type of ['pointerdown','pointerup','pointermove','click','keydown','keyup','wheel'])
    ui.addEventListener(type,e=>e.stopPropagation());
  $('section').onkeydown=e=>{
    if(panel.hidden||e.target.tagName!=='BUTTON')return;
    if(e.target===$('#move')&&active('#move')&&e.key.startsWith('Arrow')){
      e.preventDefault();const d=e.shiftKey?10:1;
      x+=d*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));
      y+=d*((e.key==='ArrowDown')-(e.key==='ArrowUp'));place();return;
    }
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    }
  };
  const fit=new ResizeObserver(()=>place());fit.observe(host);place();
  /* after a take has been put on a monster, the two run together */
  function sync(t,playing,rate){if(!link||!url)return;const at=link.a+t*(link.b-link.a);if(playing){v.playbackRate=Math.max(.1,Math.min(4,rate));if(Math.abs(v.currentTime-at)>.12)v.currentTime=at;if(v.paused)v.play().catch(()=>{})}else{if(!v.paused)v.pause();if(Math.abs(v.currentTime-at)>.004&&!v.seeking)v.currentTime=at;show()}}
  return {sync,open:()=>file.click(),load:f=>take(f.length!==undefined&&!f.name?[...f]:[f]),dispose(){if(!dead){dead=true;fit.disconnect();points.dispose();clear();root.remove()}}};
}
