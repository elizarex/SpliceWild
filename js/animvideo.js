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
  <section><div><input type="file" accept=".mp4,.webm,.mov,video/*" hidden>
    <button id="open">Open a video</button><button id="fold" hidden>Hide tools</button>
    <button id="clear" hidden>Close it</button></div>
    <p id="help" style="margin:0;font-weight:400">Pick a clip from your computer. It stays on your computer. Stick figures, sprites, monsters and people all work. One move, one camera, a second or five: that reads best.</p>
    <div id="room"></div>
    <small role="status"></small>
    <article hidden>
      <div><button id="prev" aria-label="Previous frame">−1</button><button id="play">Play</button>
      <button id="next" aria-label="Next frame">+1</button><input id="seek" aria-label="Reference time" type="range" min="0" step="any"><output></output></div>
      <div><button id="start" title="The take starts here">In</button><button id="end" title="The take ends here">Out</button><button id="full">Whole clip</button><button id="loop" aria-pressed="false">Loop</button></div>
      <div id="steps"></div>
      <details><summary>By hand, and how it is shown</summary>
        <div id="byhand"></div>
        <div><button id="mark">Contact on this frame</button><label><input id="fps" type="number" min="1" max="240" step="any" value="30" aria-label="Source frames per second"> fps</label></div>
        <div><button id="mode" aria-pressed="false">Lay over the monster</button><button id="move" aria-pressed="false">Move</button>
        <label for="scale">Size</label><input id="scale" type="range" min="20" max="240" value="100"><button id="reset">Fit</button></div>
      </details>
    </article>
  </section>`;
  const $=s=>ui.querySelector(s),v=$('video'),file=$('input'),panel=$('article'),note=$('small'),seek=$('#seek');
  let url='',first=0,last=0,x=0,y=0,drag=null,raf=0,dead=false,link=null;
  const active=id=>$(id).getAttribute('aria-pressed')==='true';
  const toggle=id=>$(id).setAttribute('aria-pressed',String(!active(id)));
  const bind=(id,fn)=>$(id).onclick=fn;
  const fps=()=>Math.min(240,Math.max(1,+$('#fps').value||30));
  const clamp=t=>Math.min(v.duration,Math.max(0,t));
  const points=axPoints(ui,v,{pause,go,fps,start:()=>first,end:()=>last},(keys,all)=>{onPoints(keys,all);if(all)link={a:first,b:last}});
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
  function clear(){points.reset();link=null;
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
    const f=file.files[0];if(!f)return;
    clear();
    note.textContent='Reading video…';$('#clear').hidden=false;
    v.muted=true;v.src=url=URL.createObjectURL(f);
  };
  v.onerror=()=>{if(url&&v.error){clear();note.textContent='The browser cannot play this one. Save it as MP4 (H.264) or WebM and try again.'}};
  v.onloadedmetadata=()=>{
    if(!url||!v.readyState)return;
    if(!v.videoWidth||!Number.isFinite(v.duration)||v.duration<=0){clear();note.textContent='No timed video track found.';return}
    seek.max=v.duration;trim(0,v.duration);centre();
    panel.hidden=v.hidden=$('#fold').hidden=false;$('#fold').textContent='Hide tools';$('#open').textContent='Replace';
    note.textContent=v.duration>12?'Set In and Out round one move, then read it.':'Ready. Pick the fighter, or let it choose.';place();points.steps(1);onOpen(true);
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
  return {sync,open:()=>file.click(),load:f=>{const d=new DataTransfer();d.items.add(f);file.files=d.files;file.onchange()},dispose(){if(!dead){dead=true;fit.disconnect();points.dispose();clear();root.remove()}}};
}
