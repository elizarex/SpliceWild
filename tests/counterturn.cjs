// From the game root: node tests/counterturn.cjs
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');

function rules(bm){
  const passed=[];
  function check(ok,label){if(!ok)throw Error(bm+' '+label);passed.push(label)}
  const move={...baseMove('Drum Solo'),acc:100};
  function fight(style){
    const team=()=>[20,41].map(i=>({...spawn(SP[i],35,makeRng('test'+i)),tr:[],w:null}));
    const b=new Battle(team(),team(),{bm,trainer:1,foeName:'Test',rng:makeRng('break'),tf:style?tfClean({style}):null});
    b.turn=1;b.raw=()=>({x:1,d:24});return b;
  }
  function run(b,s,accept=true,m=move){
    const g=b.useMove(s,m),v=1-s;
    let r=g.next(),asks=0;
    while(!r.done){
      const q=r.value;
      if(q.kind==='qtBreak'){
        asks++;
        if(!b.ev.some(e=>e.k==='hp'&&e.side===v&&e.amt<0))throw Error('Break before contact');
        r=g.next({break:accept});
      }else r=g.next(q.kind==='def'?{k:1,block:0}:{hits:2,n:2,perfect:1});
    }
    return {asks,hits:b.flush().filter(e=>e.k==='impact').length};
  }
  for(const style of [null,'tag','strikers'])for(const s of [1,0]){
    const b=fight(style),v=1-s,a=b.a(v);
    b.opt.smart=true;
    const r=run(b,s);
    check(r.hits===1&&r.asks===s&&a.en===(style==='tag'?0:2)&&
      (style!=='strikers'||b.s[v].tfCalls===2),'paid break '+style+' defender '+v);
    b.turn++;a.en=10;
    check(run(b,s).hits===3,'cooldown '+style+' defender '+v);
  }
  for(const [label,setup] of [
    ['empty energy',b=>b.a(0).en=0],['broken',b=>b.a(0).bk=1],
    ['no calls',b=>b.s[0].tfCalls=0],['no striker',b=>b.s[0].team[1].c.hp=0],
    ['spectator',b=>b.opt.spectate=true],['lethal first hit',b=>b.a(0).c.hp=1]
  ]){
    const b=fight('strikers');setup(b);
    check(!run(b,1).asks,label);
  }
  const no=fight();check(run(no,1,false).hits===3&&no.a(0).en===6,'decline');
  const single=fight();check(!run(single,1,true,{...move,p:150,fx:[]}).asks,'one heavy hit');
  for(const fx of [[['multi',4]],[['twin',1]]])check(run(fight(),1,true,{...move,fx}).hits===1,fx[0][0]);
  const bait=fight();bait.turn=5;bait.opt.smart=true;
  check(run(bait,1).hits===1&&bait.a(0).en===2&&bait.a(1).guard&&bait.a(0).qtOpen===6,'bait');
  const g=fight(),d=g.a(0);d.guard=true;
  check(g.qtGuard(1,move,{},false)===.25&&d.qtMeter===1,'brace against build');
  g.qtGuard(1,move,{},false);
  check(d.qtCrush===2&&d.qtMeter===0,'crush');
  g.turn++;d.guard=true;check(g.qtGuard(1,move,{},false)===1&&d.qtCrush===2,'crush immunity');
  const bomb=fight();bomb.bombs.push({t:1,side:0,m:baseMove('Slow Fuse')});
  check(bomb.ai().a==='guard','AI reads bomb');bomb.guard(1);
  check(bomb.qtGuard(0,bomb.bombs[0].m,{boom:1},false)===.25,'brace against delayed hit');
  const wind=fight();wind.a(0).focus=50;
  check(wind.ai().a==='guard','AI reads focus');
  check(wind.qtGuard(0,move,{},true)===1,'pierce');
  if(bm==='death'){
    const b=fight();b.opt.smart=true;
    const chain=b.dbChain(0);
    let r=chain.next(),steps=0;
    while(!r.done&&steps++<15)r=chain.next({k:'z'});
    check(r.done&&b.a(1).en===2&&b.ev.filter(e=>e.k==='blow').length===1,'chain stopped');
    const pack=fight();pack.opt.smart=true;
    const a=pack.a(0);a.c.mv=[baseMove('Faultline')];a.rs=28;
    const combo=pack.dbCombo(0,[0,0,0]);r=combo.next();
    check(r.done&&pack.a(1).en===2&&pack.ev.filter(e=>e.k==='deathblow').length===1,'reserve stopped');
  }
  return passed.length;
}

