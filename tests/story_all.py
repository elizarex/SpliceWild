"""Plays every story scene once, as fast as it can, and lists those that do not finish.
It presses Escape all the time, so films are skipped to their last picture. 60 seconds for one scene is a real hang.
Give ids to play only those:  python3 tests/story_all.py c01.rhyme"""
import sys,time
from story_h import *
with sync_playwright() as p:
    b,pg=boot(p,480,270);E=pg.evaluate;E("()=>{window.GFX_LOCK=1;setGfx({lines:120,aa:0});RIB(6);S.steps=5000}");ids=sys.argv[1].split(',') if len(sys.argv)>1 else E("()=>SAGA.map(e=>e.id)");t0=time.time()
    for i in ids:
        t=time.time();E("i=>{RIB(6);window.FN=0;window.STG=0;const e=SAGA.find(e=>e.id===i);mode='talk';sgPlay(e).then(()=>FN=1,x=>FN=String(x&&x.stack||x))}",i);ok=0
        while time.time()-t<60:
            r=E("()=>{if(RS)STG=1;if(FN)return FN;dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',cancelable:true}));for(let k=0;k<3;k++){const T=$('talk');if(T.hidden||!talkNext)break;if(typing){talkNext();continue}const c=$('choices').children;if(c.length)c[0].click();else talkNext()}return 0}")
            if r:ok=r;break
            pg.wait_for_timeout(50)
        s=E("()=>[STG,!!RS,!!film,mode,sgBusy,$('hud').hidden,!!document.getElementById('film')]")
        print('ok' if ok==1 and not s[1] and not s[2] and s[3]=='world' and not s[4] else '??',i,str(ok)[:200],'staged' if s[0] else 'not staged',s,round(time.time()-t,1),flush=True)
        if ok!=1:print('stopped here: this one hangs, and what comes after it would be wrong');break
    print(round(time.time()-t0),'s, errors',pg.bad[:5]);b.close()
