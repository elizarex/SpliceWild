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
      reset();f.vx=9;f.dash=.2;f.in.v=true;bwStep(f,dt);
      check(f.x===0&&f.vx===0&&f.guard,'planted guard');
      reset();e.x=6;bwRollOrGrab(f,'grab');
      for(let i=0;i<30;i++)bwStep(f,dt);
      check(!w.cine&&f.x===0,'grab whiff stays planted');
      reset();bwAttack(f,'l1',1);
      for(let i=0;i<16&&!f.hit;i++)bwStep(f,dt);
      check(f.hit&&e.got,'normal connects');
      bwPress(f,'grab');
      for(let i=0;i<22&&!w.cine;i++){bwStep(f,dt);if(!w.cine)bwStep(e,dt)}
      check(w.cine?.bcT===0,'normal into grab');
      const A=B.b.a(0),slot=A.c.mv.findIndex(m=>m.p);
      check(slot>=0,'damage move');A.sp=bwCost(A.c.mv[slot]);w.t+=.26;
      bwPress(f,'c'+slot);
      check(w.cine?.k==='sup'&&A.sp===0,'base meter throw super');
      reset();e.x=8;A.sp=100;bwSpecial(f,slot);w.cine.go=1;w.cine.t0=0;w.cine.z=0;
      Object.assign(w.cine,{melee:true,fx:0,fz:0,d:1.23});
      const hp=B.b.a(1).c.hp;
      for(let i=0;i<70;i++)bwCine(dt);
      check(f.x<=1.36&&hp===B.b.a(1).c.hp&&w.cine.miss,'distant melee misses');
      reset();A.sp=50;w.cine={k:'sup',s:1,m:{p:40},go:1};e.st='cine';
      for(const key of ['v','c'])window.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
      for(const key of ['c','v'])window.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
      check(!w.cine&&A.sp===25&&e.st==='hurt','super interrupt');
      reset();bwThrow(0,0);
      for(let i=0;i<15;i++){w.t+=dt;bwCine(dt)}
      bwPress(f,'z');
      check(!w.cine&&f.st==='atk','throw to light');
      for(let i=0;i<15&&!f.hit;i++){bwStep(f,dt);bwStep(e,dt)}
      check(f.hit,'throw follow-up lands');
      reset();f.vx=15.5;f.dash=.15;bwPress(f,'z');bwStep(f,dt);
      check(f.atk.n==='rush'&&f.vx>11&&f.vx<13,'dash carry');
      for(let i=0;i<5&&!f.hit;i++)bwStep(f,dt);
      check(f.hit&&w.stop===.1,'rush impact');
      check(!f.dash,'rush consumes dash');
      const speed=f.vx;bwStep(f,dt);check(f.vx<speed*.8,'plant');
      bwPress(f,'z');for(let i=0;i<6&&f.atk.n==='rush';i++)bwStep(f,dt);
      check(f.atk.n==='l2','rush link');
      reset();bwAttack(f,'l1');f.t=f.atk.u+f.atk.a-.022;bwPress(f,'z');bwStep(f,dt);
      check(f.hit&&f.atk?.n==='l1','late contact holds');
      for(let i=0;i<3&&f.atk?.n==='l1';i++)bwStep(f,dt);
      check(f.atk?.n==='l2','late contact links');
      reset();e.x=6;bwAttack(f,'l1');bwPress(f,'z');
      for(let i=0;i<10;i++)bwStep(f,dt);
      check(f.atk.n==='l1'&&!f.hit,'miss recovery');
      reset();e.vx=2;e.guard=1;e.st='guard';bwAttack(f,'l1');bwLand(0,f.atk);
      check(e.stun===.09&&w.stop===.035,'block');
      const push=e.vx;e.in.v=1;bwStep(e,dt);
      check(e.vx>0&&e.vx<push*.85,'block absorbs push');
      reset();bwRollOrGrab(f,'roll');f.t=.245;f.in.v=1;bwStep(f,dt);
      check(f.st==='guard'&&f.guard,'guard recovery');
      reset();e.got=1;bwAttack(f,'l2');bwLand(0,f.atk);
      check(w.stop===.048,'second hitstop');
      reset();e.got=2;bwAttack(f,'l2');bwLand(0,f.atk);
      check(w.stop===.034,'string hitstop');
      reset();Object.assign(e,{x:BWR,y:.6,vx:9,st:'air',stun:.2});bwStep(e,dt);
      check(e.vx< -4&&e.vy>=4.9&&e.stun>=.5,'wall return');
      reset();Object.assign(e,{x:BWR,y:.6,vz:9,st:'air',stun:.2});bwStep(e,dt);
      check(e.vy<0&&e.vz>8&&Math.abs(e.x*e.vx+e.z*e.vz)<.001,'glancing wall');
      reset();Object.assign(f,{x:BWR,vx:15,dash:.12});bwStep(f,dt);
      check(!f.dash&&Math.abs(f.vx)<.01,'dash stops at wall');
      reset();const pick=stPick;stPick=()=>null;try{bwHold(0,true)}finally{stPick=pick}check(w.cine.d===1.28,'catch');
      reset();bwThrow(0,1);check(w.cine.d===1.3,'throw');
      reset();bwAttack(f,'l1');check(f.atk.r<.1,'jab recovery');
      reset();bwAttack(f,'h');check(SHOT.brawl().p.every(Number.isFinite),'camera');
      w.hc=null;w.lens=null;w.cd=6;
      SHOT.brawl();w.t+=dt;SHOT.brawl();const zoom=w.lens.k;
      SHOT.brawl();check(zoom<1&&w.lens.k===zoom,'steady lens during repeat draw');
      e.x=6;const wide=SHOT.brawl();
      check(Math.hypot(wide.p[0]-w.cx,wide.p[2]-w.cz)>5.45,'wide after separation');
      return checks;
    });
    console.log(results);
    await page.waitForTimeout(650);
    if(process.argv[2])await page.screenshot({path:process.argv[2]});
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
