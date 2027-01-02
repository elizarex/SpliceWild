const test=require('node:test'),a=require('node:assert/strict'),fs=require('fs'),path=require('path'),{stream}=require('./floor');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),server=read('server.js'),page=read('page.html');
const success=JSON.stringify({type:'result',result:'ok',is_error:false});
for(const [name,raw] of [['malformed','{'],['overflow','x'.repeat(4000001)],['missing terminal',JSON.stringify({type:'assistant',message:{content:[{type:'text',text:'partial'}]}})]]){
 test(name,()=>{let s=stream('claude',()=>{});s.write(raw);if(name!=='missing terminal')s.write('\n'+success+'\n');a.equal(s.finish(),'');a.ok(s.error)})}
test('private cache cleanup',async()=>{
 let revoked=[],release;const c=require('./attachments').cache({createObjectURL:()=> 'blob:test',revokeObjectURL:x=>revoked.push(x)});
 await c.load('f',async()=>1);let slow=c.load('g',()=>new Promise(r=>release=r));c.clear();release(2);a.equal(await slow,null);a.deepEqual(revoked,['blob:test']);a.ok(page.includes('attachments.clear()'))
});
test('no bootstrap key in page',()=>a.ok(!server.includes(".replace('%KEY%',KEY)")));
test('prompt and reply intact',()=>a.ok(!/slice\(0,(12000|6000)\)/.test(server)));
test('effort validation',()=>{const h=require('./policy');a.equal(h.effort('high'),'high');a.throws(()=>h.effort('bogus'));a.equal(h.effort(),null)});
test('git failure signalled',()=>a.ok(!server.includes("r(e?'':String(o)")&&page.includes('news.error')));
test('missing CLI fails preflight',()=>{const r=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'verify.cjs')],{env:{...process.env,PATH:''},encoding:'utf8'});a.ok(r.status&&r.stderr.includes('CLI unavailable'))});
test('authoritative launch check',()=>a.ok(read('start.bat').includes('verify.cjs')&&server.includes('verifyRoot')));

test('wrong checkout refused',()=>{
  const {verifyRoot}=require('./verify.cjs'),old=process.env.SPLICE_ROOT;
  try{
    process.env.SPLICE_ROOT=__dirname;
    a.throws(()=>verifyRoot(__dirname),/Wrong checkout/);
    process.env.SPLICE_ROOT=path.resolve(__dirname,'../..');
    a.equal(verifyRoot(__dirname),fs.realpathSync(process.env.SPLICE_ROOT));
  }finally{if(old===undefined)delete process.env.SPLICE_ROOT;else process.env.SPLICE_ROOT=old}
});
test('token cap is not success',()=>{
  const p=stream('claude',()=>{});
  p.write(JSON.stringify({type:'result',stop_reason:'max_tokens',result:'half'}));
  a.equal(p.finish(),'');a.match(p.error,/token limit/);
});
test('Codex missing terminal',()=>{
 const p=stream('codex',()=>{});
 p.write(JSON.stringify({type:'item.completed',item:{type:'agent_message',text:'half'}}));
 a.equal(p.finish(),'');a.ok(p.error);
});

test('success cannot erase an earlier failure',()=>{
 const s=stream('claude',()=>{});
 s.write(JSON.stringify({type:'result',is_error:true,result:'failure'})+'\n'+success);
 a.equal(s.finish(),'');a.ok(s.error);
});
test('malformed event',()=>{
 for(const data of ['null','{}']){
   const s=stream('claude',()=>{});
   s.write(data+'\n'+success);
   a.equal(s.finish(),'');a.ok(s.error);
 }
});
test('long reply preserved up to the declared budget',()=>{
 const s=stream('claude',()=>{}),text='X'.repeat(12000)+'sentinel';
 s.write(JSON.stringify({type:'result',result:text}));
 a.equal(s.finish(),text);
});
