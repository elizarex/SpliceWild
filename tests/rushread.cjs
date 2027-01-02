// Reproducible render comparison in an isolated browser.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
  const browser=await chromium.launch({...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'msedge'}),args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'no-preference'}),errors=[];
    page.setDefaultNavigationTimeout(150000);
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(process.env.BASE?process.env.BASE+'/index.html':pathToFileURL(path.join(__dirname,'../index.html')).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    const wait=fn=>page.waitForFunction(fn,null,{timeout:150000});
    await wait(()=>!!S&&mode==='talk');await page.evaluate(()=>{S.text='instant'});
    await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
    page.on('pageerror',e=>console.log(e.message));
    console.log(errors);await page.evaluate(()=>{S.party=[spawn(SP[5],20,makeRng('demo'))];S.bmode='brawl';startBattle(S.party,[spawn(SP[15],20,makeRng('rival'))],{trainer:1,foeName:'Rival',biome:'meadow'})});
    await wait(()=>BW&&BW.wait<=0);
    await page.evaluate(()=>{
      const check=(v,msg)=>{if(!v)throw Error(msg)};
      for(const side of [0,1]){
        const q=rrDeal('grab',side,()=>0);
        check(rrPick(q,side?1:2)===8&&!rrPick(q,2),'grab');
        const p=rrDeal('super',side,()=>.5);
        check(p.pattern.length===6&&p.pattern.every((k,i)=>rrPick(p,k)===(i===5?12:0))&&!rrPick(p,2),'six beat super');
        const timed=rrDeal('super',side,()=>0);
        let award=0;
        for(let i=0;i<6;i++){timed.left=timed.span*(1-(i+.62)/6);award+=rrPick(timed,1)}
        check(award===18&&!rrPick(timed,1),'perfect sequence pays once');
        const bad=rrDeal('super',side,()=>0);
        check(!rrPick(bad,2)&&bad.done&&!rrPick(bad,1),'wrong');
      }
      bwThrow(0,0);
      check(document.getElementById('rrPanel'),'No grab panel '+BW.cine?.k+' '+bwThrow.toString().slice(0,200)+' '+B.b.opt.spectate);
      const panel=document.getElementById('rrPanel');
      check(panel.querySelector('button').textContent.includes('Z'),'action label');
      BW.pause=1;gpSend('keydown','x');BW.pause=0;
      check(!panel.children[2].hidden,'paused');
      gpSend('keydown','x',null,true);
      check(!panel.children[2].hidden,'repeat');
      gpSend('keydown','x');
      check(!BW.f[0].buf,'leaked heavy');
      check(panel.children[2].hidden,'choice');
    });
    await wait(()=>BW&&!BW.cine&&!document.getElementById('rrPanel'));
    await page.evaluate(()=>{
      SZ.use.duel=false; // Test the legacy panel, not the side-view duel.
      const c={k:'sup',s:0,m:{p:50},t:0,z:.8,d:1};
      BW.cine=c;bwCine(.001);
      const panel=document.getElementById('rrPanel');
      if(!panel)throw Error('No super panel');
      B.b.a(0).sp=0;
      const seq=panel.children[1].textContent.match(/[123]/g);
      seq.forEach((key,i)=>{
        if(i%3===0)panel.querySelectorAll('button')[key-1].click();
        else if(i%3===1)gpSend('keydown','zxc'[key-1]);
        else window.dispatchEvent(new KeyboardEvent('keydown',{key}));
      });
      if(B.b.a(0).sp!==12)throw Error('super reward');
      BW.cine=null;bwTick(.016);
      if(document.getElementById('rrPanel'))throw Error('stale panel');
    });
    assert.deepEqual(errors,[]);console.log('PASS grab, matching, one payout, wrong input and cleanup');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
