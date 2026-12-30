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
const counts=await E(async()=>{
 const n=W.npcs.find(ixTownfolk),lead=spawn(SP[20],20,makeRng('audit'));
 S.party=[lead,spawn(SP[41],20,makeRng('buddy'))];
 const swords=S.swords.slice(),counts={stories:0,cases:0,replays:0,arcades:0,offers:0,trades:0};
 let label='inventory',answers,lines,fights,games,films,over,saves;
 function check(ok,msg){if(!ok)throw Error(label+' / '+msg)}
 check(n&&ixStories.length===100&&ixCases.length===10&&ixGames.length===20,'registries');
 check(new Set(ixCases.map(q=>q[0])).size===10,'unique swords');
 // Replace blocking interfaces in this disposable page only.
 say=async(w,l,p,opts)=>{
   talkNpc=null; // ui.js say() clears the speaker on dismissal.
   lines.push(...[].concat(l));
   if(opts){
     const a=answers.shift();
     check(opts[a],'missing choice '+a);
     return a;
   }
 };
 ixFilm=async(n,c,f,s,end=false)=>{films.push([s,end]);mode='talk'};
 startBattle=async(p,f,opt)=>{fights.push([f.length,opt]);mode='battle';return {over}};
 settle=async r=>{mode='world';$('hud').hidden=false;return r.over==='win'};
 const play=ixArcade;
 ixArcade=async id=>{games.push(id);return over==='win'};
 const persist=save;
 save=()=>{saves++};
 function control(){
   check(isFree()&&!ixBusy&&!film&&!B&&!room&&!talkNpc&&!$('hud').hidden&&!keys.size&&!P.path.length,'control return');
 }
 async function trial(isCase,i,result,...choices){
   label=[isCase?'case':'story',i,result,...choices].join(' ');
   answers=choices.slice();lines=[];games=[];films=[];fights=[];saves=0;over=result;
   S.ix={done:{},talk:{}};S.swords=swords.slice();lead.love=0;
   const run=()=>isCase?ixInquiry(n,i):ixStart(i,n);
   const win=result==='win',k=i%10,q=isCase?ixCases[i]:ixStories[i], [a,b]=choices;
   const battle=isCase?result!=='later':k<3||k===5||k===6||k===7;
   const arcade=!isCase&&(k===3||k===4);
   await run();control();
   check(!answers.length&&lines.every(Boolean),'dialogue');
   check(fights.length===+battle&&games.length===+arcade,'encounter count');
   if(battle){
     const [size,opt]=fights[0];
     check(size===(isCase?1+b:[1,2,5,6].includes(k)?2:1),'foes');
     check(!!opt.ixPair===(isCase?!!b:k===1||k===5)&&!!opt.ixTag===(!isCase&&k===6),'format');
   }
   if(arcade)check(games[0]===2*Math.floor(i/10)+k-3,'arcade id');
   if(!isCase&&k<3)check(films.length===1+Number(win)&&films.every(([s,end],j)=>s===q&&end===!!j),'films');
   if(isCase){
     if(a!==2)check(lines.includes(q[4+2*a]),'clue');
     if(win)check(lines.at(-1).includes(q[9+b]),'ending');
   }else if(k>=8)check(lines.at(-1)===q[4+a],'ending');
   else if(k>=3&&win)check(lines.at(-1)===q[3],'ending');
   function rewards(){
     const log=ixJournal(),record=log.cases?.[i];
     check(Object.keys(log.done).length===+(!isCase&&win)&&Object.keys(log.cases||{}).length===+(isCase&&win),'journal size');
     if(win)check(isCase?record?.witness===n.id&&record.clue===a&&record.plan===b:log.done['e'+i]===(k>=8?a+1:1),'record');
     check(lead.love===(win?isCase?9:k>=8?14:8:0),'love '+lead.love);
     check(JSON.stringify(S.swords)===JSON.stringify(isCase&&win?[...swords,q[0]]:swords),'sword');
     check(saves===+win,'event saves');
   }
   rewards();
   if(win){
     const before=lines.length+films.length+games.length+fights.length;
     await run();control();rewards();
     check(before===lines.length+films.length+games.length+fights.length,'reopened');
     counts.replays++;
   }
   counts[isCase?'cases':'stories']++;
 }
 for(let i=0;i<100;i++){
   if(i%10>=8)for(const a of [0,1])await trial(false,i,'win',a);
   else for(const r of ['lose','fled','win'])await trial(false,i,r);
 }
 for(let i=0;i<10;i++){
   await trial(true,i,'later',2);
   for(const a of [0,1]){
     await trial(true,i,'later',a,2);
     for(const b of [0,1])for(const r of ['lose','fled','win'])await trial(true,i,r,a,b);
   }
 }
 for(let i=0;i<ixGames.length;i++){
   label='arcade Escape '+i;
   const result=play(i);
   check(document.querySelector('.ix-arcade'),'missing modal');
   window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true}));
   check(!document.querySelector('.ix-arcade')&&await result===false,'cancel');
   control();counts.arcades++;
 }
 const actor=q=>({n:q.who,look:q.look});
 S.quests={};counts.post=0;
 const post={};
 for(const id of ['painter','court','brew','knight','fuse','shop']){
   const q=questBy(id),item=['tonic','gring','revive'][q.c];
   for(const a of [2,0,1]){
     label='post '+id+' '+a;answers=[1,a];S.midnightPost={};
     const coins=S.coins,num=S.bag[item]||0;
     await questTalk(q,actor(q));control();
     check(!answers.length&&(S.midnightPost[id]||0)===(a===2?0:a+1),'post choice');
     if(a!==2){
       answers=[1];await questTalk(q,actor(q));control();
       check(!answers.length&&!questState().on[id],'repeat');
     }
     check(S.coins===coins+(a===0?25*(q.c+1):0)&&(S.bag[item]||0)===num+Number(a===1),'post reward');
     if(a===1)post[id]=S.midnightPost[id];
     counts.post++;
   }
 }
 S.midnightPost=post;
 for(const q of QUESTS){
   label='decline '+q.id;answers=[1];lines=[];
   if(q.id==='pebble')await questNell(actor(q));
   else await questTalk(q,actor(q));
   check(!answers.length&&!questState().on[q.id],'decline');
   control();counts.offers++;
 }
 label='Nell';answers=[0];
 await questNell(actor(questBy('pebble')));
 const state=questState(),before=S.swords.length;
 for(const t of QUEST_TRADES){
   label='trade '+t.id;
   check(state.item===t.want,'input');
   await questTrade(t,actor(t));
   check(state.item===t.give,'output');
   await questTrade(t,actor(t));
   check(state.item===t.give&&lines.at(-1)===t.after.at(-1),'repeat trade');
   control();counts.trades++;
 }
 check(state.on.pebble===2&&S.swords.length===before+1,'trade reward');
 counts.completed=1;
 const inventory=()=>JSON.stringify([S.coins,S.bag,S.swords,S.chips.length,S.eggs.length,S.box.length,S.party[0].love]);
 async function repeat(run){
   const old=inventory();
   await run();control();check(inventory()===old,'duplicate reward');
 }
 const wants=questWants(),original=structuredClone(S.party);
 const prepare={
   painter(){S.party=[spawn(SP[wants.part.sp],20,makeRng('model'))]},
   court(){questEvent('egg',{x:P.fx,y:P.fy})},
   brew(){S.chips.push({...chipOf(baseMove('Hundred Palms')),t:wants.brew[0].split('+')})},
   knight(){lead.g.arms=['none','none'];lead.w='rapier'},
   luck(){S.arc??={};S.arc.net=state.net+1},
   fuse(){lead.g.type=wants.pair.slice();lead.made=['fused']},
   shop(){S.shops.audit={fine:42};questEvent('lift')},
   map(){check(questScraps()>=SCRAPS_NEEDED,'scraps')}
 };
 for(const q of QUESTS.slice(1)){
   label='complete '+q.id;answers=[0];
   const talk=()=>questTalk(q,actor(q)),coins=S.coins,bag={...S.bag},chips=S.chips.length,eggs=S.eggs.length;
   await talk();control();
   check(!answers.length&&state.on[q.id],'accept');
   let suppliedChip=0;
   if(state.on[q.id]===1){
     await repeat(talk);
     prepare[q.id]();suppliedChip=Number(q.id==='brew');check(q.ready(),'prerequisite');
     await talk();control();
   }
   check(state.on[q.id]===2&&S.coins===coins+(q.pay.coins||0),'completion or coins');
   for(const [k,v] of Object.entries(q.pay.bag))check(S.bag[k]===(bag[k]||0)+v,k);
   check(S.chips.length===chips+Number(!!q.pay.chip)+suppliedChip,'chips');
   check(S.eggs.length===eggs+Number(!!q.pay.egg),'egg');
   if(q.id==='shop'){check(S.shops.audit.fine===0,'fine');delete S.shops.audit}
   await repeat(talk);counts.completed++;
   S.party=[lead,original[1]];Object.assign(lead,structuredClone(original[0]));
   if(q.id==='brew')S.chips.length=chips;
 }
 counts.secrets=0;
 function approach(kind,town){
   const d=W.decor.find(o=>o.k===kind&&W.townAt(o.x,o.y)?.id===town);
   check(d,'landmark');S.x=d.x;S.y=d.y+d.h;S.dir=3;W.nb=null;
   check(questNear()===d,'proximity');
 }
 async function secret(id,run,verify){
   label=id;await run();control();
   check(state.sec[id]&&verify()&&!answers.length,'secret reward');
   await repeat(run);counts.secrets++;
 }
 label='fountain';approach('fountain','a');S.clock=0;S.bag.ring=2;
 for(const a of [2,1]){answers=[a];await repeat(questLook);check(!state.sec.fountain,'day gate')}
 const gold=S.bag.gring;
 S.clock=300;answers=[1];
 await secret('fountain',questLook,()=>S.bag.ring===1&&S.bag.gring===gold+3);
 approach('statue','b');
 const mut=S.bag.mutagen,cat=S.bag.catalyst;
 S.party=[S.eggs.at(-1).c];
 await secret('statue',questLook,()=>S.bag.mutagen===mut+2&&S.bag.catalyst===cat+1);
 S.party=original;approach('statue','c');
 S.cup.n=0;await repeat(questLook);check(!state.sec.champion,'cup gate');
 const coins=S.coins,chips=S.chips.length;
 S.cup.n=1;
 await secret('champion',questLook,()=>S.coins===coins+300&&S.chips.length===chips+1);
 const nobody=()=>questNobody({look:1}),arms=S.swords.length;
 answers=[1];await repeat(nobody);answers=[0];
 await secret('nobody',nobody,()=>S.coins===coins+200&&S.swords.length===arms+1);
 const g=W.questGlint,eggs=S.eggs.length;
 S.x=P.fx=g.x;S.y=P.fy=g.y;P.t=1;sneaking=true;questHide=0;
 await secret('glint',async()=>{questTick(0);await Promise.resolve()},()=>S.eggs.length===eggs+1);
 sneaking=false;check(SECRETS.every(k=>state.sec[k]),'secret registry');

 // Build a single journal through the actual entry points, then rehydrate it.
 label='persistence';over='win';S.ix={done:{},talk:{}};
 async function journal(replay){
   for(let i=0;i<100;i++){
     answers=!replay&&i%10>=8?[i%2]:[];
     await ixStart(i,n);control();
     check(S.ix.done['e'+i]===(i%10===9?2:1),'story '+i);
   }
   for(let i=0;i<10;i++){
     const clue=i%2,plan=(i>>1)%2;
     answers=replay?[]:[clue,plan];await ixInquiry(n,i);control();
     const r=S.ix.cases[i];
     check(r?.clue===clue&&r.plan===plan&&r.witness===n.id&&S.swords.includes(ixCases[i][0]),'case '+i);
   }
 }
 // The last isolated trial already granted its sword.
 S.swords=S.swords.filter(k=>!ixCases.some(q=>q[0]===k));
 await journal(false);
 const old=inventory();
 persist(true);check(localOk,'local write');
 S=cleanSave(readLocal());
 check(old===inventory(),'saved inventory');
 check(QUESTS.every(q=>questIs(q.id,2))&&SECRETS.every(k=>questState().sec[k]),'saved progress');
 check(Object.keys(post).every(k=>S.midnightPost[k]===post[k]),'saved post');
 saves=0;await repeat(()=>journal(true));check(!saves,'replay after load');
 counts.persisted=110+QUESTS.length+SECRETS.length+Object.keys(post).length;
 return counts;
});
console.log(counts);assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
