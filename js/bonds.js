/* The people, and what they tell you when you come back often enough. Then the bottom of the stairs, where all of it is needed.
   The words are in lore.js. S.bond[id] is 1 plus the choice you made; S.verses holds the pieces of Linnet's lullaby you have heard. */
LOOKS.linnet=LOOKS.linnet||{shirt:'#fff0c4',skin:'#f3cfae',hair:'#d8b98a',hat:null,pants:'#8fa8d8',bag:'#ffd98a',long:1};
const BD_BARE={...TANSY,hat:null};
const bdLead=()=>S.party[0],bdPal=()=>S.party[1]||S.box[0]||null,
  bdTx=l=>[].concat(l).map(t=>String(t).replaceAll('{lead}',bdLead()?nameOf(bdLead()):'your monster').replaceAll('{pal}',bdPal()?nameOf(bdPal()):'the other one').replaceAll('{lost}',(S.made.lost||[]).length?S.made.lost[S.made.lost.length-1]:'the ones you fused').replaceAll('{hearts}',['no hearts','one heart','two hearts','three hearts','four hearts','five hearts'][bdLead()?heartsOf(bdLead()):0]));
/* a name in the script becomes a name and a face */
function bdWho(w){
  if(!w)return['',null];if(w==='mom')return[MOM,LOOKS.mom];if(w==='dad')return[DAD,LOOKS.dad];if(w==='tansy')return['Professor Tansy',bdStageOn&&bdStageOn.bare?BD_BARE:TANSY];if(w==='vale')return['Marrow Vale',LOOKS.lm_4];if(w==='you')return['You',HERO];
  if(w==='linnet')return['Linnet',dread()?null:LOOKS.linnet];if(w==='wren')return['Wren Thistle',LOOKS.wren];if(w==='lead')return bdLead()?[nameOf(bdLead()),bdLead()]:['',null];if(w==='pal')return bdPal()?[nameOf(bdPal()),bdPal()]:['',null];
  if(w==='first')return['The First One',bdStageOn?bdStageOn.firstC:null];if(RIVAL[w])return[RIVAL[w].n,LOOKS['rv_'+w]];return[w,LOOKS[w]||null];
}
async function bdPlay(steps,each){let i=0;for(const[w,l]of steps||[]){if(each)each(i,w);i++;if(!l||!l.length)continue;mode='talk';const[n,k]=bdWho(w);if(room)talkNpc=room.npcs.find(q=>q.n===n)||null;await say(n,bdTx(l),k)}}
/* the same script, as lines under a film */
const bdFlat=st=>(st||[]).flatMap(s=>{if(typeof s==='string')return bdTx(s);const[w,l]=s,n=bdWho(w)[0];return bdTx(l).map(t=>!w||w==='lead'||w==='pal'?t:`${n}: "${t.replace(/^"|"$/g,'')}"`)});

