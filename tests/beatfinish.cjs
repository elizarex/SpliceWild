// From parliament: node tests/beatfinish.cjs [existing screenshot directory]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1096,height:710},reducedMotion:'no-preference'});
    const E=(...args)=>page.evaluate(...args),wait=f=>page.waitForFunction(f,null,{timeout:60000});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    assert.equal(await page.locator('script[src*="js/beatfinish.js"]').count(),1,'Load beatfinish.js once');
    await page.fill('#seed','demo');await page.click('#btnNew');
    await wait(()=>!!S&&mode==='talk');
    await E(()=>{S.text='instant';S.fast=true;S.bmode='classic';S.timing='normal';S.mute=true});
    await wait(()=>{
      if(mode==='world'&&!film)return true;
      if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();
      return false;
    });
    await E(()=>{
      const mon=i=>spawn(SP[i],30,makeRng('beat-test'+i));
      S.party=[mon(20)];delete S.party[0].w;
      window.bfTestMove=BASE_MOVES.find(m=>m.d==='slam'&&beatsOf(m).length===4&&!isBD(m));
      if(!bfTestMove)throw Error('No four-beat melee move');
      startBattle(S.party,[mon(41)],{biome:'meadow'});
    });
    await wait(()=>B?.wait);
    await E(()=>{
      B.wait=false;
      const original=awaitPress,render=runCam;
      // Drive the real judgement callback with battle-clock timestamps, so a slow
      // software renderer cannot turn a perfect input into a late one.
      awaitPress=function(r,win,auto){
        const pending=original(r,win,auto),t=window.bfTrial;
        t.count.push(r.bfLeft);
        const due=r.t0+r.gap;
        if(t.count.length!==t.miss)bpTimer(()=>{
          if(press&&arena.ring===r)press('h',due);
        },due-bpNow());
        if(t.pause&&t.count.length===1)bpPause();
        return pending;
      };
      runCam=function(now,dt,C,asp){
        const before=arena.punch,t=window.bfTrial;
        render(now,dt,C,asp);
        if(t&&B?.bfContact!=null){
          t.restored&&=before===arena.punch;
          const key=B.bfFinish?'last':'early';
          t[key]=Math.max(t[key],cam.fov-C.fov);
        }
      };
      window.bfRun=(pause,miss)=>{
        const t=window.bfTrial={pause,miss,count:[],early:0,last:0,restored:true};
        combo({m:bfTestMove,kind:'move'}).then(result=>{t.result=result});
      };
      bfRun(true,0);
    });
    await wait(()=>bpPaused());
    const frozen=()=>E(()=>[bpNow(),arena.ring.bfLeft,arena.hits]);
    const before=await frozen();await page.waitForTimeout(1100);
    assert.deepEqual(await frozen(),before);assert.deepEqual(before.slice(1),[4,0]);
    await page.keyboard.press('Escape');
    const shot=async name=>{
      if(process.argv[2])await page.screenshot({path:path.join(process.argv[2],'beat-'+name+'.png')});
    };
    if(process.argv[2]){
      await page.waitForTimeout(180);await shot('start');
      await wait(()=>arena.hits>=2||bfTrial.result);await shot('middle');
      await wait(()=>B.bfFinish||bfTrial.result);await shot('finish');
    }
    await wait(()=>!!bfTrial.result&&B.bfContact==null);
    const read=()=>E(()=>bfTrial),full=await read();
    console.log('Classic',full);
    assert.deepEqual(full.count,[4,3,2,1]);
    assert.deepEqual(full.result,{hits:4,n:4,perfect:4,countered:false});
    assert.ok(full.restored&&full.last>full.early&&full.early>0,'camera release and heavier finish');
    await E(()=>bfRun(false,2));await wait(()=>!!bfTrial.result);
    const miss=await read();
    assert.deepEqual(miss.count,[4,3]);assert.equal(miss.result.hits,1);assert.equal(miss.last,0);
    await page.emulateMedia({reducedMotion:'reduce'});
    await wait(()=>isStill.matches&&B.bfContact==null);
    await E(()=>bfRun(false,0));
    if(process.argv[2]){await page.waitForTimeout(260);await shot('reduced')}
    await wait(()=>!!bfTrial.result);
    const still=await read();
    assert.deepEqual(still.count,full.count);assert.deepEqual(still.result,full.result);
    assert.equal(still.early+still.last,0);
    assert.deepEqual(await E(()=>[S.bmode,B.mode,!!arena.ring,!!press]),['classic','classic',false,false]);
    assert.deepEqual(errors,[]);console.log('PASS Classic, pause, miss and reduced motion');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
