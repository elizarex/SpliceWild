// node tests/guardrule.cjs [seeds]. Run the real turn generators twice.
// Only presentation is stubbed. No DOM, timers, audio or browser required.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,'../js',name+'.js'),'utf8');
const count=Number(process.argv[2]||100);
assert(Number.isSafeInteger(count)&&count>0);
const cues=[],noop=()=>{},ctx=vm.createContext({assert,cues,noop,count,console});
function run(src){return vm.runInContext(src,ctx)}
run(`
let B=null,BW=null,cxAl=null,arena={pose:[{},{}]};
function gdStart(...a){cues.push(['start',...a])}
function gdHit(s){cues.push(['hit',s])}
function cxLeap(s,i,k,plant){if(!arena.interrupted)plant?.()}
function bwEvents(){B.b.flush()}
${read('brawl').split('\n').find(l=>l.startsWith('function bwHurt('))}
function defend(){dgGo();return {k:0}}
function dgGo(){}
function strike(){}
function jolt(){}
function stHit(){}
function dbBlow(e){jolt(e.side,1-e.side)}
function play(ev){
  if(B.skip)return;
  for(const e of ev){
    if(e.k==='cxAssist')cxLeap(e.side,e.i,e.kind,noop);
    if(e.k==='attack'&&!e.res?.shown)strike(e);
    if(e.k==='impact'&&!arena.filmed)jolt(1-e.side,e.side);
    if(e.k==='blow')dbBlow(e);
  }
}
`);
// Take the rules above the UI boundaries from the game's classic scripts.
const head=(name,end)=>{const src=read(name);assert(src.includes(end),name);return src.slice(0,src.indexOf(end))};
run(['data','lines','creature','dex','voidex','dex3','dex4','world','arsenal','battle'].map(read).join('\n'));
run(head('deathblow','/* ---------- screen')+head('combatx','/* ---------- saved'));
run(read('relay').split('\n').filter(l=>/^const ix(Bench|Valid)=/.test(l)).join('\n'));
run(head('turntag','// Both menus')+'\n}');
run("let pop=noop,menu=noop,plate=noop,addEventListener=noop,CX_PLAY={},specAct=noop,cxGuide=noop;");
run(read('counterturn'));
run(head('clash','/* ---------- what you see')+head('bloodrush','/* will it cut'));
run(`

const SP=makeSpecies('guard'),pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan);
function simulate(bm){
  const rows=[];
  for(let i=0;i<count;i++){
    const rng=makeRng('roster'+i);
    Math.random=makeRng('input'+i);
    const roster=()=>[0,1].map(()=>spawn(rng.pick(pool),20,rng));
    const b=new Battle(roster(),roster(),{bm,trainer:1,foeName:'Rival',species:SP,rng:makeRng('fight'+i)});
    B={b};const damage=[0,0];
    function flush(){
      const ev=b.flush();
      for(const e of ev)if(e.k==='hp'&&e.amt<0)damage[e.side]-=e.amt;
      play(ev);
    }
    for(let j=0;!b.over&&j<100;j++){
      if(b.needSwap){b.swap(0,ixBench(b,0)[0],true);b.needSwap=false}
      const a=b.a(0),moves=a.c.mv.map((m,i)=>({m,i})).filter(x=>x.m.p&&x.m.c<=a.en);
      moves.sort((x,y)=>b.raw(a,b.a(1),y.m).d-b.raw(a,b.a(1),x.m).d);
      const g=b.turnOf(bm==='death'?{a:'chain'}:moves.length?{a:'move',i:moves[0].i}:{a:'guard'});
      let q=g.next();
      while(!q.done){
        flush();
        const e=q.value;
        q=g.next(e.kind==='chain'?{k:e.ap>=3?'c':'z',link:true}:e.kind==='def'?{block:1,k:.72}:
          e.kind==='cxfol'?{k:'z'}:{n:4,hits:3,perfect:1});
      }
      flush();
    }
    rows.push([b.over,b.turn,...damage]);
  }
  return rows;
}
`);
run(`
function brawlHits(){
  const rng=makeRng('short'),pick=()=>[0,1].map(()=>spawn(rng.pick(pool),20,rng));
  B={b:new Battle(pick(),pick(),{bm:'brawl',rng})};
  BW={t:0,f:[{},{}]};
  const result=[];
  for(const s of [0,1]){
    const lead=B.b.a(s);
    cxLeap(s,1,'shield',()=>lead.shield=6);
    for(const n of [.1,.7,.5,4,5.25,6.9]){
      result.push([bwHurt(s,n),lead.c.hp,lead.shield,BW.f[s].frac]);
      BW.t+=.2;
    }
  }
  BW=null;
  return result;
}
`);
const damage=run('brawlHits()');
const before=['classic','death'].map(m=>run("simulate('"+m+"')"));
run(read('guardrule'));
cues.length=0;
assert.deepEqual(run('brawlHits()'),damage);
// Cover holds, now and then perfectly. A chance jump is always late, because the rules let that blow through.
const held=c=>c.map(x=>x==='normal'?'perfect':x);
assert.deepEqual(cues.map(c=>held(c).join('/')),['start/0/1/perfect','hit/0','start/1/1/perfect','hit/1']);
console.log('Brawl fractional damage and shields matched.');
for(const [i,mode] of ['classic','death'].entries()){
  cues.length=0;
  const rows=run("simulate('"+mode+"')");
  assert.deepEqual(rows,before[i]);
  console.log('capped',rows.filter(r=>!r[0]).length);
  assert(rows.every(r=>r.slice(1).every(Number.isFinite)));
  console.log(mode,count,'matched, wins',rows.filter(r=>r[0]==='win').length,'turns',rows.reduce((n,r)=>n+r[1],0),'contacts',cues.filter(c=>c[0]==='hit').length);
}