/* ---------- small scenes ---------- */
const bdPlace=()=>!room?'outside':room.b.role==='home'||room.b.role==='lab'?room.b.role:room.b.k==='stadium'||room.b.k==='league'?'stadium':'';
const bdReady=()=>S&&S.party.length&&!S.end&&!early()&&!(S.steps-(S.bondT??-99)<40);
const bdOpen=b=>!(S.bond||{})[b.id]&&ribN()>=(b.at||0)&&(b.who==='mom'?S.got.momHug:b.who==='dad'?S.got.dadCoins:b.who==='tansy'?S.got.labThanks:1);
const bdNext=f=>bdReady()?LORE.bonds.find(b=>bdOpen(b)&&f(b)):null;
async function bdScene(b){
  P.path=[];after=null;keys.clear();hold=null;S.bond=S.bond||{};S.bond[b.id]=1;S.bondT=S.steps;if(P.trail&&b.who==='lead')P.trail.cue=['look',900];
  const T=P.trail,cam=!room&&T&&b.who==='lead'&&(T.fx!==P.fx||T.fy!==P.fy);if(b.gives)music('lullaby');if(cam)sideCam(T.fx,T.fy);
  await bdPlay(b.steps);
  if(b.ask){mode='talk';const[w,l]=b.ask.q,[n,k]=bdWho(w),ok=b.ask.opts.map((_,i)=>i).filter(i=>(S.made.lost||[]).length||!b.ask.opts[i][0].includes('{lost}')),c=ok[await say(n,bdTx(l),k,ok.map(i=>bdTx(b.ask.opts[i][0])[0]))];S.bond[b.id]=1+c;await bdPlay(b.ask.opts[c][1])}
  if(b.gives){S.verses=S.verses||{};if(!S.verses[b.gives]){S.verses[b.gives]=1;snd('chime');toast(`You remember a verse of Linnet's lullaby. ${Object.keys(S.verses).length} of 5. It is in your bag.`,5200)}}
  if(b.who==='lead'&&bdLead()){addLove(bdLead(),12);bondFx(T&&!room?(T.fx+P.fx)/2:P.fx,T&&!room?(T.fy+P.fy)/2:P.fy,3)}
  if(b.gives)music('auto');if(cam)camBack();mode='world';hud();save(true);return true;
}
const bdTalk=async who=>{const b=bdNext(b=>b.who===who&&b.where!=='outside'&&(b.where==='any'||b.where===bdPlace()));return b?bdScene(b):false};
/* what they say the first time, once it is over */
async function bdAfter(who){const l=LORE.after&&LORE.after[who];if(S.end!=='hold'||!l||!l.length||(S.told||{})[who])return false;S.told={...S.told,[who]:1};await bdPlay([[who,l]]);mode='world';save();return true}
{const m=momTalk,d=dadTalk,l=labTalk,c=lobbyChat;
momTalk=async()=>await bdAfter('mom')||await bdTalk('mom')&&(healAll(),true)||m();dadTalk=async()=>await bdAfter('dad')||await bdTalk('dad')||d();labTalk=async()=>await bdAfter('tansy')||await bdTalk('tansy')||l();
lobbyChat=async(n,id,k)=>k[0]==='r'&&await bdTalk(k.slice(2))||c(n,id,k)}
/* js/eventdirector.js waits for a good moment here */let bdAuto=b=>bdScene(b);
/* coming through a door: whoever is not already standing in the room */
{const e=enterRoom;enterRoom=(b,at)=>{e(b,at);setTimeout(()=>{if(!room||room.b!==b||!isFree())return;const w=bdPlace();if(!w)return;if(b.k==='league'&&S.end==='hold'&&LORE.after.vale&&!(S.told||{}).vale){bdAfter('vale');return}const s=bdNext(q=>(q.where===w||q.where==='any'&&q.who==='lead')&&!room.npcs.some(n=>n.n===bdWho(q.who)[0]));if(s)bdAuto(s)},950)}}
/* and on a quiet stretch of road */
function bdOutside(){
  if(room||S.steps%9||S.omen||riding||sneaking||!isFree()||nab||roam.some(r=>Math.hypot(r.x-S.x,r.y-S.y)<5))return false;
  const b=bdNext(b=>b.where==='outside'||b.where==='any'&&(b.who==='lead'||RIVAL[b.who]));if(!b)return false;P.path=[];after=null;keys.clear();hold=null;mode='talk';setTimeout(()=>bdScene(b),260);return true;
}
/* the tab in the bag */
const songLines=v=>v?[el('b',{style:'display:block'},`${v.n}, from ${v.from}`),...v.t.flatMap(l=>[l,el('br')])]:'A verse you know by heart.';
function songTab(){
  const V=S.verses||{},T=LORE.verses||{},n=Object.keys(V).length,near=LORE.bonds.filter(b=>b.gives&&bdOpen(b)).slice(0,2),at={home:'at home',lab:'at the lab',stadium:'in a stadium',outside:'out on the road',any:'wherever you meet'};
  return[el('p.tiny',n<5?`${n} of 5 verses. People tell you the rest when they trust you.`:'All of it. She made it up for somebody who could not sleep.'),el('div.song',{style:'margin-top:14px'},[1,2,3,4,5].map(i=>V['verse'+i]?el('p',songLines(T['verse'+i])):el('p.gap','. . .'))),S.end?null:near.map(b=>el('p.tiny',`${b.who==='lead'?nameOf(bdLead()):bdWho(b.who)[0]} has something to tell you, ${at[b.where]||'somewhere'}.`))];
}

