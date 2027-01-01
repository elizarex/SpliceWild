// Edge integration check for the final taglink wrapper and live Brawl inputs.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');

(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:960,height:600},reducedMotion:'reduce'});
    page.setDefaultTimeout(90000);
    const E=(...args)=>page.evaluate(...args),wait=f=>page.waitForFunction(f,null,{timeout:90000});
    const errors=[];
    page.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.error(e.stack)});
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    await wait(()=>!!S&&mode==='talk');
    await E(()=>{S.text='instant';S.fast=true;S.timing='auto';S.mute=true});
    await wait(()=>{
      if(mode==='world'&&!film)return true;
      if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();
      return false;
    });
    await E(()=>{if(room)closeRoom();hud()});
    if(!await E(()=>!!document.querySelector('script[src$="taglink.js"]')))
      await page.addScriptTag({path:path.resolve(__dirname,'../js/taglink.js')});
    await E(()=>{
      S.bmode='brawl';S.tf=tfClean({style:'tag',order:'ask'});
      const mon=i=>spawn(SP[i],35,makeRng('team-test-'+i));
      S.party=[20,41].map(mon);
      startBattle(S.party,[25,31].map(mon),{trainer:true,foeName:'Test',ixPair:true});
    });
    await wait(()=>{
      document.querySelector('dialog.tf-setup .tf-start')?.click();
      return BW&&BW.wait<=0&&!BW.busy&&!BW.cine&&bwCan(BW.f[0])&&BW.f[0].y<=.05;
    });
    await E(()=>{
      const w=BW,b=B.b,[f,d]=w.f;
      function check(ok,msg){if(!ok)throw Error(msg)}
      function key(k,down=true){
        window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k,bubbles:true,cancelable:true}));
      }
      function reset(){
        for(const p of w.f)Object.assign(p,{x:(p.s?1:-1)*cdtTouch()/2,z:0,face:p.s?-PI/2:PI/2,
          y:0,st:'idle',guard:0,inv:0,stun:0,got:0,gotT:0,atk:null,buf:null,t:0,vx:0,vy:0,vz:0});
        w.stop=w.tagT=0;
      }
      check(b.tf.style==='tag','setup');
      reset();key('v');key('z');check(f.buf==='grab','guard grab');key('z',false);key('v',false);
      for(const p of w.f){p.st='grab';p.t=.12}
      bwGrabStep(f,1/60);
      check(!w.cine&&f.st==='hurt'&&d.st==='hurt'&&f.vx*d.vx<0,'throw break');
      reset();S.timing='relaxed';
      const c=SZ.rush(1);
      c.t=c.span*.62;
      const answer=['','x',' ','c'][c.q.pattern[0]];
      w.pause=1;bwPress(f,'x');check(!c.pick,'paused prompt');w.pause=0;
      key(answer);key(answer,false);
      check(c.q.perfect===1&&!c.hit,'timed read');
      for(let i=0;i<40&&w.cine;i++)bwCine(1/60);
      check(!w.cine&&!SZ.ui(),'rush cleanup');
      reset();SZ.rush(0);key('Shift');key('Shift',false);check(!w.cine,'skip');
      reset();const missed=SZ.rush(0);bwCine(missed.span);
      check(!missed.hit,'timeout should not attack for you');
      for(let i=0;i<40&&w.cine;i++)bwCine(1/60);
      reset();w.t=30;d.in.v=true;d.crWindow=.1;
      bwAttack(f,'rush',true);bwLand(0,f.atk);
      check(!w.cine&&f.st==='hurt','perfect guard must stop rush');
      d.in.v=false;d.crWindow=0;
      reset();d.guard=1;d.st='guard';
      bwAttack(f,'l1',true);key('v');key('Tab');bwLand(0,f.atk);
      check(!f.atk.tlRequest&&!b.s[1].i,'blocked snap');
      key('Tab',false);reset();bwAttack(f,'l1',true);bwLand(0,f.atk);key('Tab');
      check(b.s[1].i===1&&d.c===b.a(1).c&&w.trRivalT>w.t&&!w.swaps.length,'forced swap');
      key('v',false);key('Tab',false);
      reset();bwAttack(f,'l1',true);key('Tab');bwLand(0,f.atk);
      d.ai.t=2;d.ai.plan=[];
      for(let i=0;i<18&&!b.s[0].i;i++)bwTick(1/60);
      check(b.s[0].i===1&&f.st==='atk'&&w.combo[0]>0&&d.trChain,'combo tag');
      reset();
      const duel=SZ.duel(1,{m:b.a(1).c.mv.find(m=>m.p)},null);
      key('Shift');key('Shift',false);
      check(duel.ph===2,'skip during duel opening');
    });
    if(process.env.TL_SCREEN)await page.screenshot({path:process.env.TL_SCREEN});
    assert.deepEqual(errors,[]);
    console.log('PASS guard grab, throw break, rush timing/pause/skip, duel skip, perfect guard, block, snapback and combo tag');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
