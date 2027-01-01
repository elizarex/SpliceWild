"""Living highways: cars stay on roads, one full trip, the player is never shut in, cost under 1 ms. python3 tests/traffic.py [shots_dir]"""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cbase import *
from playwright.sync_api import sync_playwright,Page
_go=Page.goto;Page.goto=lambda s,u,**k:_go(s,u,timeout=200000)
OUT=sys.argv[1] if len(sys.argv)>1 else None
with sync_playwright() as p:
    for k in range(5):
        try:b,pg=start(p);break
        except Exception as e:
            if k==4:raise
    bad=[];pg.on('pageerror',lambda e:bad.append(str(e)));E=pg.evaluate
    E("""()=>{S.got.momHug=S.got.dadCoins=S.got.labThanks=1;mode='world';$('talk').hidden=true;
      /* a stretch of road in the open, and stand beside it */
      const r=W.routes[0].p,i=r[r.length>>1];let x=i%WW,y=(i/WW)|0;for(let k=1;k<8;k++)if(!solidAt(x,y+1+k)){y+=1+k;break}place(x,y);
      window.HTIME=0;window.RUN=(n,f)=>{for(let k=0;k<n;k++){HTIME+=50;hyTick(HTIME,.05);if(f&&f()===true)return k}return -1}}""")
    r=E("""()=>{RUN(2);let off=0,moved=0,seen=0,max=0;HY.ms=HY.frames=0;const last=new Map();
      RUN(1500,()=>{let n=0;for(const c of HY.cars){if(!c.live)continue;n++;if(c.state==='go'){seen++;if(!hyAt(c.x,c.z))off++;const l=last.get(c);if(l){const d=Math.hypot(c.x-l[0],c.z-l[1]);if(d<1)moved+=d}last.set(c,[c.x,c.z])}}max=Math.max(max,n)});
      return{off,moved:Math.round(moved),seen,max,ms:HY.ms/HY.frames,signs:HY.signs.userData.at.length,gates:HY.gates.length}}""");print(r)
    assert r['off']==0 and r['moved']>200 and r['max']>=4 and r['ms']<1,r
    t=E("""()=>{let c=null;for(let k=0;k<400&&!c;k++){RUN(5);c=HY.cars.find(c=>c.live&&c.state==='go')}
      /* to the end of its road, with you stood near enough to watch */
      c.s=Math.max(0,c.path.length-9);
      /* Move the vehicle too, before the distance cull checks its old position. */
      const start=c.path[c.s];Object.assign(c,{x:start.x,z:start.z,hx:start.hx,hz:start.hz});const q=c.path[c.path.length-1];let x=Math.floor(q.x),y=Math.floor(q.z);place:for(let r=6;r<20;r++)for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]])if(!solidAt(x+a*r,y+b*r)){place(x+a*r,y+b*r);break place}
      c.wait=0;const states=['go'];for(const o of HY.cars)if(o!==c)hyDrop(o);HY.spawnT=1e9;
      RUN(2400,()=>{if(states[states.length-1]!==c.state)states.push(c.state);return !c.live||(states.includes('wait')&&c.state==='go')});HY.spawnT=0;window.CAR=c;return{states,live:c.live,man:!!c.man,why:c.why}}""");print(t)
    assert all(s in t['states'] for s in ['park','walk','stand','back','turn']) and t['states'][-1]=='go',t
    s=E("""async()=>{HY.spawnT=1e9;for(const o of HY.cars)hyDrop(o);const c=HY.cars[1];for(let k=0;k<300&&!c.live;k++){const r=W.routes[0].p,i=r[r.length>>1];place(i%WW,((i/WW)|0)+7);hySpawn(c)}
      /* stand in front of it */
      // Pick a straight lane with room to brake, independent of the random spawn index.
      const k=c.path.findIndex((p,i,path)=>{
        if(i<7||i>=path.length-4)return false;
        const x=Math.floor(p.x+p.hz*p.o),y=Math.floor(p.z-p.hx*p.o);
        return !solidAt(x,y)&&path.slice(i-7,i+1).every(a=>a.hx*p.hx+a.hz*p.hz>.99);
      });
      if(k<0)throw Error('No straight traffic fixture');
      const target=c.path[k];place(Math.floor(target.x+target.hz*target.o),Math.floor(target.z-target.hx*target.o));
      c.s=k-7;{const p=c.path[k-7];c.x=p.x+p.hz*p.o;c.z=p.z-p.hx*p.o;c.hx=p.hx;c.hz=p.hz}c.v=5;let min=99;RUN(160,()=>{min=Math.min(min,Math.hypot(c.x-S.x-.5,c.z-S.y-.5))});const stopped=c.v,why=c.why;
      /* push into it: once it blocks, twice you get past */
      const d=[0,1,2,3].find(d=>{const x=S.x+DIRS[d][0]+.5,y=S.y+DIRS[d][1]+.5;return hyCarAt(x,y)&&!solidAt(x-.5,y-.5)});let first=null,second=null;
      if(d===undefined){c.x=S.x+1.5;c.z=S.y+.5;c.hx=0;c.hz=1}const dd=d===undefined?2:d;first=tryStep(dd,true);await new Promise(r=>setTimeout(r,350));second=tryStep(dd,true);
      return{min,stopped,why,first,second}}""");print(s)
    assert 1.4<s["min"]<5 and s["why"]=="you" and s['stopped']<.05 and s['first'] is False and s['second'] is True,s
    if OUT:
        for n,night in (('day',0),('night',1)):
            E("""n=>{P.t=1;HY.spawnT=0;for(const o of HY.cars)hyDrop(o);const g=HY.signs.userData.at;const[x,z]=g[0];let X=Math.floor(x),Y=Math.floor(z)+5;for(let k=0;k<6&&solidAt(X,Y);k++)Y++;place(X,Y);S.clock=n?((.75-.18)*600):((.45-.18)*600);RUN(900);
              /* two in view for the picture */
              let j=0;for(const c of HY.cars){if(!c.live||j>1||c.state!=='go')continue;const path=c.path;j++}}""",night)
            pg.wait_for_timeout(2500);shot(pg).save(f'{OUT}/traffic_{n}.jpg')
    assert not bad,bad
    print('PASS traffic');b.close()
