/* The night before. Professor Tansy fills in a form about somebody she has never met: you. Prefix nf.
   Two short films in her real lab, with the character creator between them (ccOpen, by Codex). Without a creator the film still plays.
   opening() is wrapped, so Continue and SKIP_INTRO never come here. Whoever is in the shed is the one that jumps at you in the morning (story.js, ambush). */
const nfMate=()=>{const L=SP.filter(s=>s.rar===0&&!s.queen);return L.find(s=>s.ph.torso==='biped'&&s.ph.head==='rodent')||L.find(s=>s.ph.torso==='biped')||L[0]};
/* the form: a sheet of paper with three lines and an empty square. Later the square has you in it */
function nfPaper(who){
  const c=document.createElement('canvas');c.width=128;c.height=160;const g=c.getContext('2d');g.fillStyle='#e9dfc4';g.fillRect(0,0,128,160);g.fillStyle='#5b3f8f';g.fillRect(8,8,112,13);g.fillStyle='#e9dfc4';g.font='bold 10px monospace';g.textAlign='center';g.fillText('NEW ASSISTANT',64,18);
  g.strokeStyle='#4a3a30';g.lineWidth=2;g.strokeRect(31,29,66,66);g.fillStyle='#f6efdc';g.fillRect(32,30,64,64);
  if(who){const s=personSnap(who);if(s)g.drawImage(s,32,30,64,64)}
  g.fillStyle='#4a3a30';g.font='9px monospace';g.textAlign='left';['Name','Alive','Bitten'].forEach((t,i)=>{g.fillText(t,10,112+i*17);g.fillRect(48,113+i*17,70,1)});
  if(who){g.fillStyle='#2b2a6a';g.font='bold 10px monospace';const n=S.hl&&S.hl.hero&&S.hl.hero.name;if(n)g.fillText(String(n).slice(0,11),50,111);g.fillText('so far',50,128);g.fillText('not yet',50,145)}
  const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.34,.425),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,color:0xd8b48c}));m.nfFree=()=>{t.dispose();m.material.dispose();m.geometry.dispose()};return m;
}
/* the set: her lab at night, one candle. TX is the middle of the table, she stands behind it with the window over her shoulder */
const nfT=[3,4.6],nfTop=.53;
function nfSet(F){
  const add=(g,m)=>{const o=new THREE.Mesh(g.build(),m);F.scene.add(o);F.junk.push(o);return o};
  const T=F.T=actorOf(F,personModel(TANSY,6)),mc=F.mc=spawn(nfMate(),5,makeRng(S.seed+'nfmate')),M=F.M=actorOf(F,monModel(mc),2);
  M.g.children[1].visible=false;F.mk=clamp(.5/(M.m.userData.top||1),.2,.7);
  const c=new Geo();c.at(0,0,0);c.limb([3.98-.28,nfTop,4.42],[3.98-.28,nfTop+.03,4.42],.1,.11,'metal',[.5,.4,.3],{n:8,cap:1});c.limb([3.7,nfTop+.03,4.42],[3.7,nfTop+.2,4.42],.035,.03,'white',[1.1,1,.82],{n:7,cap:1});add(c,plainMat);
  /* night is outside, so the glass is dark */
  const n=new Geo();n.at(0,0,0);for(const x of[2.5,11.5])n.quad([x-.4,.91,1.06],[x+.4,.91,1.06],[x+.4,1.74,1.06],[x-.4,1.74,1.06],'white',[.05,.07,.17],{s:-1});n.box(2.485,.91,1.06,2.515,1.74,1.075,'board',[.3,.24,.24]);n.box(2.1,1.31,1.06,2.9,1.34,1.075,'board',[.3,.24,.24]);n.limb([1.5,1.08,1.5],[1.5,1.54,1.5],.33,.22,'white',[.36,.33,.36],{n:9,s:-1});for(const x of[2.5,11.5]){n.box(x-.48,.84,1.05,x+.48,.92,1.08,'board',[.42,.3,.24]);n.box(x-.48,1.73,1.05,x+.48,1.82,1.08,'board',[.42,.3,.24]);n.box(x-.48,.84,1.05,x-.4,1.82,1.08,'board',[.42,.3,.24]);n.box(x+.4,.84,1.05,x+.48,1.82,1.08,'board',[.42,.3,.24])}add(n,plainMat);
  F.scene.add(glow.mesh);
  F.flame=1;F.jump=0;
  F.light=(s,u)=>{const t=film.t||0,dt=film.dt||.016,k=F.flame*(1+Math.sin(t*9)*.035+Math.sin(t*23)*.025)*(1-.45*F.jump);F.jump*=Math.exp(-3*dt);{const c=film.cam.position,d=Math.hypot(c.x-3,c.y-.9,c.z-4);filmMood([.015,.015,.05],[.1+.13*k,.11+.07*k,.21+.02*k],[.09+.74*k,.08+.42*k,.15+.09*k],d+.5,d+(F.flame>.5?6.5:9))};U.uNight.value=0;U.uDread.value=0;
    if(F.flame>.05){for(const[z,r,g2]of[[.02,.075,1.25],[0,.2,.16]])glow.add({x:3.7,y:nfTop+.25+z*.2,z:4.42,vy:0,life:.05,size:r*(1+.12*Math.sin(t*17))*F.flame,cell:'orb',col:[g2,g2*.66,g2*.28]})}glow.update(dt,film.cam)};
  F.set=()=>{};F.done=()=>{for(const o of F.junk)if(o.nfFree)o.nfFree()};
}
const nfPose=(F,yaw=0)=>{stand(F.T,3.02,3.72,yaw);F.T.free=1;stand(F.M,2.28,4.5,.35,F.mk,nfTop);F.M.free=1};
const nfPlay=async F=>{glow.list=[];try{await rollFilm(F)}finally{F.done();glow.list=[]}mode='talk';$('hud').hidden=true};
/* something large would like to come out */
const nfKnock=(F,k=1)=>{snd('thud');F.jump=k};
function nfAsk(){
  const F={scene:roomScene,cast:[],junk:[],warm:1,read:1,skip:'in'};nfSet(F);const T=F.T,M=F.M,tr=T.m.userData.rig,mr=M.m.userData.rig,form=nfPaper();form.position.set(2.98,nfTop+.012,4.68);form.rotation.set(-PI/2,0,.06);F.scene.add(form);F.junk.push(form);
  const once=(k,u,at,f)=>{if(u>=at&&!F[k]){F[k]=1;f()}},raw={cn:'raw'};
  F.shots=[{d:2.4,black:1,snd:'creak'},
    /* one light on in the whole town */
    {...raw,d:6.4,go:()=>{nfPose(F,.05);ACT.stance(T,'ease');ACT.do(T,'tap',1500)},p:[5.9,1.9,8.2],p2:[4.9,1.55,7.1],q:[3.0,.95,3.6],f:36,f2:33},
    {...raw,d:6,go:()=>{nfPose(F,.12);tr.play('nod',900)},p:[3.95,1.28,5.9],p2:[3.72,1.24,5.55],q:[2.95,1.06,3.7],f:32,say:'Professor Tansy: "Somebody is coming tomorrow. On purpose."'},
    /* what she knows about you */
    {...raw,d:6,go:()=>{nfPose(F,.0);T.g.visible=true},p:[3.12,1.62,5.35],p2:[3.02,1.32,5.0],q:[3.0,.53,4.66],f:34,snd:'tap',say:'"From across the square. I have only met the mother."'},
    {...raw,d:5.4,go:()=>{nfPose(F,-.5);ACT.look(T,M,4000);ACT.do(T,'bigpoint',1300,{to:M,beat:300})},each:(_,u)=>once('sh',u,.5,()=>{mr.play('look',900);cry(F.mc,'ask',{vol:.35})}),p:[3.95,1.05,6.35],p2:[3.8,1.02,6.1],q:[2.68,.92,4.1],f:34,say:'"You have not seen them either. Do not pretend."'},
    /* the shed */
    {...raw,d:4.6,mute:1,go:()=>{nfPose(F,.1);nfKnock(F,1);mr.play('startle',700);tr.play('startle',600)},each:(_,u)=>{once('k2',u,.42,()=>nfKnock(F,1.2));if(u>.42){const e=smooth(.42,.6,u);M.g.position.x=2.28+.34*e;M.g.position.z=4.5-.28*e;M.m.rotation.y=.35-1.6*e}},p:[4.6,1.35,6.9],p2:[4.5,1.33,6.75],q:[3.05,.95,3.9],f:36,r:0,r2:-4},
    {...raw,d:5.6,go:()=>{nfPose(F,-.95);M.g.position.set(2.62,nfTop,4.22);M.m.rotation.y=-1.25;ACT.do(T,'stomp',1300)},p:[3.75,1.18,5.3],p2:[3.68,1.18,5.2],q:[2.98,1.1,3.72],f:33,snd:'shout',say:'"You are in the shed because of what you DID!"'},
    {...raw,d:4.4,mute:1,go:()=>{nfPose(F,-.3);M.g.position.set(2.62,nfTop,4.22);M.m.rotation.y=-1.25;ACT.do(T,'eyeroll',1500,{beat:700})},p:[3.6,1.12,5.0],p2:[3.55,1.12,4.9],q:[2.98,1.1,3.72],f:32,say:'"...It knows what it did."'},
    /* and back to work. The empty square comes up until it is all there is */
    {...raw,id:'in',d:5.2,go:()=>{nfPose(F,0);snd('tap')},p:[3.02,1.5,5.1],p2:[2.985,.72,4.64],q:[2.99,.53,4.6],q2:[2.985,.53,4.6],f:34,f2:30,say:'"Now then. What do we think they look like?"'}];
  return nfPlay(F);
}
function nfAnswer(){
  const F={scene:roomScene,cast:[],junk:[],warm:1,read:1,skip:'out'};nfSet(F);const T=F.T,M=F.M,tr=T.m.userData.rig,mr=M.m.userData.rig,form=nfPaper(HERO);F.scene.add(form);F.junk.push(form);
  const flat=()=>{form.position.set(2.98,nfTop+.012,4.68);form.rotation.set(-PI/2,0,.06)},held=()=>{form.position.set(3.2,.76,4.08);form.rotation.set(-.3,.35,-.06)},once=(k,u,at,f)=>{if(u>=at&&!F[k]){F[k]=1;f()}},raw={cn:'raw'};
  /* two eyes, in glass that had none */
  const eyes=new THREE.Group(),ey=[0xffd24a,0x0a0806].map(c=>new THREE.MeshBasicMaterial({color:c})),eg=new THREE.SphereGeometry(1,16,10);for(const x of[-.16,.16])for(const k of[0,1]){const m=new THREE.Mesh(eg,ey[k]);m.position.set(x+(k?-.012:0),0,k*.012);m.scale.set(k?.024:.105,k?.088:.115,.012);eyes.add(m)}eyes.visible=false;F.scene.add(eyes);F.junk.push(eyes);eyes.nfFree=()=>{eg.dispose();ey.forEach(m=>m.dispose())};
  const peek=(u,a,b)=>{eyes.visible=true;const k=smooth(a,b,u);eyes.position.set(2.5,1.0+.34*k,1.1);const w=Math.abs(u-.72)<.025?.08:1;eyes.scale.set(1,w*Math.min(1,k*1.6+.02),1);eyes.visible=k>.02};
  F.shots=[{...raw,d:4.6,go:()=>{nfPose(F,.0);flat()},p:[2.985,.74,4.64],p2:[3.05,1.35,4.98],q:[2.985,.53,4.6],q2:[2.985,.53,4.62],f:30,f2:34,snd:'tap'},
    {...raw,d:5.4,go:()=>{nfPose(F,.08);held();ACT.do(T,'nod',900,{beat:500})},each:(_,u)=>once('ch',u,.55,()=>mr.play('joy',900)),p:[4.05,1.2,5.75],p2:[3.9,1.18,5.5],q:[3.08,1.0,3.9],f:32,say:'"Oh, that is a good face. Monsters trust a face like that."'},
    {...raw,d:3.6,mute:1,go:()=>{nfPose(F,-.6);form.position.set(2.86,.8,4.12);form.rotation.set(-.3,-.35,.04);ACT.look(T,M,3000)},p:[3.9,1.05,6.3],p2:[3.78,1.04,6.1],q:[2.68,.9,4.1],f:34,say:'"Briefly."'},
    /* a knock, and then the wrong kind of quiet */
    {...raw,d:3.2,mute:1,go:()=>{nfPose(F,.1);flat();nfKnock(F,.9);mr.play('startle',600)},p:[4.3,1.4,6.9],p2:[4.25,1.39,6.8],q:[2.85,1.05,3.4],f:35},
    {...raw,d:5,go:()=>{nfPose(F,.1);flat();tr.play('yawn',1700)},p:[4.3,1.4,6.9],p2:[3.9,1.36,6.4],q:[2.85,1.05,3.4],f:35,f2:33,snd:'clonk',say:'"There. It has given up. Good night, shed."'},
    /* she blows out the candle. There is somebody at the window */
    {...raw,d:3,mute:1,go:()=>{nfPose(F,.75);flat();ACT.do(T,'bow',1100)},each:(_,u)=>{F.flame=u<.5?1:Math.max(0,1-(u-.5)*9);once('wh',u,.46,()=>snd('whisper'))},p:[4.05,1.22,6.1],p2:[3.95,1.2,5.9],q:[2.85,1.12,3.2],f:34},
    {...raw,d:5.6,mute:1,go:()=>{nfPose(F,PI/2);flat();T.walk=1;F.flame=0;snd('step')},each:(_,u)=>{T.g.position.x=3.02+4.2*u;T.m.rotation.y=PI/2;peek(u,.42,.62);if(u>.5&&!F.gr){F.gr=1;snd('growl');mr.play('shiver',1200)}},p:[3.95,1.2,5.9],p2:[2.75,1.3,3.5],q:[2.75,1.12,3.0],q2:[2.5,1.32,1.1],f:34,f2:30},
    {id:'out',d:2.2,black:1,snd:'creak'}];
  return nfPlay(F);
}
{const o=opening;opening=async()=>{const l=storyB('lab');if(window.SKIP_INTRO||!l||!storyB('home'))return o();
  try{stepInside(l);await nfAsk();if(typeof ccOpen==='function'){await ccOpen();mode='talk';$('hud').hidden=true}await nfAnswer()}catch(e){console.error('the night before',e)}
  if(room)closeRoom(false);$('hud').hidden=true;mode='talk';return o()}}
