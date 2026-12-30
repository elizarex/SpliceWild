// node tests/balance.cjs [matched seeds per mode]
// Both sides use the same rules within a bout. Re-run the same fixture under
// the other style, including the same initial battle and timing random streams.
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const count=Number(process.argv[2]||500);
assert.ok(Number.isSafeInteger(count)&&count>0);

function compare(count){
  const pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan);
  const random=Math.random,report=[];
  function bout(seed,bm,style,roster){
    const rng=makeRng('fight/'+seed);
    Math.random=makeRng('timing/'+seed);
    const [p,f]=structuredClone(roster);
    const b=new Battle(p,f,{bm,tf:Object.freeze(tfClean({style})),trainer:1,ixPair:true,
      foeName:'Rival',species:SP,rng});
    const late=[{},{}];
    let tags=0,calls=0;
    for(let i=0;!b.over&&i<300;i++){
      const action=b.ai(0),before=b.turn;
      const g=b.turnOf(action);
      let q=g.next();
      for(let j=0;!q.done&&j<100;j++)q=g.next(specAct(q.value,.65));
      if(!q.done||b.needSwap||b.turn!==before+(action.a==='tag'?0:1))
        throw Error([bm,style,seed,action.a,'invalid turn or replacement'].join(' '));
      if(action.a==='tag')tags++;
      if(action.a==='assist')calls++;
      const events=b.flush();
      if(i>=250)for(const e of events)if(e.k==='attack'&&e.m){
        const counts=late[e.side];
        counts[e.m.n]=(counts[e.m.n]||0)+1;
      }
    }
    if(!b.over)limits.push({seed,bm,style,leads:b.s.map(({team,i})=>nameOf(team[i].c)),last50:late});
    return {result:b.over||'limit',tags,calls};
  }
  const limits=[];
  try{
    for(const bm of ['classic','death']){
      const rows=['tag','strikers'].map(style=>({bm,style,win:0,lose:0,limit:0,tags:0,calls:0}));
      let onlyTag=0,onlyStrikers=0;
      for(let seed=0;seed<count;seed++){
        const rng=makeRng('roster/'+seed),ids=rng.shuffle(pool).slice(0,4);
        const mons=ids.map(sp=>spawn(sp,35,rng)),roster=[mons.slice(0,2),mons.slice(2)];
        const wins=rows.map(row=>{
          const r=bout(seed,bm,row.style,roster);
          row[r.result]++;row.tags+=r.tags;row.calls+=r.calls;
          return r.result==='win';
        });
        if(wins[0]&&!wins[1])onlyTag++;
        if(wins[1]&&!wins[0])onlyStrikers++;
      }
      report.push({bm,rows,onlyTag,onlyStrikers});
    }
    return {report,limits};
  }finally{Math.random=random}
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
    await page.fill('#seed','demo');
    await page.click('#btnNew');
    await page.waitForFunction(()=>!!S&&mode==='talk',null,{timeout:60000});
    const {report,limits}=await page.evaluate(compare,count);
    for(const {bm,rows,onlyTag,onlyStrikers} of report){
      console.table(rows.map(r=>({...r,winPct:(100*r.win/count).toFixed(1)})));
      console.log(bm,{onlyTag,onlyStrikers,tagMinusStrikersPP:(100*(onlyTag-onlyStrikers)/count).toFixed(1)});
      for(const r of rows){
        assert.equal(r.win+r.lose+r.limit,count);
        if(r.style==='strikers')assert.equal(r.tags,0);
      }
    }
    if(limits.length)console.warn('Unresolved at 300 actions',JSON.stringify(limits));
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
