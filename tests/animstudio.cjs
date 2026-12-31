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
    await page.evaluate(()=>{S.party=[spawn(SP[20],20,makeRng('demo'))];settingsPanel()});
    await page.click('#axLaunch');
    if(!await page.locator('#axStudio').count())throw Error('Studio startup failed '+errors.join());
    if(process.argv[2]){
      await page.locator('#axRef input[type=file]').setInputFiles(process.argv[2]);
      const ready=()=>page.waitForFunction(()=>{const v=document.querySelector('#axRef>.axVideo').shadowRoot.querySelector('video');return v.readyState>=2&&!v.seeking});
      await ready();
      await page.evaluate(()=>{const shadow=$('axRef').querySelector('.axVideo').shadowRoot;window.ref=shadow;shadow.querySelector('video').currentTime=Math.min(6,shadow.querySelector('video').duration*.2)});
      await ready();
      if(process.env.AX_DETECT){
        await page.evaluate(()=>ref.querySelector('#detect').onclick());
        await wait(()=>!ref.querySelector('small').textContent.startsWith('Loading'));
        console.log(await page.evaluate(()=>ref.querySelector('small').textContent));
        await page.evaluate(()=>{ref.querySelector('#erase').click();ref.querySelector('#points').click()});
      }
      await page.evaluate(()=>{const q=s=>ref.querySelector(s);q('#points').click();const c=q('canvas'),b=c.getBoundingClientRect();for(const [i,x,y] of [[0,.45,.4],[3,.48,.53],[4,.5,.56]]){q('[aria-label=Joint]').value=i;c.dispatchEvent(new PointerEvent('pointerdown',{clientX:b.x+x*b.width,clientY:b.y+y*b.height,pointerId:1}))}q('#follow').click()});
      await page.waitForFunction(()=>/Review|lost/.test(ref.querySelector('small').textContent));
      console.log(await page.evaluate(()=>{ref.querySelector('#apply').click();return ref.querySelector('small').textContent}));
      await page.click('#axUndo');await page.evaluate(()=>ref.querySelector('#clear').click());
    }
    await page.selectOption('#axChannel','aR');
    await page.evaluate(()=>{const s=$('axValue');s.value='1.3';s.dispatchEvent(new Event('input'))});
    await page.click('#axKey');
    await page.screenshot({path:'docs/proofs/studio.png'});
    const [dl]=await Promise.all([page.waitForEvent('download'),page.click('#axExport')]);
    const data=require('fs').readFileSync(await dl.path());
    assert.equal(JSON.parse(data).tracks.aR[0][1],1.3);
    await page.click('#axUndo');
    await page.setInputFiles('#axFile',{name:'test.anim.json',mimeType:'application/json',buffer:data});
    await wait(()=>$('axNote').textContent.includes('is open.'));
    await page.click('#axApply');
    await page.click('#axClose');
    assert.equal(await page.evaluate(()=>{const o=zeroPose();CLIPS.jab(0,o);return o.aR}),1.3);
    await page.evaluate(()=>{closePanel();S.bmode='brawl';startBattle(S.party,[spawn(SP[7],20,makeRng('rival'))],{trainer:1,foeName:'Rival',biome:'meadow'})});
    await wait(()=>BW&&BW.wait<=0);
    await page.evaluate(()=>rigOf(0).play('jab',700));
    await page.waitForTimeout(320);
    assert.deepEqual(errors,[]);console.log('PASS edit, export, import and Brawl');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

