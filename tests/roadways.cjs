const fs=require('fs'),assert=require('assert/strict'),crypto=require('crypto');
const read=f=>fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8');
const ctx={addEventListener:(name,fn)=>{if(name==='DOMContentLoaded')ctx.ready=fn}};
Function('addEventListener','ctx',[read('data'),read('models').match(/^const LOOKS=.*$/m)[0],read('world'),
  'function pdStamp(w){};Object.assign(ctx,{makeWorld,G,WW,WH,run:w=>pdStamp(w)})'].join('\n'))(ctx.addEventListener,ctx);
const {makeWorld,G,WW,WH}=ctx;
function digest(w){
  const hash=crypto.createHash('sha256');
  for(const key of ['ground','solid','obj','tall','dist','hgt','deck'])hash.update(w[key]);
  return hash.update(JSON.stringify([w.routes,w.npcs,w.items])).digest('hex');
}
const original={
  demo:'b9bc889a65b15ff405fabac98bae74a0975ea5b090a70edb365dbe7864c7e5f9',
  x1:'6001b4a4b587eb588d03604486bfc142cad920ee1f551c0fa378ef74137df6f2',
  x2:'711aac99a5ae202a7b6de1765cb1f37c7fb86d9b5f5f297d3d28a2fdae5271f0'
};
const steps=[1,-1,WW,-WW];
function reach(w){
  const seen=new Uint8Array(WW*WH),q=[w.I(w.start.x,w.start.y)];
  seen[q[0]]=1;
  for(const i of q)for(const d of steps){
    const j=i+d;
    if(j<0||j>=seen.length||seen[j]||w.solid[j]||Math.abs(i%WW-j%WW)>1)continue;
    seen[j]=1;q.push(j);
  }
  return seen;
}
ctx.ready();
for(const [seed,base] of Object.entries(original)){
  const w=makeWorld(seed);
  assert.equal(digest(w),base);
  const before=reach(w),old={...w};
  for(const key of ['solid','ground','obj','dist','tall'])old[key]=w[key].slice();
  ctx.run(w);
  const after=reach(w),changed=new Set();
  let lanes=0,walks=0,opened=0;
  for(let i=0;i<after.length;i++){
    if(before[i])assert(after[i]);
    if(old.ground[i]===w.ground[i]){
      for(const key of ['solid','obj','dist','tall'])assert.equal(w[key][i],old[key][i]);
      continue;
    }
    changed.add(i);
    assert(old.ground[i]&&!w.lava[i]&&!w.high[i]&&old.obj[i]<=6);
    assert(![G.PAVE,G.PATH,G.BRIDGE].includes(old.ground[i]));
    assert(after[i]&&!w.solid[i]&&!w.obj[i]&&!w.tall[i]&&w.dist[i]>=0,seed+' '+i);
    if(old.solid[i])opened++;
    if(w.sidewalk[i]){
      walks++;assert.equal(w.ground[i],G.PAVE);
      assert(steps.some(d=>w.ground[i+d]===G.PATH&&!w.solid[i+d]));
    }else{lanes++;assert.equal(w.ground[i],G.PATH)}
  }
  for(const o of [...w.npcs,...w.signs,...w.items,...w.nests])assert(!changed.has(w.I(o.x,o.y)));
  for(const b of w.buildings)assert(!changed.has(w.I(b.dx,b.dy+1)));
  for(const t of w.towns){
    assert(w.buildings.some(b=>b.town===t.id&&after[w.I(b.dx,b.dy+1)]),seed+' town '+t.id);
    for(const i of changed){
      const x=Math.abs(i%WW-t.x),y=Math.floor(i/WW)-t.y;
      assert(x>t.hw+2||Math.abs(y)>t.hh+2);
      if(t.id==='d')assert(x>t.hw+16||y< -8||y>9);
    }
  }
  assert(lanes>500&&walks>500&&opened>100);
  const result=digest(w);
  ctx.run(old);assert.equal(digest(old),result);
  ctx.run(w);assert.equal(digest(w),result);
  console.log(seed,{lanes,walks,opened});
}
