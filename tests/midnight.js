// Run from the repository root with node tests/midnight.js
const fs=require('fs'),assert=require('node:assert/strict');
const run=new Function('assert',fs.readFileSync('js/quests.js','utf8')+'\n'+['postscript','errands'].map(f=>fs.readFileSync('js/'+f+'.js','utf8')).join('\n')+'\n'+main.toString()+'\nreturn main()');
function main(){
  return (async()=>{
    const ids=['painter','court','brew','knight','fuse','shop'];
    for(const k of [0,1]){
      S=cleanSave({dir:0,coins:0,bag:{}});
      for(const id of ids){
        const npc=questFolk().find(f=>f.id===id),n={n:npc.who,look:npc.look,q:id};
        answers=[1,2];await npc.act(n);assert(!S.midnightPost[id]);
        answers=[1,k];await npc.act(n);assert.equal(S.midnightPost[id],k+1);
        if(['court','knight','shop'].includes(id))assert.equal(promptLength,2);
        S=cleanSave(JSON.parse(JSON.stringify(S)));
        const before=JSON.stringify(S);
        answers=[1];await npc.act(n);assert.equal(JSON.stringify(S),before);
        assert.equal(questMark(n),'!');
      }
      assert.equal(S.coins,k?0:300);
      assert.deepEqual(S.bag,k?{tonic:2,gring:2,revive:2}:{});
      assert(questSection().length>3);
    }
    assert.deepEqual(cleanSave({midnightPost:{shop:9,bad:1}}).midnightPost,{});
    console.log('PASS: six residents, both paths, callbacks, cancellation, reload, single rewards');
  })();
}
Object.assign(globalThis,{cleanSave:d=>d,paBeat(){},pmPlay(){},LOOKS:[],W:{questWant:{part:{t:"a tail"},brew:["Fire+Water","steam","Cold."],pair:["Fire","Water"]},towns:[0,1,2].map(n=>({n}))},
  ITEMS:{tonic:{n:'tonic'},gring:{n:'ring'},revive:{n:'revive'}},
  say:async(w,l,p,o)=>{if(o?.length===3)globalThis.promptLength=l.length;return o?answers.shift():undefined},
  el:(...a)=>a,snd(){},toast(){},hud(){},save(){}});
run(assert).catch(e=>{console.error(e);process.exitCode=1});
