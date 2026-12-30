// node tests/chainfinish.cjs [existing directory for visual checks]
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const index=path.resolve(__dirname,'../index.html'),out=process.argv[2];
assert.match(fs.readFileSync(index,'utf8'),/<script[^>]+src=["']js\/chainfinish\.js/);
(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:1095,height:720}});
    page.setDefaultTimeout(90000);
    const E=(...a)=>page.evaluate(...a),wait=f=>page.waitForFunction(f),errors=[];
    const shot=async name=>{if(out)await page.screenshot({path:path.join(out,'chain-'+name+'.png')})};
    page.on('pageerror',e=>{errors.push(e.message);if(errors.length<3)console.error(e.stack)});
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(index).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    await wait(()=>!!S&&mode==='talk');
    await E(()=>{S.text='instant';S.fast=true;S.timing='normal';S.mute=true});
    await wait(()=>{
      if(mode==='world'&&!film)return true;
      if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();
      return false;
    });
    await E(capture=>{
      if(room)closeRoom();
      // Observe actual hits and the return. Do not replace damage or input.
      const blow=dbBlow,zoom=dbZoom,retreat=backOff,draw=drawArena;
      dbBlow=async function(e){
        await blow(e);
        if(!e.side)probe.hits.push([e.key,e.ap,Math.hypot(arena.pose[0].x,arena.pose[0].z)]);
      };
      dbZoom=function(s,m,short){
        const done=zoom(s,m,short);
        if(!s){
          probe.finish=m.n;
          if(!isStill.matches)bpPause();
        }
        return done;
      };
      backOff=function(s){
        const done=retreat(s);
        if(!s)probe.returning=true;
        if(!s&&done)done.then(()=>{
          const p=arena.pose[0];probe.landing=[p.x,p.y,p.z];
        });
        return done;
      };
      if(capture)drawArena=function(...args){
        const result=draw(...args);
        const p=arena.pose[0];
        const mark=arena.db?.s===0?'finish':probe.returning&&p.y>.03&&p.x*p.x+p.z*p.z>.04?'return':null;
        if(mark&&!probe.frames[mark]&&!isStill.matches){
          const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
          canvas.width=864;canvas.height=Math.round(864*lowH/lowW);
          for(const id of ['gl','view'])ctx.drawImage($(id),0,0,canvas.width,canvas.height);
          probe.frames[mark]=canvas.toDataURL();
        }
        return result;
      };
    },!!out);
    for(const reduced of [false,true]){
      await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});
      const test=await E(()=>{
        S.bmode='death';
        window.probe={hits:[],frames:{}};
        for(const i of [20,41,7,31,25,1,2,3,4,5]){
          const c=spawn(SP[i],30,makeRng('finish'+i));delete c.w;
          const pick=dbList(c).find(d=>d.m.d==='slam'&&d.s.length>=2&&dbMatch(c,d.s)===d);
          if(!pick)continue;
          S.party=[c];
          const foe=spawn(SP[25],55,makeRng('target'));
          startBattle(S.party,[foe],{}).then(()=>{mode='world'});
          return {seq:pick.s,name:pick.m.n,cost:pick.cost};
        }
        throw Error('Missing melee fixture');
      });
      await wait(()=>B?.wait&&document.querySelectorAll('#acts .chain-price').length===3);
      const costs=()=>E(()=>[...document.querySelectorAll('#acts .chain-price')].map(e=>e.innerText.trim()));
      assert.deepEqual(await costs(),['1 AP','2 AP','3 AP']);
      if(!reduced){await page.waitForTimeout(700);await shot('menu')}
      const ap=await E(()=>document.querySelectorAll('#acts .apb i.on').length);
      await page.keyboard.press(test.seq[0]);
      await wait(()=>probe.hits.length===1&&!!dbAsk);
      assert.deepEqual(await costs(),['1 AP','2 AP','3 AP']);
      if(!reduced)await shot('contact');
      for(const key of test.seq.slice(1))await page.keyboard.press(key);
      if(!reduced){
        await wait(()=>bpPaused()&&!!arena.db);
        const sample=()=>E(()=>[bpNow(),arena.db.t0,arena.clock,arena.pose[0].x,arena.pose[0].z]);
        const frozen=await sample();
        await page.waitForTimeout(350);assert.deepEqual(await sample(),frozen);
        await page.keyboard.press('Escape');
      }
      await wait(()=>probe.finish&&!arena.db&&(B?.wait||!!defAsk||!B));
      const trace=await E(()=>probe);
      for(const [key,data] of Object.entries(trace.frames))
        fs.writeFileSync(path.join(out,'chain-'+key+'.png'),Buffer.from(data.split(',')[1],'base64'));
      assert.equal(trace.finish,test.name);
      assert.equal(trace.hits.map(h=>h[0]).join(''),test.seq);
      assert.equal(trace.hits.at(-1)[1],ap-test.cost);
      assert.ok(trace.hits.every(h=>h[2]>1));
      if(!reduced)assert.deepEqual(trace.landing,[0,0,0]);
      console.log('PASS',reduced?'reduced':'normal',test,trace.hits,trace.landing,Object.keys(trace.frames));
      await wait(()=>!B||B.wait);
      await E(async()=>{if(B){B.b.over='run';await finish()}});
      await wait(()=>!B&&mode==='world');
      assert.deepEqual(errors,[]);
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
