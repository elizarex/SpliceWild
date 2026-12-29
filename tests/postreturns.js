// Run from the repository root with node tests/postreturns.js
const fs=require('fs'),assert=require('node:assert/strict');
const source=['quests','postscript','errands'].map(n=>fs.readFileSync('js/'+n+'.js','utf8')).join('\n');
const run=new Function('assert',source+'\n'+main.toString()+'\nreturn main()');
async function main(){
  const ids=['painter','court','brew','knight','fuse','shop'];
  const visit=async(id,...keys)=>{
    const npc=questFolk().find(f=>f.id===id);
    answers=keys;dialogue=[];
    await npc.act({q:id,n:npc.who,look:npc.look});
  };
  const reload=()=>{S=cleanSave(JSON.parse(JSON.stringify(S)))};
  for(const first of [0,1])for(const second of [0,1]){
    S=cleanSave({dir:0,coins:0,bag:{}});
    await visit('painter',1,first);
    await visit('painter',1,second);
    assert(!S.postReturns?.painter,'one letter must not unlock returns');
    await visit('court',1,first);
    for(const id of ids){
      if(!S.midnightPost[id])await visit(id,1,first);
      reload();
      assert.equal(S.midnightPost[id],first+1);
      const before=JSON.stringify(S);
      await visit(id,1,2);
      assert.equal(JSON.stringify(S),before,'cancelled return changed save');
      await visit(id,1,second);
      assert(dialogue.includes(psStories[id].setup[first]),id+' setup');
      assert(dialogue.includes(psStories[id].end[second]),id+' ending');
      assert.equal(S.postReturns[id],second+1);
      reload();
      assert.equal(S.postReturns[id],second+1);
      assert.equal(S.midnightPost[id],first+1);
      const after=JSON.stringify(S);
      await visit(id,1);
      assert.equal(JSON.stringify(S),after,'repeated return changed save');
    }
  }
  console.log('PASS: 24 return paths, two-letter gate, cancellation, reload and repeat visits');
}
Object.assign(globalThis,{cleanSave:d=>d,LOOKS:[],W:{questWant:{part:{t:'a tail'},brew:['Fire+Water','steam','Cold.'],pair:['Fire','Water']},towns:[0,1,2].map(n=>({n}))},
  ITEMS:{ring:{n:'ring'},tonic:{n:'tonic'},gring:{n:'ring'},revive:{n:'revive'}},
  say:async(w,l,p,o)=>{dialogue.push(...[].concat(l));return o?answers.shift():undefined},
  paBeat(){},pmPlay(){},snd(){},toast(){},hud(){},save(){}});
run(assert).catch(e=>{console.error(e);process.exitCode=1});
