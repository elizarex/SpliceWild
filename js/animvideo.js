// Local studio reference. Times sent to the editor are relative to the selected take.
function axVideo(host,onMark,onPoints){
  const root=document.createElement('div');
  root.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:8';
  host.append(root);
  const ui=root.attachShadow({mode:'open'});
  ui.innerHTML=`<style>
    section{position:absolute;top:10px;left:10px;max-width:calc(100% - 20px);pointer-events:auto;
      background:#161126f5;color:#fff;border:2px solid #c1a8ff;border-radius:9px;padding:6px;
      font:700 12px system-ui;box-sizing:border-box;box-shadow:0 4px #090715}
    div{display:flex;align-items:center;gap:4px;flex-wrap:wrap}
    article{width:322px;max-width:100%}article div{margin-top:5px}
    button,input{font:inherit;accent-color:#a8e02a;cursor:pointer;min-width:0}
    button,input[type=number]{background:#382955;color:white;border:1px solid #79649e;padding:4px 7px;border-radius:5px}
    button:hover,button:focus-visible,input:focus-visible{outline:2px solid #ffc23c}
    button[aria-pressed=true],#open{background:#7a4cf0}#mark{background:#a8e02a;color:#10101c}
    input[type=range]{flex:1;width:76px}input[type=number]{width:52px}
    output{font-variant-numeric:tabular-nums;color:#a6f8fb}small{display:block;color:#ffe7a6;max-width:300px;font-size:12px}
    video{position:absolute;object-fit:contain;touch-action:none;user-select:none}
  </style>
  <video muted playsinline hidden></video>
  <section><div><input type="file" accept=".mp4,.webm,video/mp4,video/webm" hidden>
    <button id="open">Reference +</button><button id="fold" hidden>Hide tools</button>
    <button id="clear" hidden>Remove</button></div>
    <small role="status"></small>
    <article hidden>
      <div><button id="mode" aria-pressed="false">Overlay</button><button id="move" aria-pressed="false">Move</button>
      <label for="scale">Size</label><input id="scale" type="range" min="20" max="240" value="100"><button id="reset">Fit</button></div>
      <div><button id="prev" aria-label="Previous frame">−1</button><button id="play">Play</button>
      <button id="next" aria-label="Next frame">+1</button><input id="fps" type="number" min="1" max="240" step="any" value="30" aria-label="Source frames per second"> fps
      <button id="loop" aria-pressed="false">Loop</button></div>
      <div><input id="seek" aria-label="Reference time" type="range" min="0" step="any"><output></output></div>
      <div><button id="start">In</button><button id="end">Out</button><button id="full">Full</button>
      <button id="mark">Mark contact</button></div>
    </article>
  </section>`;
  const $=s=>ui.querySelector(s),v=$('video'),file=$('input'),panel=$('article'),note=$('small'),seek=$('#seek');
  let url='',first=0,last=0,x=0,y=0,drag=null,raf=0,dead=false;
  const active=id=>$(id).getAttribute('aria-pressed')==='true';
  const toggle=id=>$(id).setAttribute('aria-pressed',String(!active(id)));
  const bind=(id,fn)=>$(id).onclick=fn;
  const fps=()=>Math.min(240,Math.max(1,+$('#fps').value||30));
  const clamp=t=>Math.min(v.duration,Math.max(0,t));
  const points=axPoints(ui,v,{pause,go,fps,start:()=>first,end:()=>last},onPoints);
  function place(){
    const over=active('#mode'),moving=active('#move'),k=+$('#scale').value/100;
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
  function clear(){points.reset();
    pause();v.removeAttribute('src');v.load();
    if(url)URL.revokeObjectURL(url);
    url='';drag=null;file.value='';note.textContent='';
    panel.hidden=v.hidden=$('#fold').hidden=$('#clear').hidden=true;
    $('#open').textContent='Reference +';$('#move').setAttribute('aria-pressed','false');
  }
  bind('#fold',()=>{
    panel.hidden=!panel.hidden;$('#fold').textContent=panel.hidden?'Tools':'Hide tools';
    if(panel.hidden){$('#move').setAttribute('aria-pressed','false');place()}
  });
  bind('#clear',clear);bind('#open',()=>file.click());
  file.onchange=()=>{
    const f=file.files[0];if(!f)return;
    clear();
    if(!/\.(mp4|webm)$/i.test(f.name)){note.textContent='Choose a local MP4 or WebM file.';return}
    note.textContent='Reading video…';$('#clear').hidden=false;
    v.muted=true;v.src=url=URL.createObjectURL(f);
  };
  v.onerror=()=>{if(url&&v.error){clear();note.textContent='Cannot read this video. Try MP4 (H.264) or WebM (VP9).'}};
  v.onloadedmetadata=()=>{
    if(!url||!v.readyState)return;
    if(!v.videoWidth||!Number.isFinite(v.duration)||v.duration<=0){clear();note.textContent='No timed video track found.';return}
    seek.max=v.duration;trim(0,v.duration);centre();
    panel.hidden=v.hidden=$('#fold').hidden=false;$('#fold').textContent='Hide tools';$('#open').textContent='Replace';
    note.textContent='Set fps to match your clip. Enable Move to drag it.';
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
  return ()=>{if(!dead){dead=true;points.dispose();clear();root.remove()}};
}