/* ---------- under the dome ---------- */
/* fade one actor. People share a material, so the first fade gives them their own */
function fadeOf(a,k){
  k=clamp01(k);const m=a.m.userData.mat;if(m){m.uniforms.uFade.value=Math.max(a.m.userData.base||0,k);if(a.m.userData.blade)a.m.userData.blade.visible=k<.5;if(a.g.children[1])a.g.children[1].visible=k<.6&&a.g.position.y<.1;return}
  if(!a.own){a.own=1;a.mats=[];a.m.traverse(o=>{if(o.isMesh&&o.material&&o.material.uniforms&&o.material.uniforms.uFade){const n=o.material.clone();for(const q in U)if(n.uniforms[q])n.uniforms[q]=U[q];n.uniforms.map=o.material.uniforms.map;o.material=n;a.mats.push(n)}})}
  for(const n of a.mats)n.uniforms.uFade.value=k;if(a.g.children[1])a.g.children[1].visible=k<.6;
}
let bdStageOn=null;
/* a film with no end: the shots change when the words do */
function bdStage(){
  const box=el('div',{id:'film'},el('i.fblack',{style:'opacity:0'}),el('u'),el('u'));box.classList.add('telling');document.body.append(box);
  const F={scene:new THREE.Scene(),cast:[],t:0,i:-1,b:-1,heart:1,end:1e9,calm:0,calmTo:0,cap:el('p'),black:box.firstChild,cam:new THREE.PerspectiveCamera(38,1.7,.05,90),shots:[],set(){},res(){}},c=firstOne(48)[2];F.firstC=c;
  F.scene.add(battleFloor('ember'),dome('ember'));
  F.me=actorOf(F,personModel(HERO,5));F.team=S.party.slice(0,3).map((k,i)=>{const a=actorOf(F,monModel(k),i*2);a.c=k;return a});F.big=actorOf(F,monModel(c),9);F.vale=actorOf(F,personModel(LOOKS.lm_4,4),2);F.tansy=actorOf(F,personModel(TANSY,6),4);F.linnet=actorOf(F,personModel(LOOKS.linnet,11),5);
  F.size=4.4;F.sizeTo=4.4;const nrm=(a,h)=>h/(a.m.userData.top||1);
  stand(F.me,0,0,PI);F.team.forEach((a,i)=>{stand(a,[-1.05,1.1,-2.1][i],[.35,.7,1.2][i],PI,nrm(a,1.25));a.free=1});stand(F.big,0,-4.2,0,nrm(F.big,4.4));stand(F.vale,2.5,1.1,PI+.6);F.vale.g.visible=!0;F.tansy.g.visible=F.linnet.g.visible=false;
  F.light=()=>{F.calm+=(F.calmTo-F.calm)*Math.min(1,F.dt*.8);F.size+=(F.sizeTo-F.size)*Math.min(1,F.dt*.9);F.big.m.scale.setScalar(nrm(F.big,F.size));F.big.m.userData.rig.rage=1-F.calm;const w=F.calm,m=(a,b)=>a.map((v,i)=>(v+(b[i]-v)*w)*1.25);filmMood(m([.1,.015,.025],[.5,.38,.3]),m([.17,.13,.22],[.5,.44,.46]),m([.95,.34,.24],[.9,.66,.4]),5+w*4,17+w*10);U.uDread.value=.6*(1-w)};
  F.cut=(s,sound)=>{/* everything sits a little high, clear of the words */const dn=(p,q)=>q&&[q[0],q[1]-Math.hypot(p[0]-q[0],p[2]-q[2])*(s.f||38)/38*.13,q[2]];F.shots.push({d:9,f:38,...s,q:dn(s.p,s.q),at:F.t+.001});if(sound)snd(sound)};
  F.close=()=>{film=null;bdStageOn=null;box.remove();for(const a of F.cast){F.scene.remove(a.g);if(a.m.userData.mat)freeModel(a.m);if(a.mats)a.mats.forEach(n=>n.dispose())}mode='world'};
  F.heart=1;F.cut({p:[3.2,.4,4.6],p2:[2.4,.4,3.8],q:[0,1.7,-3],r:7,r2:10,f:44});F.shots[0].at=0;film=F;bdStageOn=F;$('hud').hidden=true;$('sheet').hidden=true;mode='talk';$('toasts').replaceChildren();music('curse');return F;
}
const bdCam={
  low:{p:[2.8,.35,4.2],p2:[2.2,.4,3.6],q:[0,1.7,-3],r:8,r2:11,f:44},face:s=>({p:[.8,.35+s*.42,-2+s*.45],p2:[.55,.35+s*.44,-2.3+s*.42],q:[0,s*.62,-4.2],f:46,r:-6,r2:-2}),me:{p:[1.0,1.25,-1.6],p2:[.7,1.2,-1.35],q:[-.1,1,0],f:38,r:4,r2:0},wide:{p:[4.4,2.7,5],p2:[3.8,2.5,4.4],q:[0,1,-1.6],f:42},tansy:{p:[.5,1.25,-.5],p2:[.35,1.2,-.7],q:[-1.55,1.02,-1.6],f:32},pair:{p:[1.9,1.0,.2],p2:[1.5,1,-.1],q:[-1.0,.85,-2.3],f:36}};
