// node tests/counterroll.cjs. One disposable Edge page. Stage contacts in a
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
  const hit=()=>bwLand(1,BW_ATK.l1);
  const frames=n=>{for(let i=0;i<n;i++)bwTick(1/60)};
  let [me,foe]=reset();
  const full=hp(0);
  key('v');frames(3);hit();
  check(hp(0)===full&&me.gg===20&&foe.st==='hurt'&&foe.stun>0&&w.stop>0&&!w.cine,'perfect guard');
  bwOver(0);
  const spark=w.crSpark.t,stop=w.stop;
  bwPause();frames(12);check(w.crSpark.t===spark&&w.stop===stop,'pause freezes contact');bwResume();
  key('v','keyup');frames(6);key('z');frames(1);key('z','keyup');
  check(me.st==='atk','immediate counter');
  [me,foe]=reset();key('v');frames(14);const prior=me.gg;hit();
  check(hp(0)===full&&me.gg>prior&&foe.st!=='hurt','held guard costs gauge');
  me.gg=99;hit();check(b.a(0).bk&&me.bkT>0,'guard crush');
  cxbUp(0,1);me.guard=1;me.st='guard';me.gg=97;hit();check(!b.a(0).bk,'crush protection');
  [me,foe]=reset();bwRollOrGrab(foe,'grab');check(foe.tl?.n==='grab'&&foe.tl.d>=.5,'grab warning');
  me.st='guard';me.guard=1;foe.tl.go();foe.t=.08;
  // Stop at the throw boundary, before starting a randomly selected film.
  const original=bwThrow;let grabbed=false;
  try{bwThrow=s=>{grabbed=s===1};bwGrabStep(foe,.01)}finally{bwThrow=original}
  check(grabbed,'grab beats guard');
  [me,foe]=reset();bwAttack(foe,'charge');
  check(foe.tl?.n==='charge'&&foe.tl.d>=.7,'charge warning');
  foe.tl.go();me.st='guard';me.guard=1;bwLand(1,foe.atk);
  check(b.a(0).bk&&hp(0)<full,'charged heavy beats guard');
  // Avoid the random phase dodge. Use the actual attack windows, damage,
  // hit stop and keyboard path rather than seeding the hit count.
  const rand=Math.random;
  try{
    Math.random=()=>.91;
    [me,foe]=reset();bwAttack(foe,'l1',true);frames(6);
    check(me.got===1&&!crCanBreak(0)&&hp(0)<full,'one contact');
    bwPress(foe,'z');
    for(let i=0;i<22&&me.got<2;i++)frames(1);
    check(me.got===2&&crCanBreak(0),'second contact');
    const sp=b.a(0).sp;
    key('q');key('q','keyup');
    check(b.a(0).sp===sp-50&&me.got===0&&foe.st==='air','keyboard break from live hits');
  }finally{Math.random=rand}
  [me,foe]=reset('tag');me.st='air';me.got=2;me.gotT=1;
  check(!crCanBreak(0),'one assist is not a combo');
  for(const s of [0,1]){
    const side=s?'cpu':'player',press=()=>s?crBreak(s):key('q');
    for(const style of [null,'tag','strikers']){
      reset(style);combo(s);const f=w.f[s],o=w.f[1-s],a=b.a(s),before=hp(1-s);
      f.y=1.4;f.st='air';f.x=s?BWR:-BWR;o.x=f.x+(s?-1:1);
      check(crCanBreak(s),side+' ready '+style);press();
      check(f.st==='idle'&&f.inv>0&&f.got===0&&!w.combo[1-s]&&o.vx*f.x<0&&hp(1-s)===before,side+' wall and air '+style);
      check(a.sp===(style==='tag'?35:style?100:50)&&b.s[s].tfCalls===(style==='strikers'?2:3),side+' price '+style);
      check(!crBreak(s),side+' no repeat '+style);
      if(style==='tag'&&!isStill.matches){
        check(cxAl?.s===s,side+' partner');
        bwPause();cxAllyDraw(.2);check(cxAl.t===0,side+' partner paused');bwResume();
        for(let j=0;j<32;j++){frames(1);cxAllyDraw(1/60)}
        check(!cxAl,side+' partner exit');
      }
    }
    reset();combo(s);const a=b.a(s),f=w.f[s],o=w.f[1-s];
    f.got=1;check(!crBreak(s),side+' first hit');f.got=3;
    a.sp=49;check(!crBreak(s)&&a.sp===49,side+' empty bar');a.sp=100;
    a.bk=1;f.st='broke';check(!crBreak(s),side+' broken');a.bk=0;combo(s);
    bwPause();press();frames(8);check(a.sp===100&&f.got===3,side+' paused');bwResume();
    o.guard=1;o.st='guard';press();check(a.sp===50&&f.stun>=.4&&o.guard,side+' bait');
    reset('strikers');combo(s);b.s[s].tfCalls=0;check(!crBreak(s),side+' empty calls');
    reset();combo(s);b.a(s).c.hp=1;
    check(crBreak(s)&&!cxbReversal(w.f[s])&&!cxbX().rev[s],side+' break first');
    reset();combo(s);b.a(s).c.hp=1;
    check(cxbReversal(w.f[s])&&!crBreak(s),side+' reversal first');
    reset();combo(s);b.a(s).c.hp=0;press();check(b.a(s).sp===100,side+' lethal hit');
  }
  reset();combo(1);
  try{Math.random=()=>0;bwThink(w.f[1],.016)}finally{Math.random=rand}
  check(b.a(1).sp===50&&!w.f[1].got,'computer chooses paid break');
  reset();combo();key('q','keydown',true);check(b.a(0).sp===100,'ignore key repeat');
  check(cxGuide().textContent.includes('press Q'),'guide');
  reset();bwPause();
  return passed;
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
