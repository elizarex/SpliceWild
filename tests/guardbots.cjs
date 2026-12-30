// Fixed-step Brawl, real opponent, mirrored stats. No pickups or scenery.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
function bouts(count){
  const rows=[],noop=()=>{};
  bwBoom=plate=pop=snd=fxBurst=fxShards=bwHud=dustWall=dustWall=noop;
  bwEvents=()=>B.b.flush();
  for(const policy of ['hold','mash','read']){
    let wins=0,losses=0;
    for(let i=0;i<count;i++){
      const rng=makeRng('guard'+i);
      Math.random=rng;
      const c=spawn(SP[20],25,rng);
      const b=B.b=new Battle([c],[{...c,id:'other'}],{...B.opt,rng,species:SP,bm:'brawl'});
      const w=BW={f:[bwFighter(0,-2,0),bwFighter(1,2,0)],props:[],items:[],shots:[],cine:null,stop:0,ca:0,cx:0,cz:0,cd:7,t:0,drop:999,combo:[0,0],pop:[0,0],popT:[0,0],swaps:[],say:'',sayT:0,nshot:0,skill:.55,hard:.96,ko:0,wait:0};
      const [f,o]=w.f;
      for(const a of w.f)a.c=b.a(a.s).c;
      o.ai.t=.7;
      bwInput=()=>{
        const dx=o.x-f.x,dz=o.z-f.z,d=Math.hypot(dx,dz)||1,I=f.in;
        I.v=policy==='hold';
        if(I.v)return;
        I.mx=dx/d;I.mz=dz/d;
        if(policy==='mash'){if(!f.next||w.t>=f.next){bwPress(f,'z');f.next=w.t+.13}return}
        if(o.st==='tell'&&o.t>.09&&d<3){
          f.buf=null;
          if(['grab','h'].includes(o.tl.n))bwPress(f,'roll');
          else I.v=true;
        }else if(d<1.95)bwPress(f,o.guard?'grab':w.combo[0]>=2||w.frRead?.n==='l1'&&w.frRead.count>=2&&bwCan(f)?'x':'z');
      };
      while(w.t<90&&f.c.hp>0&&o.c.hp>0&&!w.ko)bwTick(1/60);
      if(f.c.hp<=0)losses++;else if(o.c.hp<=0)wins++;
    }
    rows.push({policy,wins,losses,timeouts:count-wins-losses});
  }
  return rows;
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

    console.table(await page.evaluate(bouts,Number(process.argv[2]||30)));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
