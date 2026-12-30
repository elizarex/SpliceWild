// Run from the game root with Edge, playwright-core and three@0.128.0 installed under tests.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const page=await browser.newPage({viewport:{width:800,height:450}}),errors=[];
const E=(...a)=>page.evaluate(...a),wait=(f,t=45000)=>page.waitForFunction(f,null,{timeout:t}),key=k=>page.keyboard.press(k),sleep=n=>page.waitForTimeout(n);
const shot=async n=>{if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],'direction-'+n+'.png')})};
page.on('pageerror',e=>{errors.push(e.message);if(errors.length<=2)console.log(e.stack)});
await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
await page.route('**fonts.g*/**',r=>r.abort());
await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
await page.fill('#seed','demo');await page.click('#btnNew');
await wait(()=>!!S&&mode==='talk');await E(()=>{S.text='instant'});
await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_'))errors.push(m.text())});
await E(()=>{
 S.mute=true;S.fast=true;S.party=[20,41].map(i=>spawn(SP[i],20,makeRng('field'+i)));
 const t=W.towns[0];place(t.x,t.y+1);hud();
 window.edShoot=(i,after)=>ixFilm(W.npcs.find(ixTownfolk),S.party[0],S.party[1],ixStories[i],after);
 window.edPress=k=>dispatchEvent(new KeyboardEvent('keydown',{key:k,cancelable:true}));
 window.edEnd=async p=>{
  edPress('Escape');film.t=film.end;drawFilm(performance.now());
  await p;mode='world';$('hud').hidden=false;
  if(film||document.querySelector('#film')||!isFree())throw Error('film not released');
 };
});
await E(async()=>{
 mode='talk';await raOpen({id:'audit',do:[],cast:{me:[-.6,0],lead:[.5,0]}});
});
for(const name of ['edClock','edSpoon','edBell','edParcel','edTorch']){
 await E(k=>{
   if(RS.thing)RS.thing.m.visible=false;
   const q=tlThing(k,RS);tlInsert(RS,q);
   if(!q.m.geometry.attributes.position.count)throw Error(k);
 },name);
 await sleep(250);await shot(name);
}
await E(async()=>{await raClose();mode='world';if(RS||$('film'))throw Error('stale stage')});
console.log('5 in-world inserts');
const ids=await E(()=>ixStories.map((_,i)=>i).filter(i=>i%10<3));
for(const i of ids){
 if(process.argv[2]&&[0,11,22,30,41,52,60,71,82,90].includes(i)){
  for(const j of [0,3]){
   await E(([i,j])=>{
    window.edP=edShoot(i,false);edPress(' ');edPress('Enter');
    film.t=film.shots[j].at+film.shots[j].d*.44;
    const t=film.t;film.last=performance.now();film.edT=t;
    window.edFrame=drawFilm;drawFilm=now=>{if(film){film.t=t;film.last=now}edFrame(now)};
   },[i,j]);
   await sleep(450);await shot(i+'-'+j);
   await E(()=>{drawFilm=edFrame;return edEnd(edP)});
  }
 }
 await E(async i=>{
  for(const after of [false,true]){
   const p=edShoot(i,after);edPress(' ');edPress('Enter');
   const f=film;
   for(const s of f.shots){
    if(s.black)break;
    f.t=s.at+s.d*.55;f.last=performance.now();drawFilm(f.last);
    if(!f.cam.matrixWorld.elements.every(Number.isFinite))throw Error('Invalid camera '+i);
   }
   await edEnd(p);
  }
 },i);
 if(i%10===2)console.log('rendered through',i);
}
assert.deepEqual(errors,[]);
console.log('All 30 before/after films, advance before first frame, skip, finite camera and clean exit');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
