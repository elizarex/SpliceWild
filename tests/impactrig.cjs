// node tests/impactrig.cjs — real hit resolution and Rig.apply, no renderer.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,'../js',n+'.js'),'utf8');
const act=read('act'),brawl=read('brawl');
const ctx=vm.createContext({assert,console});
const run=src=>vm.runInContext(src,ctx);
run(act.match(/const zeroPose=.*$/m)[0]+ '\n'+act.slice(act.indexOf('class Rig{')));
run(brawl.slice(brawl.indexOf('function bwLand('),brawl.indexOf('function bwHold(')));
run(`
Math.random=()=>.9;
const noop=()=>{},clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),clamp01=x=>clamp(x,0,1);
const _eu={set:noop},_pv={x:0,y:0,set(){return this},applyEuler:noop};
const arm=()=>({rotation:{set:noop},userData:{j:[{rotation:{}},{rotation:{}}]}});
function rig(){
  return new Rig({inner:{scale:{set:noop},rotation:{copy:noop},position:{set:noop}},
    armR:arm(),armL:arm(),ik:[],lastO:{lA:.25,lB:-.22,aR:-1,aL:0}});
}
const rigs=[rig(),rig()],rigOf=i=>rigs[i],isStill={matches:false};
const SHOT={brawl:()=>({p:[0,2,5],l:[0,1,0],f:44})},neutral=SHOT.brawl();
let BW,arena,team;
function reset(){
  team=[{c:{hp:100}},{c:{hp:100}}];
  BW={t:1,hard:1,combo:[0,0],f:[0,1].map(i=>({x:i*2,y:0,z:0,face:i?-Math.PI/2:Math.PI/2,
    st:i?'idle':'atk',gp:9,got:0,vx:0,vy:0,vz:0,stun:0,juggle:0}))};
  arena={pose:[{},{}]};
}
const B={b:{a:i=>team[i],turn:1}},bwHurt=(i,n)=>team[i].c.hp-=n,bwUnit=()=>10;
const bwReact=noop,bwGain=noop,callOut=noop,snd=noop,kickCam=noop,armOf=noop,bwNear=noop,
  bwTryClash=noop,front=noop,body=noop,typesOf=()=>['fire'],has=noop,bwCatch=()=>0,BW_MOST=20;
function bwBoom(){return 42}
function bwParried(){return 17}
const light={k:1,kb:2},heavy={k:2,kb:5,hv:true,la:true,up:4};
function pose(r,extra){
  const p=Object.assign(zeroPose(),extra);
  r.apply(p,1,{W:0,hd:0});
  return p;
}
function fight(a,guard=false){
  reset();BW.f[1].guard=guard;
  const result=bwLand(0,a);
  return JSON.stringify({BW,arena,team,result});
}
const plain=fight(light),big=fight(heavy),blocked=fight(light,true);
isStill.matches=true;
const reduced=fight(heavy);
isStill.matches=false;
`);
run(read('impactrig'));
run(`
assert.equal(fight(light),plain);
const shot=SHOT.brawl(),v=rigs[1],chain=v.armR.userData.j;
assert(shot.p[0]<0&&shot.l[0]===shot.p[0]&&shot.f<44);
const p=pose(v);
assert(p.s<0&&p.rx<0&&p.lA>0&&p.lB<0&&p.hx!==0&&p.hip!==0);
assert(pose(rigs[0]).rx>0);
assert.deepEqual(pose(rig()),zeroPose());
assert.equal(pose(v,{lA:1.2}).lA,1.2);
assert.equal(pose(v,{kW:1}).lA,0);
assert.notEqual(p.x,0);
assert.equal(pose(v,{kW:1}).x,0);
assert.equal(pose(v,{lA:1,lB:-1}).x,0);
v.kinSpine=true;
const split=pose(v,{spineX:.2});
assert(Math.abs(split.rx+split.spineX-.2-p.rx)<1e-8);
assert(split.shoulderR!==split.shoulderL);
v.low4=true;assert.equal(pose(v).x,0);v.low4=false;
v.kinSpine=false;pose(v);
const wrist=chain[1].rotation.x,elbow=chain[0].rotation.x;
BW.pause=true;
for(let n=0;n<60;n++){
  assert.deepEqual(pose(v),p);
  assert.deepEqual(SHOT.brawl(),shot);
  assert.equal(chain[1].rotation.x,wrist);
}
BW.pause=false;
BW.t+=.12;
assert(SHOT.brawl().p[0]>0);
BW.t+=.3;
assert.deepEqual(SHOT.brawl(),neutral);
assert.deepEqual(pose(v),zeroPose());
assert.notEqual(chain[1].rotation.x,wrist);
assert.notEqual(chain[0].rotation.x,elbow);
bwBoom(0,light,null,null,false,false,[0,1]);
assert(SHOT.brawl().p[2]<5);
assert(pose(v).rz!==0);
const original=rigs[1];
rigs[1]=rig();
assert.deepEqual(pose(rigs[1]),zeroPose());
assert.deepEqual(pose(original),zeroPose());
rigs[1]=original;
assert.equal(fight(heavy),big);
assert(SHOT.brawl().f<shot.f&&SHOT.brawl().p[1]<2);
BW.f[1].y=.5;
assert.equal(pose(v).s,0);
BW.f[1].y=0;v.hover=1;
assert.equal(pose(v).s,0);v.hover=0;
assert.equal(fight(light,true),blocked);
assert(SHOT.brawl().f>shot.f&&SHOT.brawl().f<44);
isStill.matches=true;
assert.deepEqual(SHOT.brawl(),neutral);
assert.equal(fight(heavy),reduced);
assert.deepEqual(pose(v),zeroPose());
isStill.matches=false;
assert.deepEqual(SHOT.brawl(),neutral);
reset();BW.f[1].inv=1;
assert.equal(bwLand(0,light),false);
assert.deepEqual(SHOT.brawl(),neutral);
assert.equal(bwBoom(1,light,null,null,false,false,[-1,0]),42);
assert(SHOT.brawl().p[0]>0);
assert.equal(bwParried(0,1,true),17);
assert(SHOT.brawl().p[0]>0);
BW.cine={};
assert.deepEqual(SHOT.brawl(),neutral);
assert.deepEqual(pose(v),zeroPose());
fight(light);v.armR=null;v.armL.userData.j.length=1;
assert(Number.isFinite(pose(v).rx));
reset();assert.deepEqual(SHOT.brawl(),neutral);
BW=null;assert.deepEqual(pose(v),zeroPose());
`);
console.log('Brawl impact rig passed');
