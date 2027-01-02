'use strict';
// Real loopback HTTP server and browser, isolated data. No model calls or remote Git credentials.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawn,execFileSync}=require('node:child_process'),{chromium}=require('playwright-core');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'isolated-room-')),room=path.join(root,'tools','warroom');
const files=['server.js','floor.js','policy.js','verify.cjs','seats.json','page.html','attachments.js'];
async function main(){
 fs.mkdirSync(room,{recursive:true});
 for(const f of files)fs.copyFileSync(path.join(__dirname,f),path.join(room,f));
 const data=path.join(root,'data');fs.mkdirSync(data);
 execFileSync('git',['init','-q'],{cwd:root});
 const socket=require('net').createServer();
 await new Promise(r=>socket.listen(0,'127.0.0.1',r));
 const port=socket.address().port;await new Promise(r=>socket.close(r));
 const url='http://127.0.0.1:'+port;
 const env={...process.env,SPLICE_ROOT:root,ROOM_DATA:data,NO_OPEN:'1',PORT:String(port)};
 const child=spawn(process.execPath,['server.js'],{env,cwd:room,stdio:['ignore','pipe','pipe']});
 let b;
 try{
   const key=await new Promise((resolve,reject)=>{
     let buf='';
     const t=setTimeout(()=>reject(Error('Room startup timed out')),10000);
     child.stdout.on('data',x=>{buf+=x;const m=buf.match(/private\): ([0-9a-f]{32})/);if(m){clearTimeout(t);resolve(m[1])}});
     child.once('exit',()=>{clearTimeout(t);reject(Error('Room stopped'))});
   });
   const html=await (await fetch(url)).text();
   assert(!html.includes(key));
   for(const headers of [{},{'x-room':'wrong'}]){
     assert.equal((await fetch(url+'/state?view=claude',{headers})).status,403);
     assert.equal((await fetch(url+'/clear',{headers,method:'POST',body:'{}'})).status,403);
   }
   const headers={'x-room':key};
   assert.equal((await fetch(url+'/say',{headers,method:'POST',body:JSON.stringify({to:'table',text:'X'.repeat(12001)})})).status,413);
   console.log('PASS unpaired clients denied private reads and writes. No secret in HTML.');
   b=await chromium.launch({channel:'msedge'});
   const page=await b.newPage();page.setDefaultTimeout(15000);
   const errors=[];page.on('pageerror',e=>errors.push(e.name));
   await page.goto(url);
   const input=page.locator('input[type=password]');
   await input.fill('wrong');await input.press('Enter');
   await page.getByText('Incorrect owner code.',{exact:true}).waitFor();
   await input.fill(key);await input.press('Enter');
   await page.locator('#s_claude').waitFor();
   await page.locator('[data-t=proj]').click();
   await page.getByText(/Git fetch failed/).waitFor();
   const released=await page.evaluate(async()=>{
     const addr=await attachments.load('fixture',async()=>new Blob([Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='),c=>c.charCodeAt(0))],{type:'image/png'}));
     const read=()=>new Promise(resolve=>{
       const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src=addr;
     });
     if(!await read())return false;
     await forget('claude');
     return !(await read());
   });
   assert.equal(released,true);
   console.log('PASS browser could read a temporary Blob before deletion and could no longer read it after Forget.');
   assert.equal(page.url(),url+'/');
   assert.equal(await input.count(),0);
   assert.deepEqual(errors,[]);
   console.log('PASS real Edge owner sign-in, invalid code retry, missing remote shows stale warning.');
 }finally{
   if(b)await b.close();
   if(child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done}
 }
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>fs.rmSync(root,{recursive:true,force:true}));
