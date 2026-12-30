// From the game root: node tests/stageaudit.cjs
const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const started=Date.now();

async function audit(){
  draw=drawWorld=()=>{};
  window.snd=window.music=window.save=()=>{};
  S.text='instant';
  S.steps=5000;
  S.got.momHug=S.got.dadCoins=S.got.labThanks=1;
  S.party=[20,41,7].map(i=>spawn(SP[i],20,makeRng('stage'+i)));
  for(const t of 'bcefhik')S.visited[t]=1;
  for(const t of 'bcefhi')rib().won[t]=1;
  S.omen=0;
  const baseline=JSON.stringify(S);
  const ids=SAGA.map(e=>e.id);
  if(ids.length!==146||new Set(ids).size!==146)throw Error('Expected 146 unique IDs, got '+ids.length+' entries and '+new Set(ids).size+' unique');

  // Run in one browser task. Pump only scene callbacks, keeping the world loop idle.
  let now=performance.now(),frames=[],stats,alternate,retry=false;
  performance.now=()=>now;
  requestAnimationFrame=fn=>frames.push(fn);
  bpTimer=fn=>requestAnimationFrame(fn);
  document.body.style.display='none';
  const timers=new Map();
  let serial=0;
  window.setTimeout=(fn,ms=0,...args)=>{
    timers.set(++serial,{at:now+ms,run:()=>fn(...args)});
    return serial;
  };
  window.clearTimeout=id=>timers.delete(id);
  function flush(){
    for(const [id,t] of [...timers])if(t.at<=now&&timers.delete(id))t.run();
  }
  startBattle=async(p,team,o)=>{
    if(!team.length)throw Error('Empty enemy party');
    stats.battles++;
    if(retry){stats.retries++;retry=false}
    else if(alternate){
      stats.losses++;
      retry=!!o.boss;
      return {over:'lose',b:null};
    }
    return {over:'win',b:null};
  };
  const results=[],failures=[],normal=new Map();
  for(const pass of ['normal','skip','alternate']){
    alternate=pass==='alternate';
    stats={pass,passed:0,staged:0,films:0,skips:0,choices:0,other:0,battles:0,losses:0,retries:0};
    results.push(stats);
    for(const e of SAGA){
      const id=e.id;
      window.auditCase=pass+' '+id;
      S=JSON.parse(baseline);
      delete sgS().done[id];
      mode='talk';
      let finished=false,error,stage=false,lastFilm,trace=[];
      const escape=()=>dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true}));
      try{
        Object.assign(P,{fx:S.x,fy:S.y,t:1,path:[]});
        sgPlay(e).then(()=>finished=true,x=>{error=x;finished=true});
        for(let tick=0;!finished&&tick<10000;tick++){
          await Promise.resolve();
          now+=250;flush();
          if(RS){
            stage=true;
            if(!RS.paused){
              if(pass==='skip'&&!RS.skip){escape();if(RS.skip)stats.skips++}
              if(RS&&!RS.paused)raMove(.25);
            }
          }
          if(film){
            if(film!==lastFilm){
              lastFilm=film;
              stats.films++;
              if(pass==='skip'){escape();if(film.t>0)stats.skips++}
            }
            drawFilm(now);
          }
          if(!$('talk').hidden&&talkNext){
            const c=$('choices').children;
            if(typing||!c.length)$('talk').click();
            else{
              const k=alternate&&!retry?c.length-1:0;
              stats.choices++;
              if(k)stats.other++;
              trace.push(c[k].textContent);
              c[k].click();
            }
          }
          const batch=frames;
          frames=[];
          for(const fn of batch)fn(now);
        }
        now+=300;flush();if(error)throw error;
        if(stage)stats.staged++;
        const state={finished,done:!!sgS().done[id],mode,busy:!!sgBusy,stage:!!RS,film:!!film,
          overlay:!!$('film'),hudHidden:$('hud').hidden,talking:!$('talk').hidden||!!talkNext,retry};
        if(!finished||!state.done||mode!=='world'||Object.values(state).slice(3).some(Boolean))
          throw Error(JSON.stringify(state));
        const signature=JSON.stringify([trace,sgS().done,sgS().flag,sgS().rel,S.coins,S.bag]);
        if(pass==='normal')normal.set(id,signature);
        if(pass==='skip'&&normal.get(id)!==signature)throw Error('Skipped outcome differs from normal');
        stats.passed++;
      }catch(x){
        failures.push([window.auditCase,String(x.stack||x).slice(0,600)]);
        if(!finished||RS||film||sgBusy||retry)return {results,failures};
      }
    }
  }
  if(!results[1].skips||!results[2].other||!results[2].retries)failures.push('Missing skip, alternate or retry coverage');
  return {results,failures};
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const page=await browser.newPage({viewport:{width:960,height:540}});
    const errors=[];
    page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Film shot failed'))errors.push(m.text())});
    page.on('pageerror',e=>errors.push(e.stack||e.message));
    await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
    await page.route('**fonts.g*/**',r=>r.abort());
    await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1});
    await page.goto(pathToFileURL('index.html').href);
    await page.fill('#seed','demo');
    await page.click('#btnNew');
    await page.waitForFunction(()=>!!S&&mode==='talk');
    await page.evaluate(()=>{S.text='instant';draw=drawWorld=()=>{}});
    await page.waitForFunction(()=>{
      if(mode==='world'&&!film)return true;
      if(!$('talk').hidden)$('talk').click();
      else document.querySelector('.pick')?.click();
      return false;
    },null,{timeout:45000});
    const {results,failures}=await page.evaluate(audit);
    await page.evaluate(()=>true);
    console.table(results);
    console.log('Failures',failures.length,JSON.stringify(failures),'page errors',errors.length,errors.slice(0,3),'seconds',(Date.now()-started)/1000);
    if(failures.length||errors.length)process.exitCode=1;
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
