const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {axAnchor,axInside,axBend,axBridge}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/animfind.js'),'utf8')+';({axAnchor,axInside,axBend,axBridge})');
const w=100,h=80,frames=[];
for(let k=0;k<21;k++){
  const d=new Uint8Array(w*h*4);
  function body(x,c){for(let y=20;y<60;y++)for(let i=x-7;i<=x+7;i++)d[(y*w+i)*4+c]=255}
  body(20+k*3,0);body(80-k*3,2);frames.push(d);
}
const target={k:0,box:[.12,.25,.28,.75]},a=axAnchor(frames,w,h,target,[]);
assert.equal(a[10],null,'fully occluded target must not transfer to blue');
for(const k of [0,4,7,15,20]){
  assert.ok(a[k]&&Math.abs(a[k].x-(20+k*3))<6,'track '+k);
  assert(axInside([[(20+k*3)/w,.45],[(20+k*3)/w,.58]],a[k],w,h));
}
assert(!axInside([[.8,.45],[.8,.58]],a[0],w,h));
assert(!axAnchor(frames,w,h,target,[5])[6]);
assert(axAnchor(frames,w,h,{...target,k:20,box:[.72,.25,.88,.75]},[])[1]);
assert.equal(axAnchor(frames.map(()=>new Uint8Array(w*h*4)),w,h,target,[])[0],null);
const fit=[5,6],bend=axBend([0,0],[10,0],[5,1],fit,16);
assert(bend[1]<fit[1]&&bend[1]>=1);
assert.deepEqual(axBend([0,0],[10,0],[50,60],fit,16),fit);
console.log('Identity, overlap, recovery, camera cuts, reverse tracking and bends passed');

const track=[[[.2,.4],null,null,[.28,.5]],[[.21,.4]],[[.22,.4],null,null,[.3,.5]]];
const flags=axBridge(track,a,[0,.05,.1],[],w,h);
assert.equal(flags.get(1)[0],3);
assert(Math.abs(track[1][3][0]-.29)<1e-6);
track[1].length=1;
assert.equal(axBridge(track,a,[0,.05,.1],[1],w,h).size,0);
assert.equal(axBridge(track,a,[0,.1,.3],[],w,h).size,0);
