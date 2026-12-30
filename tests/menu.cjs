// Same setup as tests/pause.cjs. Run from the game root with node tests/menu.cjs.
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
await E(()=>{S.bmode='classic';S.music='normal';S.party[1].hp=Math.floor(maxHp(S.party[1])/2);const foe=spawn(SP[25],25);foe.hp=Math.ceil(maxHp(foe)*.6);void startBattle(S.party,[foe],{trainer:true,foeName:'Jett Halloran'})});
await wait(()=>B?.wait);await key('p');await wait(()=>bpPaused(),3000);
assert(await E(()=>bpHold.buttons[3].disabled&&bpHold.status.querySelectorAll('canvas').length===3));
for(const width of [1920,1280,960]){
 await page.setViewportSize({width,height:width*9/16});
 await sleep(300);
 assert(await E(()=>[...document.querySelectorAll('.bp-grid,.bp-card,.bp-rail button')].every(x=>x.scrollWidth<=x.clientWidth+1)));
 if(width===1280&&process.env.PAUSE_SCREENSHOT)await page.screenshot({path:process.env.PAUSE_SCREENSHOT});
}
await key('w');assert.equal(await E(()=>bpHold.index),2);await key('Enter');await key('ArrowDown');await key('Enter');assert(await E(()=>bpHold.page==='options'&&S.music==='low'));
await key('Escape');await key('ArrowUp');await key('Enter');assert(await E(()=>bpHold.page==='help'));
await key('Enter');await key('s');assert(await E(()=>bpHold.index===2));await key('Escape');
assert(await E(()=>!bpPaused()&&B.wait));
await E(()=>{B.opt.trainer=false;B.opt.story=true});
await key('Escape');assert(await E(()=>bpHold.buttons[3].disabled));await key('Escape');
await E(()=>{B.opt.story=false;S.quickRun=false});
await key('p');await page.getByRole('button',{name:'Run for it'}).click();
await wait(()=>!!chase,6000);await key('Escape');assert(await E(()=>bpPaused()&&bpHold.buttons[3].disabled));await key('Escape');
console.log('Menu, story lock, options, help and chase OK');
assert.deepEqual(errors,[]);
}catch(e){console.error(e);process.exitCode=1;console.log(await E(()=>[mode,document.body.innerText.slice(-400)]).catch(()=>''))}
finally{await browser.close()}
})()
