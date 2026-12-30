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
const base=await E(()=>{
  S.story=1;S.hatRush=1;S.starter=S.party[0].sp;const l=storyB('lab');S.x=l.dx;S.y=l.dy+1;save(true);
  return [S.bag.ring||0,S.bag.tonic||0,S.starter]
});
await page.reload();await wait(()=>!!pending);
await E(()=>{
 window.rounds=0;say=async()=>0;glide=async()=>{};
 startBattle=async()=>({over:++window.rounds===1?'lose':'win'});
 $('btnContinue').click()
});
await wait(()=>S&&S.story===2&&mode==='world',12000);
const state=()=>E(()=>{const s=readLocal();return [s.bag.ring,s.bag.tonic,s.party[0].sp,s.party.length,window.rounds,s.story,$('hud').hidden]});
const want=[base[0]+8,base[1]+3,base[2],1,2,2,false];
assert.deepEqual(await state(),want);
await E(()=>loadGame(readLocal()));assert.deepEqual(await state(),want);
console.log('Starter reload, loss, retry, kit and second load passed');
for(const count of [1,2]){
 const result=await E(async count=>{
   S.vane=1;delete S.got.strings;S.made||={};rib().lg||={};
   if(count===2)S.party.push(starterSet().find(c=>c.sp!==S.starter));
   let fights=0;stFilm=async()=>{};say=async(a,b,c,opts)=>opts?.includes('Come back later')?1:0;
   startBattle=async team=>{if(!team.length||fights>=2)throw Error('Unexpected battle');return {over:++fights===1?'win':'lose'}};
   theTelling=async()=>{throw Error('Premature ending')};
   return [await theUnder(),mode,fights,rib().lg.run.done,!!S.got.strings]
 },count);
 assert.deepEqual(result,[false,'world',count,4,false]);
}
const memories=await E(async()=>{
  const out=[];
  for(let i=0;i<UM.length;i++){
    const p=unShadow(i);$('unmem').remove();
    const ok=await Promise.race([p,new Promise(r=>setTimeout(()=>r('timeout'),4000))]);
    if(ok!==false||unMG)throw Error('Memory did not release '+i);
    out.push(i)
  }
  return out;
});
console.log('Detached memories released',memories);
assert.deepEqual(errors,[]);console.log('Solo party and Strings retreat passed')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