/* it can only be finished. Returns 'bad' if you let it go, and nothing if you told it how it ends */
async function theTelling(vale){
  const L=LORE.finale||{},F=bdStage(),V=S.verses||{},nm=a=>nameOf(a.c),done=[];
  const rv=L.reveal&&L.reveal.length?L.reveal:[['',['It folds down over the hole. You have not killed it. It is not a thing that you can kill.','It is an idea. Somebody dreamed it, once, and somebody else bent it.']]];
  const enter=()=>{if(F.tansy.g.visible)return;stand(F.tansy,-1.55,-1.6,.55);snd('step')};
  await bdPlay(rv,(i,w)=>{if(w==='tansy')enter();F.cut(w==='tansy'?i%4?bdCam.tansy:bdCam.pair:w==='vale'?{p:[1.4,1.3,-.6],p2:[1.6,1.25,-.3],q:[2.5,1.05,1.1],f:34,r:-5}:[bdCam.low,bdCam.face(F.size),bdCam.me,bdCam.wide][i%4],i?null:'growl')});
  enter();F.tansy.g.visible=false;F.tansy=actorOf(F,personModel(BD_BARE,6),4);stand(F.tansy,-1.55,-1.6,.55);F.bare=1;F.cut(bdCam.tansy);
  await bdPlay(L.tansy&&L.tansy.length?L.tansy:[['tansy',['That is Linnet. That is my sister. I only wanted her back.']]],(i,w)=>F.cut(w==='tansy'?i%2?{...bdCam.tansy,p:[-.3,1.5,.1],p2:[-.5,1.4,-.2],f:36}:bdCam.tansy:w==='first'?bdCam.face(F.size):bdCam.pair));
  F.cut(bdCam.me);mode='talk';
  const k=await say('Marrow Vale',S.bad?['You let it go, the last time. I still hear it swallow.','Please. You know how it goes. You have been humming it.']:['I can stand on it again. I can. Do not look at my hands. It buys us a few more years.','Or you open your hands and we find out what it does. Or... you have been humming something. All the way up the stairs. It stopped to listen.'],LOOKS.lm_4,['Finish the story','Let it go']);
  if(k===1){F.close();return'bad'}
  /* three things to say. The verses you were given make the right one shine; without them you can still find your way */
  const tell=L.tell&&L.tell.length?L.tell:[{prompt:'It waits, with all of its faces.',opts:['Once there was a girl who could not sleep.','You are a monster.','Go away.'],right:0,after:[]}],def=[['verse1','verse2'],['verse3','verse4'],['verse5']];
  music('lullaby');
  for(const[i,q]of tell.entries()){
    const known=[].concat(q.verse||def[i]||[]).some(v=>V[v]),off=new Set();
    for(;;){
      F.cut(i%2?bdCam.pair:bdCam.face(F.size));mode='talk';const ix=q.opts.map((_,j)=>j).filter(j=>!off.has(j)),c=ix[await say('',bdTx(q.prompt),null,ix.map(j=>({t:bdTx(q.opts[j])[0],glow:known&&j===q.right})))];
      if(c===q.right)break;off.add(c);
      const a=F.team.filter(a=>!done.includes(a)).pop();F.cut({...bdCam.wide,shake:.14,r:-9},'rip');snd('growl');F.calmTo=Math.max(0,F.calmTo-.12);
      if(a&&done.length<F.team.length-1){done.push(a);a.m.userData.rig.low=1;a.m.userData.rig.wear('hurt');cry(a.c,'hurt');a.g.position.z-=.12;await bdPlay([['',[done.length>1?'It knows that is not how it goes. It pulls itself up again.':'No. That is not how it goes. It has been told that before, and it reaches for you.',`${nm(a)} gets there first. It takes the whole of it. It sits down, and it keeps looking at you, so that you will keep going.`]]])}
      else await bdPlay([['',[`It shakes its head, all of its heads. ${bdLead()?nameOf(bdLead()):'Your monster'} leans on your leg. Try again. It is still listening.`]]]);
    }
    F.calmTo=(i+1)/tell.length*.8;F.sizeTo=4.4-(i+1)/tell.length*2.6;F.big.m.userData.rig.wear('normal');F.cut(i%2?bdCam.face(F.sizeTo):bdCam.pair,'chime');await bdPlay(q.after)
  }
  /* it was only ever small */
  const R=L.release&&L.release.length?L.release:[['',['It gets smaller and smaller, until it is about the size of somebody who ought to be in bed.']],['tansy',['Goodnight, Linnet.']],['',['And it lets go.']]],n=R.length,first=R.findIndex(s=>s[0]==='linnet'),sw=first>=0?first:Math.floor(n*.4);F.heart=0;F.calmTo=1;let ghost=1,want=1,bigK=0;
  const lum=F.light;F.light=(s,u)=>{lum(s,u);if(bigK){bigK=Math.min(1,bigK+F.dt*.45);fadeOf(F.big,bigK);if(bigK>=1)F.big.g.visible=false}if(F.linnet.g.visible){ghost+=(want-ghost)*Math.min(1,F.dt*1.1);fadeOf(F.linnet,ghost)}};
  F.linnet.m.scale.setScalar(.72);
  await bdPlay(R,i=>{
    if(i>=sw&&!bigK){bigK=.01;snd('fade');stand(F.linnet,-.55,-2.7,-1.0,.72);fadeOf(F.linnet,1);want=.12;F.tansy.m.rotation.y=PI-.75}
    if(i===n-1){want=1.1;snd('fade');F.tansy.m.userData.rig.low=1}
    F.cut(i<sw?bdCam.face(F.size):i===n-1?bdCam.wide:i%2?bdCam.pair:{p:[.9,.95,-.9],p2:[.6,.92,-1.2],q:[-1.0,.8,-2.2],f:34})});
  await wait(isStill.matches?0:1400);healAll();F.close();music('auto');return'good';
}

