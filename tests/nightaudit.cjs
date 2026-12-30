// Run from the game root with Edge, playwright-core and three@0.128.0 installed under tests.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const page=await browser.newPage({viewport:{width:1095,height:906}}),errors=[];
const E=(...a)=>page.evaluate(...a),wait=(f,t=45000)=>page.waitForFunction(f,null,{timeout:t}),key=k=>page.keyboard.press(k),sleep=n=>page.waitForTimeout(n);
page.on('pageerror',e=>{errors.push(e.message);if(errors.length<=2)console.log(e.stack)});
await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
await page.route('**fonts.g*/**',r=>r.abort());
await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1;window.ixPlays=[];
 const start=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...a){
   if(this.loop&&this.buffer?.duration>15)ixPlays.push(this.loopEnd-this.loopStart);
   return start.apply(this,a);
 }});
await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
await page.click('#seed');await wait(()=>ixPlays.some(t=>Math.abs(t-62.3)<.02));
await page.fill('#seed','demo');await page.click('#btnNew');
await wait(()=>!!S&&mode==='talk');await E(()=>{S.text='instant'});
await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
const result=await E(async()=>{
 S.party=[spawn(SP[20],20,makeRng('night'))];S.tale={};S.got??={};S.cz=czClean({});
 const stats={finales:0,band:0,jobs:0,steps:0,hours:0,picks:0,filmCancels:0},bugs=[];
 let label,choices=[],results=[],shows=[],rooms=0;
 const ok=(x,msg)=>{if(!x)throw Error(label+' / '+msg)};
 const control=()=>ok(isFree()&&!B&&!film&&!$('hud').hidden&&!choices.length&&!results.length&&!shows.length,'control or queues');
 say=async(w,l,p,o)=>{talkNpc=null;if(o){const a=choices.shift();ok(o[a],'choice '+a);return a}};
 startBattle=async(p,t,o)=>{ok(t.length&&t.every(Boolean)&&o.boss&&results.length,'battle');return {over:results.shift()}};
 stFilm=async()=>{};bpTimer=f=>queueMicrotask(f);enterRoom=()=>{rooms++};
 enPlay=async()=>{ok(shows.length,'unexpected show');return shows.shift()};
 checkGoals=()=>{};const persist=save;save=()=>{};
 const R={b:{},lw:{},sa:{},hu:{c:S.party[0],got:{a:1,b:1,c:1}}};
 async function band(fn,a,plays,battles,pay){
   label='band '+stats.band;choices=a;shows=plays;results=battles;
   const old=S.coins;await fn(R);control();stats.band++;ok(S.coins===old+pay,'coins');
 }
 const quit={p:0,quit:true,won:false},loss={p:30,won:false},win={p:85,won:true};
 await band(enTalk,[2],[],[],0);
 await band(enTalk,[1,0,1],[quit],[],0);ok(!S.jl&&!S.jett&&S.band==='Eleven Legs','quit');
 await band(enTalk,[0,0,0],[loss,win],[],500);ok(S.jl===1&&S.jett===1&&S.enBest===85,'retry');
 await band(enTalk,[1],[],[],0);
 await band(lotTalk,[2],[],[],0);
 await band(lotTalk,[0,1],[],['lose'],0);ok(!S.got.axe,'loss');
 await band(lotTalk,[1,0],[],['lose','win'],1200);
 await band(lotTalk,[],[],[],0);
 ok(S.jett===2&&S.got.axe&&S.swords.filter(k=>k==='guitar').length===1,'Thunderhead');
 const tales=[
   ['q',huRing,900,{gring:2,catalyst:1}],['r',r=>wkCaught(r,0),1200,{mutagen:1,gring:2}],
   ['s',saFerry,1500,{gring:3,catalyst:1}],['t',paWin,1800,{mutagen:2,catalyst:2}],
   ['u',enTalk,2400,{mutagen:2,gring:4}]];
 ok(tales.length===Object.keys(STO).length,'tale registry');
 for(const [id,fn,pay,items] of tales)for(const phase of ['leave','retry','repeat']){
   label=id+' '+phase;const coins=S.coins,bag={...S.bag};rooms=0;
   const leave=phase==='leave',retry=phase==='retry';
   choices=leave?[1]:retry?[0]:[];results=leave?['lose']:retry?['lose','win']:['win'];
   if(id==='u')choices.unshift(Number(retry));
   R.b.again=phase==='repeat';await (R.b.again&&id==='u'?enFinale:fn)(R);control();
   ok(stDone(id)===!leave&&!!S.vseen?.[id]===!leave,'flags');
   ok(S.coins===coins+(leave?0:retry?pay:Math.round(pay/4)),'coins');
   for(const [k,v] of Object.entries(items))bag[k]=(bag[k]||0)+(retry?v:0);
   for(const k of Object.keys(items))if(!bag[k])delete bag[k];
   ok(Object.keys({...bag,...S.bag}).every(k=>(bag[k]||0)===(S.bag[k]||0))&& (leave||rooms===1),JSON.stringify({bag,actual:S.bag,rooms}));stats.finales++;
 }
 ok(S.got.postcard&&S.vane===2,'finale flags');
 await band(enTalk,[1],[],[],0);
 await band(enTalk,[0],[win],[],310);
 await band(enTalk,[0],[loss],[],120);
 const before=S.coins;choices=[0];shows=[quit];await enTalk(R);control();stats.band++;
 if(S.coins!==before)bugs.push('Quitting a zero-score Encore rematch paid '+(S.coins-before)+' coins');
 // Drive job steps directly, bypassing NPC routing and availability.
 const speak=async l=>ok(l?.length,'job text');
 for(const J of CZ_JOBS){
   label=J.id;const bag={...S.bag},coins=S.coins,done=S.made.cz||0;
   ok(CZ_BY[J.who]&&czS().j[J.id]===undefined,'giver or duplicate');czNext(J);
   for(const q of J.steps){
     ok(czStepOf(J)===q&&czFollow()===J,'step');
     if(q.h){ok(czHour(q,q.h[0])&&!czHour(q,q.h[1]),'hours');stats.hours++}
     if(q.film){czFilm=async()=>false;choices=q.pick&&!q.t?[0]:[];
       ok(!await czTell(q,speak)&&czStepOf(J)===q,'cancel');stats.filmCancels++}
     czFilm=async()=>true;
     for(let i=0;i<(q.pick?.length||1);i++){
       choices=q.pick?[i]:[];if(q.pick)stats.picks++;
       ok(await czTell(q,speak)&&!choices.length,'dialogue');
     }
     mode='world';czNext(J);stats.steps++;
   }
   ok(!czStepOf(J)&&czS().j[J.id]===CZ_DONE&&S.made.cz===done+1,'completion');
   for(const [k,v] of Object.entries(J.pay))if(k!=='coins')ok(S.bag[k]===(bag[k]||0)+v,k);
   ok(S.coins===coins+(J.pay.coins?J.pay.coins+ribN()*20:0),'pay');stats.jobs++;
 }
 persist(true);const d=cleanSave(readLocal());
 ok(localOk&&CZ_JOBS.every(j=>d.cz.j[j.id]===CZ_DONE)&&tales.every(([k])=>d.tale[k])&&d.got.axe&&d.band===S.band,'save');
 return {stats,bugs};
});
console.log(result);assert.deepEqual(errors,[]);assert.deepEqual(result.bugs,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
