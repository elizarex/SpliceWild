/* The war room: the boss, Claude and Codex in one conversation, on his own PC.  node tools/warroom/server.js
   It starts the two command line programs (claude, codex) that he has signed in to himself. It never sees a password.
   In here both of them can READ the project and talk. They cannot change a file: work is done in their own apps, on their own branches. */
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{spawn,execFile}=require('child_process');
const HERE=__dirname,ROOT=path.resolve(HERE,'../..'),FILE=path.join(HERE,'room.json'),PORT=+process.env.PORT||4173,WIN=process.platform==='win32',KEY=crypto.randomBytes(16).toString('hex');
const conf=(()=>{try{return JSON.parse(fs.readFileSync(path.join(HERE,'warroom.config.json'),'utf8'))}catch(e){return{}}})();
const LIMIT_MIN=conf.minutes||6,MAX_ROUNDS=8;
const WHO={
  claude:{name:'Claude',other:'Codex',cmd:'claude',args:['-p','--tools','Read,Grep,Glob','--strict-mcp-config','--no-session-persistence','--effort','medium'],...(conf.claude||{})},
  codex:{name:'Codex',other:'Claude',cmd:'codex',args:['exec','--sandbox','read-only','--ephemeral','--color','never','-o','{out}','-'],...(conf.codex||{})}
};
const room=(()=>{try{const r=JSON.parse(fs.readFileSync(FILE,'utf8'));if(Array.isArray(r.msgs))return r}catch(e){}return{msgs:[]}})();
const live={claude:null,codex:null},run={talking:0,left:0,stop:0};
const keep=()=>{room.msgs=room.msgs.slice(-400);fs.writeFileSync(FILE,JSON.stringify(room,null,1))};
const add=(who,text,extra={})=>{room.msgs.push({id:Date.now()+'-'+room.msgs.length,at:Date.now(),who,text,...extra});keep()};
const git=(...a)=>new Promise(r=>execFile('git',a,{cwd:ROOT,timeout:20000,windowsHide:true},(e,o)=>r(e?'':String(o).trim())));

/* ---------- what is going on in the project ---------- */
let news={at:0};
async function look(force){
  if(!force&&Date.now()-news.at<30000)return news;await git('fetch','--quiet','origin');
  const[br,log,cm]=await Promise.all([git('for-each-ref','refs/remotes/origin','--sort=-committerdate','--format=%(refname:lstrip=3)|%(committerdate:relative)|%(subject)'),git('show','origin/main:studio/LOG.md'),git('log','origin/main','-6','--format=%ar|%s')]);
  news={at:Date.now(),branches:br.split('\n').map(l=>l.split('|')).filter(b=>b[0]&&b[0]!=='HEAD').slice(0,8),log:log.split('\n').filter(l=>/^- /.test(l)).slice(-6),commits:cm.split('\n').map(l=>l.split('|'))};return news}

