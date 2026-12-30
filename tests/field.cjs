// Run from the game root with Edge, playwright-core and three@0.128.0 installed under tests.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const page=await browser.newPage({viewport:{width:1095,height:906}}),errors=[];
const E=(...a)=>page.evaluate(...a),wait=(f,t=45000)=>page.waitForFunction(f,null,{timeout:t}),key=k=>page.keyboard.press(k),sleep=n=>page.waitForTimeout(n);
const shot=async n=>{if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],'field-'+n+'.png')})};
page.on('pageerror',e=>{errors.push(e.message);if(errors.length<=2)console.log(e.stack)});
await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
await page.route('**fonts.g*/**',r=>r.abort());
await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1;window.ixPlays=[];
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...a){
   if(this.loop&&this.buffer?.duration>15)ixPlays.push(this.loopEnd-this.loopStart);
   return start.apply(this,a);
 }});
await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
await page.click('#seed');await wait(()=>ixPlays.some(t=>Math.abs(t-62.3)<.02));
await page.fill('#seed','demo');await page.click('#btnNew');
await wait(()=>!!S&&mode==='talk');await E(()=>{S.text='instant'});
await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
const inventory=await E(()=>{
 S.fast=true;S.timing='auto';S.tf=tfClean({style:'tag',order:'team'});
 S.party=[20,41,7,31].map(i=>spawn(SP[i],20,makeRng('field'+i)));
 S.clock=300;const t=W.towns[0];place(t.x,t.y+1);VW.to=VW.yaw=Math.PI;hud();window.ixN=W.npcs.find(ixTownfolk);
 const cook=ixRecipes.every((_,i)=>{const k='trail'+(i+1),d=DISHES[k];return fdKnown(k)&&ITEMS['d_'+k]&&d.use.every(f=>FOODS[f])&&d.do.every(f=>FDG.step[f])});
 return [!!ixN,ixStories.length,new Set(ixStories.map(t=>t[0])).size,ixStories.every((s,i)=>s.length===(i%10>=8?6:4)&&s.every(Boolean)),
 ixGames.length,ixRecipes.length,cook,GOALS.findIndex(g=>g[0]==='axe')-GOALS.findIndex(g=>g[0]==='st_u')];
});
assert.deepEqual(inventory,[true,100,100,true,20,30,true,1]);console.log('content',inventory);
await sleep(1300);await shot('town');
await key('Escape');await page.locator('#wpause').waitFor();await sleep(550);await shot('pause');
await E(()=>{S.bag.tonic=2;S.party[0].hp=1});
await page.locator('#wpause button').filter({hasText:'Bag'}).click();
await page.locator('#ptitle').waitFor();
for(const [width,height] of [[1095,906],[1536,730]]){
 await page.setViewportSize({width,height});
 await E(()=>{S.party[0].hp=1});
 const sizes=()=>E(()=>['#ptitle','#pbody>.tabs'].map(q=>document.querySelector(q).offsetHeight));
 const before=await sizes();
 await page.getByText('Use on the weakest',{exact:true}).click();
 assert.ok(await E(()=>S.party[0].hp>1));
 assert.deepEqual(await sizes(),before);assert.ok(before.every(h=>h>0&&h<65));
 await sleep(370);
 const notice=await E(()=>document.querySelector('#toasts .hkp:last-child')?.offsetHeight);
 console.log('item headers',width,before,'notice',notice);
 assert.ok(await E(()=>document.querySelector('#toasts .hkp:last-child').offsetWidth<260));
 assert.ok(notice>0&&notice<=32);
 assert.ok(await E(()=>$('ptitle').getBoundingClientRect().bottom<=$('pbody').getBoundingClientRect().top));
}
assert.equal(await E(()=>$('sheet').scrollLeft),0);await shot('bag');
const gap=await E(()=>{const a=[...document.querySelectorAll('#toasts .hkp')];return a.length<2?0:a[1].offsetTop-a[0].offsetTop-a[0].offsetHeight});
assert.ok(gap>=0&&gap<=12);
if(process.argv.includes('--bag'))return;await E(()=>closePanel());await page.setViewportSize({width:1095,height:906});
const advance=async i=>{await wait(()=>!$('talk').hidden);await E(()=>{if(talkNext&&!$('choices').children.length)$('talk').click()});await page.locator('#choices button').nth(i).click()};
// Formation and battle system are independent. Exercise the real option and its debounced save.
async function selectSystem(name){
 const id=name.toLowerCase();
 await E(()=>settingsPanel());
 await page.locator('#pbody').getByRole('button',{name,exact:true}).click();
 assert.equal(await E(()=>S.bmode),id);
 await page.waitForFunction(k=>JSON.parse(localStorage.getItem(KEY))?.bmode===k,id,{timeout:5000});
 assert.deepEqual(await E(()=>{const d=cleanSave(JSON.parse(localStorage.getItem(KEY)));
   return [d.bmode,d.tf.style,d.tf.order]}),[id,'tag','team']);
 await E(()=>closePanel());
}
const checkSystem=id=>E(()=>[B.mode,B.b.opt.bm,S.bmode]).then(m=>assert.deepEqual(m,[id,id,id]));
async function startTeam(system){
 const dialog=page.locator('dialog.tf-setup[open]');
 await dialog.waitFor();
 assert.equal(await dialog.locator('header strong').innerText(),system);
 for(const key of ['style-tag','order-team'])
   assert.equal(await dialog.locator('[data-tf="'+key+'"]').getAttribute('aria-pressed'),'true');
 assert.equal(await dialog.locator('.tf-slot').count(),await E(()=>S.party.filter(c=>c.hp>0).length));
 await dialog.locator('.tf-start').click();
 await dialog.waitFor({state:'detached'});
}
assert.equal(await E(()=>ixCases.filter(q=>q.length===11&&ARMS.includes(q[0])&&swordPic(q[0],64).width).length),10);
const tracks=await E(async()=>{
 const ctx=new AudioContext({sampleRate:48000}),result=[];
 try{for(const name of ['title','wild','trainer','queen','cup']){
  const key=MUSIC.recordFor(name),{buffer,duration}=await MUSIC.recordLoad(ctx,key);
  if(duration>40&&buffer.numberOfChannels===2&&Math.abs(buffer.duration-duration)<.1&&buffer.getChannelData(0).some(v=>v>.1))result.push(key);
 }}finally{await ctx.close()}
 return result;
});
console.log('recordings',tracks);assert.deepEqual(tracks,['RedlineTitle','Breakaway','Breakaway','IronTide','Afterlight']);
await E(()=>{talkTo(ixN)});await advance(2);await advance(0);await advance(2);await wait(()=>isFree()&&!ixBusy);
const firstCase=await E(()=>ixCaseIndex(ixN));
await selectSystem('Classic');
await E(()=>{S.mute=false;S.music='normal';talkTo(ixN)});await advance(2);await advance(1);await shot('witness');await advance(1);
await startTeam('Classic');
await wait(()=>B?.wait&&ixPlays.some(t=>Math.abs(t-60.952)<.02));
await checkSystem('classic');
await E(()=>{B.b.over='win';finish()});
await wait(()=>{if(!ixBusy)return true;if(!$('talk').hidden)$('talk').click();return false});
assert.ok(await E(i=>{
 const d=cleanSave(JSON.parse(localStorage.getItem(KEY))),m=d.ix.cases[i];
 return m.clue===1&&m.plan===1&&m.witness===ixN.id&&d.swords.includes(ixCases[i][0])&&ixCaseIndex(ixN)!==i;
},firstCase));
await E(i=>ixInquiry(ixN,i),firstCase);
assert.equal(await E(i=>S.swords.filter(k=>k===ixCases[i][0]).length,firstCase),1);
console.log('case reward, reload, repeat protection and loop playback',await E(()=>ixPlays));
await E(()=>{talkTo(ixN)});await advance(1);await shot('book');
assert.equal(await page.locator('.ix-list button').count(),10);await key('Escape');
await E(()=>{window.ixMemory=ixStart(8,ixN)});await advance(0);
await wait(()=>{if(!ixBusy)return true;if(!$('talk').hidden)$('talk').click();return false});
assert.equal(await E(()=>cleanSave(JSON.parse(localStorage.getItem(KEY))).ix.done.e8),1);
console.log('witness, memory and persistence');
await E(()=>{place(81,379);cpC().hi=1;cpOpen()});
const cmd=s=>page.locator('.cpm button').filter({hasText:s}).click();
await cmd('Talk');for(const i of [0,0,0,0,0,1])await advance(i);
await wait(()=>{if(document.querySelector('.cpm'))return true;if(!$('talk').hidden)$('talk').click();return false});
assert.equal(await E(()=>Object.values(S.ix.talk)[0].answers),'200000');
for(let j=0;j<3;j++){
 await cmd('Play');for(const i of [0,0,j])await advance(i);
 await page.locator('.ix-score').waitFor();await page.keyboard.down('d');await sleep(420);await page.keyboard.up('d');await shot('camp'+j);await key('Escape');
}
await cmd('Pack up');await wait(()=>!CP&&mode==='world');
assert.ok(await E(()=>Object.keys(cleanSave(JSON.parse(localStorage.getItem(KEY))).ix.talk).length===1));
console.log('camp talk, games, cleanup');
for(let j=0;j<20;j++){
 await E(j=>{window.ixResult=ixArcade(j)},j);await key('Space');await sleep(100);if(j===12)await shot('arcade');await key('Escape');
 assert.ok(await E(async()=>!(await ixResult)&&!document.querySelector('.ix-arcade')&&mode==='world'));
}
console.log('20 arcade entries and exits');
await selectSystem('Classic');
await E(()=>{window.ixTestFight=ixStart(1,ixN)});
await wait(()=>!!film);await sleep(800);await shot('scene');await key('Escape');
await startTeam('Classic');await wait(()=>B?.wait);
await checkSystem('classic');
await sleep(950);await shot('pair');
assert.deepEqual(await E(()=>[B.b.tf.style,B.b.tf.order,B.ixPool?.size??0]),['tag','team',0]);
const [turn,slot]=await E(()=>[B.b.turn,ixBench(B.b,0)[0]]);
await page.locator('.cmds button').filter({hasText:/^Tag\b/}).click();await shot('orders');
await page.locator('.ix-member').first().getByRole('button',{name:'Tag',exact:true}).click();
await page.waitForFunction(i=>B?.wait&&B.b.s[0].i===i,slot);
assert.deepEqual(await E(()=>[B.b.turn,B.ixPool?.size??0]),[turn,0]);
assert.ok(await page.locator('.cmds button').filter({hasText:/^Tag\b/}).isDisabled());
await E(()=>{go({a:'move',i:0})});await page.waitForFunction(t=>B?.wait&&B.b.turn>t,turn);
await E(()=>{B.b.over='win';finish()});await wait(()=>!!film);await key('Escape');await wait(()=>!ixBusy);
assert.ok(await E(()=>!!S.ix.done.e1&&isFree()));
console.log('film, free Classic tag, cooldown, real turn and simulated victory handoff');
await selectSystem('Classic');
await E(()=>{window.ixWild=wildFight(spawn(SP[7],20),'meadow')});await wait(()=>B?.wait);
await checkSystem('classic');
assert.ok(await E(()=>B.opt.ixField&&!B.b.tf));
await sleep(950);await shot('wild');assert.equal(await E(()=>B.ixPool.size),2);
await page.locator('.cmds button').filter({hasText:'Striker'}).click();
await page.locator('.ix-member').nth(1).getByText('Guard').click();
await wait(()=>B?.wait&&B.b.a(0).shield>0);
await E(()=>{B.b.over='run';finish()});await wait(()=>!B&&isFree());
console.log('two companions and selected guard');
await selectSystem('Brawl');
await E(()=>{window.ixTagTest=ixStart(6,ixN)});
await wait(()=>{if(document.querySelector('dialog.tf-setup[open]'))return true;if(!$('talk').hidden)$('talk').click();return false});
await startTeam('Brawl');await wait(()=>!!BW);
await checkSystem('brawl');
await wait(()=>BW?.wait<=0&&bwCan(BW.f[0])&&BW.f[0].y<=.05);await page.mouse.move(650,400);await shot('tag');
const tile=page.locator('.ix-tile').first();
assert.ok((await tile.boundingBox()).width<=80);
await tile.click();await page.locator('.ix-strip button').filter({hasText:'Tag'}).first().waitFor();
assert.deepEqual(await E(()=>[B.b.tf.style,BW.f.length,B.ixPool?.size??0]),['tag',2,0]);
// Observe the pending handoff before the swap. Retry only if a hit interrupts it.
const target=await E(()=>ixBench(B.b,0)[0]);
await page.waitForFunction(i=>{
 if(!BW||!bwCan(BW.f[0])||cxAl)return false;
 ixCall(i,'tag');
 return BW.f[0].trPass?.i===i&&B.b.s[0].i!==i;
},target,{timeout:15000});
await page.waitForFunction(i=>{
 if(!BW)return false;
 const f=BW.f[0];
 if(B.b.s[0].i===i)return !f.trPass&&f.c===B.b.a(0).c;
 if(!f.trPass&&bwCan(f)&&!cxAl)ixCall(i,'tag');
 return false;
},target,{timeout:15000});
await checkSystem('brawl');
console.log('delayed Brawl tag');assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
