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

    await page.setViewportSize({width:1100,height:650});
    const snap=async name=>{if(process.argv[2]){await page.waitForTimeout(800);await page.screenshot({path:path.join(process.argv[2],name+'.jpg')})}};
    console.log(await page.evaluate(()=>{
      S.got.labThanks=1;S.coins=40000;S.party=[spawn(SP[20],24,makeRng('test'))];bootWorld();
      const ids=Object.keys(tuMeshes);
      if(ids.length!==4)throw Error('imports');
      for(const c of CITIES){
        const a=CT.at(c,'motors'),b=ctBlock(c,a.sx,a.sy);
        const shop=b.B.find(v=>v.k==='wh_shop');
        if(!shop||b.s[(shop.dy+1)*CSB+shop.dx])throw Error('dealer '+c);
        if(!a.known||!a.open)throw Error('cab marker '+c);
      }
      for(const g of TG.gates)
      for(const id of ids){
        place(g.x+g.s*10,g.y+1);S.dir=g.s>0?1:2;
        whS().o[id]=2;whOn(id);
        if(!WV.on)throw Error('mount '+id);
        WV.K.up=true;
        for(let i=0;i<140&&WV.on;i++)whTick(1/60);
        if(WV.on||TG.busy||!TG.shut||!WV.park||!isFree())throw Error(JSON.stringify([g,WV.on,WV.v,TG.shut,isFree(),WV.gx])+'gate '+id+' '+S.x+' '+S.y);
        if((S.x-g.x)*g.s<1)throw Error('gate bypass');
        delete whS().o[id];
      }
      return [CITIES,ids,S.x,S.y];
    }));
    await snap('motor-gate');
    await page.evaluate(()=>CT.enter('c','motors'));
    await snap('motor-outside');
    await page.evaluate(()=>{
      const shop=nearBy().buildings.find(v=>v.k==='wh_shop');
      if(!shop)throw Error('No city shop');
      enterRoom(shop);
    });
    await wait(()=>room?.wcar?.length&&isFree());
    await snap('motor-showroom');
    console.log(await page.evaluate(()=>{
      const id='mizuchi',before=S.coins;
      for(const name of Object.keys(tuMeshes))if(!room.wcar.some(x=>x.id===name&&x.m))throw Error('missing display '+name);
      whDeal(id);
      const btn=$('pbody').querySelector('button.sun');
      if(!btn||btn.disabled)throw Error('purchase disabled');
      btn.click();btn.click();
      if(S.coins!==before-whOf(id).price||whS().o[id]!==0)throw Error('price');
      whS().o[id]=2;
      const old=cleanSave(JSON.parse(JSON.stringify(S)));
      if(old.wh.o[id]!==2)throw Error('paint reload');
      return [id,old.wh.o[id],S.coins];
    }));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
