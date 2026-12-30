"""How well strings hold together: the same key presses from many places, hits in a row and what they add up to. python3 tests/brawlfeel.py"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
RUN="""off=>{window.BF_OFF=off;const W=BW,o=bwThink;const res=[];const still=()=>{BW.f[1].in.mx=BW.f[1].in.mz=0;BW.f[1].in.v=0};
 const plays={'z z z z':['z','z','z','z'],'launch, up, air string':['z','z','x','jump','z','z','z','x'],'heavy, chase, string':['x','dash','z','z','x'],'air jump cancel':['z','x','jump','z','z','jump','z','z','x'],'bounce, launch, air':['z','z','z','z','x','jump','z','z','x']};
 bwThink=still;W.pause=1;const real=Math.random;try{for(const n in plays){let H=0,D=0,N=0,best=0;for(let k=0;k<24;k++){W.pause=0;Math.random=makeRng('ff'+n+k);for(const p of W.props)bwDrop(p.o);W.props=[];for(const i of W.items)bwDrop(i.o);W.items=[];W.shots=[];W.drop=99;W.clT=1e9;W.wait=0;W.stop=0;W.slow=null;W.hc=null;W.cine=null;W.x&&(W.x.pop=[0,0]);
    const[f,e]=W.f,a=k*.7,d=.9+(k%6)*.24;for(const q of[f,e])Object.assign(q,{y:0,vx:0,vy:0,vz:0,st:'idle',t:0,atk:null,stun:0,inv:0,got:0,bcN:0,juggle:0,buf:null,gp:9,guard:0,jumps:0,dash:0,dcd:0,bkT:0,toBreak:0,gb:0,bfAir:0,spike:0,tl:null,crLock:0});f.x=0;f.z=0;e.x=Math.sin(a)*d;e.z=Math.cos(a)*d;for(const s of[0,1]){const A=B.b.a(s);A.c.hp=maxHp(A.c);A.sp=0;A.gt=0;A.bk=0;A.fl=0;A.status=null;arena.pose[s].hpv=A.c.hp}W.combo=[0,0];
    let i=0,wait=0,top=0,hits=0,lastGot=0;const L=plays[n];for(let t=0;t<4&&BW===W;t+=1/60){f.in.mx=f.in.mz=0;f.in.v=0;const free=['idle','run'].includes(f.st)||f.st==='atk'&&f.hit;if(i<L.length&&free&&(wait-=1/60)<=0&&!f.buf){bwPress(f,L[i++]);wait=.05}if(!W.cine){if(W.stop>0)W.stop-=1/60;else for(const q of W.f)bwStep(q,1/60)}if(e.got>lastGot)hits+=e.got-lastGot;lastGot=e.got;top=Math.max(top,e.got);if(!e.got&&i>=L.length&&t>1.2)break}
    H+=top;best=Math.max(best,top);D+=1-B.b.a(1).c.hp/maxHp(B.b.a(1).c);N++}res.push([n,+(H/N).toFixed(2),best,Math.round(D/N*100)])}}finally{Math.random=real;bwThink=o;W.pause=1;window.BF_OFF=0}return res}"""
with sync_playwright() as p:
    b,pg=start(p,640,400);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    E("()=>{S.bmode='brawl';const r=makeRng('bc'),a=spawn(SP[20],40,r),z=spawn(SP[41],40,r);a.w=z.w=null;a.tr=[];z.tr=[];S.party=[a];mode='talk';startBattle(S.party,[z],{biome:'meadow',trainer:1,foeName:'T'});0}");pg.wait_for_function("()=>BW&&BW.t>.6&&!(BW.wait>0)",timeout=90000)
    A=E(RUN,True);C=E(RUN,False);print('%-26s %18s %18s'%('24 tries each','without','with'))
    for x,y in zip(A,C):print('%-26s %5.1f hits %3d%%hp %7.1f hits %3d%%hp'%(x[0],x[1],x[3],y[1],y[3]))
    print('errors',er[:2]);b.close()
