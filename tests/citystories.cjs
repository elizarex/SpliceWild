// Seeded island inventory and local case regression.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'no-preference'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    const wait=fn=>page.waitForFunction(fn,null,{timeout:150000});
    await wait(()=>!!S&&mode==='talk');await page.evaluate(()=>{S.text='instant'});
    await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
    page.on('pageerror',e=>console.log(e.message));
    const report=await page.evaluate(()=>{
      S.party=[spawn(SP[20],25,makeRng('local'))];S.fast=true;
      return W.towns.map(t=>{
        const list=W.buildings.filter(b=>b.town===t.id);
        const doors=list.map(b=>csAddress({b,k:b.k})).filter(Boolean);
        for(const a of doors){if(!csLoot(a).label||!csCreature(a))throw Error(a.id)}
        return {id:t.id,name:t.n,metro:MT_CITY[t.id]?.d||[],places:list.map(b=>b.k),titles:csStories[t.id]?.map(s=>s.title),doors:doors.length};
      });
    });
    console.log(report.map(t=>[t.id,t.doors,t.places.length,t.titles?.length].join('/')).join(' '));
    if(process.argv[2]&&!process.argv[2].startsWith('--'))require('fs').writeFileSync(process.argv[2],JSON.stringify(report,null,2));
    assert.equal(report.length,16);
    assert.equal(report.flatMap(t=>t.titles).length,56);
    assert.equal(report.reduce((n,r)=>n+r.doors,0),246);
    const extras=await page.evaluate(()=>{
      for(const st of Object.values(csStories).flat()){
        if(!st.types.every(t=>TYPES[t])||st.spots.length!==3||st.ask.length!==2)throw Error(st.title);
      }
      const cards=Object.values(csExtras).flat();
      for(const r of cards)for(const k of ['who','lead','spots','find','mail','fight','after'])if(!r[k])throw Error(k);
      return cards.length;
    });
    assert.equal(extras,96);
    await page.evaluate(()=>{enterRoom(W.buildings.find(b=>b.town==='b'&&b.k==='smith'))});
    await wait(()=>room?.k==='smith'&&csHere());
    const act=k=>page.locator('[data-case="'+k+'"]').click({timeout:5000});
    await page.click('#csDoor',{timeout:7000});
    await act('talk');
    if(process.argv.includes('--pictures'))await page.screenshot({path:'../case.jpg'});
    await act('ask1');await act('track');await act('spot2');await act('again');await act('spot0');await act('pc');
    await act('trace');await act('back');
    await act('atlas');
    assert.equal(await page.locator('#pbody details').count(),16);
    await page.evaluate(()=>closePanel());
    const state=await page.evaluate(()=>{
      const a=csAddress(room),data=cleanSave(upgrade(JSON.parse(JSON.stringify(snapshot()))));
      const q=data.got.csFiles[a.id];
      return [q.loot,q.pc,q.route];
    });
    assert.deepEqual(state,[true,true,2]);
    await page.evaluate(()=>{enterRoom(W.buildings.find(b=>b.town==='b'&&b.k==='shop'))});
    await wait(()=>room?.k==='shop'&&csHere());
    await page.click('#csDoor');await act('talk');await act('ask0');await act('track');await act('spot0');
    assert.equal(await page.evaluate(()=>S.got.csFiles[csAddress(room).id].extra),'shop');
    await act('pc');await act('reply');
    await page.evaluate(()=>{enterRoom(W.buildings.find(b=>b.town==='b'&&b.k==='smith'));closePanel()});
    await wait(()=>room?.k==='smith'&&csHere());
    await page.click('#csDoor');
    assert.equal(await page.locator('[data-case=track]').count(),0);
    await act('duel');
    await act('fight');
    await wait(()=>mode==='battle'&&!!B);
    console.log('PASS case, search, PC, signal, atlas, battle',await page.evaluate(()=>[B.opt.foeName,stage.scene?.userData.expressArena]));
    await wait(()=>B?.wait||BW);
    await page.evaluate(()=>{B.b.over='win';finish()});
    await wait(()=>!B&&mode==='world'&&document.querySelector('[data-case=back]'));
    assert.equal(await page.evaluate(()=>S.got.csFiles[csAddress(room).id].win),true);
    await act('back');await act('signal');await act('wild');
    await wait(()=>B?.wait||BW);
    await page.evaluate(()=>{B.b.over='tame';finish()});
    await wait(()=>!B&&mode==='world'&&document.querySelector('[data-case=back]'));
    assert.deepEqual(await page.evaluate(()=>[S.party.length,S.got.csFiles[csAddress(room).id].seen]),[2,true]);
    console.log('PASS scripted duel victory and capture handoffs');
    await page.evaluate(()=>{closePanel();guidePanel()});
    await page.getByRole('button',{name:'Island atlas'}).first().click({timeout:5000});
    if(process.argv.includes('--pictures'))await page.screenshot({path:'../atlas.jpg'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
