// From game root, with Edge installed and playwright-core + three@0.128.0 in tests/node_modules.
// node tests/creator.cjs [optional directory for screenshots]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('path'),{pathToFileURL}=require('url');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:960,height:600}});
    const errors=[],E=(...args)=>page.evaluate(...args);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    if(!process.argv[2])await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1});
    await page.goto(pathToFileURL(path.resolve('index.html')).href);
    await page.waitForFunction(()=>!!R3);
    // Initialise a real island, replacing the whole opening with an empty handoff.
    await E(async()=>{
      opening=async()=>{mode='world';$('hud').hidden=false};
      await newGame('demo');
      save(true);
    });
    const state=()=>E(()=>[S.name,W.name,S.seed,S.coins,S.bag,S.swords,S.party.length,S.hl?.own||{}]);
    const before=await state(),old=await E(()=>localStorage.getItem(KEY));
    const begin=()=>E(()=>{
      window.resolutions=[];window.events=[];
      const dress=hlDress,persist=save;
      hlDress=()=>{const key=HL.hk;dress();if(HL.hk!==key)events.push('dress')};
      save=(...args)=>{const r=persist(...args);if(!ccPending)events.push('save');return r};
      window.initial=JSON.stringify([S.hl?.hero,HERO]);
      const p=ccOpen();
      p.then(n=>{events.push('resolved');resolutions.push([n,HERO.skin,JSON.parse(localStorage.getItem(KEY)).hl.hero])});
      return p===ccOpen()&&!film;
    });
    assert.ok(await begin());
    const dialog=page.locator('#cc-creator'),done=dialog.locator('.cc-done');
    const pick=label=>dialog.getByRole('button',{name:label,exact:true}).click();
    const photo=async tag=>{
      const size=await E(()=>{const d=$('cc-creator');return [d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight]});
      assert.deepEqual(size,[0,0]);
      if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],tag+'.png')});
    };
    await page.fill('#cc-name','  <>  ');
    assert.ok(await done.isDisabled());
    await page.fill('#cc-name','Fern Vale');
    await page.keyboard.press('Escape');
    assert.ok(await dialog.isVisible());
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowRight');
    assert.equal(await E(()=>document.activeElement.textContent),'Hair');
    await page.keyboard.press('Tab');
    assert.equal(await E(()=>document.activeElement.title),'Slept on it');
    const tab=label=>dialog.getByRole('tab',{name:label,exact:true}).click();
    const image=()=>E(()=>document.querySelector('#cc-creator canvas').toDataURL());
    for(const label of ['>Body','Build · Broad','Skin tone · Umber','Face shape · Soft','>Hair','Haircut · Long, with opinions','Hair colour · Ginger',
      '>Face','Face · Glasses','>Clothes','Outfit · Ring tee','Colours · Set 2','Outfit · Plain jacket','Hat · No hat',
      'Jacket · Teal','Trousers · Sand','Bag · No bag','Bag · Brick','Turn right','Turn left','Surprise me','back']){
      if(label[0]==='>'){await tab(label.slice(1));continue}
      if(label==='back')continue;
      const was=await image();await pick(label);assert.ok((await image())!==was,label);
    }
    // The dice may land anywhere: put every choice back by hand.
    for(const label of ['>Body','Build · Broad','Face shape · Soft','>Hair','Haircut · Long, with opinions','Hair colour · Ginger','Beard · None','>Clothes',
      'Outfit · Plain jacket','Jacket · Teal','Trousers · Sand','Hat · No hat','Bag · Brick','>Face']){
      if(label[0]==='>')await tab(label.slice(1));else await pick(label);
    }
    {const on=dialog.locator('[data-page=Face] [aria-pressed=true]');while(await on.count())await on.first().click()}
    await pick('Face · Glasses');await tab('Body');
    await photo('cc-back');
    await pick('Skin tone · Umber');
    await photo('cc-small');
    await page.setViewportSize({width:1536,height:730});
    await photo('cc-window');
    await page.setViewportSize({width:1920,height:1080});
    await photo('cc-large');
    await E(()=>{save(true);document.dispatchEvent(new Event('visibilitychange'))});
    assert.equal(await E(()=>localStorage.getItem(KEY)),old);
    assert.ok(await E(()=>initial===JSON.stringify([S.hl?.hero,HERO])&&!resolutions.length));
    // A denied storage write must leave the promise pending and allow a retry.
    await E(()=>{window.ccOriginalSetItem=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('full')}});
    await done.click();
    assert.ok(await E(()=>!!ccPending&&!resolutions.length&&HERO.skin===HL.base.skin));
    assert.equal(await E(()=>localStorage.getItem(KEY)),old);
    await E(()=>{Storage.prototype.setItem=window.ccOriginalSetItem;events.length=0});
    await done.click();
    assert.ok(await E(()=>!ccPending),JSON.stringify(await E(()=>[events,localOk,typeof Storage.prototype.setItem])));
    const [result,order]=await E(()=>[resolutions,events]);
    assert.deepEqual(order.slice(0,3),['dress','save','resolved']);
    assert.equal(result.length,1);
    const hero={name:'Fern Vale',skin:'#75412f',style:'long',hair:'#c0622c',hat:0,bag:'#8a3a3a',shirt:'#2f8f8a',pants:'#c8b48a',soft:1,beard:0,base:'broad:glasses'};
    assert.deepEqual(result[0],[hero.name,hero.skin,hero]);
    assert.ok(await E(()=>!S.of||!Object.keys(S.of.own).length));
    assert.deepEqual(await state(),before);
    console.log('Free creation, draft isolation, single resolution, inventory and island passed');
    async function resume(){
      await page.reload();await page.click('#btnContinue');
      await page.waitForFunction(()=>mode==='world'&&!!S);
      assert.equal(await dialog.count(),0);
      assert.deepEqual(await E(()=>S.hl.hero),hero);
      assert.deepEqual(await E(()=>[HERO.skin,HERO.shirt,S.name,W.name,S.seed]),[hero.skin,hero.shirt,...before.slice(0,3)]);
    }
    await resume();
    await E(()=>{CT.enter('c','plaza');const open=()=>HL_SH.tailor.open(open);open()});
    const coins=await E(()=>S.coins);
    await page.locator('#pbody button[aria-label="Mustard"]').first().click();
    hero.shirt='#d9a13c';
    assert.equal(await E(()=>S.coins),coins-40);
    assert.deepEqual(await E(()=>S.hl.hero),hero);
    await E(()=>{closePanel();save(true)});
    await resume();
    assert.equal(await E(()=>S.coins),coins-40);
    // Older wardrobes without name or skin still use their saved clothing and base complexion.
    await E(j=>{clearTimeout(saveT);toTitle();const d=JSON.parse(j);d.hl={hero:{shirt:'#7a2036',bag:0,hat:0}};localStorage.setItem(KEY,JSON.stringify(d))},old);
    await page.reload();await page.click('#btnContinue');
    await page.waitForFunction(()=>mode==='world'&&!!S);
    assert.equal(await dialog.count(),0);
    assert.deepEqual(await E(()=>[HERO.skin===HL.base.skin,HERO.shirt,HERO.nobag,HERO.hat,S.hl.hero]),[true,'#7a2036',1,null,{shirt:'#7a2036',bag:0,hat:0}]);
    assert.deepEqual(errors,[]);
    console.log('Continue, 40-coin city tailor purchase, name and skin after reload passed');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
