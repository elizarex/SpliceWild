// The animation studio. The game save never owns a video or a clip: clips of your own live in this browser and in files.
(()=>{
  const KEEP='splicewild-anims',copy=x=>JSON.parse(JSON.stringify(x)),roles=['attacker','target','helper'];
  const ROLE={attacker:'The one who acts',target:'The one opposite',helper:'A third one'};
  const WORD={rx:'Body: lean forward or back',ry:'Body: turn',rz:'Body: tip to a side',x:'Body: move sideways',y:'Body: up',z:'Body: forward',s:'Body: squash and stretch',long:'Body: long and thin',hip:'Hips: sway',
    hx:'Head: nod',hy:'Head: turn',hz:'Head: tilt',jaw:'Jaw: open',tail:'Tail: swing',wing:'Wings',aR:'Right arm: forward or back',aL:'Left arm: forward or back',oR:'Right arm: out to the side',oL:'Left arm: out to the side',eR:'Right elbow: bend',eL:'Left elbow: bend',
    lA:'Right leg: forward or back',lB:'Left leg: forward or back',oA:'Right leg: out to the side',oB:'Left leg: out to the side',kA:'Right knee: bend',kB:'Left knee: bend'};
  /* a bend does nothing until its joint is told to listen */
  const WAKE={eR:'eW',eL:'eW',kA:'kW',kB:'kW'};
  let mine={},draft=null;const HIT0={};
  const store=()=>{try{localStorage.setItem(KEEP,JSON.stringify(mine));return true}catch(e){return false}};
  const put=(n,on)=>{const q=mine[n];if(q&&q.for&&Object.hasOwn(CLIPS,q.for))on===false?back(q.for):swap({...copy(q.clip),name:q.for})};
  function swap(j){if(!(j.name in HIT0))HIT0[j.name]=HITP[j.name];axInstall(j)}
  const back=n=>{const f=axCore.original.get(n);if(!f)return;const own=Object.values(mine).some(q=>q.for===n);if(own)return;axCore.library.delete(n);CLIPS[n]=f;if(n in HIT0){if(HIT0[n]===undefined)delete HITP[n];else HITP[n]=HIT0[n]}};
  try{mine=JSON.parse(localStorage.getItem(KEEP)||'{}')||{}}catch(e){mine={}}
  for(const n of Object.keys(mine))try{axCompile(mine[n].clip);put(n)}catch(e){console.warn('Clip left out: '+n,e.message);delete mine[n]}

  const options=settingsPanel;
  settingsPanel=function(...args){const r=options.apply(this,args);$('pbody').prepend(el('button',{id:'axLaunch',onclick:open},'Animation studio'));return r};

  function open(){
    if(document.getElementById('axStudio')||!SP)return;
    const root=el('section',{id:'axStudio',role:'dialog','aria-label':'Animation studio'});
    root.innerHTML=`<header><strong>Animation studio</strong><button id="axVid" aria-pressed="false">Video</button>
      <input id="axFind" type="search" placeholder="Find a movement" aria-label="Find a movement"><select id="axClip" aria-label="Movement"></select>
      <button id="axImport">Open a file</button><input id="axFile" type="file" hidden accept=".json,.fbx,.glb,.smd,.blend,.mp4,.webm,.mov">
      <button id="axExport">Save as a file</button><button id="axApply">Use in fights</button><button id="axClose">Close</button></header>
      <div id="axRef"></div><div id="axWorld"></div>
      <aside><output id="axNote" role="status"></output>
      <h4>Who</h4><select id="axRole" aria-label="Role"></select><select id="axSpecies" aria-label="Monster"></select>
      <h4>The clip</h4><label>Name<input id="axName" maxlength="96"></label>
      <label>Plays in fights instead of<select id="axFor"></select></label>
      <label>Length in milliseconds<input type="number" min="50" max="60000" id="axLen"></label>
      <h4>Pose at this moment</h4><select id="axChannel" aria-label="Joint"></select><input type="range" min="-3.2" max="3.2" step=".01" id="axValue" aria-label="Value">
      <div class="axRow"><button id="axKey">Set key</button><button id="axCut">Delete key</button><button id="axUndo">Undo</button></div>
      <div class="axRow"><button id="axCopy">Copy pose</button><button id="axPaste">Paste</button><button id="axFlip">Mirror</button></div>
      <label class="axTick"><input type="checkbox" id="axGhost"> Show where it was a moment ago</label>
      <details id="axRigs"><summary>From Blender and other programs</summary>FBX, GLB and SMD (Source Filmmaker) open straight away. For a .blend: save this script, open your scene in Blender, go to Scripting, open the script there and press Run. It leaves a .anim.json next to your .blend. Drop that here.<button id="axPy">Save the Blender script</button><div id="axBones"></div></details>
      <details><summary>Keys and mouse</summary>Drag a dot on the monster to pose it. Drag the background to look round, wheel to come closer. Space plays, left and right step a frame, Delete removes a key, Ctrl+Z goes back, F hides everything else.</details></aside>
      <footer><button id="axPlay">Play</button><label class="axTick"><input id="axLoop" type="checkbox" checked> Loop</label>
      <select id="axRate" aria-label="Speed"><option value=".1">Speed 1/10</option><option value=".25">Speed 1/4</option><option value=".5">Speed 1/2</option><option value="1" selected>Speed 1</option><option value="2">Speed 2</option></select>
      <div id="axLine"><div id="axKeys"></div><input id="axTime" type="range" min="0" max="1" step=".0001" value="0" aria-label="Time"></div>
      <button id="axHit" title="The moment the blow lands">Blow lands here</button><span id="axClock"></span></footer>`;
    document.body.append(root);
    const get=id=>root.querySelector('#ax'+id),note=t=>{get('Note').textContent=t};
    const chosen={attacker:S.party[0]?.sp>=0?S.party[0].sp:20,target:7,helper:-1},poses={},ghosts={},zero=zeroPose(),history=[];
    for(const r of roles){poses[r]=zeroPose();ghosts[r]=zeroPose();get('Role').add(new Option(ROLE[r],r))}
    get('Species').add(new Option('Nobody','-1'));SP.forEach((s,i)=>{if(s)get('Species').add(new Option(s.nm.join('')+'  ·  '+i,i))});
    for(const k of Object.keys(WORD))if(axCore.keys.includes(k))get('Channel').add(new Option(WORD[k],k));get('Channel').value='aR';
    const moves=Object.keys(CLIPS).sort((a,b)=>a.localeCompare(b));get('For').add(new Option('Nothing yet',''));for(const n of moves)get('For').add(new Option(n,n));
    let doc,compiled,time=0,playing=false,last=0,frame,clipboard,view,video,dragging=false;
    const role=()=>get('Role').value,part=r=>doc.roles?.[r]||(r==='attacker'?doc:null),chan=()=>get('Channel').value;
    const save=()=>{if(history.length>=40)history.shift();history.push(JSON.stringify(doc))};
    function list(){/* your own first, then what fits the search */
      const q=get('Find').value.trim().toLowerCase(),sel=get('Clip'),fit=n=>!q||n.toLowerCase().includes(q);sel.replaceChildren();
      const group=(t,a)=>{if(!a.length)return;const g=el('optgroup',{label:t});for(const[v,n]of a)g.append(new Option(n,v));sel.append(g)};
      group('Yours',Object.keys(mine).filter(fit).map(n=>['mine:'+n,n+(mine[n].for?'  (in fights as '+mine[n].for+')':'')]));group('Movements',moves.filter(fit).map(n=>[n,n]));
      group('Whole scenes for two',axFilmNames().map(n=>['film:'+n,(STUNTS[n].name?STUNTS[n].name.toLowerCase()+'  ·  ':'')+n]).filter(a=>fit(a[1])));
      sel.prepend(new Option(sel.options.length?'Choose a movement':'Nothing by that name',''));sel.value=''}
    function marks(){
      const box=get('Keys');box.replaceChildren();const add=(t,c,f,say)=>{const b=el('button',{class:c,title:say,'aria-label':say,onclick:f});b.style.left=t*100+'%';box.append(b)};
      for(const t of doc.hit||[])add(t,'hit',()=>seek(t),'A blow lands');const a=part(role())?.tracks?.[chan()];if(a)for(const k of a.length>90?a.filter((_,i)=>i%Math.ceil(a.length/90)===0):a)add(k[0],Math.abs(k[0]-time)<.002?'on':'',()=>seek(k[0]),'Key at '+Math.round(k[0]*doc.len)+' ms')}
    function refresh(){compiled=axCompile(doc);draft=doc;get('Name').value=doc.name;get('Len').value=doc.len;get('Species').value=chosen[role()];draw();marks()}
    function draw(){
      for(const r of roles){const c=compiled.roles.get(r)||(r==='attacker'?compiled:null);Object.assign(poses[r],zero);Object.assign(ghosts[r],zero);if(c){axSample(c,time,poses[r]);if(get('Ghost').checked)axSample(c,Math.max(0,time-90/doc.len),ghosts[r])}}
      view.draw(poses,get('Ghost').checked?ghosts:null);get('Value').value=poses[role()][chan()];get('Time').value=time;get('Clock').textContent=Math.round(time*doc.len)+' / '+Math.round(doc.len)+' ms'}
    let load=function(j,target=''){axCompile(j);if(doc)save();doc=j;time=0;get('For').value=Object.hasOwn(CLIPS,target||j.name)?target||j.name:'';refresh();note(j.name+' is open.')}
    function key(r,k,v){
      if(!part(r)){doc.roles??={};doc.roles[r]={v:1,name:r,len:doc.len,tracks:{}}}
      const T=part(r).tracks;if(WAKE[k]&&!T[WAKE[k]])T[WAKE[k]]=[[0,1]];const a=T[k]??=[],i=a.findIndex(x=>Math.abs(x[0]-time)<.0005);if(i>=0)a[i][1]=v;else{a.push([time,v]);a.sort((x,y)=>x[0]-y[0])}}
    function record(r,k,v){if(!dragging){save();dragging=true}get('Role').value=r;if([...get('Channel').options].some(o=>o.value===k))get('Channel').value=k;key(r,k,v);refresh()}
    const stopDrag=()=>{dragging=false},run=f=>{try{f()}catch(e){note(e.message)}},click=(id,f)=>get(id).onclick=()=>run(f);
    function play(on){playing=on;last=0;if(on&&time>=1)time=0;get('Play').textContent=playing?'Pause':'Play';video?.sync(time,playing,Number(get('Rate').value));if(!on)marks()}
    function seek(t){if(playing)play(false);time=Math.max(0,Math.min(1,t));draw();marks();video?.sync(time,false,1)}
    function mark(t){save();seek(t);const near=(doc.hit||[]).findIndex(q=>Math.abs(q-time)<.012);if(near>=0)doc.hit.splice(near,1);else doc.hit=[...(doc.hit||[]),time].sort((a,b)=>a-b);refresh();note(near>=0?'No blow there any more.':'The blow lands here: sound, spark and freeze follow it.')}
    function dock(on){root.classList.toggle('axRefOn',on);view?.focus(on?role():null);get('Vid').setAttribute('aria-pressed',String(on))}
    function close(){cancelAnimationFrame(frame);window.removeEventListener('keydown',keyboard,true);window.removeEventListener('pointerup',stopDrag,true);video?.dispose();view?.dispose();root.remove()}
    click('Close',close);
    try{
      view=axView(get('World'),record);for(const r of roles)view.set(r,chosen[r]);list();load(draft||copy(axCore.library.get('jab').json));
      video=axVideo(get('Ref'),mark,(keys,all)=>{
        save();play(false);const t=time;if(all){const o=part(role());if(o){o.tracks={};if(o.root)o.root=[]}doc.len=Math.max(50,Math.min(60000,all.len));doc.hit=all.hits.filter(h=>h>=0&&h<=1);if(role()==='attacker'&&Object.hasOwn(CLIPS,doc.name)){doc.name='From a video';get('For').value=''}}
        const channels=new Set(keys.map(k=>k[1])),target=part(role());
        if(target)for(const k of channels)target.tracks[k]=(target.tracks[k]||[]).filter(p=>p[0]<keys[0][0]||p[0]>keys[keys.length-1][0]);
        for(const[at,k,v]of keys){time=at;key(role(),k,v)}time=all?0:t;refresh();if(all)note('Press Play: the video and the monster run together. Then choose what it plays instead of, and press Use in fights.')
      },get('World'),()=>dock(true));
    }catch(e){close();toast('The studio could not open. '+e.message);console.error(e);return}
    note('Choose a movement to change it, or press Video to take one from a clip.');
    click('Vid',()=>dock(!root.classList.contains('axRefOn')));
    get('Find').oninput=()=>{list();const o=[...get('Clip').options].filter(o=>o.value);if(o.length===1){get('Clip').value=o[0].value;get('Clip').onchange()}};
    get('Role').onchange=()=>{refresh();if(root.classList.contains('axRefOn'))view.focus(role())};get('Species').onchange=()=>run(()=>{chosen[role()]=+get('Species').value;view.set(role(),chosen[role()]);draw()});
    get('Clip').onchange=()=>run(()=>{
      const n=get('Clip').value,models={};if(!n)return;if(n.startsWith('mine:')){const q=mine[n.slice(5)];load(copy(q.clip),q.for);return}
      try{for(const r of roles)if(chosen[r]>=0)models[r]=monModel(spawn(SP[chosen[r]],20,makeRng('ax')));load(n.startsWith('film:')?axBakeFilm(n.slice(5),models):copy(axCore.library.get(n)?.json||axBake(n,models.attacker?.userData.rig)))}finally{for(const m of Object.values(models))freeModel(m)}});
    get('Name').onchange=()=>{save();doc.name=get('Name').value.trim()||doc.name;refresh()};
    get('Len').onchange=()=>{save();doc.len=Math.max(50,Math.min(60000,+get('Len').value||doc.len));refresh()};
    get('Time').oninput=()=>seek(+get('Time').value);get('Channel').onchange=()=>{draw();marks()};get('Ghost').onchange=draw;get('Rate').onchange=()=>{if(playing)video?.sync(time,true,Number(get('Rate').value))};
    get('Value').onpointerdown=()=>{save();dragging=true};get('Value').oninput=()=>record(role(),chan(),+get('Value').value);
    click('Key',()=>{save();key(role(),chan(),+get('Value').value);refresh();note('Key set: '+WORD[chan()].toLowerCase()+'.')});
    function cut(){const o=part(role()),a=o?.tracks[chan()];if(!a||!a.length)return note('There is no key for this joint.');let i=0;a.forEach((k,j)=>{if(Math.abs(k[0]-time)<Math.abs(a[i][0]-time))i=j});if(Math.abs(a[i][0]-time)>.03)return note('Stand on a key first: click one of the blue marks.');save();a.splice(i,1);if(!a.length)delete o.tracks[chan()];refresh();note('Key gone.')}
    click('Cut',cut);
    click('Undo',()=>{if(history.length){doc=JSON.parse(history.pop());refresh();note('One step back.')}else note('Nothing to undo.')});
    click('Copy',()=>{clipboard=copy(poses[role()]);note('Pose copied. Go to another moment and paste it.')});
    click('Paste',()=>{if(!clipboard)return note('Copy a pose first.');save();for(const k of axCore.keys)if(k!=='face'&&(clipboard[k]||part(role())?.tracks[k]))key(role(),k,clipboard[k]);refresh()});
    click('Flip',()=>{save();const p=zeroPose(),c=compiled.roles.get(role())||compiled;axSample(c,time,p,{mirror:true});for(const k of axCore.keys)if(k!=='face'&&(p[k]||part(role())?.tracks[k]))key(role(),k,p[k]);refresh()});
    click('Play',()=>play(!playing));click('Hit',()=>mark(time));
    click('Apply',()=>{
      const j=copy(doc),to=get('For').value;if(j.roles?.attacker)Object.assign(j,{tracks:j.roles.attacker.tracks,root:j.roles.attacker.root});
      if(!to){get('For').focus();return note(Object.keys(j.roles||{}).length>1?'A whole scene can be changed and saved as a file. Fights cannot play a changed scene yet. To use one side of it, choose what it plays instead of.':'First choose what it plays instead of, under The clip.')}
      const name=j.name;for(const n of Object.keys(mine))if(n!==name&&mine[n].for===to)mine[n].for='';mine[name]={clip:j,for:to};swap({...copy(j),name:to});list();
      note(store()?`${name} now plays instead of ${to}, in this browser, until you take it out.`:`${name} plays instead of ${to} until you reload. This browser would not keep it: save it as a file.`);tools()});
    /* what can be done with a clip of your own */
    function tools(){get('Mine')?.remove();const n=doc.name;if(!mine[n])return;const box=el('div.axRow',{id:'axMine'},mine[n].for?el('button',{onclick:()=>run(()=>{const to=mine[n].for;mine[n].for='';back(to);store();list();tools();note('The old '+to+' is back in fights. Your clip is still in the list.')})},'Take out of fights'):null,el('button',{onclick:()=>run(()=>{const to=mine[n].for;delete mine[n];if(to)back(to);store();list();tools();note(n+' is deleted.')})},'Delete it'));get('Len').parentNode.after(box)}
    const reload=load;load=function(...a){reload(...a);tools()};tools();
    function out(name,text,type){
      const blob=new Blob([text],{type});/* the live page may only save through its own door */
      if(typeof dl!=='undefined'&&dl)return dl.save({filename:name,data:blob}).then(()=>note(name+' is saved.'),()=>note('Not saved.'));
      const url=URL.createObjectURL(blob),link=el('a',{href:url,download:name});link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);note(name+' is saved.')}
    click('Export',()=>out(doc.name.replace(/[^\p{L}0-9_-]+/gu,'_')+'.anim.json',JSON.stringify(doc),'application/json'));
    click('Py',()=>out('splicewild_blender.py',axBlenderScript(),'text/x-python'));
    async function read(file,map){
      if(!file)return;
      try{
        if(/\.(mp4|webm|mov)$/i.test(file.name)){dock(true);video.load(file);return}
        if(/\.json$/i.test(file.name)){let j;try{j=JSON.parse(await file.text())}catch(e){throw Error(file.name+' is not a clip.')}if(!j||j.v!==1||!j.tracks)throw Error(file.name+' is not a clip from this studio.');load(j);return}
        if(/\.blend$/i.test(file.name)){get('Rigs').open=true;throw Error('No browser can open a .blend. The script just below turns it into a clip: save it, run it in Blender, drop the result here. Or export FBX from Blender.')}
        if(!/\.(fbx|glb|smd)$/i.test(file.name))throw Error('The studio opens .anim.json, .fbx, .glb, .smd and video.');
        note('Reading '+file.name+'.');const result=await axReadModel(file,map);if(!root.isConnected)return;load(result.clip);
        const panel=get('Bones');panel.replaceChildren(el('p','Which bone is which. Change one and read it again.'));
        for(const k of axBoneSlots){const sel=el('select');for(const b of['',...result.bones])sel.add(new Option(b||'None',b));sel.value=result.map[k]||'';sel.onchange=()=>result.map[k]=sel.value;panel.append(el('label',k.replace(/([LR])$/,(m,s)=>s==='L'?' left':' right'),sel))}
        panel.append(el('button',{onclick:()=>{axSaveBoneMap(result.bones,result.map);read(file,result.map)}},'Read it again'));
        get('Rigs').open=result.warnings.length>0;note(file.name+' is open. '+result.warnings.join(' '));
      }catch(e){note(e.message)}}
    click('Import',()=>get('File').click());get('File').onchange=e=>{read(e.target.files[0]);e.target.value=''};
    let over=0;root.ondragenter=e=>{e.preventDefault();if(e.dataTransfer?.types?.includes('Files')){over++;root.classList.add('axDrop')}};root.ondragleave=()=>{if(--over<=0){over=0;root.classList.remove('axDrop')}};
    root.ondragover=e=>e.preventDefault();root.ondrop=e=>{e.preventDefault();over=0;root.classList.remove('axDrop');read(e.dataTransfer.files[0])};
    function keyboard(e){
      const t=e.composedPath()[0];if(t.getRootNode&&t.getRootNode()instanceof ShadowRoot&&e.key!=='Escape')return;
      e.stopImmediatePropagation();const typing=t.matches?.('input:not([type=range],[type=checkbox]),select');
      if(e.key==='Escape'){if(typing)t.blur();else if(root.classList.contains('axBare'))root.classList.remove('axBare');else close();return}
      if(typing)return;
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)play(!playing)}
      if(['ArrowLeft','ArrowRight'].includes(e.key)&&t.id!=='axValue'){e.preventDefault();seek(time+(e.key==='ArrowLeft'?-1:1)*1000/60/doc.len)}
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();run(cut)}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();get('Undo').click()}
      if(e.key.toLowerCase()==='f'&&!e.ctrlKey&&!e.metaKey)root.classList.toggle('axBare')}
    window.addEventListener('keydown',keyboard,true);window.addEventListener('pointerup',stopDrag,true);
    /* whatever is still held from opening this does not count */
    let buttons=65535;
    function tick(now){
      if(playing&&last){time+=Math.min(100,now-last)*Number(get('Rate').value)/doc.len;if(time>=1){if(get('Loop').checked){time%=1;video?.sync(time,true,Number(get('Rate').value))}else{time=1;play(false)}}draw()}
      last=now;const pad=PZ.pad&&PZ.now;
      if(pad){let next=0;for(const i of[0,1,2,14,15])if(pad[i])next|=1<<i;const down=next&~buttons;buttons=next;if(down&2){close();return}if(down&1)play(!playing);if(down&4)mark(time);if(down&16384)seek(time-.016);if(down&32768)seek(time+.016)}
      frame=requestAnimationFrame(tick)}
    frame=requestAnimationFrame(tick);get('Play').focus({preventScroll:true});
  }
})();
