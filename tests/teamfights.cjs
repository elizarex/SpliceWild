// From parliament: node tests/teamfights.cjs (Edge, playwright-core and three@0.128.0).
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
    const options=()=>E(()=>[S.bmode,S.fast,S.timing,S.mute,S.music,S.text,S.zbuf,S.camFollow,S.tf]);
    const pause=async()=>{
      await page.keyboard.press('Escape');
      await wait(()=>BW?BW.pause:bpPaused());
      const read=()=>E(()=>[BW?BW.t:bpNow(),...B.b.s.map(s=>[s.i,...s.team.map(a=>a.c.hp)])]);
      const frozen=await read();
      await page.waitForTimeout(240);
      assert.deepEqual(await read(),frozen);
      await page.keyboard.press('Escape');
      await wait(()=>BW?!BW.pause:!bpPaused());
    };
    // Integration boundary for Options and the pre-fight panel.
    const configure=async(bm,style)=>{
      await E(({bm,style})=>{
        S.bmode=bm;
        S.tf=tfClean({order:'ask'});
        settingsPanel();
        if(!/Team fights/i.test($('pbody').innerText))throw Error('Missing Team fights in Options');
        for(const id of ['style-'+style,'partner-attack'])document.querySelector('#pbody [data-tf="'+id+'"]').click();
        closePanel();
      },{bm,style});
      return options();
    };
    const selected=()=>E(()=>{
      settingsPanel();
      const heading=[...document.querySelectorAll('#pbody h3')].find(h=>h.textContent==='Battle system');
      const label=heading.nextElementSibling.querySelector('button.sun').textContent;
      closePanel();return label;
    });
    async function open(bm,style,scenario){
      await E(scenario=>{
        const mon=i=>spawn(SP[i],35,makeRng('team-test-'+i));
        const wild=['catch','run'].includes(scenario),ordinary=scenario==='ordinary';
        S.party=(scenario==='solo'?[20]:[20,41]).map(mon);
        S.bag.ring=3;
        const foes=[25,31].map(mon);
        window.testCaught=foes[0];window.testOther=foes[1];window.testResult=null;
        const opt={trainer:!wild,foeName:'Test',ixTag:scenario==='lose',ixPair:!ordinary&&scenario!=='lose'};
        window.testFirst=S.party[0];
        startBattle(S.party,foes,opt).then(r=>{window.testResult=r.over;mode='world'});
      },scenario);
      if(!['ordinary','solo'].includes(scenario)){
        const panel=page.locator('dialog.tf-setup');
        await panel.waitFor();
        assert.equal(await panel.locator('[data-tf="style-'+style+'"]').getAttribute('aria-pressed'),'true');
        if(scenario==='lose')await panel.locator('.tf-slot').first().locator('button:enabled').click();
        await panel.locator('.tf-start').click();
      }else if(scenario==='solo'){
        await wait(()=>{
          document.querySelector('dialog.tf-setup .tf-start')?.click();
          return B?.wait||!!BW;
        });
      }
      await wait(()=>B?.wait||!!BW);
      assert.deepEqual(await E(()=>[B.mode,B.b.opt.bm,S.bmode,BW?.f.length??0,!!document.querySelector('#acts .dbx')]),
        [bm,bm,bm,bm==='brawl'?2:0,bm==='death']);
      if(scenario==='ordinary'){assert.equal(await E(()=>B.b.tf),null);return}
      if(scenario==='lose')assert.ok(await E(()=>B.b.a(0).c===S.party[1]&&S.party[0]===window.testFirst));
      assert.deepEqual(await E(()=>[B.b.tf?.style,ixFormation().length]),[style,0]);
      if(style==='strikers'&&scenario!=='solo')assert.deepEqual(await E(()=>B.b.s.map(s=>s.tfCalls)),[3,3]);
      if(bm==='brawl')await wait(()=>BW&&BW.wait<=0&&!BW.busy&&!BW.cine&&!cxAl&&bwCan(BW.f[0])&&BW.f[0].y<=.05);
    }
    async function turnAction(style){
      const turn=await E(()=>B.b.turn);
      const tag=page.locator('#acts .cmds .teal').filter({hasText:/^Tag( Tab)?$/i});
      if(style==='tag'){
        await tag.click();
        await page.locator('#acts .ix-member button:enabled').first().click();
        await wait(()=>B?.wait&&B.b.s[0].i===1);
        assert.equal(await E(()=>B.b.turn),turn);
        assert.equal(await E(()=>[...$('acts').querySelectorAll('.cmds button:enabled')].some(e=>/^Tag\b/.test(e.textContent))),false);
      }else{
        assert.equal(await E(()=>[...$('acts').querySelectorAll('.cmds button:enabled')].some(e=>/^(Tag|Swap|Switch)\b/i.test(e.textContent))),false);
        await page.keyboard.press('f');
        await wait(()=>B?.wait&&!cxAl&&B.b.s[0].tfCalls===2);
        assert.deepEqual(await E(()=>[B.b.turn,B.b.s[0].i]),[turn+1,0]);
      }
    }
    async function liveAction(style){
      // Hit during a pending handoff, then repeat without contact.
      await E(style=>{
        const w=BW,b=B.b,[me,foe]=w.f;
        const tab=()=>{
          bwAttack(me,'h',true);me.hit=1;
          w.combo[0]=2;
          Object.assign(foe,{got:2,gotT:1,t:0,st:'air',y:.45,vy:1,stun:.4,atk:null});
          for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,
            {key:'Tab',code:'Tab',bubbles:true,cancelable:true}));
        };
        tab();
        if(style==='strikers'){
          if(me.trPass||b.s[0].i)throw Error('Strikers allowed a tag');
          return;
        }
        if(!me.trPass)throw Error('Tab did not start a handoff');
        const hp=b.a(0).c.hp;
        bwHurt(0,8,'hit');
        if(me.trPass||b.s[0].i||b.a(0).c.hp>=hp)throw Error('Handoff survived contact');
        tab();
        if(!me.trPass)throw Error('Second Tab did not queue a handoff');
        // Hold the opponent outside attack range until the handoff resolves.
        foe.x=me.x>0?-3:3;foe.z=me.z;foe.ai.t=2;foe.ai.plan=[];
        w.stop=0;
        for(let i=0;i<12&&me.trPass;i++)bwTick(1/60);
        if(b.s[0].i!==1||w.combo[0]<2||w.f[0].st!=='atk')
          throw Error('Lost combo on tag '+JSON.stringify([b.s[0].i,w.combo,w.f[0].st,me.trPass?.left,w.stop,me.hit,foe.got]));
        const target=b.a(1).c,initial=target.hp;
        for(let n=0;n<12;n++)b.hurt(1,Math.ceil(maxHp(target)*.15),'hit');
        if(initial-target.hp>maxHp(target)*.55)throw Error('Combo exceeded damage cap');
      },style);
      assert.equal(await E(()=>BW.f.length),2);
    }
    async function helperKO(style){
      await E(()=>{
        B.b.s[0].team[1].c.hp=1;
        // Skip the opening three-second delay, then step into the hit window.
        cxbX().ac[0]=0;BW.stop=0;
        for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,
          {key:'f',code:'KeyF',bubbles:true,cancelable:true}));
        if(!cxAl?.tfHelper||cxAl.s!==0||cxAl.i!==1)throw Error('F did not summon the reserve');
        cxAllyDraw(.22);
        const foe=BW.f[1];
        foe.x=cxAl.x+.4;foe.z=cxAl.z;foe.y=cxAl.y;
        window.testSpent=B.b.s[0].tfCalls;
        bwLand(1,{...BW_ATK.h,n:'h'});
        return true;
      });
      await wait(()=>!cxAl);
      assert.deepEqual(await E(()=>[B.b.s[0].i,B.b.s[0].team[1].c.hp,ixBench(B.b,0)]),[0,0,[]]);
      if(style==='strikers')assert.deepEqual(await E(()=>[window.testSpent,B.b.s[0].tfCalls]),[2,3]);
    }
    async function catchOne(){
      // Control only the timing challenge. Keep capture and replacement code live.
      await E(async()=>{
        const original=seal;
        try{
          seal=async()=>({ok:true,lv:3});
          if(BW)await bwRing();
          else{S.bag.ring--;await go({a:'ring',id:'ring'})}
        }finally{seal=original}
      });
      await wait(()=>window.testResult||B?.b.a(1).c===window.testOther);
      assert.deepEqual(await E(()=>[window.testResult,B?.b.a(1).c===window.testOther,S.bag.ring,S.party.includes(window.testCaught)]),[null,true,2,true]);
    }
    async function escapeWild(){
      await E(async()=>{
        if(BW){
          bwPause();
          const run=[...$('acts').querySelectorAll('button')].find(e=>e.textContent.trim()==='Run');
          const random=Math.random;
          try{Math.random=()=>0;run.click()}finally{Math.random=random}
        }else{
          const chase=runAway;
          try{runAway=async()=>({ok:true});await go({a:'run'})}finally{runAway=chase}
        }
      });
    }
    async function finishAs(how){
      await E(how=>{
        for(const a of B.b.s[how==='win'?1:0].team)a.c.hp=0;
        if(BW)bwEnd(how);else{B.b.over=how;void finish()}
      },how);
    }
    async function replacement(style){
      await E(()=>{
        const b=B.b;
        for(const s of b.s)s.tfCalls=1;
        b.a(1).c.hp=Math.ceil(maxHp(b.a(1).c)/2);
        window.testWinner=b.a(1).c.hp;
        b.a(0).phoenix=true;b.a(0).c.hp=0;b.downs();
      });
      assert.deepEqual(await E(()=>[B.b.s[0].i,!!B.b.needSwap,!!B.b.over]),[1,false,false]);
      if(style==='strikers')assert.deepEqual(await E(()=>[B.b.s[0].tfCalls,B.b.a(1).c.hp>window.testWinner]),[2,true]);
    }
    await E(()=>{
      const old=snapshot();delete old.tf;
      if(cleanSave(old).tf.style!=='tag')throw Error('Legacy save did not default to Tag');
      const bad=snapshot();bad.tf={style:'bad',order:'bad',heal:'bad',calls:99,partner:'bad'};
      if(JSON.stringify(cleanSave(bad).tf)!==JSON.stringify(tfClean({})))throw Error('Invalid settings survived');
    });
    // Compare identical fixtures under each shared ruleset. Forced UI outcomes
    // above never enter these counts. Both sides use the same style per fight.
    const report=await E(()=>{
      const score={tag:{win:0,lose:0,limit:0},strikers:{win:0,lose:0,limit:0}};
      function fixture(seed,style,heal='normal'){
        const make=i=>spawn(SP[i],35,makeRng(seed+'-'+i));
        const ids=[20,41,25,31],k=seed%4;
        const team=n=>[make(ids[n%4]),make(ids[(n+1)%4])];
        return new Battle(team(k),team(k+2),{tf:tfClean({style,heal}),bm:'classic',
          trainer:1,foeName:'Test',ixPair:true,species:SP,rng:makeRng('match-'+seed)});
      }
      function playTurn(b,action){
        const moves=b.turnOf(action);
        let q=moves.next();
        for(let i=0;!q.done&&i<100;i++)q=moves.next(specAct(q.value,.65));
        if(!q.done)throw Error('Turn failed to finish');
        b.flush();
      }
      const recovery=(style,heal)=>{
        const b=fixture(0,style,heal),a=b.a(0);
        b.hurt(0,Math.floor(maxHp(a.c)*.5),'hit');
        if(style==='tag')playTurn(b,{a:'tag',i:1});
        else b.s[0].i=1; // Fixture only. Strikers cannot switch a healthy lead.
        if(a===b.a(0))throw Error('Recovery fixture is still active');
        const rested=a.c.hp;
        b.ai=()=>({a:'guard'});
        playTurn(b,{a:'guard'});
        return a.c.hp-rested;
      };
      const random=Math.random;
      try{
        Math.random=makeRng('rest');
        const slow=recovery('tag','slow'),normal=recovery('tag','normal');
        const rates=[normal,slow,recovery('tag','off'),recovery('strikers','normal')];
        if(!(normal>slow&&slow>0)||rates[2]||rates[3])
          throw Error('Unexpected bench recovery '+rates);
        for(let seed=0;seed<100;seed++)for(const style of Object.keys(score)){
          Math.random=makeRng('input-'+seed);
          const b=fixture(seed,style);
          for(let i=0;!b.over&&i<80;i++){
            const s=b.s[0],j=ixBench(b,0)[0],c=b.a(0).c;
            if(style==='tag'&&j!=null&&c.hp<maxHp(c)*.4&&s.team[j].c.hp>c.hp)
              playTurn(b,{a:'tag',i:j});
            const call=j!=null&&i%3===1&&(style==='tag'?!s.ac:s.tfCalls>0);
            playTurn(b,call?{a:'assist',i:j,kind:'hit'}:b.ai(0));
          }
          score[style][b.over||'limit']++;
        }
      }finally{Math.random=random}
      return score;
    });
    console.log('Classic matched fixtures, player outcomes',report);
    for(const row of Object.values(report))assert.equal(row.win+row.lose+row.limit,100);
    for(const bm of ['classic','death','brawl']){
      if(process.argv[2]&&bm!==process.argv[2])continue;
      for(const style of ['tag','strikers']){
        const before=await configure(bm,style),modeLabel=await selected();
        assert.equal(modeLabel,{classic:'Classic',death:'Deathblow',brawl:'Brawl'}[bm]);
        for(const scenario of ['win','lose','solo','run','catch',bm==='brawl'?'helper':'replacement','ordinary']){
          console.log('RUN',bm,style,scenario);
          await open(bm,style,scenario);
          assert.deepEqual(await options(),before);
          if(scenario==='win'){
            await pause();
            if(bm==='brawl')await liveAction(style);else await turnAction(style);
          }
          if(scenario==='solo'){
            await E(()=>{ixCall(1,'tag');ixCall(1,'hit')});
            assert.deepEqual(await E(()=>[ixBench(B.b,0),B.b.s[0].i,!!cxAl]),[[],0,false]);
          }
          if(scenario==='helper')await helperKO(style);
          if(scenario==='replacement')await replacement(style);
          if(scenario==='catch')await catchOne();
          const expected=['lose','run'].includes(scenario)?scenario:'win';
          if(expected==='run')await escapeWild();else await finishAs(expected);
          await wait(()=>window.testResult&&!B&&!BW&&!arena.on&&!document.querySelector('.ix-strip'));
          assert.equal(await E(()=>window.testResult),expected);
          assert.deepEqual(await options(),before);
          assert.equal(await selected(),modeLabel);
          assert.deepEqual(errors,[]);
          console.log('PASS',bm,style,scenario);
        }
      }
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
