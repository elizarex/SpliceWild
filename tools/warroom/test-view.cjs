const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
const b=await chromium.launch({channel:'msedge'});
try{
const page=await b.newPage({viewport:{width:1250,height:850}}),errs=[];
page.on('pageerror',e=>errs.push(e.message));
const seats=require('./seats.json');
const requests=[];const state={used:0,limit:12,queue:[],draft:null,here:seats.map(s=>s.id),seats,priv:Object.fromEntries(seats.map(s=>[s.id,[]])),cards:{},table:[],news:{at:1},busy:{},on:false,left:0,now:Date.now()};
await page.addInitScript(()=>{window.SpeechRecognition=class{start(){window.testMic=this}stop(){this.stopped=true}};window.stops=0;window.speechSynthesis.cancel=()=>window.stops++});
await page.route('**/*',r=>{const p=new URL(r.request().url()).pathname;if(p==='/say'){requests.push(r.request().postDataJSON());return r.fulfill({json:{}})}if(p==='/state'){
const view=new URL(r.request().url()).searchParams.get('view');
return r.fulfill({json:{...state,priv:{[view]:state.priv[view]||[]},draft:state.draft?.where===view?state.draft:null,lastPrivate:Object.fromEntries(seats.map(s=>[s.id,state.priv[s.id].at(-1)?.id]))}})}if(p.startsWith('/face/'))return r.fulfill({path:require('path').join(__dirname,'faces',p.slice(6))});return r.fulfill({contentType:'text/html',body:fs.readFileSync(require('path').join(__dirname,'page.html'),'utf8').replace('/*ATTACHMENT_CACHE*/',()=>fs.readFileSync(require('path').join(__dirname,'attachments.js'),'utf8'))})});
await page.goto('http://localhost:4173/');
await page.fill('input[type=password]','fake');await page.press('input[type=password]','Enter');
await page.waitForSelector('#s_claude',{timeout:5000});
assert.equal(await page.locator('#warning').innerText(),'Up to 10 of 12 left');
state.here=seats.slice(0,6).map(s=>s.id);await page.evaluate(()=>poll());
assert(await page.locator('#warning').isHidden());
state.used=1;await page.evaluate(()=>poll());assert(await page.locator('#warning').isVisible());
state.used=0;state.here=seats.map(s=>s.id);
for(const [width,height] of [[1600,900],[1536,730],[1141,900]]){
 await page.setViewportSize({width,height});
 for(const {id} of seats){
   state.draft={where:'table',who:id,text:'The speaker should be visible at every size, with the whole balloon outside the panel.'};state.on=true;
   await page.evaluate(()=>poll());
   const ok=await page.evaluate(id=>{
     const f=$('s_'+id).querySelector('.face').getBoundingClientRect(),q=bub[id].e.getBoundingClientRect();
     return (f.right<q.left||q.right<f.left)&&q.top>=0&&q.bottom<=$('f').getBoundingClientRect().top&&q.left>=0&&q.right<=$('room').getBoundingClientRect().right&&f.top>=0;
   },id);
   assert(ok,id+' '+width);
   if(id==='rocky'&&process.env.STUDIO_SHOTS)await page.screenshot({path:'../speaker'+width+'.png'});
 }
}
state.on=false;state.draft=null;await page.evaluate(()=>poll());
assert.equal(await page.locator('.bench .pan').count(),8);
await page.fill('#t','Unsent table draft');await page.click('#s_claude .face');
await page.fill('#t','Unsent private draft');await page.click('#red');
await page.waitForTimeout(200);assert.equal(requests.length,0);
await page.click('#pair');await page.waitForTimeout(200);
assert.equal(requests.length,1);assert.equal(requests[0].text,'Unsent table draft');assert(requests[0].exchange);
for(const {id} of seats){
 await page.evaluate(id=>choose(id),id);
 const text='dummy-'+id;
 state.on=true;state.draft={where:id,who:id,text:'writing-'+id};await page.evaluate(()=>poll());
 assert(await page.evaluate(id=>bub[id].e.textContent==='writing-'+id&&$('paper').innerText.includes('writing-'+id),id));
 await page.evaluate(()=>choose('table'));
 assert(await page.evaluate(()=>!document.body.innerText.includes('writing-')));
 await page.evaluate(id=>choose(id),id);
 state.on=false;state.draft=null;
 state.priv[id].push({id:text,who:id,text,at:Date.now()});
 await page.evaluate(()=>poll());
 assert(await page.evaluate(id=>bub[id].e.textContent==='dummy-'+id,id));
 assert(await page.evaluate(()=>{const n=stops;$('mic').click();const r=testMic;r.onresult({results:[[{transcript:'private dictation'}]]});choose('table');r.onresult({results:[[{transcript:'late words'}]]});return r.stopped&&stops>n&&!$('t').value&&Object.values(bub).every(v=>!v.e.textContent)}));
 state.priv[id].push({id:text+'late',who:id,text:text+'late',at:Date.now()});
 await page.evaluate(()=>poll());
 assert(await page.evaluate(id=>unread[id]&&!document.body.innerText.includes('dummy-')&&!$('t').value,id));console.log(id,'clear on switch, delayed reply and speech isolated');
}
state.draft={where:'table',who:'claude',text:'The save file should stay where it is.'};state.on=true;
state.queue=[['codex','That breaks saves']];await page.evaluate(()=>poll());
await page.waitForFunction(()=>$('paper').innerText.includes('save file')&&$('queue').innerText.includes('breaks saves')&&getComputedStyle(bub.claude.e).opacity==='1',null,{timeout:3000});assert.deepEqual(errs,[]);
}finally{await b.close()}
})()
