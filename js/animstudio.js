// Local editing session. The game save never owns the video or the draft.
(()=>{
  const options=settingsPanel;
  settingsPanel=function(...args){
    const r=options.apply(this,args);
    $('pbody').prepend(el('button',{id:'axLaunch',onclick:open},'Animation studio'));
    return r;
  };
  const roles=['attacker','target','helper'],copy=x=>JSON.parse(JSON.stringify(x));
  let draft;
  function open(){
    if(document.getElementById('axStudio')||!SP)return;
    const root=el('section',{id:'axStudio'});
    root.innerHTML=`
      <div id="axWorld"></div>
      <header><strong>FRAME / 01</strong><select id="axClip" aria-label="Movement"></select>
      <button id="axImport">Import</button><input id="axFile" type="file" hidden accept=".json,.fbx,.glb">
      <button id="axExport">Export</button><button id="axApply">Use in fights</button>
      <button id="axClose">Close</button></header>
      <aside><b>CAST</b><select id="axRole" aria-label="Role"></select>
      <select id="axSpecies" aria-label="Monster"></select>
      <label>Clip name<input id="axName" maxlength="96"></label>
      <label>Length (ms)<input type="number" min="50" max="60000" id="axLen"></label>
      <b>POSE</b><select id="axChannel" aria-label="Pose channel"></select>
      <input type="range" min="-4" max="4" step=".01" id="axValue" aria-label="Value">
      <div><button id="axKey">Set key</button><button id="axUndo">Undo</button></div>
      <div><button id="axCopy">Copy</button><button id="axPaste">Paste</button><button id="axFlip">Mirror</button></div>
      <label><input type="checkbox" id="axGhost"> Onion skin</label>
      <details><summary>Reference &amp; rigs</summary>Drop JSON, GLB or FBX here. Convert Blender and SFM work with tools/anim/convert.py first.<div id="axBones"></div></details>
      <output id="axNote">Drag a joint to pose. Space plays. Arrows step.</output></aside>
      <footer><button id="axPlay">Play</button><label><input id="axLoop" type="checkbox" checked> Loop</label>
      <select id="axRate" aria-label="Playback speed"><option>.25</option><option>.5</option><option selected>1</option><option>2</option></select>
      <input id="axTime" type="range" min="0" max="1" step=".0001" value="0" aria-label="Timeline">
      <button id="axHit">Contact</button><span id="axClock"></span></footer>`;
    document.body.append(root);
    const get=id=>root.querySelector('#ax'+id),note=t=>get('Note').textContent=t;
    const chosen={attacker:S.party[0]?.sp>=0?S.party[0].sp:20,target:7,helper:-1};
    const poses={},ghosts={},zero=zeroPose(),history=[];
    for(const r of roles){poses[r]=zeroPose();ghosts[r]=zeroPose();get('Role').add(new Option(r,r))}
    SP.forEach((s,i)=>{if(s)get('Species').add(new Option(i+' · '+s.nm.join(''),i))});
    get('Species').prepend(new Option('Off stage','-1'));
    for(const k of axCore.keys)if(k!=='face')get('Channel').add(new Option(k,k));
    get('Channel').value='aR';
    for(const n of Object.keys(CLIPS).sort())get('Clip').add(new Option(n,n));
    for(const n of axFilmNames())get('Clip').add(new Option('Film · '+n,'film:'+n));
    let doc,compiled,time=0,playing=false,last=0,frame,clipboard,view,video,dragging=false;
    const role=()=>get('Role').value;
    const part=r=>doc.roles?.[r]||(r==='attacker'?doc:null);
    const save=()=>{if(history.length>=16)history.shift();history.push(JSON.stringify(doc))};
    function refresh(){
      compiled=axCompile(doc);draft=doc;
      get('Name').value=doc.name;get('Len').value=doc.len;
      get('Species').value=chosen[role()];
      get('Time').style.backgroundImage=(doc.hit||[]).map(t=>'linear-gradient(to right,transparent '+(t*100-.2)+'%,#ffcf48 '+t*100+'%,transparent '+(t*100+.2)+'%)').join(',');
      draw();
    }
    function draw(){
      for(const r of roles){
        const c=compiled.roles.get(r)||(r==='attacker'?compiled:null);
        Object.assign(poses[r],zero);Object.assign(ghosts[r],zero);
        if(c){
          axSample(c,time,poses[r]);
          if(get('Ghost').checked)axSample(c,Math.max(0,time-90/doc.len),ghosts[r]);
        }
      }
      view.draw(poses,get('Ghost').checked?ghosts:null);
      get('Value').value=poses[role()][get('Channel').value];
      get('Time').value=time;get('Clock').textContent=Math.round(time*doc.len)+' ms';
    }
    function load(j){
      axCompile(j);if(doc)save();doc=j;time=0;
      get('Clip').value=j.name;refresh();note(j.name+' loaded');
    }
    function key(r,k,v){
      if(!part(r)){
        doc.roles??={};doc.roles[r]={v:1,name:r,len:doc.len,tracks:{}};
      }
      const a=part(r).tracks[k]??=[],i=a.findIndex(x=>Math.abs(x[0]-time)<.00001);
      if(i>=0)a[i][1]=v;
      else{a.push([time,v]);a.sort((x,y)=>x[0]-y[0])}
    }
    function record(r,k,v){
      if(!dragging){save();dragging=true}
      get('Role').value=r;get('Channel').value=k;key(r,k,v);refresh();
    }
    const stopDrag=()=>{dragging=false};
    const run=f=>{try{f()}catch(e){note(e.message)}};
    const click=(id,f)=>get(id).onclick=()=>run(f);
    function play(on){
      playing=on;last=0;if(on&&time>=1)time=0;
      root.classList.toggle('axPlaying',playing);get('Play').textContent=playing?'Pause':'Play';
    }
    function seek(t){play(false);time=Math.max(0,Math.min(1,t));draw()}
    function mark(t){
      save();seek(t);
      doc.hit=[...new Set([...(doc.hit||[]),time])].sort((a,b)=>a-b);
      key(role(),get('Channel').value,poses[role()][get('Channel').value]);refresh();
    }
    function close(){
      cancelAnimationFrame(frame);window.removeEventListener('keydown',keyboard,true);
      window.removeEventListener('pointerup',stopDrag,true);
      video?.();view?.dispose();root.remove();
    }
    click('Close',close);
    try{
      view=axView(get('World'),record);
      for(const r of roles)view.set(r,chosen[r]);
      load(draft||copy(axCore.library.get('jab').json));
      video=axVideo(get('World'),mark,(keys,all)=>{
        save();play(false);
        if(all){const o=part(role());if(o){o.tracks={};if(o.root)o.root=[]}doc.len=Math.max(50,Math.min(60000,all.len));if(all.hits.length)doc.hit=all.hits.slice()}
        const t=time,channels=new Set(keys.map(k=>k[1])),target=part(role());
        if(target)for(const k of channels)target.tracks[k]=(target.tracks[k]||[]).filter(p=>p[0]<keys[0][0]||p[0]>keys[keys.length-1][0]);
        for(const [at,k,v] of keys){time=at;key(role(),k,v)}
        time=all?0:t;refresh();
      });
    }catch(e){close();toast('Studio unavailable. '+e.message);console.error(e);return}
    get('Role').onchange=refresh;
    get('Species').onchange=()=>run(()=>{
      chosen[role()]=+get('Species').value;view.set(role(),chosen[role()]);draw();
    });
    get('Clip').onchange=()=>run(()=>{
      const n=get('Clip').value,models={};
      try{
        for(const r of roles)if(chosen[r]>=0)models[r]=monModel(spawn(SP[chosen[r]],20,makeRng('ax')));
        load(n.startsWith('film:')?axBakeFilm(n.slice(5),models):copy(axCore.library.get(n)?.json||axBake(n,models.attacker?.userData.rig)));
      }finally{for(const m of Object.values(models))freeModel(m)}
    });
    get('Name').onchange=()=>{save();doc.name=get('Name').value.trim()||doc.name;refresh()};
    get('Len').onchange=()=>{save();doc.len=Math.max(50,Math.min(60000,+get('Len').value));refresh()};
    get('Time').oninput=()=>seek(+get('Time').value);
    get('Channel').onchange=get('Ghost').onchange=draw;
    get('Value').oninput=()=>record(role(),get('Channel').value,+get('Value').value);
    click('Key',()=>{save();key(role(),get('Channel').value,+get('Value').value);refresh()});
    click('Undo',()=>{if(history.length){doc=JSON.parse(history.pop());refresh()}});
    click('Copy',()=>{clipboard=copy(poses[role()]);note('Pose copied')});
    click('Paste',()=>{if(clipboard){save();for(const k of axCore.keys)key(role(),k,clipboard[k]);refresh()}});
    click('Flip',()=>{
      save();const p=zeroPose(),c=compiled.roles.get(role())||compiled;
      axSample(c,time,p,{mirror:true});for(const k of axCore.keys)key(role(),k,p[k]);refresh();
    });
    click('Play',()=>play(!playing));click('Hit',()=>mark(time));
    click('Apply',()=>{
      const j=copy(doc);
      if(j.roles?.attacker)Object.assign(j,{tracks:j.roles.attacker.tracks,root:j.roles.attacker.root});
      if(!Object.hasOwn(CLIPS,j.name))throw Error('Set the clip name to an existing move to replace it.');
      axInstall(j);note(j.name+' active for this session. Close Options to fight.');
    });
    click('Export',()=>{
      const name=doc.name.replace(/[^a-z0-9_-]/gi,'_')+'.anim.json',blob=new Blob([JSON.stringify(doc)],{type:'application/json'});
      /* the live page may only save through its own door */
      if(typeof dl!=='undefined'&&dl){dl.save({filename:name,data:blob}).then(()=>note(name+' saved.'),()=>note('Not saved.'));return}
      const url=URL.createObjectURL(blob),link=el('a',{href:url,download:name});
      link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);
    });
    async function read(file,map){
      if(!file)return;
      try{
        if(/\.json$/i.test(file.name)){load(JSON.parse(await file.text()));return}
        if(!/\.(fbx|glb)$/i.test(file.name))throw Error('Convert this file with tools/anim/convert.py first.');
        const result=await axReadModel(file,map);
        if(!root.isConnected)return;
        load(result.clip);const panel=get('Bones');panel.replaceChildren();
        for(const k of axBoneSlots){
          const sel=el('select');for(const b of ['',...result.bones])sel.add(new Option(b||'None',b));
          sel.value=result.map[k]||'';sel.onchange=()=>result.map[k]=sel.value;
          panel.append(el('label',k,sel));
        }
        panel.append(el('button',{onclick:()=>{axSaveBoneMap(result.bones,result.map);read(file,result.map)}},'Save and remap'));
        panel.parentNode.open=true;note(result.warnings.join(' ')||'Mapped '+file.name);
      }catch(e){note(e.message)}
    }
    click('Import',()=>get('File').click());
    get('File').onchange=e=>{read(e.target.files[0]);e.target.value=''};
    root.ondragover=e=>e.preventDefault();root.ondrop=e=>{e.preventDefault();read(e.dataTransfer.files[0])};
    function keyboard(e){
      if(e.composedPath()[0].getRootNode() instanceof ShadowRoot)return;
      e.stopImmediatePropagation();
      if(e.key==='Escape'){close();return}
      if(e.target.matches('input:not([type=range]),select'))return;
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)play(!playing)}
      if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();seek(time+(e.key==='ArrowLeft'?-1:1)*1000/60/doc.len)}
      if(e.ctrlKey&&e.key==='z')get('Undo').click();
    }
    window.addEventListener('keydown',keyboard,true);window.addEventListener('pointerup',stopDrag,true);
    let buttons=0;
    function tick(now){
      if(playing&&last){time+=(now-last)*Number(get('Rate').value)/doc.len;if(time>=1){if(get('Loop').checked)time%=1;else{time=1;play(false)}}draw()}
      last=now;
      const pad=PZ.pad&&PZ.now;
      if(pad){
        let next=0;
        for(const i of [0,1,14,15])if(pad[i])next|=1<<i;
        const down=next&~buttons;buttons=next;
        if(down&2){close();return}
        if(down&1)play(!playing);
        if(down&16384)seek(time-.016);if(down&32768)seek(time+.016);
      }
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
})();
