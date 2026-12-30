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
const result=await E(async()=>{
 const counts={bonds:0,bondPaths:0,filtered:0,verses:0,camp:0,campPaths:0,city:0,callbacks:0,cityRuns:0};
 const failures=[],noop=()=>{},verses=new Set();
 S.party=[20,41].map(i=>spawn(SP[i],20,makeRng('audit'+i)));
 S.coins=5000;S.bag.berry=10;S.clock=520;
 const base=structuredClone(S);
 let label,choice,width,lines,prompts,win,saves;
 function check(v,m){if(!v)throw Error(label+' / '+m)}
 function reset(id,c=0){
   label=id;choice=c;width=prompts=saves=0;lines=[];mode='world';S=structuredClone(base);
 }
 say=async(n,l,p,opts)=>{
   for(const t of [].concat(l,opts||[])){
     check(typeof t==='string'&&t.trim()&&!/undefined|\bNaN\b|\{(lead|lost|pal|hearts|a|b)\}/.test(t),'bad dialogue '+t);
   }
   lines.push(...[].concat(l));
   if(opts){
     if(!prompts++){width=opts.length;check(opts[choice],'choice '+choice);return choice}
     return opts.length-1;
   }
 };
 save=()=>{saves++};hud=noop;
 for(const list of [LORE.bonds,CP_EV,HL_EV])check(list.length&&new Set(list.map(e=>e.id)).size===list.length,'registry');
 for(const b of LORE.bonds){
   counts.bonds++;
   const opts=b.ask?.opts||[],filter=opts.some(o=>o[0].includes('{lost}'));
   for(const lost of filter?[true,false]:[true]){
     const indices=opts.length?opts.map((_,i)=>i).filter(i=>lost||!opts[i][0].includes('{lost}')):[0];
     check(indices.length,b.id+' empty');
     for(const [c,i] of indices.entries()){
       reset('bond '+b.id+' '+i+' lost='+lost,c);S.made.lost=lost?['Pip']:[];
       check(await bdScene(b),'return');
       check(lines.length&&mode==='world'&&saves&&S.bond[b.id]===i+1,'completion');
       check(width===(b.ask?indices.length:0),'options');
       if(b.gives){check(S.verses[b.gives]&&LORE.verses[b.gives],'verse');verses.add(b.gives)}
       counts.bondPaths++;if(!lost)counts.filtered++;
     }
   }
 }
 counts.verses=verses.size;
 cpTime=async h=>{S.clock+=h*25};
 for(const e of CP_EV){
   counts.camp++;
   for(const solo of [false,true]){
     reset('camp '+e.id+' solo='+solo);
     if(solo)S.party.length=1;
     if(e.k==='bad')rib().won={a:1,b:1,c:1,d:1,e:1};
     if(e.id==='thief'){for(const k in FOODS)delete S.bag['f_'+k];if(!solo)S.bag.f_noodle=1}
     if(e.id==='page'&&solo)for(const k of FD_BOOKS)fdLearn(k,1);
     if(e.id==='table')for(const k of Object.keys(DISHES).slice(0,6))fdS().best[k]=2;
     check(!e.if||e.if(),'gate');
     const F={force:e.id,team:S.party.map(c=>({c})),kind:'camp',bio:W.biome(S.x,S.y),
       scene:new THREE.Scene(),cast:[],box:document.createElement('div'),me:{},cut:noop,act:noop,fade:noop,lie:noop,sit:noop};
     const coins=S.coins,known=FD_BOOKS.filter(fdKnown).length;
     await cpNight(F);
     check(F.ev===e.id&&cpC()['e_'+e.id]===1&&saves&&lines.length&&!F.cast.length&&!F.sleep,'night');
     check((F.way==='bad')===(e.k==='bad'),'mood');
     if(e.id==='thief')check(S.coins-coins===(solo?1:60)&&!S.bag.f_noodle,'food');
     if(e.id==='page')check(solo?S.coins===coins+120:FD_BOOKS.filter(fdKnown).length===known+1,'book');
     if(e.id==='table')check(fdKnown('feast'),'recipe');
     counts.campPaths++;
   }
 }
 // Build actual event closures with a room fixture. Explore first prompts and both challenge results.
 let challenge;
 hlFight=hlSafe=hlFuses=hlMash=async()=>{challenge=true;return win};
 function build(e){
   const acts=[],R={w:14,h:10,I:(x,y)=>y*16+x,solid:new Uint8Array(192),doors:[],npcs:[],furn:[],lamps:[]},b={id:'audit'+e.id};
   const add=(o={})=>{if(o.act)acts.push(o.act);return o};
   const x=hlX(R,b,makeRng(b.id),(k,x,y,w,h,o)=>add(o),(x,y,n,l,o)=>add(o),(c,x,y,o)=>add(o),b.id);
   x.kind=e.k[0];x.free=()=>[3,4];e.go(x);return acts;
 }
 for(const e of HL_EV){
   try{
     reset(e.id);const n=build(e).length;check(n,'no callbacks');
     for(let j=0;j<n;j++){
       let options=1;
       for(let c=0;c<options;c++){
         for(const outcome of [true,false]){
           reset('city '+e.id+' '+j+' '+c,c);win=outcome;challenge=false;
           await build(e)[j]();counts.cityRuns++;
           if(!c)options=Math.max(1,width);
           if(!challenge)break;
         }
       }
       counts.callbacks++;
     }
     counts.city++;
   }catch(err){failures.push(label+' '+err.stack.slice(0,350))}
 }
 return {counts,failures};
});
console.log(result);assert.deepEqual(result.failures,[]);assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
