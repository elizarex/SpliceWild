"""One long string as a sheet of pictures, and what a frame costs. python3 tests/brawlstrip.py out.png"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
with sync_playwright() as p:
    b,pg=start(p,640,360);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate
    E("()=>{S.bmode='brawl';S.timing='normal';const r=makeRng('bc'),a=spawn(SP[20],40,r),z=spawn(SP[41],40,r);a.w=z.w=null;S.party=[a];mode='talk';startBattle(S.party,[z],{biome:'meadow',trainer:1,foeName:'T'});0}");pg.wait_for_function("()=>BW&&BW.t>.6&&!(BW.wait>0)",timeout=90000)
    # the clock only moves when we say so, so that every picture is a true frame
    E("""()=>{bwThink=()=>{BW.f[1].in.mx=BW.f[1].in.mz=0;BW.f[1].in.v=0};const[f,e]=BW.f;f.x=-.55;e.x=.55;f.z=e.z=0;for(const q of[f,e])Object.assign(q,{y:0,vx:0,vy:0,vz:0,st:'idle',got:0,inv:0,stun:0});BW.drop=99;BW.clT=1e9;for(const p of BW.props)bwDrop(p.o);BW.props=[];
     const real=drawBrawl;window.NOW=performance.now();window.GO=n=>{for(let i=0;i<n;i++){NOW+=16.7;real(NOW,1/60)}};drawBrawl=function(){};window.L=['z','z','x','jump','z','z','dash','z','x'];window.I=0;window.STEP=()=>{const f=BW.f[0];if(I<L.length&&!f.buf&&(['idle','run'].includes(f.st)||f.st==='atk'&&f.hit))bwPress(f,L[I++]);GO(1)}}""")
    S=[];info=[]
    for i in range(24):
        for k in range(5):E("()=>STEP()")
        E("()=>{real_=0}") if False else None;S.append(shot(pg));info.append(E("()=>BW.f[0].st+' '+(BW.f[0].atk?BW.f[0].atk.n:'')+' '+BW.f[1].got"))
    print(' | '.join(info));ms=E("()=>{const t=performance.now();for(let i=0;i<30;i++){const w=BW;bwTick(1/60)}return+((performance.now()-t)/30).toFixed(2)}");print('rules per frame',ms,'ms','errors',er[:2]);sheet(S,6,sys.argv[1],2);b.close()
