"""How long a Deathblow fight lasts and who wins.  python3 tests/deathsim.py [fights] [knows|ignores]
A bot plays the rules without the picture. "knows" uses openings, Hold and the last string, "ignores" plays as if they were not there.
Set ROOT to another copy of the game to compare the two."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
JS=r"""([N,knows])=>{
const has=typeof brRules==='function'&&knows,pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan),rand=Math.random,out={},add=(k,r)=>{const q=out[k]=out[k]||{n:0,win:0,turns:0,hp:0,brk:0,hold:0,held:0,last:0,flast:0,fhold:0,shake:0,lost:0};q.n++;for(const i in r)q[i]+=r[i]};
const dmg=(b,m)=>b.raw(b.a(0),b.a(1),m).d*m.acc/100;
function bout(i){
  const lv=[10,20,32,48][i%4],kind=['wild','trainer'][(i>>2)%2],rng=makeRng('ds'+i);Math.random=makeRng('dt'+i);const pick=n=>Array.from({length:n},()=>{const c=spawn(rng.pick(pool),lv,rng);c.hp=maxHp(c);return c}),n=kind==='wild'?1:2,p=pick(n),f=pick(n);
  const b=new Battle(p,f,{bm:'death',species:SP,rng:makeRng('db'+i),...(kind==='trainer'?{trainer:1,smart:1,foeName:'R'}:{})});const R={win:0,turns:0,hp:0,brk:0,hold:0,held:0,last:0,flast:0,fhold:0,shake:0,lost:0};
  while(!b.over&&b.turn<80){
    const A=b.a(0),L=dbList(A.c);let act;const best=L.map(d=>[d,dmg(b,d.m)*(has?brWorth(b,d.s):1)]).sort((x,y)=>y[1]-x[1]),wind=has&&b.a(1).brW;
    if((A.rs||0)>=15&&L.length){let left=A.rs;const list=[],by=L.slice().sort((x,y)=>dmg(b,y.m)/y.cost-dmg(b,x.m)/x.cost);while(list.length<6){const d=by.find(q=>q.cost<=left);if(!d)break;list.push(d.i);left-=d.cost}act={a:'combo',list}}
    else if(!L.length)act={a:'guard'};else act={a:'chain'};
    if(wind&&!(A.brH)&&!best.some(([d])=>brShakes(b,d.s))&&(A.qtMeter??3)>=2)act={a:'guard'};
    let plan=null;const cuts=has&&A.c.hp>maxHp(A.c)*.5&&(A.rs||0)>=6&&!A.brH&&brCuts(b),g=b.turnOf(act);let q=g.next(),holdIt=has&&act.a==='chain'&&cuts;
    while(!q.done){const v=q.value;let r;
      if(v.kind==='chain'){
        if(v.first){plan=null;if(has&&brLastOn(b,0)&&v.ap>=6&&dmg(b,{n:'L',p:brLastP(A),t:[typesOf(A.c)[0]],fx:[],d:'slam',acc:100,c:0})>(best[0]?best[0][1]:0))plan='cxz';else{const o=best.map(([d,w])=>[d,w,d.s.slice(dbProg(d.s,v.seq))]).filter(q=>dbCost(q[2])<=v.ap)[0];plan=o?o[2]:''}}
        if(holdIt&&v.seq.length>=1&&v.ap>=1&&v.first===false){r={k:'hold'};R.hold++;holdIt=0}
        else if(plan&&DB_COST[plan[0]]<=v.ap){r={k:plan[0],link:!v.first&&Math.random()<.6};plan=plan.slice(1)}else r={k:'end'}
      }else r=specAct(v,.65);
      q=g.next(r)}
    for(const e of b.flush()){if(e.k==='qtPush')R.brk++;if(e.k==='brHold'&&e.side===1)R.fhold++;if(e.k==='brLast'&&e.side===1)R.flast++;if(e.k==='brShake')e.side?R.shake++:R.lost++;if(e.k==='deathblow'&&e.last&&!e.side)R.last++;if(e.k==='deathblow'&&e.held&&!e.side)R.held++}
    if(b.needSwap&&!b.over){b.swap(0,b.s[0].team.findIndex(t=>t.c.hp>0),true);b.needSwap=false;b.flush()}
  }
  R.win=b.over==='win'?1:0;R.turns=b.turn;R.hp=b.s[0].team.reduce((s,t)=>s+t.c.hp/maxHp(t.c),0)/n;return[kind,lv,R]}
try{for(let i=0;i<N;i++){const[k,lv,R]=bout(i);add('all',R);add(k,R);add('lv'+lv,R)}}finally{Math.random=rand}return out}"""
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 400;k=(sys.argv[2] if len(sys.argv)>2 else 'knows')!='ignores'
    with sync_playwright() as p:
        b,pg=start(p);r=pg.evaluate(JS,[n,k]);b.close()
    for a,q in r.items():print(f"{a:8} n {q['n']:4}  win {100*q['win']/q['n']:5.1f}%  turns {q['turns']/q['n']:5.2f}  hp left {100*q['hp']/q['n']:4.0f}%  "+'  '.join(f"{i} {q[i]/q['n']:.2f}" for i in('brk','hold','held','lost','last','fhold','shake','flast')))
