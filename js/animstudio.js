// The animation studio. The game save never owns a video or a clip: clips of your own live in this browser and in files.
(()=>{
  const KEEP='splicewild-anims',copy=x=>JSON.parse(JSON.stringify(x)),roles=['attacker','target','helper'];
  const ROLE={attacker:'The one who acts',target:'The one opposite',helper:'A third one'};
  const WORD={rx:'Body: lean forward or back',ry:'Body: turn',rz:'Body: tip to a side',x:'Body: move sideways',y:'Body: up',z:'Body: forward',s:'Body: squash and stretch',long:'Body: long and thin',hip:'Hips: sway',
    hx:'Head: nod',hy:'Head: turn',hz:'Head: tilt',jaw:'Jaw: open',tail:'Tail: swing',wing:'Wings',aR:'Right arm: forward or back',aL:'Left arm: forward or back',oR:'Right arm: out to the side',oL:'Left arm: out to the side',eR:'Right elbow: bend',eL:'Left elbow: bend',
    lA:'Right leg: forward or back',lB:'Left leg: forward or back',oA:'Right leg: out to the side',oB:'Left leg: out to the side',kA:'Right knee: bend',kB:'Left knee: bend'};
  /* a bend does nothing until its joint is told to listen */
  const WAKE={eR:'eW',eL:'eW',kA:'kW',kB:'kW'};
  let mine={},draft=null;
  const store=()=>{try{localStorage.setItem(KEEP,JSON.stringify(mine));return true}catch(e){return false}};
  /* what a clip is for is in the clip. An older note beside it is moved in */
  const old=q=>{if(q.clip&&!q.clip.use&&q.for){q.clip.use={kind:'move',for:q.for,who:null};q.on=1}delete q.for;return q};
  const put=(n,on)=>{if(on===false){auDrop('mine:'+n);return}if(mine[n].on)auPut({...copy(mine[n].clip),name:n},'mine')};
  try{mine=JSON.parse(localStorage.getItem(KEEP)||'{}')||{}}catch(e){mine={}}
  for(const n of Object.keys(mine))try{old(mine[n]);axCompile(mine[n].clip);put(n)}catch(e){console.warn('Clip left out: '+n,e.message);delete mine[n]}
  const same=(a,b)=>JSON.stringify([a.kind,a.for||a.of||a.n,a.who||null])===JSON.stringify([b.kind,b.for||b.of||b.n,b.who||null]);
  const whoSay=w=>!w?'everybody':w.sp!==undefined?(SP[w.sp]?SP[w.sp].nm.join(''):'one monster'):'the '+w.body+' body';
  const useSay=u=>u.kind==='move'?'in place of '+u.for:u.kind==='scene'?'in place of the scene '+u.of:(u.old?'as ':'as the new attack ')+u.n;

  const options=settingsPanel;
  settingsPanel=function(...args){const r=options.apply(this,args);$('pbody').prepend(el('button',{id:'axLaunch',onclick:open},'Animation studio'));return r};

  function open(){
    if(document.getElementById('axStudio')||!SP)return;
    const root=el('section',{id:'axStudio',role:'dialog','aria-label':'Animation studio'});
    root.innerHTML=`<header><strong>Animation studio</strong><button id="axVid" aria-pressed="false">Video</button>
      <input id="axFind" type="search" placeholder="Find a movement" aria-label="Find a movement"><select id="axClip" aria-label="Movement"></select>
      <button id="axImport">Open a file</button><input id="axFile" type="file" hidden accept=".json,.fbx,.glb,.smd,.blend,${AXC_OK}" multiple>
      <button id="axExport">Save as a file</button><button id="axApply">Use in fights</button><button id="axClose">Close</button></header>
      <div id="axRef"></div><div id="axWorld"><nav id="axCam" aria-label="Camera">${[['front','Front','1'],['right','Right','2'],['back','Back','3'],['left','Left','4'],['above','Above','5']].map(([k,n,q])=>`<button data-cam="${k}" title="${n} (${q})">${n}</button>`).join('')}<button data-cam="close" aria-pressed="false" title="Go close to the one you are posing (C)">Close-up</button><button data-cam="in" title="Closer (+)" aria-label="Closer">+</button><button data-cam="out" title="Further (-)" aria-label="Further">-</button><button data-cam="rest" title="Back to where it was (0)">Reset</button></nav><p id="axPad" hidden></p></div>
      <aside><output id="axNote" role="status"></output>
      <h4>Who</h4><select id="axRole" aria-label="Role"></select><select id="axSpecies" aria-label="Monster"></select>
      <h4>The clip</h4><label>Name<input id="axName" maxlength="96"></label>
      <label>Length in milliseconds<input type="number" min="50" max="60000" id="axLen"></label>
      <h4>In fights</h4><label>What it is<select id="axKind"><option value="move">A movement, in place of another</option><option value="attack">An attack</option><option value="scene">A scene, in place of the old one</option></select></label>
      <label data-k="move">Plays instead of<select id="axFor"></select></label>
      <p data-k="scene" id="axOf"></p>
      <label data-k="attack">Which attack<select id="axOld"></select></label>
      <div data-k="new" class="axNew"><label>Its name<input id="axAtk" maxlength="40"></label><label>Type<select id="axType"></select></label><label>Power<input id="axPow" type="number" min="20" max="120" value="60"></label><label>Hits, out of 100<input id="axAcc" type="number" min="50" max="100" value="95"></label><label>And also<select id="axFx"></select></label></div>
      <label data-k="attack" id="axStyleL">How it reaches<select id="axStyle"></select></label>
      <label>For whom<select id="axWho"><option value="">Everybody</option><option value="sp"></option><option value="body"></option></select></label>
      <button id="axChip" data-k="new">Get it as a move chip</button>
      <h4>Pose at this moment</h4><select id="axChannel" aria-label="Joint"></select><input type="range" min="-3.2" max="3.2" step=".01" id="axValue" aria-label="Value">
      <div class="axRow"><button id="axKey">Set key</button><button id="axCut">Delete key</button><button id="axUndo">Undo</button></div>
      <div class="axRow"><button id="axCopy">Copy pose</button><button id="axPaste">Paste</button><button id="axFlip">Mirror</button></div>
      <label class="axTick"><input type="checkbox" id="axGhost"> Show where it was a moment ago</label>
      <details id="axRigs"><summary>From Blender and other programs</summary>FBX, GLB and SMD (Source Filmmaker) open straight away. For a .blend: save this script, open your scene in Blender, go to Scripting, open the script there and press Run. It leaves a .anim.json next to your .blend. Drop that here.<button id="axPy">Save the Blender script</button><div id="axBones"></div></details>
      <details><summary>Keys and mouse</summary>Drag a dot on the monster to pose it. Drag the background to look round, drag with the right button (or with Shift) to slide, wheel to come closer, double click to go back. W A S D turns the camera too, + and - zoom, 1 to 5 are the views, C goes close to one of them, 0 goes back. Space plays, left and right step a frame, Delete removes a key, Ctrl+Z goes back, F hides everything else.</details>
      <details><summary>Controller</summary>Right stick looks round, left stick slides, the triggers zoom. The shoulder buttons go through the views, Y goes close to one of them, press the right stick to go back. A plays, X marks the blow, B closes. The cross: left and right step a frame, up and down change who you pose.</details></aside>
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
    const moves=Object.keys(CLIPS).sort((a,b)=>a.localeCompare(b));
    for(const[k,v]of Object.entries(AU_STYLES))get('Style').add(new Option(v[1],k));for(const k of Object.keys(TYPES))get('Type').add(new Option(k,k));get('Fx').add(new Option('Nothing more',''));for(const k of Object.keys(AU_FX))if(FX[k])get('Fx').add(new Option((FX[k].say||FX[k].n||k)+(AU_FX[k]>1?' '+AU_FX[k]+'%':''),k));
    get('Old').add(new Option('A new one',''));for(const m of[...BASE_MOVES,...SIG_MOVES].filter(m=>m.p>0).sort((a,b)=>a.n.localeCompare(b.n)))get('Old').add(new Option(m.n,m.n));
    let doc,compiled,time=0,playing=false,last=0,frame,clipboard,view,video,dragging=false;
    const role=()=>get('Role').value,part=r=>doc.roles?.[r]||(r==='attacker'?doc:null),chan=()=>get('Channel').value;
    const save=()=>{if(history.length>=40)history.shift();history.push(JSON.stringify(doc))};
    function list(){/* your own first, then what fits the search */
      const q=get('Find').value.trim().toLowerCase(),sel=get('Clip'),fit=n=>!q||n.toLowerCase().includes(q);sel.replaceChildren();
      const group=(t,a)=>{if(!a.length)return;const g=el('optgroup',{label:t});for(const[v,n]of a)g.append(new Option(n,v));sel.append(g)};
      group('Yours',Object.keys(mine).filter(fit).map(n=>['mine:'+n,n+(mine[n].on?'  ('+useSay(mine[n].clip.use)+', '+whoSay(mine[n].clip.use.who)+')':'')]));group('Movements',moves.filter(fit).map(n=>[n,n]));
      group('Whole scenes for two',axFilmNames().map(n=>['film:'+n,(STUNTS[n].name?STUNTS[n].name.toLowerCase()+'  ·  ':'')+n]).filter(a=>fit(a[1])));
      sel.prepend(new Option(sel.options.length?'Choose a movement':'Nothing by that name',''));sel.value=''}
    function marks(){
      const box=get('Keys');box.replaceChildren();const add=(t,c,f,say)=>{const b=el('button',{class:c,title:say,'aria-label':say,onclick:f});b.style.left=t*100+'%';box.append(b)};
      for(const t of doc.hit||[])add(t,'hit',()=>seek(t),'A blow lands');const a=part(role())?.tracks?.[chan()];if(a)for(const k of a.length>90?a.filter((_,i)=>i%Math.ceil(a.length/90)===0):a)add(k[0],Math.abs(k[0]-time)<.002?'on':'',()=>seek(k[0]),'Key at '+Math.round(k[0]*doc.len)+' ms')}
    function refresh(){compiled=axCompile(doc);draft=doc;get('Name').value=doc.name;get('Len').value=doc.len;get('Species').value=chosen[role()];draw();marks()}
    function draw(){
      for(const r of roles){const c=compiled.roles.get(r)||(r==='attacker'?compiled:null);Object.assign(poses[r],zero);Object.assign(ghosts[r],zero);if(c){axSample(c,time,poses[r]);if(get('Ghost').checked)axSample(c,Math.max(0,time-90/doc.len),ghosts[r])}}
      view.draw(poses,get('Ghost').checked?ghosts:null);get('Value').value=poses[role()][chan()];get('Time').value=time;get('Clock').textContent=Math.round(time*doc.len)+' / '+Math.round(doc.len)+' ms'}
    /* what this clip is for: the part of the panel between the clip and the pose */
    function targets(){/* what this monster really uses comes first */
      const s=get('For'),was=s.value,{body,uses}=auUses(chosen.attacker),nm=whoSay({sp:chosen.attacker});s.replaceChildren(new Option('Nothing yet',''));const a=el('optgroup',{label:nm+' uses'}),b=el('optgroup',{label:'All movements'});for(const[n,w]of uses)a.append(new Option(n+'  ·  '+w,n));for(const n of moves)b.append(new Option(n,n));s.append(a,b);s.value=was;
      const w=get('Who').options;w[1].textContent='Only '+nm;w[2].textContent='Every monster with this body ('+body+')';get('Who').dataset.body=body}
    function fields(){const k=get('Kind').value,fresh=k==='attack'&&!get('Old').value;for(const e of root.querySelectorAll('[data-k]')){const q=e.dataset.k;e.hidden=q==='new'?!fresh:q!==k}get('StyleL').hidden=k!=='attack'||!!doc.roles?.target;[...get('Kind').options].find(o=>o.value==='scene').disabled=!doc.scene;get('Of').textContent=doc.scene?'It takes the place of '+doc.scene.of+', wherever fights use that.':''}
    function useOf(){const k=get('Kind').value,w=get('Who').value,who=!w?null:w==='sp'?{sp:chosen.attacker}:{body:get('Who').dataset.body};
      if(k==='move')return get('For').value?{kind:k,for:get('For').value,who}:null;if(k==='scene')return doc.scene?{kind:k,of:doc.scene.of,who}:null;
      const o=get('Old').value,n=o||get('Atk').value.trim();if(!n)return null;return auClean({kind:k,n,t:get('Type').value,p:get('Pow').value,acc:get('Acc').value,style:get('Style').value,fx:get('Fx').value,who})}
    function showUse(u,target){
      if(u?.who?.sp!==undefined&&u.who.sp!==chosen.attacker){chosen.attacker=u.who.sp;view.set('attacker',u.who.sp)}targets();
      get('Kind').value=u?.kind||(doc.scene&&!target?'scene':'move');get('For').value=u?.for||(Object.hasOwn(CLIPS,target||doc.name)?target||doc.name:'');get('Who').value=!u?.who?'':u.who.sp!==undefined?'sp':'body';if(u?.who?.body){get('Who').dataset.body=u.who.body;get('Who').options[2].textContent='Every monster with this body ('+u.who.body+')'}
      const a=u?.kind==='attack'?u:null;get('Old').value=a&&auKnown(a.n)?a.n:'';get('Atk').value=a&&!auKnown(a.n)?a.n:'';get('Type').value=a?.t||'Normie';get('Pow').value=a?.p??60;get('Acc').value=a?.acc??95;get('Style').value=a?.style||'close';get('Fx').value=a?.fx||'';fields()}
    let load=function(j,target=''){axCompile(j);if(doc)save();doc=j;time=0;showUse(j.use,target);refresh();note(j.name+' is open.')}
    function key(r,k,v){
      if(!part(r)){doc.roles??={};doc.roles[r]={v:1,name:r,len:doc.len,tracks:{}}}
      const T=part(r).tracks;if(WAKE[k]&&!T[WAKE[k]])T[WAKE[k]]=[[0,1]];const a=T[k]??=[],i=a.findIndex(x=>Math.abs(x[0]-time)<.0005);if(i>=0)a[i][1]=v;else{a.push([time,v]);a.sort((x,y)=>x[0]-y[0])}}
    function record(r,k,v){if(!dragging){save();dragging=true}get('Role').value=r;if([...get('Channel').options].some(o=>o.value===k))get('Channel').value=k;key(r,k,v);refresh()}
    const stopDrag=()=>{dragging=false},run=f=>{try{f()}catch(e){note(e.message)}},click=(id,f)=>get(id).onclick=()=>run(f);
    function play(on){playing=on;last=0;if(on&&time>=1)time=0;get('Play').textContent=playing?'Pause':'Play';video?.sync(time,playing,Number(get('Rate').value));if(!on)marks()}
    function seek(t){if(playing)play(false);time=Math.max(0,Math.min(1,t));draw();marks();video?.sync(time,false,1)}
    function mark(t){save();seek(t);const near=(doc.hit||[]).findIndex(q=>Math.abs(q-time)<.012);if(near>=0)doc.hit.splice(near,1);else doc.hit=[...(doc.hit||[]),time].sort((a,b)=>a-b);refresh();note(near>=0?'No blow there any more.':'The blow lands here: sound, spark and freeze follow it.')}
    function dock(on){root.classList.toggle('axRefOn',on);view?.focus(on?role():null);get('Vid').setAttribute('aria-pressed',String(on))}
    function close(){cancelAnimationFrame(frame);window.removeEventListener('keydown',keyboard,true);window.removeEventListener('pointerup',stopDrag,true);window.removeEventListener('keyup',keyUp,true);window.removeEventListener('blur',drop);video?.dispose();view?.dispose();root.remove()}
    click('Close',close);
    try{
      view=axView(get('World'),record);root.axV=view;/* for the tests */for(const r of roles)view.set(r,chosen[r]);list();load(draft||copy(axCore.library.get('jab').json));
      video=axVideo(get('Ref'),mark,(keys,all)=>{
        save();play(false);const t=time;if(all){const o=part(role());if(o){o.tracks={};if(o.root)o.root=[]}doc.len=Math.max(50,Math.min(60000,all.len));doc.hit=all.hits.filter(h=>h>=0&&h<=1);if(role()==='attacker'&&(Object.hasOwn(CLIPS,doc.name)||doc.scene)){doc.name='From a video';delete doc.scene;delete doc.use;get('Kind').value='move';get('For').value='';fields()}}
        const channels=new Set(keys.map(k=>k[1])),target=part(role());
        if(target)for(const k of channels)target.tracks[k]=(target.tracks[k]||[]).filter(p=>p[0]<keys[0][0]||p[0]>keys[keys.length-1][0]);
        for(const[at,k,v]of keys){time=at;key(role(),k,v)}time=all?0:t;refresh();if(all)note('Press Play: the video and the monster run together. Then choose what it is under In fights, and press Use in fights.')
      },get('World'),()=>dock(true));
    }catch(e){close();toast('The studio could not open. '+e.message);console.error(e);return}
    note('Choose a movement to change it, or press Video to take one from a clip.');
    click('Vid',()=>dock(!root.classList.contains('axRefOn')));
    get('Find').oninput=()=>{list();const o=[...get('Clip').options].filter(o=>o.value);if(o.length===1){get('Clip').value=o[0].value;get('Clip').onchange()}};
    get('Role').onchange=()=>{refresh();if(root.classList.contains('axRefOn'))view.focus(role());else if(view.eye)view.closeTo(role())};get('Species').onchange=()=>run(()=>{if(role()==='attacker'&&+get('Species').value<0){get('Species').value=chosen.attacker;return note('Somebody has to do it.')}chosen[role()]=+get('Species').value;view.set(role(),chosen[role()]);if(role()==='attacker')targets();draw()});
    get('Clip').onchange=()=>run(()=>{
      const n=get('Clip').value,models={};if(!n)return;if(n.startsWith('mine:')){const q=mine[n.slice(5)];load({...copy(q.clip),name:n.slice(5)});return}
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
    get('Kind').onchange=fields;get('Old').onchange=fields;
    click('Apply',()=>apply());
    function apply(){
      const u=useOf();if(!u){const k=get('Kind').value;get(k==='attack'?'Atk':'For').focus();note(k==='attack'?'Give the attack a name first.':'First choose what it plays instead of, under In fights.');return false}
      let j={...copy(doc),use:u};/* one side of a scene can stand in for a movement */
      if(u.kind==='move'&&j.roles?.attacker){Object.assign(j,{tracks:j.roles.attacker.tracks,root:j.roles.attacker.root});delete j.roles;delete j.scene}
      /* two clips for two monsters are two clips */
      let name=j.name;if((Object.hasOwn(CLIPS,name)||Object.hasOwn(STUNTS,name))&&(u.who||u.kind==='attack'))name=u.kind==='attack'?u.n:name+', '+whoSay(u.who);if(mine[name]&&mine[name].clip.use&&!same(mine[name].clip.use,u)&&doc.use&&!same(mine[name].clip.use,doc.use)){let i=2;while(mine[name+' '+i])i++;name+=' '+i}j.name=name;
      auPut(copy(j),'mine');for(const n of Object.keys(mine))if(n!==name&&mine[n].on&&same(mine[n].clip.use,u)){mine[n].on=0;put(n,false)}
      mine[name]={clip:j,on:1};doc.name=name;doc.use=u;refresh();list();
      note(store()?`${name} plays ${useSay(u)}, for ${whoSay(u.who)}, in this browser, until you take it out.`:`${name} plays ${useSay(u)} until you reload. This browser would not keep it: save it as a file.`);tools();return true}
    click('Chip',()=>{if(!apply())return;const m=auMove(doc.use),i=S.chips.findIndex(c=>c.n===m.n);if(i>=0)S.chips.splice(i,1);S.chips.push(chipOf(m));globalThis.save();note(m.n+' is in your bag, under move chips. Teach it to a monster there. It costs '+m.c+'.')});
    /* what can be done with a clip of your own */
    function tools(){get('Mine')?.remove();const n=doc.name;if(!mine[n])return;const box=el('div.axRow',{id:'axMine'},mine[n].on?el('button',{onclick:()=>run(()=>{mine[n].on=0;put(n,false);store();list();tools();note('The old one is back in fights. Your clip is still in the list.')})},'Take out of fights'):null,el('button',{onclick:()=>run(()=>{put(n,false);delete mine[n];store();list();tools();note(n+' is deleted.')})},'Delete it'));get('Who').parentNode.after(box)}
    const reload=load;load=function(...a){reload(...a);tools()};tools();
    function out(name,text,type){
      const blob=new Blob([text],{type});/* the live page may only save through its own door */
      if(typeof dl!=='undefined'&&dl)return dl.save({filename:name,data:blob}).then(()=>note(name+' is saved.'),()=>note('Not saved.'));
      const url=URL.createObjectURL(blob),link=el('a',{href:url,download:name});link.click();setTimeout(()=>URL.revokeObjectURL(url),3000);note(name+' is saved.')}
    click('Export',()=>out(doc.name.replace(/[^\p{L}0-9_-]+/gu,'_')+'.anim.json',(()=>{const u=useOf(),j=copy(doc);if(u)j.use=u;else delete j.use;return JSON.stringify(j)})(),'application/json'));
    click('Py',()=>out('splicewild_blender.py',axBlenderScript(),'text/x-python'));
    async function read(file,map,more){
      if(!file)return;
      try{
        if(/\.(mp4|m4v|webm|mov|mkv|avi|ogv|3gp|gif|webp|a?png|avif|jpe?g|bmp)$/i.test(file.name)||/^(video|image)\//.test(file.type)){dock(true);video.load(more&&more.length>1?more:file);return}
        if(/\.json$/i.test(file.name)){let j;try{j=JSON.parse(await file.text())}catch(e){throw Error(file.name+' is not a clip.')}if(!j||j.v!==1||!j.tracks)throw Error(file.name+' is not a clip from this studio.');load(j);return}
        if(/\.blend$/i.test(file.name)){get('Rigs').open=true;throw Error('No browser can open a .blend. The script just below turns it into a clip: save it, run it in Blender, drop the result here. Or export FBX from Blender.')}
        if(!/\.(fbx|glb|smd)$/i.test(file.name))throw Error('The studio opens .anim.json, .fbx, .glb, .smd and video.');
        note('Reading '+file.name+'.');const result=await axReadModel(file,map);if(!root.isConnected)return;load(result.clip);
        const panel=get('Bones');panel.replaceChildren(el('p','Which bone is which. Change one and read it again.'));
        for(const k of axBoneSlots){const sel=el('select');for(const b of['',...result.bones])sel.add(new Option(b||'None',b));sel.value=result.map[k]||'';sel.onchange=()=>result.map[k]=sel.value;panel.append(el('label',k.replace(/([LR])$/,(m,s)=>s==='L'?' left':' right'),sel))}
        panel.append(el('button',{onclick:()=>{axSaveBoneMap(result.bones,result.map);read(file,result.map)}},'Read it again'));
        get('Rigs').open=result.warnings.length>0;note(file.name+' is open. '+result.warnings.join(' '));
      }catch(e){note(e.message)}}
    click('Import',()=>get('File').click());get('File').onchange=e=>{read(e.target.files[0],null,[...e.target.files]);e.target.value=''};
    let over=0;root.ondragenter=e=>{e.preventDefault();if(e.dataTransfer?.types?.includes('Files')){over++;root.classList.add('axDrop')}};root.ondragleave=()=>{if(--over<=0){over=0;root.classList.remove('axDrop')}};
    root.ondragover=e=>e.preventDefault();root.ondrop=e=>{e.preventDefault();over=0;root.classList.remove('axDrop');read(e.dataTransfer.files[0],null,[...e.dataTransfer.files])};
    /* a picture or a film out of the clipboard */
    const paste=e=>{if(!root.isConnected)return removeEventListener('paste',paste);const L=[...e.clipboardData?.files||[]];if(L.length){e.preventDefault();read(L[0],null,L)}};addEventListener('paste',paste);
    function keyboard(e){
      const t=e.composedPath()[0];if(t.getRootNode&&t.getRootNode()instanceof ShadowRoot&&e.key!=='Escape')return;
      e.stopImmediatePropagation();const typing=t.matches?.('input:not([type=range],[type=checkbox]),select');
      if(e.key==='Escape'){if(typing)t.blur();else if(root.classList.contains('axBare'))root.classList.remove('axBare');else close();return}
      if(typing)return;
      if(!e.ctrlKey&&!e.metaKey&&!e.altKey){if(/^(Key[WASD]|Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code)){e.preventDefault();held.add(e.code);return}
        const n=/^(?:Digit|Numpad)([0-5])$/.exec(e.code);if(n){camTo(n[1]==='0'?'rest':VIEWS[n[1]-1]);return}if(e.code==='KeyC'){camTo('close');return}}
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)play(!playing)}
      if(['ArrowLeft','ArrowRight'].includes(e.key)&&t.id!=='axValue'){e.preventDefault();seek(time+(e.key==='ArrowLeft'?-1:1)*1000/60/doc.len)}
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();run(cut)}
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();get('Undo').click()}
      if(e.key.toLowerCase()==='f'&&!e.ctrlKey&&!e.metaKey)root.classList.toggle('axBare')}
    /* ---------- the camera: buttons, held keys, sticks ---------- */
    const VIEWS=['front','right','back','left','above'],held=new Set();let at=0,camLast=0;
    const camTo=k=>{if(!view)return;if(k==='close'){view.closeTo(view.eye?null:role());get('Cam').querySelector('[data-cam=close]').setAttribute('aria-pressed',String(!!view.eye));return}
      if(k==='in'||k==='out'){view.want.near*=k==='in'?.8:1.25;return}if(k==='rest'&&view.eye&&!root.classList.contains('axRefOn'))camTo('close');if(VIEWS.includes(k))at=VIEWS.indexOf(k);if(k==='rest')at=0;view.stand(k)};
    for(const b of get('Cam').querySelectorAll('button'))b.onclick=()=>camTo(b.dataset.cam);
    const keyUp=e=>held.delete(e.code),drop=()=>held.clear();window.addEventListener('keyup',keyUp,true);window.addEventListener('blur',drop);
    function camera(now){
      if(!view)return;const dt=Math.min(.12,(now-camLast)/1000||.016);camLast=now;const h=(a,b)=>(held.has(a)?1:0)-(held.has(b)?1:0),o={turn:h('KeyD','KeyA'),tilt:h('KeyW','KeyS'),zoom:(held.has('Equal')||held.has('NumpadAdd')?1:0)-(held.has('Minus')||held.has('NumpadSubtract')?1:0),x:0,y:0};
      /* a controller that has stopped talking to us does not go on turning the camera */
      const live=PZ.pad&&now-PZ.last<120;if(live){const c=v=>v*Math.abs(v)**.7,a=PZ.ax,b=pzRead(PZ.pad).b;o.turn+=c(a[2]);o.tilt+=c(a[3])*(GP.inv?-1:1);o.x+=c(a[0]);o.y-=c(a[1]);o.zoom+=c((b[7]||0)-(b[6]||0))}
      const p=get('Pad');if(p.hidden!==!live){p.hidden=!live;if(live)p.textContent=`Right stick: look   Left stick: slide   ${pzLabel(6)} ${pzLabel(7)}: zoom   ${pzLabel(4)} ${pzLabel(5)}: views   ${pzLabel(3)}: close-up   ${pzLabel(0)}: play`}
      if(o.turn||o.tilt||o.zoom||o.x||o.y)view.steer(o,dt);view.glide(now)}
    window.addEventListener('keydown',keyboard,true);window.addEventListener('pointerup',stopDrag,true);
    /* whatever is still held from opening this does not count */
    let buttons=65535;
    function tick(now){
      if(playing&&last){time+=Math.min(100,now-last)*Number(get('Rate').value)/doc.len;if(time>=1){if(get('Loop').checked){time%=1;video?.sync(time,true,Number(get('Rate').value))}else{time=1;play(false)}}draw()}
      last=now;const pad=PZ.pad&&PZ.now;
      if(pad){let next=0;for(const i of[0,1,2,3,4,5,11,12,13,14,15])if(pad[i])next|=1<<i;const down=next&~buttons;buttons=next;if(down&2){close();return}if(down&1)play(!playing);if(down&4)mark(time);if(down&16384)seek(time-.016);if(down&32768)seek(time+.016);
        if(down&8)camTo('close');if(down&2048)camTo('rest');if(down&48)camTo(VIEWS[(at+(down&16?4:1))%5]);
        if(down&12288){const R=get('Role'),L=[...R.options].filter(q=>chosen[q.value]>=0),i=L.findIndex(q=>q.value===R.value);R.value=L[(i+(down&4096?L.length-1:1))%L.length].value;R.onchange();note('You are posing: '+R.selectedOptions[0].textContent+'.')}}
      camera(now);
      frame=requestAnimationFrame(tick)}
    frame=requestAnimationFrame(tick);get('Play').focus({preventScroll:true});
  }
})();
