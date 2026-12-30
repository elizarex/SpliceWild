// node tools/warroom/test-floor.js. No credentials, Git calls or model requests.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict'),{randomUUID}=require('node:crypto');
const {EventEmitter}=require('node:events'),{PassThrough}=require('node:stream');
const {floor,stream}=require('./floor');
const seats=require('./seats.json');
const chair=floor(seats),ids=seats.map(s=>s.id);
chair.address('Codex, your view?');
assert.equal(chair.next(ids).id,'codex');
chair.start(seats[3]);
assert.equal(chair.finish(seats[3],'No.\nREPLY: Marge\nFLOOR: saves'),'No.');
assert.equal(chair.next(ids).id,'marge');
assert.equal(chair.requests.get('codex'),'saves');
chair.start(seats[2]);assert.equal(chair.next(ids).engine,'codex');
const frames=[];
const tokens=stream('claude',t=>frames.push(t));
const delta=text=>({type:'stream_event',event:{type:'content_block_delta',delta:{type:'text_delta',text}}});
const events=[delta('one'),delta(' two'),{type:'assistant',message:{content:[{type:'text',text:'one two'}]}},{type:'result',result:'one two'}];
for(const ch of events.map(e=>JSON.stringify(e)).join('\n'))tokens.write(ch);
assert.equal(tokens.finish(),'one two');assert.deepEqual(frames,['one','one two','one two']);
for(const engine of ['claude','codex']){
 const seen=[],pass=stream(engine,t=>seen.push(t)),fail=stream(engine,()=>{});
 const message='Usage limit, resets at 8pm';
 const rows=engine==='claude'?[...Array.from('PASS',delta),{type:'result',result:'PASS'}]:[{type:'item.completed',item:{type:'agent_message',text:'PASS'}}];
 pass.write(rows.map(e=>JSON.stringify(e)).join('\n'));assert.equal(pass.finish(),'PASS');assert.deepEqual(seen,[]);
 fail.write(JSON.stringify(engine==='claude'?{type:'result',is_error:true,result:message}:{type:'turn.failed',error:{message}}));
 assert.equal(fail.finish(),'');assert.equal(fail.error,message);
}
const data=fs.mkdtempSync(path.join(os.tmpdir(),'floor-'));
const secrets=seats.map(s=>({id:s.id,q:randomUUID(),file:randomUUID(),pic:randomUUID(),pdf:randomUUID(),answer:randomUUID()}));
const markers=secrets.flatMap(({id,...rest})=>Object.values(rest).flatMap(t=>[t,Buffer.from(t).toString('base64')]));
function clean(value){assert(!markers.some(m=>String(value).includes(m)),'private marker outside its seat')}
function checkDisk(){for(const f of fs.readdirSync(data,{recursive:true})){
 const p=path.join(data,f);if(fs.statSync(p).isFile())clean(fs.readFileSync(p));
}}
let active=null,stops=0,stuck=false;
const calls=[];
function spawn(cmd,args){
 if(cmd==='taskkill'){stops++;if(!stuck)active?.kill();return}
 assert(!active,'two speakers');clean(args);
 const p=active=new EventEmitter();
 for(const k of ['stdin','stdout','stderr'])p[k]=new PassThrough();
 const row=x=>p.stdout.write(JSON.stringify(x)+'\n');
 function close(c){if(active===p){active=null;p.emit('close',c)}}
 p.kill=()=>close(1);
 p.stdin.on('data',d=>{
   const s=String(d);calls.push(s);checkDisk();
   const secret=secrets.find(o=>s.includes(o.q));
   if(!secret)clean(s);
   const answer=secret?secret.answer:'A public reply.';
   if(cmd==='claude'){
     assert(args.includes('--include-partial-messages'));
     row(delta(answer));
   }else{
     assert(args.includes('--json'));
     row({type:'item.completed',item:{type:'reasoning',text:'hidden'}});
     row({type:'item.completed',item:{type:'agent_message',text:answer}});
   }
   if(s.includes('hold-open')&&secret)return;
   setTimeout(()=>{if(active!==p)return;checkDisk();if(cmd==='claude')row({type:'result',result:answer});close(0)},120);
 });
 return p;
}
// Isolate both the old-room migration and model processes. Run the real HTTP handlers.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chairs-'));
fs.copyFileSync(path.join(__dirname,'seats.json'),path.join(dir,'seats.json'));
function boot(){
 const source=fs.readFileSync(path.join(__dirname,'server.js'),'utf8').split("srv.on('error'")[0];
 const disk={...fs,writeFileSync(p,d,...a){clean(p);clean(d);assert(!p.includes(path.sep+'desk'+path.sep));fs.writeFileSync(p,d,...a)}};
 const load=k=>k==='child_process'?{spawn,execFile:(_cmd,_args,_opt,cb)=>cb(null,'')}:k==='fs'?disk:require(k);
 const proc={platform:'win32',env:{ROOM_DATA:data}};
 return new Function('require','__dirname','process',source+'\nreturn {srv,hosts,KEY,priv,room,files,run,SEATS}')(load,dir,proc);
}
const delay=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 const ten=seats.slice();while(ten.length<10)ten.push({...seats[0],id:'extra'+ten.length});
 fs.writeFileSync(path.join(dir,'seats.json'),JSON.stringify(ten));assert.equal(boot().SEATS.length,10);
 fs.writeFileSync(path.join(dir,'seats.json'),JSON.stringify(seats));
 const a=boot();await new Promise(r=>a.srv.listen(0,'127.0.0.1',r));
 const host='127.0.0.1:'+a.srv.address().port;a.hosts.add(host);
 async function api(route,o,status=200){
   const r=await fetch('http://'+host+'/'+route,{headers:{'x-room':a.KEY},method:o?'POST':'GET',body:o?JSON.stringify(o):undefined});
   assert.equal(r.status,status);return r.json();
 }
 async function until(test){
   for(let i=0;i<500;i++){if(test())return;await delay(10)}
   assert.fail('room stalled');
 }
 const idle=()=>until(()=>!a.run.on&&!active);
 const file=(name,type,t)=>({name,type,data:Buffer.from(t).toString('base64')});
 try{
   for(const [i,{id:to,engine}] of seats.entries()){
     const o=secrets[i],pics=[file('photo.png','image/png',o.pic),file('brief.pdf','application/pdf',o.pdf)];
     const files=[file('note.txt','text/plain',o.file)];
     const prev=calls.length;
     if(engine==='claude')files.push(...pics);
     else for(const f of pics){await api('say',{to,text:o.q,files:[f]},400);assert.equal(calls.length,prev)}
     await api('say',{to,text:o.q,files});await until(()=>a.run.draft?.text);
     const s=calls.at(-1);
     assert(s.includes(o.q)&&s.includes(o.file));
     if(engine==='claude')for(const f of pics)assert(s.includes(f.data));
     for(const other of secrets)if(o!==other)for(const m of [other.q,other.file,other.answer])assert(!s.includes(m));
     assert.equal((await api('state?view='+to)).draft.text,o.answer);
     const shared=await api('state');assert.equal(shared.draft,null);clean(JSON.stringify(shared));
     const other=await api('state?view='+ids[(i+1)%ids.length]);assert.equal(other.draft,null);assert(!JSON.stringify(other).includes(o.q));
     checkDisk();await idle();clean(JSON.stringify(a.room));
     assert(JSON.stringify(a.priv[to]).includes(o.answer));
   }
   await api('say',{to:'claude',text:'hold-open'});await until(()=>a.run.draft?.text);
   await api('stop',{});await idle();assert.equal(stops,1);
   await api('say',{to:'codex',text:'hold-open'});await until(()=>a.run.draft?.text);
   await api('say',{to:'table',text:'Marge, please begin.',rounds:4},409);
   await idle();assert.equal(stops,2);assert.equal(a.run.used,12);assert.equal(calls.length,12);

   await api('floor',{seat:'claude'},409);await api('say',{to:'table',text:'extra'},409);
   await api('refill',{});await api('refill',{},409);
   await api('floor',{seat:'nadia'});await idle();assert.equal(a.room.msgs.at(-1).who,'nadia');
   await api('say',{to:'table',text:'Marge, please begin.',rounds:0});await idle();
   assert.equal(new Set(a.room.msgs.slice(-10).map(m=>m.who)).size,10);
   assert.equal(a.room.msgs.at(-10).who,'marge');
   await api('say',{to:'table',text:'Budget test',exchange:true},409);
   await api('floor',{seat:'otis'});await idle();await api('refill',{});
   const offset=calls.length;
   await api('say',{to:'table',text:'Discuss the public table',exchange:true});await idle();
   assert.deepEqual(a.room.msgs.slice(-3).map(m=>m.who),['claude','codex','claude']);
   assert(calls[offset+1].includes('CLAUDE: A public reply.')&&calls[offset+2].includes('CODEX: A public reply.'));
   assert(calls[offset+1].includes('Claude took the floor.'));
   for(const entry of calls.slice(offset))clean(entry);
   clean(JSON.stringify(a.room));checkDisk();
   stuck=true;
   await api('say',{to:'claude',text:'hold-open'});await until(()=>a.run.draft?.text);
   const n=calls.length;
   await api('floor',{seat:'codex'});await delay(6300);
   assert.equal(calls.length,n);assert.match(a.room.msgs.at(-1).text,/six seconds/);
   assert((await api('state')).blocked);stuck=false;await api('stop',{});await idle();
   const b=boot();clean(JSON.stringify([b.room,b.priv]));
   for(const seat of seats)await api('clear',{where:seat.id});
   assert.equal(a.files.size,0);
   console.log('PASS: ten seats and public exchange, both CLI streams, isolated drafts and files, disk, stop, interruption, floor, budget, refill, reload');
 }finally{
   a.srv.close();
   for(const p of [dir,data])fs.rmSync(p,{recursive:true,force:true});
 }
})()
