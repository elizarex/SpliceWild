// Reproducible render comparison in an isolated browser.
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
    const out=process.argv[2];
    const shot=async name=>{if(out)await page.screenshot({path:path.join(out,name+'.png')})};
    await page.evaluate(()=>{
      const mon=i=>spawn(SP[i],28,makeRng('select'+i));
      S.party=[5,15,20,7,22,6].map(mon);S.bmode='classic';
      window.aeroFoes=[10,42,19,32].map(mon);cbModes();
    });
    await page.waitForSelector('#cb-modes.ae-select');
    await page.waitForTimeout(850);
    await shot('modes');
    await page.keyboard.press('ArrowDown');await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(500);await shot('brawlmode');
    await page.locator('#cb-modes .cb-ladder button').last().click();
    assert.equal(await page.evaluate(()=>S.bmode),'brawl');
    const open=async()=>{await page.evaluate(()=>{window.pickResult=null;tfSetup(S.party,{ixTag:true},window.aeroFoes).then(team=>window.pickResult=team)});
      await page.waitForSelector('dialog.tf-setup.ae-select');await page.waitForTimeout(920)};
    await open();await shot('teams');
    await page.locator('.you button.tf-face').nth(1).click();
    await page.locator('[data-tf="style-strikers"]').click();
    await page.waitForTimeout(440);await shot('strikers');
    await page.locator('.tf-more').click();await page.waitForTimeout(400);await shot('rules');
    await page.locator('.tf-more').click();
    await page.evaluate(()=>{window.flightObserved=false;new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(n=>n.id==='atFlight')))window.flightObserved=true;
    }).observe(document.body,{childList:true})});
    await page.locator('.tf-start').click();
    await wait(()=>!!window.pickResult);
    assert.ok(await page.evaluate(()=>window.flightObserved&&window.pickResult[0]===S.party[1]&&S.tf.style==='strikers'));
    await page.waitForTimeout(700);assert.equal(await page.locator('#atFlight').count(),0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width:960,height:600});await open();await shot('compact');
    await page.locator('.tf-start').click();assert.equal(await page.locator('#atFlight').count(),0);
    await wait(()=>!!window.pickResult);
    await page.emulateMedia({reducedMotion:'no-preference'});
    console.log('PASS modes, team order, strikers, rules, start and reduced motion');
    await page.evaluate(()=>{S.party=[spawn(SP[5],28,makeRng('select5'))];S.bmode='brawl';startBattle(S.party,[spawn(SP[15],28,makeRng('select15'))],{trainer:1,foeName:'Test',biome:'meadow'})});
    await wait(()=>BW&&BW.wait<=0);
    const impact=await page.evaluate(()=>{
      const [a,b]=BW.f;
      a.x=-.65;b.x=.65;a.z=b.z=0;b.inv=0;b.guard=0;
      const before=SHOT.brawl().f;
      bwLand(0,BW_ATK.h,{shot:true});
      const shot=SHOT.brawl();
      return [before,shot.f,...shot.l,...shot.p];
    });
    console.log(impact);assert.ok(impact.every(Number.isFinite)&&impact[1]<impact[0]);
    await page.waitForTimeout(700);if(out)await page.screenshot({path:process.argv[2]+'/fighter.png'});
    assert.deepEqual(errors,[]);

  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
