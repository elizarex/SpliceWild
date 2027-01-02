// node tests/brawlbalance.cjs [matched seeds]. Both teams use the same style.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..'),count=Number(process.argv[2]||500);
assert.ok(Number.isSafeInteger(count)&&count>0);

// Install before the real team wrappers, in this page only. Replace the arena
// clock and rendering. Keep bwLand, bwHurt, cxbAssist, team ticks and downs.
function shortcut(){
  const noop=()=>{};
  bwTick=dt=>{BW.t+=dt;BW.stop=0};
  bwBoom=bwReact=bwNear=plate=pop=snd=cxTip=fxBurst=fxShards=roleOf=bwDisarm=noop;
  bwTryClash=()=>false;
  bwEnd=how=>{B.b.over=how};
  bwEnter=s=>{
    const f=BW.f[s];
    Object.assign(f,bwFighter(s,s?.6:-.6,0),{c:B.b.a(s).c,inv:.5,entry:false});
    BW.combo=[0,0];
  };
  bwAttack=f=>{f.entry=true;f.st='atk';BW.tags++};
  cxLeap=(s,i,kind,hit)=>{cxAl={s,i,c:B.b.s[s].team[i].c,hit,t:0,x:0,y:0,z:0,delay:kind==='shield'?.24:.4}};
  cxAllyOff=()=>{cxAl=null};
}

function compare(count){
  // The late superside wrapper otherwise mounts a rendered ally on a nonexistent
  // stage. Delegate to this simulation's timed assist callback for both teams.
  SZ.use.leap=0;
  // The sound bank selects variants with Math.random on a wall-clock cooldown.
  // Mute this isolated page so audio cannot consume the seeded contact draws.
  S.mute=true;
  const pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),random=Math.random;
  const rows=['tag','strikers'].map(style=>({style,win:0,lose:0,limit:0,tags:0,calls:0,seconds:0}));
  const dt=.05;
  function bout(seed,style,roster){
    const [p,f]=structuredClone(roster),schedule=makeRng('timing/'+seed);
    Math.random=makeRng('contact/'+seed);
    const opt={bm:'brawl',tf:Object.freeze(tfClean({style})),trainer:1,ixPair:true,
      foeName:'Rival',species:SP,rng:makeRng('fight/'+seed)};
    const b=new Battle(p,f,opt);
    b.reward=()=>{}; // no level changes between KOs
    B={b,opt,mode:'brawl'};cxAl=null;arena.mon=[];arena.pose=[{},{}];arena.txt=[];
    const w=BW={t:0,wait:0,stop:0,hard:1,tags:0,calls:0,combo:[0,0],pop:[0,0],popT:[0,0],
      f:[bwFighter(0,-.6,0),bwFighter(1,.6,0)],swaps:[]};
    for(const a of w.f)a.c=b.a(a.s).c;
    cxbX().ac=[3,3];
    // Give both sides the same tag policy. teamroll runs the rival half.
    for(let frame=0;!b.over&&frame<3600;frame++){
      const first=schedule()<.5?0:1;
      for(const a of w.f){
        a.inv-=dt;a.stun-=dt;a.gotT-=dt;
        if(a.gotT<=0)a.got=0;
        if(a.stun<=0&&!a.entry)a.st='idle';
      }
      const think=w.t+dt>=(w.trThink??1)&&!cxAl;
      bwTick(dt);
      if(style==='tag'&&think){
        const a=b.a(0).c,d=b.s[0].team[1-b.s[0].i].c,h=a.hp/maxHp(a),r=d.hp/maxHp(d);
        if((h<.38&&r>h+.15)||(w.f[1].got>=3&&r>=h))bwTag();
      }
      if(cxAl&&(cxAl.t+=dt)>=cxAl.delay){cxAl.hit();cxAllyOff()}
      for(const s of [first,1-first]){
        // Consume identical input draws even when stunned or on cooldown.
        const swing=schedule(),move=schedule(),help=schedule(),a=w.f[s];
        if(!b.a(s).c.hp||!b.a(1-s).c.hp||a.stun>0)continue;
        if(help<.025&&!cxAl&&cxbX().ac[s]<=w.t&&cxbAssist(s))w.calls++;
        if(!a.entry&&(a.trPass||swing>.115))continue;
        const k=a.entry?'l1':move<.35?'h':move<.55?'launch':'l2';
        a.entry=false;a.st='idle';bwLand(s,BW_ATK[k]);
      }
      const down=w.f.find(a=>!a.c.hp);
      if(down){
        cxAllyOff();w.koS=down.s;w.f.forEach(a=>a.trPass=null);
        bwAfterKO();
      }
      if(!w.f.every(a=>a.c===b.a(a.s).c&&Number.isFinite(a.c.hp)))throw Error('invalid roster '+seed);
    }
    return {result:b.over||'limit',tags:w.tags,calls:w.calls,seconds:+w.t.toFixed(2)};
  }
  const paired={bothWin:0,bothLose:0,onlyTag:0,onlyStrikers:0,unresolved:0};
  try{
    for(let seed=0;seed<count;seed++){
      const rng=makeRng('roster/'+seed),mons=rng.shuffle(pool).slice(0,4).map(sp=>spawn(sp,35,rng));
      const roster=[mons.slice(0,2),mons.slice(2)];
      const [a,b]=rows.map(row=>{
        const r=bout(seed,row.style,roster);
        if(seed<5&&JSON.stringify(r)!==JSON.stringify(bout(seed,row.style,roster)))throw Error('replay '+seed);
        row[r.result]++;row.tags+=r.tags;row.calls+=r.calls;row.seconds+=r.seconds;
        return r.result;
      });
      paired[a==='limit'||b==='limit'?'unresolved':a===b?a==='win'?'bothWin':'bothLose':a==='win'?'onlyTag':'onlyStrikers']++;
    }
    return {rows,paired};
  }finally{Math.random=random;BW=B=cxAl=null}
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.route('**/teamfight.js',r=>r.fulfill({contentType:'application/javascript',
      body:'('+shortcut.toString()+')();\n'+fs.readFileSync(path.join(root,'js/teamfight.js'),'utf8')}));
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.join(root,'index.html')).href);
    await page.fill('#seed','demo');await page.click('#btnNew');
    await page.waitForFunction(()=>!!S&&mode==='talk',null,{timeout:60000});
    const {rows,paired}=await page.evaluate(compare,count);
    console.table(rows.map(({seconds,...r})=>({...r,meanSeconds:+(seconds/count).toFixed(2),winPct:100*r.win/count})));
    console.log({paired,tagMinusStrikersPP:100*(rows[0].win-rows[1].win)/count});
    assert.ok(rows[0].tags>0&&rows[1].tags===0);
    for(const r of rows)assert.ok(r.win+r.lose+r.limit===count&&r.calls>0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
