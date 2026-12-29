// Run with node tests/postmotion.js. No browser or game save required.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const frames=new Set(),listeners=new Set(),nodes=new Set(),icons=new Set();
const noop=()=>{};
let x,depth=0;
const ctx={clearRect:noop,fillRect:noop,rotate:noop,scale:noop,beginPath:noop,
  moveTo:noop,lineTo:noop,fill:noop,stroke:noop,save(){depth++},restore(){depth--},
  translate(a,b){assert(Number.isFinite(a+b));if(depth===1)x=a}};
const document={body:{appendChild:c=>nodes.add(c)},
  createElement:()=>({style:{},setAttribute:noop,getContext:()=>ctx,remove(){nodes.delete(this)}}),
  addEventListener:(event,f)=>listeners.add(f),removeEventListener:(event,f)=>listeners.delete(f)};
const env=vm.createContext({document,mode:'talk',isStill:{matches:false},P:{},talkNpc:null,
  Path2D:class{constructor(d){icons.add(d)}},performance:{now:()=>0},
  requestAnimationFrame(f){frames.add(f);return f},cancelAnimationFrame:f=>frames.delete(f)});
for(const file of ['postmotion','postacting'])
  vm.runInContext(fs.readFileSync(__dirname+'/../js/'+file+'.js','utf8'),env);
function check(count){
  assert.deepEqual([frames.size,nodes.size,listeners.size,depth],[count,count,count,0]);
}
function tick(ms){for(const f of [...frames]){frames.delete(f);f(ms)}}
for(const id of ['painter','court','brew','knight','fuse','shop']){
  for(const k of [-1,0,1]){
    const n={};env.P={};env.paBeat(n,id,k);
    assert.equal(env.talkNpc,n);
    for(const cue of [n.cue,env.P.cue])assert(cue[0]&&cue[1]>0);
    if(k===-1)continue;
    env.pmPlay(id,k);check(1);
    assert.match([...nodes][0].style.cssText,/pointer-events:none/);
    tick(100);assert(k?x>210:x<210);
    tick(800);check(1);tick(1450);assert(k?x<210:x>210);
    tick(1600);check(0);
  }
}
assert.equal(icons.size,6);
env.pmPlay('court',0);env.pmPlay('shop',1);check(1);
for(const f of [...listeners])f();
check(0);
env.pmPlay('shop',0);env.mode='battle';tick(100);check(0);
env.mode='talk';env.isStill.matches=true;env.pmPlay('brew',0);check(0);
const n={};env.P={};env.paBeat(n,'brew',0);
assert.equal(env.talkNpc,n);assert(!n.cue&&!env.P.cue);
console.log('PASS: six stamps, 12 flights, 18 gestures, interruption and reduced motion');
