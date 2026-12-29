// From the game root with Edge installed: npm install --prefix tests --no-save playwright-core three@0.128.0
// node tests/pause.cjs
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
await E(()=>{S.party=[0,1,2].map(i=>spawn(SP[20+i],50));S.goals.x=1;S.text='instant';S.timing='auto';S.fast=true;hud();if(room)closeRoom()});
for(const bm of ['classic','death','brawl']){
await E(bm=>{S.bmode=bm;S.party=[spawn(SP[20],50)];const foe=spawn(SP[25],25);if(bm!=='death')foe.hp=1;window.done=false;startBattle(S.party,[foe],{}).then(()=>{window.done=true;mode='world'})},bm);
await wait(()=>B?.wait||BW);console.log(bm,await E(()=>[$('acts').innerText.slice(0,120),AC?.state]));
if(bm==='brawl'){await key('Escape');assert(await E(()=>!!BW.pause&&!bpPaused()));await key('Escape');assert(await E(()=>!BW.pause));console.log('Brawl OK');break}
const pause=async(click=false)=>{
 await key('Escape');await wait(()=>bpPaused(),3000);
 assert(await E(()=>document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('dialog')===bpHold.box));
 if(await E(()=>!!ST.on))assert(await E(()=>bpHold.buttons[3].disabled));
 assert(await E(()=>bpHold.status.querySelectorAll('canvas').length===B.b.s[0].team.length));
 const read=()=>E(()=>[bpNow(),arena.clock,arena.ring?.t0,cam.t0,ST.on?.t,arena.pose[0].x,B.b.a(1).c.hp,!!press,!!dbAsk,!!defAsk,$('acts').innerText]);
 await E(()=>{window.probe=0;bpTimer(()=>window.probe++,300)});
 const before=await read();await key('1');await key('Space');await key('x');await sleep(1200);
 assert.deepEqual(await read(),before);assert.equal(await E(()=>window.probe),0);assert.equal(await E(()=>AC?.state),'suspended');

 if(click)await page.click('dialog button.chosen');else await key('Escape');
 await wait(()=>!bpPaused()&&AC.state==='running',3000);
 await wait(()=>window.probe===1,3000);console.log('resumed',before.slice(7,10));
};
await pause(true);
if(bm==='death'){
 await E(()=>{S.timing='normal';document.querySelector('#acts .dbx').click()});
 await wait(()=>B&&!B.wait);await pause();
 await E(()=>{S.timing='auto';if(B)B.b.a(1).c.hp=1});
}else{
 await E(()=>{window.blockDone=false;B.wait=false;defend({m:B.b.a(1).c.mv.find(m=>m.p)}).then(()=>{window.blockDone=true;menu()})});
 await wait(()=>!!defAsk);await pause();await wait(()=>window.blockDone,30000);
 await E(()=>{void stPlay(Object.keys(STUNTS)[0],0)});
 await wait(()=>!!ST.on);await pause();await wait(()=>!ST.on);
 await E(()=>document.querySelector('#acts button:not(:disabled)').click());
await wait(()=>!!press||!!dbAsk||!!defAsk||!!arena.ring,25000);
await pause();}
await wait(()=>{if(window.done)return true;if(dbAsk)dbAsk('end');if(B?.wait)document.querySelector('#acts button:not(:disabled)')?.click();if(!$('talk').hidden)$('talk').click();return false},80000);
console.log(bm,'ended');
}
assert.deepEqual(errors,[]);
}catch(e){console.error(e);process.exitCode=1;console.log(await E(()=>[mode,document.body.innerText.slice(-400)]).catch(()=>''))}
finally{await browser.close()}
})()