// Mirror the same level and roster across policies. Use the normal enemy AI.
// This measures turn choices with simulated timing, not keyboard dexterity.
function policies(bm){
  const rows=[],pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),random=Math.random;
  try{
    for(const policy of ['guard','mash','careful']){
      const row={bm,policy,win:0,lose:0,limit:0};
      for(let seed=0;seed<100;seed++){
        const rng=makeRng('turn/'+seed);
        Math.random=makeRng('buttons/'+seed);
        const [mine,foe]=rng.shuffle(pool).slice(0,2).map(sp=>spawn(sp,30,rng));
        const b=new Battle([mine],[foe],{bm,trainer:1,foeName:'Rival',species:SP,rng});
        for(let t=0;t<80&&!b.over;t++){
          const a=b.a(0),careful=policy==='careful';
          let p=policy==='guard'?{a:'guard'}:careful?b.ai(0):{a:'move',i:0};
          let seq='';
          if(bm==='death'&&p.a==='move'&&(!careful||a.c.mv[p.i]?.p)){
            seq=careful?dbList(a.c).find(q=>q.i===p.i)?.s||'z':'zzzzzzzzz';
            p={a:'chain'};
          }
          const g=b.turnOf(p);let r=g.next();
          for(let j=0;!r.done&&j<100;j++){
            const q=r.value;
            let reply;
            if(q.kind==='chain')reply={k:seq[q.seq.length]||'end',link:careful};
            else if(q.kind==='qtBreak')reply={break:careful&&!q.bait};
            else if(q.kind==='def')reply=careful?specAct(q,.85):{block:0,k:1};
            else reply=specAct(q,careful?.85:0);
            r=g.next(reply);
          }
          if(!r.done)throw Error('Input loop '+seed);
          b.flush();
        }
        row[b.over||'limit']++;
      }
      rows.push(row);
    }
    return rows;
  }finally{Math.random=random}
}

async function inputs(){
  const key=(key,type='keydown')=>dispatchEvent(new KeyboardEvent(type,{key,cancelable:true}));
  const b=B.b,a=b.a(0),d=b.a(1);
  if(document.querySelectorAll('.qt-meter').length!==2)throw Error('Missing guard gauges');
  if(!cxGuide().textContent.includes('Press Q after'))throw Error('Missing Guide text');
  B.wait=false;
  const beat=(lead,release)=>new Promise(resolve=>{
    const ask=defAsk={want:'x'},due=bpNow()+lead;
    b.qtArm(ask,v=>{defAsk=null;resolve(v)},due,baseMove('Shell Game'));
    key('v');if(release)key('v','keyup');
    bpTimer(()=>{if(defAsk===ask){defAsk=null;resolve(null)}},lead+100);
  });
  const perfect=await beat(60,true);
  if(perfect?.qt!==0||a.qtMeter!=null||!d.qtOpen)throw Error('Perfect timing');
  const held=await beat(300,false);key('v','keyup');
  if(held?.qt!==.45||a.qtMeter!==2)throw Error('Held guard');
  const prompt=b.qtPrompt({energy:4});
  bpPause();key('q');
  const frozen=bpNow();
  await new Promise(r=>setTimeout(r,750));
  if(bpNow()!==frozen||!bpPaused())throw Error('Break clock ran during pause');
  bpResume();key('q');
  if(!(await prompt).break)throw Error('Missed break after pause');
  // Play a real enemy action through go(), defend(), the damage loop and
  // the Q prompt. No direct calls to the prompt handler on this path.
  delete d.qtOpen;delete a.qtMeter;
  d.c.mv=[{...baseMove('Drum Solo'),p:20,acc:100,c:0}];d.c.tr=[];a.c.tr=[];
  b.ai=()=>({a:'move',i:0});
  const watcher=new MutationObserver(()=>{
    if($('acts').textContent.includes('Q Break'))key('q');
  });
  watcher.observe($('acts'),{childList:true});
  B.wait=true;
  try{await go({a:'guard'})}finally{watcher.disconnect()}
  if(!B.wait||b.turn!==1||b.s[0].qtNext!==3)throw Error('Live Q did not stop the move');
  // Tap V on the actual strike clock. One clean defence must stop all HP loss.
  const arm=b.qtArm,hp=a.c.hp;
  d.c.mv=[{...baseMove('Shell Game'),acc:100,c:0}];
  b.qtArm=function(ask,end,due,m){
    arm.call(this,ask,end,due,m);
    bpTimer(()=>{if(defAsk===ask){key('v');key('v','keyup')}},Math.max(0,due-bpNow()-85));
  };
  await go({a:'guard'});
  if(a.c.hp!==hp||d.qtOpen!==3)throw Error('Live V failed '+B.mode+' '+JSON.stringify([hp,a.c.hp,d.qtOpen]));
  return B.mode;
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    const wait=f=>page.waitForFunction(f,null,{timeout:90000});
    assert.ok(await page.evaluate(()=>typeof Battle.prototype.qtBreak==='function'));
    await page.fill('#seed','demo');await page.click('#btnNew');
    await wait(()=>!!S&&mode==='talk');await page.evaluate(()=>{S.text='instant'});
    for(const bm of ['classic','death']){
      console.log(bm,await page.evaluate(rules,bm),'rules passed');
      const rows=await page.evaluate(policies,bm);
      console.table(rows);
      assert.ok(rows[0].lose>50&&rows[1].lose>50&&rows[2].win>50,bm+' policy regression');
    }
    await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
    for(const bm of ['classic','death']){
      await page.emulateMedia({reducedMotion:bm==='classic'?'reduce':'no-preference'});
      await page.evaluate(bm=>{
        const team=()=>[20,41].map(i=>spawn(SP[i],35,makeRng('counter'+i)));
        S.fast=true;S.timing='normal';S.bmode=bm;S.party=team();
        startBattle(S.party,team(),{trainer:1,foeName:'Rival',biome:'meadow'});
      },bm);
      await wait(()=>B?.wait);
      assert.equal(await page.evaluate(inputs),bm);
      console.log(bm,'V, Q, pause, gauges and guide passed');
      await page.evaluate(async()=>{B.b.over='run';await finish();mode='world'});
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
