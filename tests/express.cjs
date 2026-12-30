// Disposable railway journey. Test the overlays, then script a victory to check rewards.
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
    page.on('pageerror',e=>console.log(e.stack));
    await page.evaluate(async()=>{
      S.party=[spawn(SP[20],25,makeRng('train'))];S.fast=true;
      await mtBoard('c','i');
    });
    await wait(()=>room?.k==='car'&&mode==='world');
    await page.evaluate(()=>{
      room.exChecked=true;room.exBusy=true;mode='express';$('hud').hidden=true;
      window.runFilm=(async()=>{
        await exTicket(S.party[0],false);
        await exIntro(S.party[0]);
        window.fpsOn=true;
        window.outcome=await exFPS(S.party[0]);
        await exTicket(S.party[0],true);
      })();
    });
    if(process.argv.includes('--pictures')){
      await page.getByText(/Steal every monster aboard/).first().waitFor({timeout:30000});
      await page.waitForTimeout(350);
      await page.screenshot({path:'../carriage.jpg'});
    }
    await wait(()=>window.fpsOn);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(3100);
    if(process.argv.includes('--pictures'))await page.screenshot({path:'../shoot.jpg'});
    await page.keyboard.press('e');await page.keyboard.press('r');
    await page.keyboard.press('Escape');await page.keyboard.press('q');
    await page.evaluate(()=>window.runFilm);
    assert.equal(await page.evaluate(()=>window.outcome),false);
    console.log('PASS films, FPS and exit');
    const result=await page.evaluate(async()=>{
      mode='world';room.exBusy=false;$('hud').hidden=false;
      const coins=S.coins;
      exTicket=exIntro=async()=>{};exFPS=async()=>true;say=async()=>0;
      const random=Math.random,clock=room.T;
      room.T0=clock+3;room.exChecked=false;
      try{
        Math.random=()=>.99;
        if(exTrainTick(room)||!room.exChecked)throw Error('missed roll');
        Math.random=()=>0;
        if(exTrainTick(room))throw Error('rolled twice');
        room.exChecked=false;
        if(!exTrainTick(room)||!room.exBusy)throw Error('no raid');
        room.tick2(0,1);
        if(room.T!==clock)throw Error('arrival ran during raid');
      }finally{Math.random=random}
      for(let i=0;i<20&&room.exBusy;i++)await Promise.resolve();
      await exJourney(room,true);
      return [S.coins-coins,room.exBusy,mode,S.got.exRescue];
    });
    assert.deepEqual(result,[350,false,'world',1]);
    console.log('PASS single reward');
    await page.evaluate(()=>{exJourney(room,false)});
    await wait(()=>B&&stage.scene?.userData.expressArena==='train');
    console.log('PASS carriage battle');
    if(process.argv.includes('--pictures')){await page.waitForTimeout(8500);await page.screenshot({path:'../arena.jpg'})}
    const actual=await page.evaluate(()=>{
      const b=room.b,old=room.k;
      room.k='shop';room.b={k:'shop'};
      const opt=B.opt;B.opt={};
      openStage('meadow',false,{});
      const k=stage.scene.userData.expressArena;
      room.b=b;room.k=old;B.opt=opt;return k;
    });
    assert.equal(actual,'market');
    console.log('PASS indoor shop');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