ctx.held=held; // Make the same cue comparison available inside the isolated simulation.
// Isolate visual dispatch for repeated hits without knocking out the fixture.
run(`
for(const bm of ['classic','death','brawl'])for(const s of [0,1]){
  const rng=makeRng('cover'+s),team=()=>[0,1,2].map(()=>spawn(rng.pick(pool),20,rng));
  const b=new Battle(team(),team(),{bm,rng,tf:{style:'tag'}});
  B={b};BW=bm==='brawl'?{t:0,f:[{},{}]}:null;
  const lead=b.a(s),slot=b.s[s],at=1-s;
  const attack={k:'attack',side:at,m:{p:60}},impact={k:'impact',side:s};
  const hit=()=>{
    if(BW)bwHurt(s,.0001); // Keep the accumulated fraction under one HP.
    else if(bm==='death')dbBlow({side:at});
    else play([attack,impact,impact]);
  };
  cues.length=0;
  if(BW)cxLeap(s,2,'shield',()=>lead.shield=12);
  else{
    // Use turntag's real assist action and its exact helper index.
    const q=slot.tfPending={lead,helper:2,kind:'shield'};
    assert(b.act(s,q).next().done);
    play(b.flush());
    play([{...attack,miss:1}]);
    play([attack]);
  }
  assert.equal(cues.length,0);
  const snapshot=JSON.stringify(b.s);
  hit();hit();
  assert.deepEqual([...cues].map(held),[['start',s,2,'perfect'],['hit',s]]);
  assert.equal(JSON.stringify(b.s),snapshot);

  cues.length=0;
  if(!BW){
    b.turn++;
    cxLeap(s,2,'shield',noop);
    if(s===0)dgGo();else{arena.filmed=true;play([attack,impact]);arena.filmed=false}
    assert.equal(cues.length,1);
    stHit(s);jolt(at,s);
    assert.deepEqual([...cues].map(held),[['start',s,2,'perfect'],['hit',s]]);
  }
  cues.length=0;
  arena.interrupted=true;
  cxLeap(s,2,'shield',noop);
  arena.interrupted=false;
  cxLeap(s,2,'shield'); // Q break
  // Only the ordinary first reserve can now appear.
  const variants=new Set();
  for(let j=0;j<500;j++){
    b.turn++;if(BW)BW.t+=4;
    hit();
  }
  for(const cue of cues)if(cue[0]==='start'){
    assert.equal(cue[1],s);assert.equal(cue[2],1);variants.add(cue[3]);
  }
  assert.equal([...variants].sort().join(),'late');
  assert(cues.length>0&&cues.length<500);
  const ordinary=cues.length;
  lead.c.hp=1;
  slot.team[1].c.love=500;
  cues.length=0;
  for(let j=0;j<500;j++){
    b.turn++;if(BW)BW.t+=4;
    hit();
  }
  assert(cues.length>ordinary*2);
  cues.length=0;
  B.skip=true;
  for(let j=0;j<50;j++){b.turn++;if(BW)BW.t+=4;hit()}
  B.skip=false;
  slot.team[1].c.hp=slot.team[2].c.hp=0;
  for(let j=0;j<50;j++){b.turn++;if(BW)BW.t+=4;hit()}
  assert.equal(cues.length,0);
}
`);
console.log('Cover, automatic variants, skip and empty bench passed on both sides in all three modes.');
