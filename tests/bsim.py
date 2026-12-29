"""whole fights, computer against computer, stepped as fast as possible. python3 bsim.py [n=6] [lv=30] [sk=.6] : winner, length, films seen, stuck states, NaNs"""
import sys,json;sys.argv=['x','/tmp/x.png','x']+sys.argv[1:]
from film import *
with sync_playwright() as p:
    b,pg,bad=boot(p);E=pg.evaluate
    pairs=[(20,41),(1,264),(100,7),(60,150),(33,210),(298,12),(5,90),(180,240)]
    for i in range(G('n',6)):
        a,e=pairs[i%len(pairs)]
        E("([a,e,lv])=>{S.bmode='brawl';S.timing='normal';const r=makeRng('s'+a+e+Math.random()),A=spawn(SP[a],lv,r),F=spawn(SP[e],lv,r);mode='talk';STEP=null;startBattle([A],[F],{trainer:1,foeName:'T'}).then(r=>window.RES=r);window.RES=null}",[a,e,G('lv',30)])
        E("async()=>{while(!BW)await new Promise(r=>setTimeout(r,30))}")
        print(a,e,E("""sk=>{STEP=0;const FL={},oi=bwInput,of=bwFilm,ot=bwThink;bwInput=()=>{};bwFilm=(id,s,o)=>{FL[id]=(FL[id]||0)+1;return of(id,s,o)};BW.skill=sk;let t=0,film=0,stuck=0,mx='',last='',lt=0,nan=0,far=0;const T=[torsoOf(0),torsoOf(1)];
          while(BW&&!BW.over&&t<150){BW.mash=Math.random()*12;if(!BW.cine&&!BW.pause&&!(BW.wait>0)&&!(BW.stop>0)&&!BW.ko)bwThink(BW.f[0],1/60);if(BW&&BW.cine)film+=1/60;const r=BW.slow?1:1;bwTick(1/60);if(BW&&BW.slow){BW.slow.t-=1/60;if(BW.slow.t<=0)BW.slow=null}t+=1/60;stFx(1/60);
            if(BW){const k=BW.f.map(f=>f.st).join('/');if(k!==last||/idle|run|tell|atk/.test(k)){last=k;lt=t}else if(t-lt>stuck){stuck=t-lt;mx=k+(BW.cine?BW.cine.id||BW.cine.k:'')}for(const f of BW.f){if(!isFinite(f.x+f.y+f.z+f.face))nan++;if(!BW.cine&&Math.hypot(f.x,f.z)>7)far++}}}
          const h=B?[0,1].map(s=>Math.round(B.b.a(s).c.hp/maxHp(B.b.a(s).c)*100)):0;bwInput=oi;bwFilm=of;return JSON.stringify({T,t:+t.toFixed(1),film:+film.toFixed(1),h,over:B&&B.b.over,stuck:+stuck.toFixed(1),mx,nan,far,FL,fx:ST.fx.length})}""",G('sk',.6)))
        E("()=>{STEP=null}");pg.wait_for_timeout(300);E("()=>{if(BW)OFF();$('sheet').hidden=true}");pg.wait_for_timeout(1500);E("()=>{if(B){B=null;arena.on=false;$('battle').hidden=true}mode='world'}");pg.wait_for_timeout(300)
    print('ERR',bad[:5]);b.close()