/* ---------- the last stretch: something at the edge of the light ---------- */
let dwT=40,dwN=0,dw=null;const DW_LOOK={shirt:'#0b0910',skin:'#1d1417',hair:'#050407',hat:null,pants:'#08070b',bag:'#0b0910',long:1};
function dreadWatch(t,dt,px,pz){
  if(S.end||!(isBrutal()||ribN()>=7)||!isFree()||snapM||isStill.matches){dw=null;return}
  const fx=-Math.sin(VW.yaw),fz=-Math.cos(VW.yaw);
  if(!dw){
    if((dwT-=dt)>0)return;dwT=(isBrutal()?70:110)+Math.random()*80;
    /* sometimes it is only your own monster, which has seen it and you have not */
    if(Math.random()<.3&&P.trail&&S.party[0]){P.trail.cue=['startle',1500];cry(S.party[0],'hurt');snd('whisper');return}
    for(let i=0;i<14;i++){const a=(i%2?1:-1)*(.16+Math.random()*.2),d=11+Math.random()*3,x=px+(fx*Math.cos(a)-fz*Math.sin(a))*d,z=pz+(fz*Math.cos(a)+fx*Math.sin(a))*d,X=Math.floor(x),Y=Math.floor(z);if(solidAt(X,Y)||!(W.dist[W.I(X,Y)]>=0)||Math.abs(heightAt(x,z)-heightAt(px,pz))>1.6||roofAt((x+px)/2,(z+pz)/2)>-90)continue;dw={x,z,t:0,k:'dwatch'+(++dwN)};snd('whisper');break}
    if(!dw){dwT=9;return}
  }
  dw.t+=dt;const dx=dw.x-px,dz=dw.z-pz,d=Math.hypot(dx,dz),see=(dx*fx+dz*fz)/d;
  if(dw.t>9||d<7.5||see<.72){if(d<7.5)snd('joint');dw=null;return}
  const e=ent(dw.k,()=>personModel(DW_LOOK,7),dw.x,dw.z,Math.atan2(-dx,-dz),t,0,{shadow:.7,person:1});e.m.scale.set(.86,1.95,.86);
}
