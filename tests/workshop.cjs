// From the game root with Edge installed: npm install --prefix tests --no-save playwright-core three@0.128.0
// node tests/workshop.cjs
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:600}});
const E=(...a)=>page.evaluate(...a),wait=(f,t=20000)=>page.waitForFunction(f,null,{timeout:t}),key=k=>page.keyboard.press(k),sleep=n=>page.waitForTimeout(n);
const errors=[];page.on('pageerror',e=>{errors.push(e.message);if(errors.length<4)console.log(e.stack)});
page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_'))console.log(m.text().slice(0,200))});
try{
await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
await page.route('**fonts.g*/**',r=>r.abort());
await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
await page.fill('#seed','demo');await page.click('#btnNew');
await wait(()=>!!S&&mode==='talk');
await E(()=>{S.text='instant'});
await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});

const result=await E(async()=>{
const ids=Object.keys(ptCast),board=document.createElement('canvas');board.width=1080;board.height=6*207;
const x=board.getContext('2d');x.fillStyle='#142032';x.fillRect(0,0,1080,board.height);x.font='bold 17px Arial';
let checks=0;const costs=[];
for(const [i,id] of ids.entries()){
 const l=ptLook(id),z=ptSheet(l);if(z)await z.decode();
 const X=i%3*360,Y=Math.floor(i/3)*207;
 x.fillStyle='#b7d7d5';x.fillRect(X+2,Y+2,356,174);
 const m=personModel(l,5);m.rotation.y=.27;
 const {calls,triangles}=R3.info.render;
 x.drawImage(snap(m,190,{y:.69,d:3.55,up:.1}),X-18,Y-4);
 costs.push(id+':'+(R3.info.render.triangles-triangles));
 for(const [j,face] of ptStates.entries())x.drawImage(personSnap(l,face==='calm'?'':face),X+169+j%2*91,Y+3+Math.floor(j/2)*86,86,86);
 x.fillStyle='white';x.fillText(id[0].toUpperCase()+id.slice(1),X+10,Y+197)
}
for(const l of [...Object.values(LOOKS),HERO,TANSY]){
 if(!l?.skin||!l.pants||!l.bag)continue;
 for(const split of [0,1]){acSplit=split;const m=personModel(l,3),r=m.userData.rig;r.play('wave');r.tick(.23,1,true);
 if(r.faces.length!==7)throw Error('faces');
 m.traverse(o=>{if(o.geometry&&(!o.geometry.attributes.position.array.every(Number.isFinite)||!o.geometry.attributes.color.array.every(Number.isFinite)))throw Error(JSON.stringify(l))});checks++}
}
acSplit=0;return {checks,costs}});
console.log(result,errors);

