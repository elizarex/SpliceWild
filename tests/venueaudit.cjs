// Run from the game root with Edge, playwright-core and three@0.128.0 installed under tests.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const page=await browser.newPage({viewport:{width:1095,height:906}}),errors=[];
const E=(...a)=>page.evaluate(...a),wait=(f,t=45000)=>page.waitForFunction(f,null,{timeout:t});page.on('pageerror',e=>{errors.push(e.message);if(errors.length<=2)console.log(e.stack)});
await page.route('**/three.min.js',r=>r.fulfill({path:require.resolve('three/build/three.min.js')}));
await page.route('**fonts.g*/**',r=>r.abort());
await page.addInitScript(()=>{window.GFX_LOW=1;window.SKIP_INTRO=1;});await page.goto(require('url').pathToFileURL(path.resolve('index.html')).href);
await page.click('#seed');
await page.fill('#seed','demo');await page.click('#btnNew');
await wait(()=>!!S&&mode==='talk');await E(()=>{S.text='instant'});
await wait(()=>{if(mode==='world'&&!film)return true;if(!$('talk').hidden)$('talk').click();else document.querySelector('.pick')?.click();return false});
const counts=await E(async()=>{
 const n={people:0,dates:0,paths:0,hurt:0,advance:0,neutral:0,steady:0,friends:0,venues:0,tiers:0,battles:0,events:0,branches:0,films:0,rematchStuck:[]};
 let label='boot',answers=[],games=[],wins=[],story=false,branch=[],closed=0;
 const check=(ok,msg)=>{if(!ok)throw Error(label+' / '+msg)},noop=()=>{};
 S.party=[20,41].map(i=>spawn(SP[i],20,makeRng('venue'+i)));S.clock=300;
 const base=structuredClone(S);
 save=hud=noop;bpTimer=f=>queueMicrotask(f);
 swStage=()=>({me:{},her:{m:{userData:{rig:{}}}},act:noop,on:noop,fade:noop,hearts:noop,close(){closed++}});
 say=async(w,l,p,opts)=>{
   for(const s of [].concat(l,opts||[]))check(typeof s==='string'&&s.trim()&&!/undefined|\bNaN\b/.test(s),'text '+s);
   if(opts){const i=story?(branch.shift()??0):answers.shift();check(opts[i],'invalid choice '+i+' in '+opts);return i}
 };
 async function run(fn,...a){answers=a;await fn();check(!answers.length&&mode==='world','control '+answers)}
 const paths=D=>D.b.reduce((ps,[,cs])=>ps.flatMap(p=>cs.map((_,i)=>[...p,i])),[[]]);
 for(const [k,Q] of Object.entries(SW)){
   n.people++;label=k;check(Q.D.length===3&&swBody(k),'dates');
   const talk=(...a)=>run(()=>swTalk(k),...a);
   for(const [j,D] of Q.D.entries()){
     n.dates++;
     for(const p of paths(D)){
       S=structuredClone(base);label=k+' '+j+' '+p;
       const q=Object.assign(swOf(k),{n:j,h:5}),day=swDay(),before=closed;
       const sc=p.reduce((sum,i,b)=>sum+D.b[b][1][i][1],0);
       await run(()=>swDate(k),...p);
       check(q.n===j+(sc>=2)&&!!q.x===(sc<0)&&q.h===5+clamp(sc,0,4),'score');
       check(q.d===day&&S.clock===390&&closed===before+1,'date exit');
       n.paths++;n[sc<0?'hurt':sc>=2?'advance':'neutral']++;
     }
   }
   S=structuredClone(base);label=k;const q=swOf(k);
   await talk(1,2);check(q.h===1,'meet');
   q.x=1;await talk(1);await talk(2);check(q.x,'refusal');await talk(0);check(!q.x,'apology');
   if(Q.friend)await talk(0,1,2);
   for(const [j,D] of Q.D.entries()){
     const best=D.b.map(([,cs])=>cs.findIndex(c=>c[1]===Math.max(...cs.map(o=>o[1]))));
     await talk(0,...(Q.friend&&!j?[0]:[]),...best);check(q.n===j+1,'progress');
     if(!j)await talk(0,2);
     S.clock+=600;
   }
   const chips=S.chips.length,swords=S.swords.length;
   await talk(0);check(q.h===10&&(Q.friend?q.f:q.s),'finale');
   check(S.swords.length===swords+1&&S.swords.at(-1)===Q.gift&&S.chips.length===chips+1,'gifts '+Q.gift+' '+Q.mv);
   if(Q.friend)n.friends++;
   else{n.steady++;await talk(2,3,2,4);check(q.s,'stay');await talk(3,0);check(!q.s&&q.f&&q.h===6,'breakup')}
 }
 S=structuredClone(base);
 sgFilm2=async(a,b,list)=>{check(list.length,'shots');n.films++};
 sgRun=async steps=>{story=true;try{return await raRun(steps,{})}finally{story=false}};
 vnGo=async(id,t)=>{const g=games.shift();check(g&&g.t===t,'game '+id+' '+t);return g};
 startBattle=async(p,f,o)=>{check(wins.length&&p.length&&f.length&&o.trainer,'battle');n.battles++;return {over:wins.shift()}};
 for(const V of VENUES){
   const id=label=V.id,v=vnV(id),menu=(...a)=>run(()=>vnMenu(id),...a),champ=(...a)=>run(()=>vnChamp(id),...a);
   check(VNG[id]&&!v.t,'registry');await vnNext(id);await menu(1);await champ();
   const coins=S.coins;
   games=[{t:0,won:false},{t:0,quit:true}];await menu(0,0);check(!v.t&&coins===S.coins,'loss');
   games=[0,1,2].map(t=>({t,won:true,score:100+t}));
   await menu(0,0,0,1);check(v.t===3&&v.b.join()==='100,101,102'&&S.coins===coins+900,'tiers');n.tiers+=3;
   const bonus=vnDue(id)?.vn[1]==="all"?2000:0;games=[{t:2,won:true,score:90}];await menu(0,2,1);check(v.b[2]===102&&S.coins===coins+900+bonus,'repeat');
   S.clock+=600;games=[{t:2,won:true,score:120}];await menu(0,2,1);check(v.b[2]===120&&S.coins===coins+980+bonus,'daily');
   await champ(1);wins=['lose'];await champ(0,1);check(!v.c,'defeat');
   wins=['lose','win'];await champ(0,0);check(v.c,'victory');
   wins=['win'];answers=[0];await vnChamp(id);check(!answers.length,'rematch choice');if(mode!=='world'){n.rematchStuck.push(id+' '+mode);mode='world'}await champ();check(v.cd===mtDay()&&!wins.length&&!games.length,'rematch');n.venues++;
 }
 const events=SAGA.filter(e=>e.vn);
 for(const e of events){
   label=e.id;check(sgS().done[e.id],'not triggered');n.events++;
   for(const step of e.do)if(step[0]==='ask')for(let i=1;i<step[3].length;i++){
     branch=[i];await sgRun(e.do);check(!branch.length,'branch');n.branches++;
   }
 }
 check(n.people&&n.venues&&n.events,'empty');return n;
});
console.log(counts);assert.deepEqual(errors,[]);assert.deepEqual(counts.rematchStuck,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
