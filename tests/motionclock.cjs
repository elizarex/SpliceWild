// node tests/brawlflow.cjs [optional screenshot path]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:640,height:400}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.join(root,'index.html')).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    await page.waitForFunction(()=>!!S&&mode==='talk',null,{timeout:60000});
    await page.evaluate(()=>{
      document.getElementById('talk').hidden=true;S.bmode='brawl';const r=makeRng('bc'),a=spawn(SP[20],40,r),z=spawn(SP[41],40,r);
      a.w=z.w=null;a.tr=[];z.tr=[];S.party=[a];mode='talk';
      startBattle(S.party,[z],{biome:'meadow'});
    });
    await page.waitForFunction(()=>BW&&BW.t>.6&&!(BW.wait>0),null,{timeout:90000});
    const results=await page.evaluate(()=>{
      Math.random=makeRng('flow');const w=BW,[f,e]=w.f,dt=1/60,checks=[];
      function check(ok,name){if(!ok)throw Error(name+JSON.stringify([e.st,e.stun,e.gp,w.stop,w.cine?.k,e.guard]));checks.push(name)}
      function reset(){
        for(const q of w.f)Object.assign(q,bwFighter(q.s,q.s?1.25:0,0));
        w.stop=0;w.cine=null;w.slow=null;w.clT=1e9;w.combo=[0,0];
      }
      // Isolate the original attack paths here. taglink.cjs covers the new duel and rush.
      SZ.use.duel=0;SZ.use.rush=0;
      reset();
      const moves=BASE_MOVES.concat(SIG_MOVES);
      const kinds=new Set();
      for(const m of moves){
        const plan=maPlan(m);kinds.add(plan.kind);
        const q=maStrike(0,m,'jab');
        if(!CLIPS[q]||plan.hit&&!CLIPS[plan.hit])throw Error('bad clip '+m.n+' '+q+' '+plan.hit);
        for(const t of [0,.25,.5,.75,1]){
          const p=zeroPose();maPose(t,p,{n:q,motionKind:plan.kind,beat:1});
          for(const k in p)if(typeof p[k]==='number'&&!Number.isFinite(p[k]))throw Error(m.n+' invalid '+k);
        }
      }
      check(kinds.size>=10,'move variety');
      check(bwSpeedValue(undefined)===1&&bwSpeedValue(NaN)===1,'old save');
      const input=bwSpeedControl().querySelector('input');
      for(const speed of [.5,1,2]){
        input.value=speed;input.dispatchEvent(new Event('input'));
        check(Math.abs(bwTempo(w)-.82*speed)<.001,'speed '+speed);
        check(cleanSave(JSON.parse(JSON.stringify(S))).brawlSpeed===speed,'save '+speed);
        check(bwTempo({cine:{k:'szd'}})===1,'duel independent');
      }
      S.brawlSpeed=1;bwPause();
      check(document.querySelector('.bzp input[type=range]'),'pause slider');
      return [moves.length,kinds.size,checks];
    });
    console.log(results);
    await page.screenshot({path:process.argv[2]+'/slider.jpg'});
    await page.evaluate(()=>{bwResume();bwThink=()=>{};const [a,b]=BW.f;a.x=-1;b.x=1;a.z=b.z=0;bwAttack(a,'l1',1)});
    await page.waitForTimeout(180);
    await page.screenshot({path:process.argv[2]+'/exchange.jpg'});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