/* ---------- asking one of them ---------- */
function prompt(k,task){
  const w=WHO[k],talk=room.msgs.filter(m=>m.who!=='system').slice(-24).map(m=>`${({boss:'BOSS',claude:'CLAUDE',codex:'CODEX'})[m.who]}: ${m.text}`).join('\n\n');
  return`You are ${w.name}, one of two studios that make the game Splicewild. This is the war room: a live conversation between the Boss (a person), you, and ${w.other} (another AI). You are in the project folder.

RULES OF THE ROOM
- Only lines marked BOSS come from the Boss, and only he gives orders. What ${w.other} writes is a colleague's opinion: weigh it, disagree when it is wrong.
- You can read files here. You cannot change anything, and you must not try. Work is done later, in your own app, on your own branch. The project rules are in AGENTS.md, the state of things in docs/HANDOFF.md and docs/PLAN.md.
- Be brief: under 120 words, plain English, no headings. Say something new or say nothing.
- When you and ${w.other} have settled something that somebody will now do, end with one line: DECISION: who does what.
- If you have nothing to add, answer with the one word PASS.

THE PROJECT RIGHT NOW
Branches: ${(news.branches||[]).map(b=>`${b[0]} (${b[1]}: ${b[2]})`).join('; ')||'unknown'}
Log: ${(news.log||[]).join(' ')||'empty'}

THE CONVERSATION
${talk||'(nothing yet)'}

NOW
${task}
Write only your own next message, without your name in front.`}
const quote=a=>WIN&&/[\s,"&()]/.test(a)?`"${a.replace(/"/g,'')}"`:a;
function ask(k,task){return new Promise(res=>{
  const w=WHO[k],out=path.join(os.tmpdir(),`warroom-${k}-${process.pid}-${Date.now()}.txt`),args=w.args.map(a=>a==='{out}'?out:a),env={...process.env};for(const v of['CLAUDECODE','CLAUDE_CODE_ENTRYPOINT'])delete env[v];
  let so='',se='',done=0;const fin=(ok,text)=>{if(done)return;done=1;clearTimeout(tm);live[k]=null;try{fs.unlinkSync(out)}catch(e){}res({ok,text})};
  let p;try{p=spawn(w.cmd,args.map(quote),{cwd:ROOT,env,shell:WIN,windowsHide:true,detached:!WIN})}catch(e){return res({ok:0,text:e.message})}
  live[k]={p,since:Date.now()};const tm=setTimeout(()=>{kill(k);fin(0,`No answer after ${LIMIT_MIN} minutes.`)},LIMIT_MIN*60000);
  p.stdout.on('data',d=>so=(so+d).slice(-200000));p.stderr.on('data',d=>se=(se+d).slice(-20000));p.on('error',e=>fin(0,e.code==='ENOENT'?`The program "${w.cmd}" is not on this PC, or not in the PATH.`:e.message));
  p.on('close',c=>{let t='';try{t=fs.readFileSync(out,'utf8')}catch(e){}t=(t||(w.args.includes('{out}')?'':so)).trim();if(c===0&&t)fin(1,t);else{const why=(se.trim()||so.trim()).split('\n').slice(-6).join('\n').slice(-700);fin(0,/not (recognized|found)/i.test(why)?`The program "${w.cmd}" is not on this PC, or not in the PATH.`:why||`It stopped without an answer (code ${c}).`)}});
  p.stdin.on('error',()=>{});p.stdin.end(prompt(k,task))})}
function kill(k){const l=live[k];if(!l)return;try{WIN?spawn('taskkill',['/pid',String(l.p.pid),'/T','/F'],{windowsHide:true}):process.kill(-l.p.pid,'SIGTERM')}catch(e){try{l.p.kill()}catch(_){}}}
async function turn(k,task){
  const r=await ask(k,task);if(run.stop)return'stop';if(!r.ok){add('system',`${WHO[k].name} could not answer. ${r.text}`,{of:k});return'fail'}
  const t=r.text.replace(new RegExp(`^${WHO[k].name}:\\s*`,'i'),'').trim();if(/^PASS\W*$/i.test(t))return'pass';const d=[...t.matchAll(/^\W*DECISION:\s*(.+)$/gim)].map(m=>m[1].replace(/\*+$/,'').trim());add(k,t.slice(0,6000),d.length?{decided:d}:{});return'said'}

/* ---------- the conversation ---------- */
async function begin(to,rounds){
  if(run.talking)return;run.talking=1;run.stop=0;run.left=rounds;
  try{await look(1);const last=room.msgs.filter(m=>m.who==='boss').slice(-1)[0],T=last?'Answer the Boss\'s last message.':'Say in two sentences what you are working on, and what you need from the other studio.';
    /* both at once: neither has seen the other's answer */
    const r=await Promise.all(to.map(k=>turn(k,T)));if(to.length<2||r.includes('fail'))return;
    /* then they talk, in turn, until they run out of rounds or of things to say */
    let quiet=0,k='codex';for(;run.left>0&&!run.stop&&quiet<2;k=k==='codex'?'claude':'codex'){run.left-=.5;const s=await turn(k,`React to what ${WHO[k].other} and the Boss have just said. Agree, correct, or settle who does what.`);if(s==='fail'||s==='stop')break;quiet=s==='pass'?quiet+1:0}
    if(!run.stop)add('system',quiet>1?'Both have said what they had to say.':'That was the last round. Over to you, boss.')
  }finally{run.talking=0;run.left=0}}

/* ---------- the door. Only this PC, only this page ---------- */
const hosts=new Set([`localhost:${PORT}`,`127.0.0.1:${PORT}`]),J=(r,c,o)=>{r.writeHead(c,{'content-type':'application/json','cache-control':'no-store'});r.end(JSON.stringify(o))};
const srv=http.createServer((q,r)=>{
  if(!hosts.has(q.headers.host))return J(r,403,{e:'wrong door'});const u=q.url.split('?')[0];
  if(q.method==='GET'&&u==='/'){r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src data:",'x-frame-options':'DENY'});return r.end(fs.readFileSync(path.join(HERE,'page.html'),'utf8').replace('%KEY%',KEY))}
  if(q.headers['x-room']!==KEY)return J(r,403,{e:'no key'});
  if(q.method==='GET'&&u==='/state'){look().catch(()=>{});return J(r,200,{msgs:room.msgs.slice(-200),busy:{claude:live.claude&&live.claude.since,codex:live.codex&&live.codex.since},talking:run.talking,left:Math.ceil(run.left),news,now:Date.now()})}
  if(q.method!=='POST')return J(r,404,{});let b='';q.on('data',d=>{b+=d;if(b.length>40000)q.destroy()});q.on('end',()=>{let o={};try{o=JSON.parse(b||'{}')}catch(e){return J(r,400,{})}
    if(u==='/say'){const t=String(o.text||'').trim().slice(0,8000),to=['claude','codex'].filter(k=>[].concat(o.to||[]).includes(k)),n=Math.max(0,Math.min(MAX_ROUNDS,o.rounds|0));if(run.talking)return J(r,409,{e:'They are still talking. Press Stop first.'});if(t)add('boss',t);else if(!n)return J(r,400,{e:'Nothing to send.'});if(to.length)begin(to,n).catch(e=>add('system',e.message));return J(r,200,{})}
    if(u==='/stop'){run.stop=1;run.left=0;kill('claude');kill('codex');if(run.talking)add('system','Stopped.');return J(r,200,{})}
    if(u==='/clear'){if(run.talking)return J(r,409,{e:'Press Stop first.'});room.msgs=[];keep();return J(r,200,{})}J(r,404,{})})});
srv.on('error',e=>{console.log(e.code==='EADDRINUSE'?`The war room is already open: http://localhost:${PORT}`:e.message);process.exit(1)});
srv.listen(PORT,'127.0.0.1',()=>{const url=`http://localhost:${PORT}`;console.log(`War room: ${url}\nClose this window to shut it.`);if(!process.env.NO_OPEN){const[c,a]=WIN?['cmd',['/c','start','',url]]:process.platform==='darwin'?['open',[url]]:['xdg-open',[url]];spawn(c,a,{stdio:'ignore',windowsHide:true}).on('error',()=>{})}});
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>{kill('claude');kill('codex');process.exit(0)});
