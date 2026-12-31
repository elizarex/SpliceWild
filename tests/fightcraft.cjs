// node tests/fightcraft.cjs. One disposable Edge page. Stage contacts in a
// live Brawl so inputs, hit stop, gauges, partner costs and escapes are real.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');

function matrix(){
  const w=BW,b=B.b,passed=[],key=(k,type='keydown',repeat=false)=>
    window.dispatchEvent(new KeyboardEvent(type,{key:k,repeat,cancelable:true,bubbles:true}));
  const check=(ok,label)=>{
    if(!ok)throw Error(label+' '+JSON.stringify(w.f.map(f=>[f.st,f.c.hp,f.gg,f.crWindow,f.stun,f.got,b.a(f.s).sp])));
    passed.push(label);
  };
  const hp=s=>b.a(s).c.hp;
  function reset(style){
    cxAllyOff();BWK.down.clear();
    b.tf=style?Object.freeze(tfClean({style})):null;
    Object.assign(w,{t:1,stop:0,ko:0,wait:0,over:0,cine:null,x:null,combo:[0,0],crRest:null,crSpark:null});
    w.f=[bwFighter(0,-.6,0),bwFighter(1,.6,0)];
    for(const f of w.f){
      const s=f.s,a=b.a(s);
      f.c=a.c;f.face=bwFace(f,w.f[1-s]);f.gg=20;f.ai.t=5;
      b.s[s].tfCalls=3;Object.assign(a,{sp:100,bk:0,gt:0,shield:0});
      for(const r of b.s[s].team)r.c.hp=maxHp(r.c);
    }
    return w.f;
  }
  function combo(s=0){
    Object.assign(w.f[s],{st:'hurt',got:3,gotT:1,stun:.3});w.combo[1-s]=3;
  }
  function swing(n='l1'){
    const f=w.f[1];bwAttack(f,n,true);
    return f.atk;
  }
  let [me,foe]=reset();
  const full=hp(0);
  key('b');bwStep(me,.016);
  const a=swing();
  check(!bwLand(1,a)&&!bwLand(1,a)&&!foe.hit&&hp(0)===full,'duck once per swing');
  check(!Fightcraft.press(me,'weave'),'shared recovery');
  reset();key('n');check(!bwLand(1,swing('rush'))&&hp(0)===full,'weave rush');
  reset();key('b');bwLand(1,swing('rush'));check(w.f[0].got,'wrong read');
  reset();key('b');for(let i=0;i<14;i++)bwStep(w.f[0],.016);
  bwLand(1,swing());check(w.f[0].got,'late contact');
  reset();key('b');bwLand(1,Object.assign(swing(),{big:1}));check(w.f[0].got,'charged hit');
  reset();key('n');bwLand(1,{k:.2,kb:1,up:0},{shot:1});check(w.f[0].got,'shot');
  reset();key('v');for(let i=0;i<13;i++)bwTick(.016);
  const strain=w.f[0].gg;
  bwLand(1,swing());check(w.f[0].gg>strain&&hp(0)===full,'held block spends guard');
  reset();key('v');bwTick(.016);bwLand(1,swing());check(w.f[1].st==='hurt'&&hp(0)===full,'perfect guard');
  reset();combo();key('m');bwOver(0);bwLand(1,swing());
  check(!w.combo[1]&&w.f[1].st==='hurt'&&b.a(0).sp===85&&hp(0)===full,'paid counter');
  reset();combo();b.a(0).sp=14;check(!Fightcraft.press(w.f[0],'counter'),'meter floor');
  reset();combo();key('m');for(let i=0;i<10;i++)bwStep(w.f[0],.016);
  bwLand(1,swing());check(w.f[0].got>3&&b.a(0).sp===100,'early counter misses');
  reset();combo();w.f[0].st='air';w.f[0].y=.5;
  check(!Fightcraft.press(w.f[0],'counter')&&crBreak()&&b.a(0).sp===50,'air breaker');
  reset();const old=PZ.ax,ctx=PZ.ctx;
  try{
    PZ.ctx='fight';PZ.ax=[0,0,-1,0];bwStep(w.f[0],.016);
    check(!bwLand(1,swing('rush'))&&hp(0)===full,'right stick');
  }finally{PZ.ax=old;PZ.ctx=ctx}
  reset();key('c');check(w.f[0].buf==='c0'&&!Fightcraft.press(w.f[0],'duck'),'special stays buffered');
  reset();bwPause();return passed;
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'no-preference'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href);
    assert.ok(await page.evaluate(()=>typeof crBreak==='function'),'load js/counterroll.js after teamroll.js');
    if(await page.evaluate(()=>typeof Fightcraft==='undefined'))await page.addScriptTag({path:path.join(__dirname,'../js/fightcraft.js')});
    await page.fill('#seed','demo');await page.click('#btnNew');
    const wait=fn=>page.waitForFunction(fn,null,{timeout:60000});
    await wait(()=>!!S&&mode==='talk');await page.evaluate(()=>{S.text='instant'});
    await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
    await page.evaluate(()=>{
      const team=ids=>ids.map(i=>spawn(SP[i],25,makeRng('counter/'+i)));
      S.fast=true;S.timing='normal';S.bmode='brawl';S.party=team([20,41]);
      startBattle(S.party,team([7,31]),{trainer:1,foeName:'Rival',biome:'meadow'});
    });
    await wait(()=>BW&&BW.wait<=0);
    for(const reducedMotion of ['no-preference','reduce']){
      await page.emulateMedia({reducedMotion});
      await page.evaluate(()=>{if(BW.pause)bwResume()});
      console.log(reducedMotion,(await page.evaluate(matrix)).length,'checks passed');
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