await E(()=>{if(room)closeRoom();S.coins=5000;S.party=[spawn(SP.find(s=>s.ph.torso==='biped'),22,makeRng('try'))];window.original=JSON.stringify(S.party[0].g);monPanel(S.party[0],teamPanel)});
const btn=t=>page.getByRole('button',{name:t,exact:true}).first().click({timeout:4000});
await btn('Parts workshop');
for(const [label,value] of Object.entries({Ears:'Sun fins',Back:'Twin rotors',Tail:'Three sparks',Outfit:'Medallion'}))await page.getByLabel(label,{exact:true}).selectOption({label:value},{timeout:3500});
await btn('Turn right');
await btn('Apply');await btn('Parts workshop');await btn('Reset');await btn('Cancel');
console.log('saved',await E(()=>{
 const m=S.party[0];if(JSON.stringify(m.g)!==original||Object.keys(m.fittings).length!==4)throw Error('genes or cancel');
 const restored=cleanSave(JSON.parse(JSON.stringify(snapshot()))).party[0];
 if(JSON.stringify(restored.fittings)!==JSON.stringify(m.fittings))throw Error('save');
 smithPanel();return restored.fittings;
}));
const rack=page.locator('#pbody .item').filter({hasText:'Daybreak'}).first();
await rack.locator('button').click({timeout:5000});
console.log('purchase',await E(()=>{
 if(!S.swords.includes('daybreak')||S.coins!==4610)throw Error('shop '+S.coins);
 const m=S.party[0];wield(m,'daybreak');const c=cleanSave(JSON.parse(JSON.stringify(snapshot()))).party[0];
 if(c.w!==m.w||!c.fittings)throw Error('weapon lost');
 closePanel();return c.w;
}));
await E(()=>save(true));await page.reload();await page.click('#btnContinue',{timeout:12000});await wait(()=>!!S&&!!S.party[0]);
const loaded=await E(()=>[S.party[0].w,S.party[0].fittings,S.coins]);
assert.equal(loaded[0],'daybreak');assert.equal(loaded[1].tail,'mf_tail5');assert.equal(loaded[2],4610);
console.log('Continue',loaded);
console.log('poses',await E(()=>{
 const c=SG_WHO.toll()[1],samples=['','talk','happy','hurt'].map(e=>monFace(c,e));
 if(samples.some(p=>p.width!==192))throw Error('Toll portrait');
 const bad=JSON.parse(JSON.stringify(snapshot()));bad.party[0].fittings={tail:'not-a-tail',wear:'__proto__'};
 if(cleanSave(bad).party[0].fittings)throw Error('unknown fit');
 const a=S.party[0],legacy=JSON.parse(JSON.stringify(snapshot()));delete legacy.party[0].fittings;delete legacy.party[0].w;
 if(cleanSave(legacy).party[0].fittings)throw Error('legacy fit');
 const first=monModel(a),second=monModel(a);
 if(!first.userData.body||first.userData.body.geometry!==second.userData.body.geometry)throw Error('mesh cache');
 const pose=m=>m.userData.mat.uniforms.mmPose.value;
 if(pose(first)===pose(second))throw Error('shared pose');
 first.userData.tick(.21,1,true);snap(first,128);const before=pose(first).slice();
 first.userData.rig.play('wave',900);first.userData.tick(.63,0,true);snap(first,128);
 if(before.every((v,i)=>v===pose(first)[i]))throw Error('frozen pose');
 freeModel(first);freeModel(second);
 const beforeForm=formHold;let count=0;
 try{
   for(const f of [0,1,2,3]){
    formHold=f;
    const b=monModel(a);b.userData.tick(.1,1,true);snap(b,128);freeModel(b);count++;
   }
 }finally{formHold=beforeForm}
 return count;
}));
console.log('build',await E(()=>{
 const result={count:0,combined:0,max:0,missing:[]};
 for(let i=0;i<SP.length;i++){
  const c=spawn(SP[i],26,makeRng('rig'+i));c.w=mfRack[i%6];
  c.fittings=Object.fromEntries(Object.keys(mfSlots).map((k,j)=>[k,mfParts[k][(i+j)%6]]));
  const b=monBuild(c),m=monModel(c);m.userData.tick(.1,1,true);m.updateMatrixWorld();
  const model=m.userData.body;
  if(model){result.combined++;if(!model.geometry.attributes.position.array.every(Number.isFinite))result.missing.push([i,b.f.torso])}
  const count=b.geo.reduce((a,p)=>a+1+p.kids.length,0);result.max=Math.max(result.max,count);
  result.count++;freeModel(m);
 }
 if(result.missing.length||result.combined!==result.count)throw Error(JSON.stringify(result));return result;
}));
await E(()=>{S.bmode='classic';S.text='instant';S.timing='auto';S.fast=true;startBattle(S.party,[spawn(SP[25],22)],{trainer:true,look:LOOKS.sg_stile,foeName:'Bridget'})});
await wait(()=>B?.wait);await sleep(550);assert.deepEqual(await E(()=>arena.mon.map(a=>!!a.m.userData.body)),[true,true]);assert.deepEqual(errors,[]);console.log('fight passed');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
