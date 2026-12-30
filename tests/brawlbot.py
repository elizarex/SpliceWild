"""The same clumsy player against the computer, many fights, no drawing. python3 tests/brawlbot.py [fights]   ROOT=another copy to compare"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
N=int(sys.argv[1]) if len(sys.argv)>1 else 16
RUN="""async k=>{const r=makeRng('bb'+k),pool=SP.filter(c=>c&&c.rar<3&&!c.queen&&!c.titan&&c.i!==0),mk=()=>{const c=spawn(pool[Math.floor(r()*pool.length)],25,r);c.w=null;return c};S.bmode='brawl';S.party=[mk()];mode='talk';startBattle(S.party,[mk()],{biome:'meadow',trainer:1,foeName:'T'});for(let i=0;i<200&&!(BW&&BW.f);i++)await new Promise(q=>setTimeout(q,50));const W=BW;if(!W)return null;
 const real=Math.random,m=makeRng('mm'+k),kk=makeRng('kk'+k);Math.random=m;let t=0,next=0,top=[0,0],air=0,cnt=0,free=0,hold=0;W.wait=0;const D=bwDirs;try{while(BW===W&&!W.over&&!W.ko&&t<150){t+=1/60;const[f,e]=W.f;
   if(t>next){next=t+.09+kk()*.12;const d=Math.hypot(e.x-f.x,e.z-f.z),q=kk();if(e.st==='tell'||e.st==='atk'){if(q<.45)hold=t+.35;else if(q<.6)bwPress(f,'roll')}else if(d<1.7)bwPress(f,q<.62?'z':q<.82?'x':q<.9?'jump':q<.96?'dash':'c0');else bwPress(f,q<.3?'dash':q<.36?'jump':'z')}
   const a=Math.atan2(e.x-f.x,e.z-f.z);BWK.down.clear();if(hold>t)BWK.down.add('v');const o=bwInput;W.f[0].in.mx=Math.sin(a);W.f[0].in.mz=Math.cos(a);W.f[0].in.v=hold>t?1:0;W.botIn=[Math.sin(a),Math.cos(a),hold>t?1:0];
   bwTick(1/60);if(BW!==W)break;cnt++;if(['hurt','air','down','broke','cine'].includes(f.st))free++;for(const s of[0,1])top[s]=Math.max(top[s],W.f[1-s].got)}}finally{Math.random=real}
 const hp=[0,1].map(s=>B?+(B.b.a(s).c.hp/maxHp(B.b.a(s).c)).toFixed(2):0);const res=[hp[1]<=0?1:hp[0]<=0?0:.5,+t.toFixed(1),hp,top,+(free/cnt).toFixed(2)];if(BW){BW.ko=0;B.b.over='run';bwEnd('run')}for(let i=0;i<80&&B;i++)await new Promise(q=>setTimeout(q,50));closePanel();for(let i=0;i<8&&!$('talk').hidden&&talkNext;i++)talkNext();return res}"""
with sync_playwright() as p:
    b,pg=start(p,320,200);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:300]));E=pg.evaluate;E("()=>{S.timing='normal';const o=bwInput;bwInput=function(){if(BW&&BW.botIn){const I=BW.f[0].in;[I.mx,I.mz,I.v]=BW.botIn;return}return o()}}");R=[]
    for k in range(N):
        r=E(RUN,k);r and R.append(r)
    n=max(1,len(R));print('fights',n,'won',round(sum(r[0] for r in R)/n,2),'seconds',round(sum(r[1] for r in R)/n,1),'longest string you',round(sum(r[3][0] for r in R)/n,1),'them',round(sum(r[3][1] for r in R)/n,1),'time out of control',round(sum(r[4] for r in R)/n,2),'errors',er[:1]);b.close()
